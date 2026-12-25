"use client";

import * as React from "react";
import { computeFeeSummary } from "@/lib/calculations";
import { formatINR } from "@/lib/format";
import {
  COACHING_IDENTITY,
  SAMPLE_BATCHES,
  SAMPLE_FEE_PAYMENTS,
  SAMPLE_FEE_RECORDS,
  SAMPLE_MEMBERSHIPS,
  SAMPLE_STUDENTS,
  SAMPLE_TODAY,
  type BatchMembership,
  type BatchRecord,
  type CoachingIdentity,
  type FeePaymentRecord,
  type FeeRecord,
  type PaymentMode,
  type StudentRecord,
} from "@/lib/sample-data";
import {
  createAddFeeSchema,
  createAddPaymentSchema,
  createEditFeeSchema,
  createNextFeeId,
  createNextPaymentId,
  parseWholeRupees,
  voidPaymentSchema,
} from "@/lib/schemas/fee";

export interface AddFeeInput {
  studentId: string;
  batchId: string;
  title: string;
  totalAmount: number;
  dueDate: string;
}

export interface EditFeeInput {
  title: string;
  totalAmount: number;
  dueDate: string;
}

export interface AddPaymentInput {
  amount: number;
  paidAt: string;
  mode?: PaymentMode;
  note?: string;
}

export type FeeMutationResult<T = void> =
  | ({ ok: true } & (T extends void ? object : { data: T }))
  | { ok: false; error: string };

export interface FeesDemoContextValue {
  identity: CoachingIdentity;
  batches: readonly BatchRecord[];
  memberships: readonly BatchMembership[];
  students: readonly StudentRecord[];
  feeRecords: readonly FeeRecord[];
  feePayments: readonly FeePaymentRecord[];
  addFee: (input: AddFeeInput) => FeeMutationResult<FeeRecord>;
  updateFee: (
    feeId: string,
    input: EditFeeInput
  ) => FeeMutationResult<FeeRecord>;
  addPayment: (
    feeId: string,
    input: AddPaymentInput
  ) => FeeMutationResult<FeePaymentRecord>;
  markAsPaid: (
    feeId: string,
    mode?: PaymentMode
  ) => FeeMutationResult<FeePaymentRecord>;
  voidPayment: (
    paymentId: string,
    reason: string
  ) => FeeMutationResult<FeePaymentRecord>;
}

const FeesDemoContext = React.createContext<FeesDemoContextValue | null>(null);

/**
 * In-memory UI-only store shared across `/tutor/fees` and `/tutor/fees/[feeId]`
 * so adding fees, recording payments, marking paid, and voiding entries update
 * totals and history live without Supabase.
 */
export function FeesDemoProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [feeRecords, setFeeRecords] =
    React.useState<readonly FeeRecord[]>(SAMPLE_FEE_RECORDS);
  const [feePayments, setFeePayments] =
    React.useState<readonly FeePaymentRecord[]>(SAMPLE_FEE_PAYMENTS);

  const feeRecordsRef = React.useRef(feeRecords);
  const feePaymentsRef = React.useRef(feePayments);

  React.useEffect(() => {
    feeRecordsRef.current = feeRecords;
  }, [feeRecords]);

  React.useEffect(() => {
    feePaymentsRef.current = feePayments;
  }, [feePayments]);

  const addFee = React.useCallback(
    (input: AddFeeInput): FeeMutationResult<FeeRecord> => {
      const schema = createAddFeeSchema(
        SAMPLE_STUDENTS.map((s) => s.id),
        SAMPLE_BATCHES.map((b) => b.id)
      );
      const parsed = schema.safeParse({
        studentId: input.studentId,
        batchId: input.batchId,
        title: input.title,
        totalAmountText: String(input.totalAmount),
        dueDate: input.dueDate,
      });
      if (!parsed.success) {
        return {
          ok: false,
          error:
            parsed.error.issues[0]?.message ?? "Please check the fee details.",
        };
      }
      const totalAmount = parseWholeRupees(parsed.data.totalAmountText);
      if (totalAmount === null) {
        return { ok: false, error: "Enter a valid whole rupee amount." };
      }

      const id = createNextFeeId(feeRecordsRef.current.map((r) => r.id));
      const nextRecord: FeeRecord = {
        id,
        studentId: parsed.data.studentId,
        batchId: parsed.data.batchId,
        title: parsed.data.title,
        totalAmount,
        dueDate: parsed.data.dueDate,
      };
      setFeeRecords((prev) => [nextRecord, ...prev]);
      feeRecordsRef.current = [nextRecord, ...feeRecordsRef.current];
      return { ok: true, data: nextRecord };
    },
    []
  );

  const updateFee = React.useCallback(
    (feeId: string, input: EditFeeInput): FeeMutationResult<FeeRecord> => {
      const existing = feeRecordsRef.current.find((r) => r.id === feeId);
      if (!existing) {
        return { ok: false, error: "Fee record not found." };
      }

      const summary = computeFeeSummary(existing, feePaymentsRef.current);
      const schema = createEditFeeSchema(summary.paidTotal);
      const parsed = schema.safeParse({
        title: input.title,
        totalAmountText: String(input.totalAmount),
        dueDate: input.dueDate,
      });
      if (!parsed.success) {
        return {
          ok: false,
          error:
            parsed.error.issues[0]?.message ?? "Please check the fee details.",
        };
      }
      const totalAmount = parseWholeRupees(parsed.data.totalAmountText);
      if (totalAmount === null) {
        return { ok: false, error: "Enter a valid whole rupee amount." };
      }

      const updated: FeeRecord = {
        ...existing,
        title: parsed.data.title,
        totalAmount,
        dueDate: parsed.data.dueDate,
      };
      setFeeRecords((prev) =>
        prev.map((record) => (record.id === feeId ? updated : record))
      );
      feeRecordsRef.current = feeRecordsRef.current.map((record) =>
        record.id === feeId ? updated : record
      );
      return { ok: true, data: updated };
    },
    []
  );

  const addPayment = React.useCallback(
    (
      feeId: string,
      input: AddPaymentInput
    ): FeeMutationResult<FeePaymentRecord> => {
      const record = feeRecordsRef.current.find((r) => r.id === feeId);
      if (!record) {
        return { ok: false, error: "Fee record not found." };
      }
      if (record.totalAmount === null) {
        return {
          ok: false,
          error: "Set a fee amount before recording a payment.",
        };
      }

      const summary = computeFeeSummary(record, feePaymentsRef.current);
      if (summary.pendingAmount <= 0) {
        return { ok: false, error: "This fee is already paid in full." };
      }

      const schema = createAddPaymentSchema(summary.pendingAmount);
      const parsed = schema.safeParse({
        amountText: String(input.amount),
        paidAt: input.paidAt,
        mode: input.mode,
        note: input.note ?? "",
      });
      if (!parsed.success) {
        return {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Please check the payment details.",
        };
      }
      const amount = parseWholeRupees(parsed.data.amountText);
      if (amount === null || amount > summary.pendingAmount) {
        return {
          ok: false,
          error: `Overpayment is not allowed. Pending balance is ${formatINR(summary.pendingAmount)}.`,
        };
      }

      const id = createNextPaymentId(feePaymentsRef.current.map((p) => p.id));
      const nextPayment: FeePaymentRecord = {
        id,
        feeRecordId: feeId,
        amount,
        paidAt: parsed.data.paidAt,
        mode: parsed.data.mode,
        note: parsed.data.note || undefined,
      };
      setFeePayments((prev) => [nextPayment, ...prev]);
      feePaymentsRef.current = [nextPayment, ...feePaymentsRef.current];
      return { ok: true, data: nextPayment };
    },
    []
  );

  const markAsPaid = React.useCallback(
    (
      feeId: string,
      mode: PaymentMode = "Cash"
    ): FeeMutationResult<FeePaymentRecord> => {
      const record = feeRecordsRef.current.find((r) => r.id === feeId);
      if (!record) {
        return { ok: false, error: "Fee record not found." };
      }
      if (record.totalAmount === null) {
        return { ok: false, error: "Set a fee amount first." };
      }

      const summary = computeFeeSummary(record, feePaymentsRef.current);
      if (summary.pendingAmount <= 0) {
        return { ok: false, error: "This fee is already paid in full." };
      }

      return addPayment(feeId, {
        amount: summary.pendingAmount,
        paidAt: SAMPLE_TODAY,
        mode,
        note: "Marked as paid",
      });
    },
    [addPayment]
  );

  const voidPayment = React.useCallback(
    (
      paymentId: string,
      reason: string
    ): FeeMutationResult<FeePaymentRecord> => {
      const existing = feePaymentsRef.current.find((p) => p.id === paymentId);
      if (!existing) {
        return { ok: false, error: "Payment entry not found." };
      }
      if (existing.voidedAt) {
        return { ok: false, error: "This payment is already voided." };
      }

      const parsed = voidPaymentSchema.safeParse({ reason });
      if (!parsed.success) {
        return {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Enter a reason before voiding this payment.",
        };
      }

      const updated: FeePaymentRecord = {
        ...existing,
        voidedAt: SAMPLE_TODAY,
        voidReason: parsed.data.reason,
      };
      setFeePayments((prev) =>
        prev.map((payment) => (payment.id === paymentId ? updated : payment))
      );
      feePaymentsRef.current = feePaymentsRef.current.map((payment) =>
        payment.id === paymentId ? updated : payment
      );
      return { ok: true, data: updated };
    },
    []
  );

  const value = React.useMemo<FeesDemoContextValue>(
    () => ({
      identity: COACHING_IDENTITY,
      batches: SAMPLE_BATCHES,
      memberships: SAMPLE_MEMBERSHIPS,
      students: SAMPLE_STUDENTS,
      feeRecords,
      feePayments,
      addFee,
      updateFee,
      addPayment,
      markAsPaid,
      voidPayment,
    }),
    [feeRecords, feePayments, addFee, updateFee, addPayment, markAsPaid, voidPayment]
  );

  return (
    <FeesDemoContext.Provider value={value}>
      {children}
    </FeesDemoContext.Provider>
  );
}

export function useFeesDemo() {
  const ctx = React.useContext(FeesDemoContext);
  if (!ctx) {
    throw new Error("useFeesDemo must be used within FeesDemoProvider.");
  }
  return ctx;
}
