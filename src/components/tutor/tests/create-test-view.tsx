"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Calendar, ClipboardPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import {
  FormInput,
  FormSelect,
  FormTextarea,
  type FormSelectOption,
} from "@/components/form-field";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import { CreateTestSkeleton } from "@/components/tutor/tests/tests-skeletons";
import { useTestsDemo } from "@/components/tutor/tests/tests-store";
import { Button } from "@/components/ui/button";
import { formatDateFull, formatDateShort } from "@/lib/format";
import {
  SAMPLE_TODAY,
  getActiveBatchStudents,
  getBatchTone,
} from "@/lib/sample-data";
import {
  createTestFormSchema,
  type CreateTestFormOutput,
  type CreateTestFormValues,
} from "@/lib/schemas/test";

/**
 * Create Test screen (`/tutor/tests/new`).
 * Matches the mobile Create New Test card rhythm and adds a self-designed
 * live pastel preview card on desktop (1024px+).
 */
export function CreateTestView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");
  const batchParam = searchParams.get("batch");

  const { batches, memberships, students, createTest } = useTestsDemo();

  const activeBatches = React.useMemo(
    () => batches.filter((batch) => batch.isActive),
    [batches]
  );

  const defaultBatch = React.useMemo(() => {
    if (batchParam) {
      const matched = activeBatches.find((batch) => batch.id === batchParam);
      if (matched) return matched;
    }
    return activeBatches[0];
  }, [activeBatches, batchParam]);

  const batchOptions = React.useMemo<FormSelectOption[]>(
    () =>
      activeBatches.map((batch) => ({
        value: batch.id,
        label: `${batch.code} · ${batch.name}`,
      })),
    [activeBatches]
  );

  const schema = React.useMemo(
    () => createTestFormSchema(activeBatches.map((batch) => batch.id)),
    [activeBatches]
  );

  const {
    control,
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<CreateTestFormValues, unknown, CreateTestFormOutput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      batchId: defaultBatch?.id ?? "",
      subject:
        defaultBatch && defaultBatch.subjects.length > 1
          ? defaultBatch.name.includes("Science")
            ? "Science"
            : defaultBatch.subjects[0] ?? ""
          : defaultBatch?.subjects[0] ?? "",
      maxMarksText: "50",
      date: SAMPLE_TODAY,
      topic: "",
    },
  });

  // Track last auto-filled subject so manual edits aren't overwritten unexpectedly
  const lastAutoSubjectRef = React.useRef<string>(getValues("subject"));

  const watchedName = useWatch({ control, name: "name" });
  const watchedBatchId = useWatch({ control, name: "batchId" });
  const watchedSubject = useWatch({ control, name: "subject" });
  const watchedMaxMarks = useWatch({ control, name: "maxMarksText" });
  const watchedDate = useWatch({ control, name: "date" });
  const watchedTopic = useWatch({ control, name: "topic" });

  const selectedBatch = React.useMemo(
    () => activeBatches.find((batch) => batch.id === watchedBatchId),
    [activeBatches, watchedBatchId]
  );

  const selectedBatchStudentCount = React.useMemo(
    () =>
      selectedBatch
        ? getActiveBatchStudents(selectedBatch.id, memberships, students).length
        : 0,
    [memberships, selectedBatch, students]
  );

  const subjectSuggestions = React.useMemo(() => {
    if (!selectedBatch) return [];
    const suggestions = [...selectedBatch.subjects];
    if (
      selectedBatch.subjects.length > 1 &&
      selectedBatch.name.toLowerCase().includes("science") &&
      !suggestions.some((s) => s.toLowerCase() === "science")
    ) {
      suggestions.unshift("Science");
    }
    return suggestions;
  }, [selectedBatch]);

  const handleBatchChange = (nextBatchId: string) => {
    setValue("batchId", nextBatchId, { shouldValidate: true, shouldDirty: true });
    const nextBatch = activeBatches.find((batch) => batch.id === nextBatchId);
    if (!nextBatch) return;

    const currentSubject = getValues("subject").trim();
    if (!currentSubject || currentSubject === lastAutoSubjectRef.current) {
      const nextDefault =
        nextBatch.subjects.length > 1 &&
        nextBatch.name.toLowerCase().includes("science")
          ? "Science"
          : nextBatch.subjects[0] ?? "";
      lastAutoSubjectRef.current = nextDefault;
      setValue("subject", nextDefault, { shouldValidate: true });
    }
  };

  const onSubmit = (values: CreateTestFormOutput) => {
    const created = createTest({
      name: values.name,
      batchId: values.batchId,
      subject: values.subject,
      maxMarks: Number(values.maxMarksText),
      date: values.date,
      topic: values.topic || undefined,
    });

    const batchCode =
      activeBatches.find((batch) => batch.id === created.batchId)?.code ?? "";

    toast.success("Test created", {
      description: `${created.name}${batchCode ? ` · ${batchCode}` : ""} · Max ${created.maxMarks} marks`,
      action: {
        label: "Enter Marks",
        onClick: () => router.push(`/tutor/tests/${created.id}/marks`),
      },
    });

    router.push(`/tutor/tests/${created.id}`);
  };

  if (stateParam === "loading") {
    return <CreateTestSkeleton />;
  }

  if (activeBatches.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          backHref="/tutor/tests"
          eyebrow="Tests & Marks"
          title="Create Test"
          subtitle="Create a batch first before scheduling a test."
        />
        <EmptyState
          icon={<ClipboardPlus className="size-6" />}
          tone="mustard"
          title="No active batches yet"
          description="Tests belong to a batch. Create your first batch to schedule tests and enter marks."
          action={{
            label: "Create Batch",
            href: "/tutor/batches/new",
          }}
        />
      </div>
    );
  }

  const previewTone = selectedBatch ? getBatchTone(selectedBatch.id) : "mint";
  const previewProgressTone = previewTone === "mustard" ? "mustard" : "mint";
  const previewTitle = watchedName.trim() || "Trigonometry Quiz";
  const previewMax = /^\d+$/.test(watchedMaxMarks.trim())
    ? watchedMaxMarks.trim()
    : "50";
  const previewDate = watchedDate || SAMPLE_TODAY;

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeader
        backHref="/tutor/tests"
        backLabel="Back to tests"
        eyebrow="Tests & Marks"
        title="Create Test"
        subtitle="Set the test name, batch, subject, maximum marks, and date."
      />

      <div className="grid grid-cols-12 gap-6 lg:items-start">
        {/* Form card (single column on phone, 7 cols on desktop) */}
        <Card
          variant="elevated"
          className="col-span-12 rounded-2xl p-5 py-5 md:p-6 lg:col-span-7"
        >
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
          >
            <FormInput
              label="Test Name"
              required
              autoComplete="off"
              placeholder="e.g. Trigonometry Quiz"
              error={errors.name?.message}
              {...register("name")}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <Controller
                control={control}
                name="batchId"
                render={({ field }) => (
                  <FormSelect
                    label="Batch"
                    required
                    options={batchOptions}
                    value={field.value}
                    onValueChange={(next) => handleBatchChange(next ?? "")}
                    placeholder="Select batch"
                    error={errors.batchId?.message}
                    className="sm:col-span-7"
                    triggerClassName="w-full min-w-0 *:data-[slot=select-value]:block *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate"
                    hint={
                      selectedBatch
                        ? `${selectedBatchStudentCount} active ${selectedBatchStudentCount === 1 ? "student" : "students"}`
                        : undefined
                    }
                  />
                )}
              />

              <FormInput
                label="Subject"
                required
                autoComplete="off"
                placeholder="e.g. Mathematics"
                error={errors.subject?.message}
                containerClassName="sm:col-span-5"
                {...register("subject")}
              />
            </div>

            {subjectSuggestions.length > 1 && (
              <div className="-mt-2 flex flex-wrap items-center gap-2">
                <span className="text-label-sm text-on-surface-muted">
                  Quick subject:
                </span>
                {subjectSuggestions.map((subjectOption) => (
                  <Chip
                    key={subjectOption}
                    active={
                      watchedSubject.trim().toLowerCase() ===
                      subjectOption.toLowerCase()
                    }
                    onClick={() =>
                      setValue("subject", subjectOption, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    className="min-h-9 px-3 py-1"
                  >
                    {subjectOption}
                  </Chip>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Maximum Marks"
                required
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="50"
                hint="Whole number from 1 to 1000"
                error={errors.maxMarksText?.message}
                className="tabular-nums"
                {...register("maxMarksText")}
              />

              <FormInput
                label="Test Date"
                required
                type="date"
                error={errors.date?.message}
                className="tabular-nums [color-scheme:light] dark:[color-scheme:dark]"
                {...register("date")}
              />
            </div>

            <FormTextarea
              label="Topic (Optional)"
              rows={3}
              placeholder="e.g. Trigonometric ratios, identities, and heights & distances"
              hint="Helps students know what to revise."
              error={errors.topic?.message}
              {...register("topic")}
            />

            <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href="/tutor/tests" prefetch={true} />}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="default"
                size="lg"
                disabled={isSubmitting}
                className="w-full sm:w-auto sm:min-w-44"
              >
                <ClipboardPlus aria-hidden="true" />
                <span>{isSubmitting ? "Creating..." : "Create Test"}</span>
              </Button>
            </div>
          </form>
        </Card>

        {/* Self-designed desktop live preview rail */}
        <aside className="col-span-12 hidden lg:sticky lg:top-6 lg:col-span-5 lg:block">
          <Card
            variant="elevated"
            className="gap-4 rounded-2xl p-5 py-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-label-sm font-semibold text-on-surface-muted">
                Live Preview
              </span>
              {selectedBatch && (
                <Chip variant="batch" tone={previewTone}>
                  {selectedBatch.code}
                </Chip>
              )}
            </div>

            <Card
              variant="pastel"
              tone={previewTone}
              className="gap-4 rounded-2xl p-5 py-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-label-sm opacity-85 tabular-nums">
                    {`${selectedBatch?.code ?? "BATCH"} · ${previewMax} Marks`}
                  </span>
                  <h2 className="text-title-lg font-bold leading-snug">
                    {previewTitle}
                  </h2>
                </div>
                <span className="shrink-0 rounded-full bg-surface/80 px-2.5 py-1 text-label-sm font-semibold text-on-surface tabular-nums dark:bg-surface/65">
                  {formatDateShort(previewDate)}
                </span>
              </div>

              <p className="text-body-md opacity-85">
                {watchedTopic.trim()
                  ? `${watchedSubject.trim() || "Subject"} · ${watchedTopic.trim()}`
                  : watchedSubject.trim() || "Subject"}
              </p>

              <ProgressBar
                value={0}
                max={Math.max(1, selectedBatchStudentCount)}
                tone={previewProgressTone}
                trackTone="frosted"
                size="sm"
                label="Upcoming"
                valueText={`0/${selectedBatchStudentCount} Graded`}
                ariaLabel="Preview grading progress"
              />
            </Card>

            <dl className="flex flex-col gap-2.5 border-t border-outline/60 pt-4 text-body-md">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-on-surface-muted">
                  <Calendar className="size-4" aria-hidden="true" />
                  <span>Date</span>
                </dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {formatDateFull(previewDate)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-on-surface-muted">
                  <Users className="size-4" aria-hidden="true" />
                  <span>Students</span>
                </dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {selectedBatchStudentCount}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-on-surface-muted">Max Marks</dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {previewMax}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-on-surface-muted">Subject</dt>
                <dd className="truncate font-semibold text-on-surface">
                  {watchedSubject.trim() || "—"}
                </dd>
              </div>
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}
