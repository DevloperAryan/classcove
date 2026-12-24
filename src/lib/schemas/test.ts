import { z } from "zod";

export const TEST_NAME_MIN = 2;
export const TEST_NAME_MAX = 100;
export const TEST_SUBJECT_MIN = 2;
export const TEST_SUBJECT_MAX = 60;
export const TEST_TOPIC_MAX = 160;
export const TEST_MAX_MARKS_MIN = 1;
export const TEST_MAX_MARKS_MAX = 1000;
export const MARKS_REMARKS_MAX = 160;

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const POSITIVE_INT_REGEX = /^\d+$/;
const DECIMAL_NUMBER_REGEX = /^-?\d+(?:\.\d{1,2})?$/;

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
 * Creates a zod schema validating Create Test inputs against active batch IDs.
 */
export function createTestFormSchema(validBatchIds: readonly string[]) {
  const batchIdSet = new Set(validBatchIds);

  return z.object({
    name: z
      .string()
      .trim()
      .min(
        TEST_NAME_MIN,
        `Enter a test name (at least ${TEST_NAME_MIN} characters).`
      )
      .max(
        TEST_NAME_MAX,
        `Test name must be ${TEST_NAME_MAX} characters or fewer.`
      ),
    batchId: z
      .string()
      .trim()
      .min(1, "Select a batch for this test.")
      .refine((id) => batchIdSet.has(id), "Select an active batch."),
    subject: z
      .string()
      .trim()
      .min(
        TEST_SUBJECT_MIN,
        `Enter a subject (at least ${TEST_SUBJECT_MIN} characters).`
      )
      .max(
        TEST_SUBJECT_MAX,
        `Subject must be ${TEST_SUBJECT_MAX} characters or fewer.`
      ),
    maxMarksText: z
      .string()
      .trim()
      .min(1, "Enter maximum marks.")
      .refine(
        (value) => POSITIVE_INT_REGEX.test(value),
        "Enter a whole number for maximum marks (e.g. 50)."
      )
      .refine((value) => {
        const parsed = Number(value);
        return (
          Number.isInteger(parsed) &&
          parsed >= TEST_MAX_MARKS_MIN &&
          parsed <= TEST_MAX_MARKS_MAX
        );
      }, `Maximum marks must be between ${TEST_MAX_MARKS_MIN} and ${TEST_MAX_MARKS_MAX}.`),
    date: z
      .string()
      .trim()
      .min(1, "Choose the test date.")
      .refine(isValidIsoDate, "Enter a valid date."),
    topic: z
      .string()
      .trim()
      .max(
        TEST_TOPIC_MAX,
        `Keep the topic within ${TEST_TOPIC_MAX} characters.`
      ),
  });
}

export type CreateTestFormValues = z.input<
  ReturnType<typeof createTestFormSchema>
>;
export type CreateTestFormOutput = z.output<
  ReturnType<typeof createTestFormSchema>
>;

export type MarkValidationResult =
  | { ok: true; value: number | null }
  | { ok: false; error: string };

/**
 * Validates a single student's marks text input against `0 <= marks <= maxMarks`.
 * Blank input is valid so tutors can save partly filled mark sheets.
 */
export function validateMarkInput(
  raw: string,
  maxMarks: number
): MarkValidationResult {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return { ok: true, value: null };
  }

  if (trimmed.startsWith("-")) {
    return { ok: false, error: "Marks cannot be negative." };
  }

  if (!DECIMAL_NUMBER_REGEX.test(trimmed)) {
    const parsedAttempt = Number(trimmed);
    if (Number.isFinite(parsedAttempt) && /^\d+\.\d{3,}$/.test(trimmed)) {
      return { ok: false, error: "Use at most 2 decimal places." };
    }
    return { ok: false, error: "Enter a valid number." };
  }

  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    return { ok: false, error: "Enter a valid number." };
  }

  if (value < 0) {
    return { ok: false, error: "Marks cannot be negative." };
  }

  if (value > maxMarks) {
    return {
      ok: false,
      error: `Marks cannot exceed ${formatMarksValue(maxMarks)}.`,
    };
  }

  return { ok: true, value };
}

/**
 * Creates a zod schema for validating the full marks-entry form submission.
 */
export function createMarksEntrySchema(maxMarks: number) {
  const rowSchema = z
    .object({
      studentId: z.string().min(1),
      marksText: z.string(),
      isAbsent: z.boolean(),
      remarks: z
        .string()
        .trim()
        .max(
          MARKS_REMARKS_MAX,
          `Keep remarks within ${MARKS_REMARKS_MAX} characters.`
        ),
    })
    .superRefine((row, ctx) => {
      if (row.isAbsent) return;
      const check = validateMarkInput(row.marksText, maxMarks);
      if (!check.ok) {
        ctx.addIssue({
          code: "custom",
          path: ["marksText"],
          message: check.error,
        });
      }
    });

  return z.object({
    entries: z.array(rowSchema),
  });
}

export type MarksEntryRowValues = z.input<
  ReturnType<typeof createMarksEntrySchema>
>["entries"][number];

/**
 * Formats numeric marks without unnecessary trailing decimal zeros (e.g. `46` or `42.5`).
 */
export function formatMarksValue(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(2).replace(/\.?0+$/, "");
}

/**
 * Builds a concise card title for compact mobile test cards.
 */
export function createShortTestTitle(name: string): string {
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.length <= 18) return clean;
  const words = clean.split(" ");
  let out = words[0] ?? clean.slice(0, 16);
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${out} ${words[i]}`;
    if (candidate.length > 16) break;
    out = candidate;
  }
  return out.length < clean.length ? `${out.replace(/[.,;:-]+$/, "")}…` : out;
}

/**
 * Builds a unique in-memory test ID slug from a test name.
 */
export function createNextTestId(
  name: string,
  existingIds: readonly string[]
): string {
  const slug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 28) || "test";
  const baseId = `test-${slug}`;
  const taken = new Set(existingIds);
  if (!taken.has(baseId)) return baseId;

  let suffix = 2;
  while (taken.has(`${baseId}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseId}-${suffix}`;
}
