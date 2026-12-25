"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import {
  FormInput,
  FormSelect,
  type FormSelectOption,
} from "@/components/form-field";
import { FormSheet } from "@/components/form-sheet";
import { useFeesDemo } from "@/components/tutor/fees/fees-store";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";
import { SAMPLE_TODAY, type FeeRecord } from "@/lib/sample-data";
import {
  createAddFeeSchema,
  parseWholeRupees,
  type AddFeeFormValues,
} from "@/lib/schemas/fee";

export interface AddFeeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultStudentId?: string;
  onCreated?: (record: FeeRecord) => void;
}

const DEFAULT_DUE_DATE = "2027-01-15";
const DEFAULT_TITLE = "January 2027 Tuition";

function AddFeeFormBody({
  defaultStudentId,
  onClose,
  onCreated,
}: {
  defaultStudentId?: string;
  onClose: () => void;
  onCreated?: (record: FeeRecord) => void;
}) {
  const { students, batches, memberships, addFee } = useFeesDemo();

  const activeBatches = React.useMemo(
    () => batches.filter((b) => b.isActive),
    [batches]
  );

  const studentOptions = React.useMemo<FormSelectOption[]>(
    () =>
      students.map((student) => ({
        value: student.id,
        label: `${student.name} (${student.studentCode})`,
      })),
    [students]
  );

  const initialStudentId = React.useMemo(() => {
    if (defaultStudentId && students.some((s) => s.id === defaultStudentId)) {
      return defaultStudentId;
    }
    return students[0]?.id ?? "";
  }, [defaultStudentId, students]);

  const getBatchesForStudent = React.useCallback(
    (studentId: string) => {
      const activeIds = new Set(
        memberships
          .filter((m) => m.studentId === studentId && m.status === "active")
          .map((m) => m.batchId)
      );
      const enrolled = activeBatches.filter((b) => activeIds.has(b.id));
      return enrolled.length > 0 ? enrolled : activeBatches;
    },
    [activeBatches, memberships]
  );

  const schema = React.useMemo(
    () =>
      createAddFeeSchema(
        students.map((s) => s.id),
        activeBatches.map((b) => b.id)
      ),
    [students, activeBatches]
  );

  const form = useForm<AddFeeFormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      studentId: initialStudentId,
      batchId: getBatchesForStudent(initialStudentId)[0]?.id ?? "",
      title: DEFAULT_TITLE,
      totalAmountText: "",
      dueDate: DEFAULT_DUE_DATE > SAMPLE_TODAY ? DEFAULT_DUE_DATE : SAMPLE_TODAY,
    },
  });

  const watchedStudentId = useWatch({
    control: form.control,
    name: "studentId",
  });
  const watchedAmountText = useWatch({
    control: form.control,
    name: "totalAmountText",
  });

  const studentBatches = React.useMemo(
    () => getBatchesForStudent(watchedStudentId ?? ""),
    [getBatchesForStudent, watchedStudentId]
  );

  const batchOptions = React.useMemo<FormSelectOption[]>(
    () =>
      studentBatches.map((batch) => ({
        value: batch.id,
        label: `${batch.code} · ${batch.name}`,
      })),
    [studentBatches]
  );

  React.useEffect(() => {
    const currentBatchId = form.getValues("batchId");
    if (!studentBatches.some((b) => b.id === currentBatchId)) {
      form.setValue("batchId", studentBatches[0]?.id ?? "", {
        shouldValidate: false,
      });
    }
  }, [form, studentBatches]);

  const parsedAmount = parseWholeRupees(watchedAmountText ?? "");

  const handleSubmit = form.handleSubmit((values) => {
    const totalAmount = parseWholeRupees(values.totalAmountText);
    if (totalAmount === null) {
      form.setError("totalAmountText", {
        message: "Enter a valid whole rupee amount.",
      });
      return;
    }

    const result = addFee({
      studentId: values.studentId,
      batchId: values.batchId,
      title: values.title,
      totalAmount,
      dueDate: values.dueDate,
    });

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    const student = students.find((s) => s.id === result.data.studentId);
    toast.success(
      `Added ${formatINR(totalAmount)} fee for ${student?.name ?? "student"}`
    );
    onCreated?.(result.data);
    onClose();
  });

  return (
    <form
      id="add-fee-form"
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4"
    >
      <Controller
        control={form.control}
        name="studentId"
        render={({ field, fieldState }) => (
          <FormSelect
            label="Student"
            required
            options={studentOptions}
            value={field.value}
            onValueChange={(next) => field.onChange(next ?? "")}
            placeholder="Select a student"
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={form.control}
        name="batchId"
        render={({ field, fieldState }) => (
          <FormSelect
            label="Batch"
            required
            options={batchOptions}
            value={field.value}
            onValueChange={(next) => field.onChange(next ?? "")}
            placeholder="Select a batch"
            hint={
              studentBatches.length === 1
                ? "Auto-selected from this student's active batch."
                : "Filtered to this student's active batches."
            }
            error={fieldState.error?.message}
          />
        )}
      />

      <FormInput
        label="Title or period"
        required
        placeholder="e.g. January 2027 Tuition"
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
              ? `Formatted: ${formatINR(parsedAmount)}`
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
          {parsedAmount !== null && parsedAmount > 0
            ? `Add ${formatINR(parsedAmount)} Fee`
            : "Add Fee"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Responsive Add Fee form: bottom sheet on phones, centered dialog on tablet/desktop.
 */
export function AddFeeSheet({
  open,
  onOpenChange,
  defaultStudentId,
  onCreated,
}: AddFeeSheetProps) {
  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Add Fee"
      description="Create an offline tuition fee entry for a student and track payments against it."
      size="md"
    >
      {open && (
        <AddFeeFormBody
          key={defaultStudentId ?? "default"}
          defaultStudentId={defaultStudentId}
          onClose={() => onOpenChange(false)}
          onCreated={onCreated}
        />
      )}
    </FormSheet>
  );
}
