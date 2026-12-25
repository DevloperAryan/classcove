import { z } from "zod";
import { formatINR } from "@/lib/format";
import type { PaymentMode } from "@/lib/sample-data";

export const FEE_TITLE_MIN = 2;
export const FEE_TITLE_MAX = 80;
export const FEE_AMOUNT_MIN = 1;
export const FEE_AMOUNT_MAX = 1_000_000;
export const PAYMENT_NOTE_MAX = 160;
export const VOID_REASON_MIN = 5;
export const VOID_REASON_MAX = 200;

/** Payment modes ordered with UPI first to match the Add Payment sheet design. */
export const PAYMENT_MODES: readonly PaymentMode[] = [
  "UPI",
  "Cash",
  "Bank Transfer",
  "Cheque",
];

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const WHOLE_RUPEE_REGEX = /^\d+$/;

function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_REGEX.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

/**
 * Parses a whole-rupee numeric string (allowing comma grouping/spaces) into an integer,
 * or returns `null` when empty, negative, fractional, or non-numeric.
 */
export function parseWholeRupees(raw: string): number | null {
  const cleaned = raw.trim().replace(/[,\s₹]/g, "");
  if (!cleaned || !WHOLE_RUPEE_REGEX.test(cleaned)) return null;
  const parsed = Number(cleaned);
  if (!Number.isSafeInteger(parsed) || parsed < 0) return null;
  return parsed;
}

function rupeeAmountSchema(options: {
  label: string;
  min: number;
  max: number;
  tooLowMessage?: string;
  tooHighMessage?: string;
}) {
  return z
    .string()
    .trim()
    .min(1, `Enter ${options.label}.`)
    .superRefine((raw, ctx) => {
      const cleaned = raw.replace(/[,\s₹]/g, "");
      if (cleaned.startsWith("-")) {
        ctx.addIssue({
          code: "custom",
          message: "Amount must be greater than ₹0.",
        });
        return;
      }
      if (cleaned.includes(".")) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a whole rupee amount without decimals.",
        });
        return;
      }
      const value = parseWholeRupees(raw);
      if (value === null) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a valid amount in rupees (e.g. 5000).",
        });
        return;
      }
      if (value < options.min) {
        ctx.addIssue({
          code: "custom",
          message:
            options.tooLowMessage ??
            `Amount must be at least ${formatINR(options.min)}.`,
        });
        return;
      }
      if (value > options.max) {
        ctx.addIssue({
          code: "custom",
          message:
            options.tooHighMessage ??
            `Amount cannot exceed ${formatINR(options.max)}.`,
        });
      }
    });
}

/**
 * Zod schema for creating a new fee record from `/tutor/fees`.
 */
export function createAddFeeSchema(
  validStudentIds: readonly string[],
  validBatchIds: readonly string[]
) {
  const studentSet = new Set(validStudentIds);
  const batchSet = new Set(validBatchIds);

  return z.object({
    studentId: z
      .string()
      .trim()
      .min(1, "Select a student.")
      .refine((id) => studentSet.has(id), "Select a valid student."),
    batchId: z
      .string()
      .trim()
      .min(1, "Select a batch.")
      .refine((id) => batchSet.has(id), "Select an active batch."),
    title: z
      .string()
      .trim()
      .min(
        FEE_TITLE_MIN,
        `Enter a fee title or period (at least ${FEE_TITLE_MIN} characters).`
      )
      .max(FEE_TITLE_MAX, `Keep the title within ${FEE_TITLE_MAX} characters.`),
    totalAmountText: rupeeAmountSchema({
      label: "the total fee amount",
      min: FEE_AMOUNT_MIN,
      max: FEE_AMOUNT_MAX,
      tooLowMessage: `Total fee must be at least ${formatINR(FEE_AMOUNT_MIN)}.`,
      tooHighMessage: `Total fee cannot exceed ${formatINR(FEE_AMOUNT_MAX)}.`,
    }),
    dueDate: z
      .string()
      .trim()
      .min(1, "Choose a due date.")
      .refine(isValidIsoDate, "Enter a valid due date."),
  });
}

export type AddFeeFormValues = z.input<ReturnType<typeof createAddFeeSchema>>;

/**
 * Zod schema for editing a fee record (or configuring a Not Set record).
 * Prevents lowering total below already-recorded valid payments so history stays sound.
 */
export function createEditFeeSchema(paidTotal: number) {
  const minTotal = Math.max(FEE_AMOUNT_MIN, paidTotal);
  return z.object({
    title: z
      .string()
      .trim()
      .min(
        FEE_TITLE_MIN,
        `Enter a fee title or period (at least ${FEE_TITLE_MIN} characters).`
      )
      .max(FEE_TITLE_MAX, `Keep the title within ${FEE_TITLE_MAX} characters.`),
    totalAmountText: rupeeAmountSchema({
      label: "the total fee amount",
      min: minTotal,
      max: FEE_AMOUNT_MAX,
      tooLowMessage:
        paidTotal > 0
          ? `Total cannot be less than already paid (${formatINR(paidTotal)}). Void a payment first to lower it further.`
          : `Total fee must be at least ${formatINR(FEE_AMOUNT_MIN)}.`,
      tooHighMessage: `Total fee cannot exceed ${formatINR(FEE_AMOUNT_MAX)}.`,
    }),
    dueDate: z
      .string()
      .trim()
      .min(1, "Choose a due date.")
      .refine(isValidIsoDate, "Enter a valid due date."),
  });
}

export type EditFeeFormValues = z.input<ReturnType<typeof createEditFeeSchema>>;

/**
 * Zod schema for recording an offline payment, strictly blocking overpayments above `pendingAmount`.
 */
export function createAddPaymentSchema(pendingAmount: number) {
  return z.object({
    amountText: rupeeAmountSchema({
      label: "the payment amount",
      min: FEE_AMOUNT_MIN,
      max: pendingAmount,
      tooLowMessage: "Payment amount must be at least ₹1.",
      tooHighMessage: `Overpayment is not allowed. Enter ${formatINR(pendingAmount)} or less.`,
    }),
    paidAt: z
      .string()
      .trim()
      .min(1, "Choose the payment date.")
      .refine(isValidIsoDate, "Enter a valid payment date."),
    mode: z
      .enum(PAYMENT_MODES as [PaymentMode, ...PaymentMode[]])
      .optional(),
    note: z
      .string()
      .trim()
      .max(
        PAYMENT_NOTE_MAX,
        `Keep the note within ${PAYMENT_NOTE_MAX} characters.`
      ),
  });
}

export type AddPaymentFormValues = z.input<
  ReturnType<typeof createAddPaymentSchema>
>;

/**
 * Zod schema requiring a clear reason before voiding a payment entry.
 */
export const voidPaymentSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(
      VOID_REASON_MIN,
      `Enter a clear reason (at least ${VOID_REASON_MIN} characters).`
    )
    .max(
      VOID_REASON_MAX,
      `Keep the reason within ${VOID_REASON_MAX} characters.`
    ),
});

export type VoidPaymentFormValues = z.input<typeof voidPaymentSchema>;

/**
 * Generates a unique sequential ID for in-memory fee records (e.g. `fee-19`).
 */
export function createNextFeeId(existingIds: readonly string[]): string {
  let maxNum = 0;
  for (const id of existingIds) {
    const match = /^fee-(\d+)$/.exec(id);
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  return `fee-${String(maxNum + 1).padStart(2, "0")}`;
}

/**
 * Generates a unique sequential ID for in-memory payment entries (e.g. `pay-14`).
 */
export function createNextPaymentId(existingIds: readonly string[]): string {
  let maxNum = 0;
  for (const id of existingIds) {
    const match = /^pay-(\d+)$/.exec(id);
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  return `pay-${String(maxNum + 1).padStart(2, "0")}`;
}
