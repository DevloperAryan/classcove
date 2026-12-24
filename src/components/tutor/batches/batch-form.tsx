"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { BatchCard, type BatchAvatar } from "@/components/batch-card";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { FormField, FormInput } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatTimeRange,
  WEEKDAY_FULL_LABELS,
  WEEKDAY_SINGLE_LETTERS,
  WEEKDAYS_MON_FIRST,
  type WeekdayShort,
} from "@/lib/format";
import {
  createBatchIdFromCode,
  getBatchTone,
  sortWeekdays,
  type BatchRecord,
} from "@/lib/sample-data";
import {
  createBatchSchema,
  normalizeBatchCode,
  parseSubjectsInput,
  type BatchFormOutput,
  type BatchFormValues,
} from "@/lib/schemas/batch";
import type { BatchWriteInput } from "@/components/tutor/batches/batches-store";
import { cn } from "@/lib/utils";

export interface BatchFormProps {
  mode: "create" | "edit";
  initialBatch?: BatchRecord;
  existingCodes: readonly string[];
  formId?: string;
  showSubmitButton?: boolean;
  /** Shows the live BatchCard preview on tablet (below form) and desktop (right side rail). Hidden on phone. */
  showLivePreview?: boolean;
  previewStudentCount?: number;
  previewAvatars?: readonly BatchAvatar[];
  onSubmitValid: (data: BatchWriteInput) => void | Promise<void>;
  className?: string;
}

/**
 * Reusable Create/Edit Batch form validated with zod and react-hook-form.
 * Keeps strictly name, unique code, subjects, days, start time, and end time.
 * Card color is derived automatically from the batch ID (never picked in the form).
 */
export function BatchForm({
  mode,
  initialBatch,
  existingCodes,
  formId = "batch-form",
  showSubmitButton = true,
  showLivePreview = false,
  previewStudentCount,
  previewAvatars,
  onSubmitValid,
  className,
}: BatchFormProps) {
  const disallowedCodes = React.useMemo(() => {
    const currentCode = initialBatch
      ? normalizeBatchCode(initialBatch.code)
      : null;
    return existingCodes.filter(
      (code) => normalizeBatchCode(code) !== currentCode
    );
  }, [existingCodes, initialBatch]);

  const schema = React.useMemo(
    () => createBatchSchema(disallowedCodes),
    [disallowedCodes]
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BatchFormValues, unknown, BatchFormOutput>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: initialBatch?.name ?? "",
      code: initialBatch?.code ?? "",
      subjectsText: initialBatch ? initialBatch.subjects.join(", ") : "",
      days: initialBatch ? [...initialBatch.days] : ["Mon", "Wed", "Fri"],
      startTime: initialBatch?.startTime ?? "17:00",
      endTime: initialBatch?.endTime ?? "18:30",
    },
  });

  const watched = useWatch({ control });
  const parsedSubjects = React.useMemo(
    () => parseSubjectsInput(watched.subjectsText ?? ""),
    [watched.subjectsText]
  );

  const previewName = watched.name?.trim() || "Class 10 Mathematics";
  const previewCode = watched.code?.trim()
    ? normalizeBatchCode(watched.code)
    : "MATH10-A";
  const previewId = initialBatch?.id ?? createBatchIdFromCode(previewCode);
  const previewTone = getBatchTone(previewId);
  const previewDays = sortWeekdays(
    (watched.days as WeekdayShort[] | undefined) ?? []
  );
  const previewTimeRange = formatTimeRange(
    watched.startTime || "17:00",
    watched.endTime || "18:30"
  );
  const previewSchedule =
    previewDays.length > 0
      ? `${previewDays.join(", ")} · ${previewTimeRange}`
      : `Select class days · ${previewTimeRange}`;

  const onValid = async (values: BatchFormOutput) => {
    const subjects = parseSubjectsInput(values.subjectsText);
    await onSubmitValid({
      name: values.name,
      code: values.code,
      subjects,
      days: values.days,
      startTime: values.startTime,
      endTime: values.endTime,
    });
  };

  const onInvalid = () => {
    toast.error("Check the highlighted fields and try again.");
  };

  const fields = (
    <form
      id={formId}
      noValidate
      onSubmit={handleSubmit(onValid, onInvalid)}
      className={cn("flex flex-col gap-5", className)}
    >
      <FormInput
        label="Batch Name"
        required
        placeholder="e.g. Class 10 Mathematics"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />

      <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 min-[360px]:gap-3">
        <FormInput
          label="Batch Code"
          required
          placeholder="MATH10-A"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          hint="Must be unique"
          error={errors.code?.message}
          {...register("code")}
        />

        <div className="flex flex-col gap-2">
          <FormInput
            label="Subject(s)"
            required
            placeholder="Mathematics"
            autoComplete="off"
            hint="Comma separated"
            error={errors.subjectsText?.message}
            {...register("subjectsText")}
          />

          {parsedSubjects.length > 0 && (
            <div
              aria-label="Parsed subjects"
              className="flex flex-wrap gap-1.5"
            >
              {parsedSubjects.map((subject) => (
                <Chip key={subject} variant="batch" tone="subtle">
                  {subject}
                </Chip>
              ))}
            </div>
          )}
        </div>
      </div>

      <Controller
        name="days"
        control={control}
        render={({ field }) => {
          const selectedDays = (field.value as WeekdayShort[]) ?? [];
          const toggleDay = (day: WeekdayShort) => {
            const exists = selectedDays.includes(day);
            const next = exists
              ? selectedDays.filter((item) => item !== day)
              : sortWeekdays([...selectedDays, day]);
            field.onChange(next);
          };

          return (
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-label-lg font-semibold text-on-surface">
                  Class Days
                  <span aria-hidden="true" className="ml-1 text-status-unpaid">
                    *
                  </span>
                </span>
                <span className="text-label-sm text-on-surface-muted">
                  {selectedDays.length > 0
                    ? selectedDays.join(", ")
                    : "None selected"}
                </span>
              </div>

              <div
                role="group"
                aria-label="Class days"
                className="grid grid-cols-7 justify-items-center gap-0.5 sm:gap-2"
              >
                {WEEKDAYS_MON_FIRST.map((day) => {
                  const isSelected = selectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-label={WEEKDAY_FULL_LABELS[day]}
                      aria-pressed={isSelected}
                      onClick={() => toggleDay(day)}
                      className={cn(
                        "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-label-sm font-semibold transition-[color,background-color,border-color,transform] duration-[var(--duration-state-change)] ease-state-change outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.96]",
                        isSelected
                          ? "bg-primary text-on-primary shadow-card"
                          : "border border-outline/70 bg-surface text-on-surface-muted shadow-card hover:bg-surface-subtle hover:text-on-surface"
                      )}
                    >
                      {WEEKDAY_SINGLE_LETTERS[day]}
                    </button>
                  );
                })}
              </div>

              {errors.days?.message && (
                <p
                  role="alert"
                  className="text-label-sm font-medium text-status-unpaid"
                >
                  {errors.days.message}
                </p>
              )}
            </div>
          );
        }}
      />

      <div className="grid grid-cols-2 gap-3">
        <FormField
          label="Start Time"
          required
          error={errors.startTime?.message}
        >
          {(controlProps) => (
            <Input
              {...controlProps}
              type="time"
              required
              className="px-3 tabular-nums sm:px-4"
              {...register("startTime")}
            />
          )}
        </FormField>

        <FormField label="End Time" required error={errors.endTime?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              type="time"
              required
              className="px-3 tabular-nums sm:px-4"
              {...register("endTime")}
            />
          )}
        </FormField>
      </div>

      {showSubmitButton && (
        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting
              ? "Saving..."
              : mode === "edit"
                ? "Save Changes"
                : "Save Batch"}
          </Button>
        </div>
      )}
    </form>
  );

  if (!showLivePreview) {
    return fields;
  }

  return (
    <div className="grid grid-cols-12 items-start gap-6">
      <div className="col-span-12 lg:col-span-7">
        {/* Direct on background for mobile (matches Stitch screen), elevated card from md+ */}
        <div className="md:rounded-2xl md:border md:border-outline/60 md:bg-surface md:p-6 md:shadow-card">
          {fields}
        </div>
      </div>

      {/* Live BatchCard preview: hidden on phone, below form on tablet, side panel on desktop */}
      <aside
        aria-label="Live batch card preview"
        className="col-span-12 hidden flex-col gap-3 md:flex lg:sticky lg:top-7 lg:col-span-5"
      >
        <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
          <div className="flex flex-col gap-1">
            <p className="text-label-sm font-semibold uppercase tracking-wide text-on-surface-muted">
              Card Preview
            </p>
            <p className="text-body-md text-on-surface-muted">
              Color is assigned automatically from the batch ID so it stays consistent everywhere.
            </p>
          </div>

          <BatchCard
            code={previewCode}
            name={previewName}
            schedule={previewSchedule}
            studentCount={previewStudentCount ?? 0}
            tone={previewTone}
            avatars={previewAvatars}
            illustration={initialBatch?.illustration}
          />

          {parsedSubjects.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 text-label-sm text-on-surface-muted">
                Subjects:
              </span>
              {parsedSubjects.map((subject) => (
                <Chip key={subject} variant="batch" tone="subtle">
                  {subject}
                </Chip>
              ))}
            </div>
          )}
        </Card>
      </aside>
    </div>
  );
}
