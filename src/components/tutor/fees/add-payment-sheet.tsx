"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormField, FormInput } from "@/components/form-field";
import { FormSheet } from "@/components/form-sheet";
import { useFeesDemo } from "@/components/tutor/fees/fees-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/format";
import { SAMPLE_TODAY } from "@/lib/sample-data";
import {
  PAYMENT_MODES,
  createAddPaymentSchema,
  parseWholeRupees,
  type AddPaymentFormValues,
} from "@/lib/schemas/fee";
import { cn } from "@/lib/utils";

export interface AddPaymentSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feeId: string;
  studentName: string;
  feeTitle: string;
  pendingAmount: number;
}

function AddPaymentFormBody({
  feeId,
  studentName,
  pendingAmount,
  onClose,
}: {
  feeId: string;
  studentName: string;
  pendingAmount: number;
  onClose: () => void;
}) {
  const { addPayment } = useFeesDemo();

  const schema = React.useMemo(
    () => createAddPaymentSchema(pendingAmount),
    [pendingAmount]
  );

  const form = useForm<AddPaymentFormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      amountText: String(pendingAmount),
      paidAt: SAMPLE_TODAY,
      mode: "UPI",
      note: "",
    },
  });

  const watchedAmountText = useWatch({
    control: form.control,
    name: "amountText",
  });
  const parsedAmount = parseWholeRupees(watchedAmountText ?? "");
  const isValidAmount =
    parsedAmount !== null &&
    parsedAmount >= 1 &&
    parsedAmount <= pendingAmount;
  const remainingAfter = isValidAmount ? pendingAmount - parsedAmount : null;

  const handleSubmit = form.handleSubmit((values) => {
    const amount = parseWholeRupees(values.amountText);
    if (amount === null) {
      form.setError("amountText", {
        message: "Enter a valid whole rupee amount.",
      });
      return;
    }
    if (amount > pendingAmount) {
      form.setError("amountText", {
        message: `Overpayment is not allowed. Enter ${formatINR(pendingAmount)} or less.`,
      });
      return;
    }

    const result = addPayment(feeId, {
      amount,
      paidAt: values.paidAt,
      mode: values.mode,
      note: values.note,
    });

    if (!result.ok) {
      form.setError("amountText", { message: result.error });
      toast.error(result.error);
      return;
    }

    toast.success(
      amount === pendingAmount
        ? `Recorded ${formatINR(amount)} — ${studentName} is now Paid`
        : `Recorded ${formatINR(amount)} payment for ${studentName}`
    );
    onClose();
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {/* Large Amount input matching mobile Add Payment sheet design */}
      <FormField
        label="Amount (₹)"
        required
        error={form.formState.errors.amountText?.message}
        hint={
          isValidAmount ? (
            <span className="tabular-nums">
              {remainingAfter === 0
                ? "Settles the full pending balance."
                : `Remaining after this payment: ${formatINR(remainingAfter ?? 0)}`}
            </span>
          ) : (
            <span className="tabular-nums">
              {`Maximum allowed: ${formatINR(pendingAmount)}`}
            </span>
          )
        }
      >
        {(controlProps) => (
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-title-lg font-bold text-on-surface-muted"
            >
              ₹
            </span>
            <Input
              {...controlProps}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={String(pendingAmount)}
              className="min-h-14 rounded-md border-transparent bg-background pl-9 text-title-lg font-bold text-on-surface tabular-nums focus-visible:border-ring focus-visible:bg-surface md:text-title-lg dark:bg-background"
              {...form.register("amountText")}
            />
          </div>
        )}
      </FormField>

      {/* Payment Mode selectable pill grid */}
      <Controller
        control={form.control}
        name="mode"
        render={({ field }) => (
          <fieldset className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <legend className="text-label-sm font-medium text-on-surface-muted">
                Payment Mode
              </legend>
              <span className="text-label-sm text-on-surface-muted">
                Optional
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_MODES.map((mode) => {
                const isSelected = field.value === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      field.onChange(isSelected ? undefined : mode)
                    }
                    className={cn(
                      "min-h-11 rounded-full px-3 py-2.5 text-label-sm font-semibold transition-[color,background-color,border-color,transform] duration-[var(--duration-state-change)] ease-state-change outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-[0.98]",
                      isSelected
                        ? "bg-primary text-on-primary shadow-card"
                        : "border border-outline/60 bg-background text-on-surface hover:bg-surface-subtle"
                    )}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
      />

      {/* Date and Note side by side on tablet/desktop (stacked cleanly on 360px) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput
          label="Date"
          required
          type="date"
          error={form.formState.errors.paidAt?.message}
          className="rounded-md border-transparent bg-background tabular-nums focus-visible:border-ring focus-visible:bg-surface dark:bg-background"
          {...form.register("paidAt")}
        />

        <FormInput
          label="Note (optional)"
          type="text"
          placeholder="e.g. Paid after class"
          autoComplete="off"
          error={form.formState.errors.note?.message}
          className="rounded-md border-transparent bg-background focus-visible:border-ring focus-visible:bg-surface dark:bg-background"
          {...form.register("note")}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="mt-1 w-full rounded-full"
      >
        {isValidAmount
          ? `Save ${formatINR(parsedAmount)} Payment`
          : "Save Payment"}
      </Button>
    </form>
  );
}

/**
 * Add Payment sheet matching `add_payment_sheet_light/dark` on mobile and
 * adapting cleanly into a centered dialog on tablet/desktop.
 */
export function AddPaymentSheet({
  open,
  onOpenChange,
  feeId,
  studentName,
  feeTitle,
  pendingAmount,
}: AddPaymentSheetProps) {
  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Record Payment"
      description={`${studentName} · ${feeTitle} · ${formatINR(pendingAmount)} pending`}
      size="md"
    >
      {pendingAmount > 0 && (
        <AddPaymentFormBody
          key={`${feeId}-${pendingAmount}`}
          feeId={feeId}
          studentName={studentName}
          pendingAmount={pendingAmount}
          onClose={() => onOpenChange(false)}
        />
      )}
    </FormSheet>
  );
}
