"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { FormInput } from "@/components/form-field";
import { FormSheet } from "@/components/form-sheet";
import { useFeesDemo } from "@/components/tutor/fees/fees-store";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";
import { SAMPLE_TODAY, type FeeRecord } from "@/lib/sample-data";
import {
  createEditFeeSchema,
  parseWholeRupees,
  type EditFeeFormValues,
} from "@/lib/schemas/fee";

export interface EditFeeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: FeeRecord;
  studentName: string;
  paidTotal: number;
  hasAnyPayments: boolean;
}

function EditFeeFormBody({
  record,
  studentName,
  paidTotal,
  hasAnyPayments,
  onClose,
}: {
  record: FeeRecord;
  studentName: string;
  paidTotal: number;
  hasAnyPayments: boolean;
  onClose: () => void;
}) {
  const { updateFee } = useFeesDemo();

  const schema = React.useMemo(
    () => createEditFeeSchema(paidTotal),
    [paidTotal]
  );

  const form = useForm<EditFeeFormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      title: record.title,
      totalAmountText:
        record.totalAmount !== null ? String(record.totalAmount) : "",
      dueDate: record.dueDate ?? SAMPLE_TODAY,
    },
  });

  const watchedAmountText = useWatch({
    control: form.control,
    name: "totalAmountText",
  });
  const parsedAmount = parseWholeRupees(watchedAmountText ?? "");
  const isConfiguring = record.totalAmount === null;

  const handleSubmit = form.handleSubmit((values) => {
    const totalAmount = parseWholeRupees(values.totalAmountText);
    if (totalAmount === null) {
      form.setError("totalAmountText", {
        message: "Enter a valid whole rupee amount.",
      });
      return;
    }

    const result = updateFee(record.id, {
      title: values.title,
      totalAmount,
      dueDate: values.dueDate,
    });

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success(
      isConfiguring
        ? `Set ${formatINR(totalAmount)} fee for ${studentName}`
        : `Updated fee details for ${studentName}`
    );
    onClose();
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {hasAnyPayments && (
        <div className="flex items-start gap-2.5 rounded-md border border-outline/70 bg-surface-subtle/60 px-3.5 py-3 text-label-sm text-on-surface-muted">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-status-paid"
            aria-hidden="true"
          />
          <p>
            Existing payment history is always preserved.
            {paidTotal > 0
              ? ` Total must be at least ${formatINR(paidTotal)} (already paid).`
              : ""}
          </p>
        </div>
      )}

      <FormInput
        label="Title or period"
        required
        placeholder="e.g. December 2026 Tuition"
        autoComplete="off"
        error={form.formState.errors.title?.message}
        {...form.register("title")}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput
          label="Total amount (₹)"
          required
          type="text"
          inputMode="numeric"
          placeholder="e.g. 6000"
          autoComplete="off"
          hint={
            parsedAmount !== null && parsedAmount > 0
              ? `New pending: ${formatINR(Math.max(0, parsedAmount - paidTotal))}`
              : "Whole rupees only."
          }
          error={form.formState.errors.totalAmountText?.message}
          className="font-semibold tabular-nums"
          {...form.register("totalAmountText")}
        />

        <FormInput
          label="Due date"
          required
          type="date"
          error={form.formState.errors.dueDate?.message}
          className="tabular-nums"
          {...form.register("dueDate")}
        />
      </div>

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button type="submit" className="w-full sm:w-auto">
          {isConfiguring ? "Save Fee Amount" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Responsive Edit Fee / Set Fee Amount sheet keeping all existing payment history intact.
 */
export function EditFeeSheet({
  open,
  onOpenChange,
  record,
  studentName,
  paidTotal,
  hasAnyPayments,
}: EditFeeSheetProps) {
  const isConfiguring = record.totalAmount === null;

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={isConfiguring ? "Set Fee Amount" : "Edit Fee Details"}
      description={
        isConfiguring
          ? `Configure the fee total and due date for ${studentName}.`
          : `Update the title, total amount, or due date for ${studentName}.`
      }
      size="md"
    >
      {open && (
        <EditFeeFormBody
          key={`${record.id}-${record.totalAmount ?? "unset"}-${paidTotal}`}
          record={record}
          studentName={studentName}
          paidTotal={paidTotal}
          hasAnyPayments={hasAnyPayments}
          onClose={() => onOpenChange(false)}
        />
      )}
    </FormSheet>
  );
}
