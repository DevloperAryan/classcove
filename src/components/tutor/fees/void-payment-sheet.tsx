"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { FormTextarea } from "@/components/form-field";
import { FormSheet } from "@/components/form-sheet";
import { useFeesDemo } from "@/components/tutor/fees/fees-store";
import { Button } from "@/components/ui/button";
import { formatDateFull, formatINR } from "@/lib/format";
import type { FeePaymentRecord } from "@/lib/sample-data";
import {
  VOID_REASON_MAX,
  voidPaymentSchema,
  type VoidPaymentFormValues,
} from "@/lib/schemas/fee";

export interface VoidPaymentSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: FeePaymentRecord | null;
  studentName: string;
}

function VoidPaymentFormBody({
  payment,
  studentName,
  onClose,
}: {
  payment: FeePaymentRecord;
  studentName: string;
  onClose: () => void;
}) {
  const { voidPayment } = useFeesDemo();

  const form = useForm<VoidPaymentFormValues>({
    resolver: zodResolver(voidPaymentSchema),
    mode: "onTouched",
    defaultValues: {
      reason: "",
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    const result = voidPayment(payment.id, values.reason);
    if (!result.ok) {
      form.setError("reason", { message: result.error });
      toast.error(result.error);
      return;
    }

    toast.success(
      `Voided ${formatINR(payment.amount)} payment for ${studentName}`
    );
    onClose();
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex items-start gap-3 rounded-lg bg-status-unpaid-bg px-4 py-3.5 text-status-unpaid">
        <AlertTriangle
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="text-label-lg font-bold tabular-nums">
            {`${formatINR(payment.amount)} · ${formatDateFull(payment.paidAt)}`}
            {payment.mode ? ` · ${payment.mode}` : ""}
          </p>
          {payment.note && (
            <p className="mt-0.5 text-label-sm opacity-90">{payment.note}</p>
          )}
          <p className="mt-1.5 text-label-sm">
            This payment stays visible in history marked as Voided and is no
            longer counted toward paid totals. Payments are never deleted.
          </p>
        </div>
      </div>

      <FormTextarea
        label="Reason for voiding"
        required
        rows={3}
        maxLength={VOID_REASON_MAX}
        placeholder="e.g. Duplicate cash entry recorded by mistake"
        hint="Required for audit history."
        error={form.formState.errors.reason?.message}
        {...form.register("reason")}
      />

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="destructive"
          className="w-full sm:w-auto"
        >
          Void Payment
        </Button>
      </div>
    </form>
  );
}

/**
 * Responsive Void Payment sheet requiring an audit reason (payments are never deleted).
 */
export function VoidPaymentSheet({
  open,
  onOpenChange,
  payment,
  studentName,
}: VoidPaymentSheetProps) {
  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Void Payment"
      description={`Mark this payment entry for ${studentName} as voided.`}
      size="sm"
    >
      {payment && (
        <VoidPaymentFormBody
          key={payment.id}
          payment={payment}
          studentName={studentName}
          onClose={() => onOpenChange(false)}
        />
      )}
    </FormSheet>
  );
}
