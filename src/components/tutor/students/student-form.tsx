"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Check,
  KeyRound,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Card } from "@/components/card";
import { FormInput, FormTextarea } from "@/components/form-field";
import { StudentRow } from "@/components/student-row";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/format";
import { getBatchTone, type BatchRecord, type StudentRecord } from "@/lib/sample-data";
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
  STUDENT_ADDRESS_MAX,
  formatIndianPhoneDisplay,
  studentFormSchema,
  type StudentFormOutput,
  type StudentFormValues,
} from "@/lib/schemas/student";
import type { StudentWriteInput } from "@/components/tutor/students/students-store";
import { cn } from "@/lib/utils";

export interface StudentFormProps {
  mode: "create" | "edit";
  initialStudent?: StudentRecord;
  initialBatchIds?: readonly string[];
  batches: readonly BatchRecord[];
  previewStudentCode?: string;
  findStudentByPhone: (
    phone: string,
    excludeStudentId?: string
  ) => StudentRecord | null;
  formId?: string;
  showSubmitButton?: boolean;
  /** Shows a sticky live StudentRow preview card on desktop (`lg+`). */
  showLivePreview?: boolean;
  onSubmitValid: (
    input: StudentWriteInput,
    duplicateMatch: StudentRecord | null
  ) => void | Promise<void>;
  className?: string;
}

/**
 * Reusable Create / Edit Student form validated with zod and react-hook-form.
 * Supports local photo data-URL preview, duplicate phone warnings, and multi-batch selection.
 */
export function StudentForm({
  mode,
  initialStudent,
  initialBatchIds = [],
  batches,
  previewStudentCode = "CC-1019",
  findStudentByPhone,
  formId = "student-form",
  showSubmitButton = true,
  showLivePreview = false,
  onSubmitValid,
  className,
}: StudentFormProps) {
  const [photoDataUrl, setPhotoDataUrl] = React.useState<string | undefined>(
    initialStudent?.avatarUrl
  );
  const [photoName, setPhotoName] = React.useState<string | null>(null);
  const [photoError, setPhotoError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const activeBatches = React.useMemo(
    () => batches.filter((batch) => batch.isActive),
    [batches]
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues, unknown, StudentFormOutput>({
    resolver: zodResolver(studentFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: initialStudent?.name ?? "",
      phone: initialStudent?.phone ?? "",
      email: initialStudent?.email ?? "",
      address: initialStudent?.address ?? "",
      batchIds:
        initialBatchIds.length > 0
          ? [...initialBatchIds]
          : mode === "create" && activeBatches[0]
            ? [activeBatches[0].id]
            : [],
    },
  });

  const watched = useWatch({ control });
  const addressLength = watched.address?.length ?? 0;

  const duplicateMatch = React.useMemo(() => {
    const rawPhone = watched.phone ?? "";
    if (!rawPhone.trim()) return null;
    return findStudentByPhone(rawPhone, initialStudent?.id);
  }, [findStudentByPhone, initialStudent?.id, watched.phone]);

  const selectedBatchIds = React.useMemo(
    () => watched.batchIds ?? [],
    [watched.batchIds]
  );

  const selectedBatches = React.useMemo(
    () => activeBatches.filter((b) => selectedBatchIds.includes(b.id)),
    [activeBatches, selectedBatchIds]
  );

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (
      !ALLOWED_PHOTO_TYPES.includes(
        file.type as (typeof ALLOWED_PHOTO_TYPES)[number]
      )
    ) {
      setPhotoError("Choose a PNG, JPG, or WebP image file.");
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Image must be 2 MB or smaller.");
      return;
    }

    setPhotoError(null);
    setPhotoName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setPhotoError("Could not read that image file. Try another one.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoDataUrl(undefined);
    setPhotoName(null);
    setPhotoError(null);
  };

  const onValid = async (values: StudentFormOutput) => {
    await onSubmitValid(
      {
        name: values.name,
        phone: values.phone,
        email: values.email || undefined,
        address: values.address || undefined,
        avatarUrl: photoDataUrl,
        batchIds: values.batchIds,
      },
      duplicateMatch
    );
  };

  const onInvalid = () => {
    toast.error("Check the highlighted fields and try again.");
  };

  const previewName = watched.name?.trim() || "New Student";
  const previewPhone = watched.phone?.trim()
    ? formatIndianPhoneDisplay(watched.phone)
    : "+91 98XXX XXXXX";
  const previewMeta = `${initialStudent?.studentCode ?? previewStudentCode} · ${previewPhone}`;

  const fields = (
    <form
      id={formId}
      noValidate
      onSubmit={handleSubmit(onValid, onInvalid)}
      className={cn("flex flex-col gap-5", className)}
    >
      {/* Photo picker card */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3.5 rounded-lg border border-outline/60 bg-surface p-4 shadow-card sm:gap-4 dark:bg-surface-subtle/35">
          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pastel-lavender text-on-pastel-lavender sm:size-16">
            {photoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoDataUrl}
                alt="Student photo preview"
                className="size-full object-cover"
              />
            ) : watched.name?.trim() ? (
              <span className="text-title-md font-bold">
                {getInitials(watched.name)}
              </span>
            ) : (
              <User className="size-6 sm:size-7" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-label-lg font-semibold text-on-surface">
              Student Photo
            </p>
            <p className="text-label-sm leading-snug text-on-surface-muted">
              {photoName ? (
                <span className="block truncate">{photoName}</span>
              ) : (
                "PNG, JPG, WebP · max 2 MB"
              )}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handlePhotoChange}
              className="sr-only"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-11 px-4"
            >
              <Upload aria-hidden="true" />
              <span>{photoDataUrl ? "Change" : "Upload"}</span>
            </Button>
            {photoDataUrl && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove student photo"
                onClick={handleRemovePhoto}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>

        {photoError && (
          <p
            role="alert"
            className="text-label-sm font-medium text-status-unpaid"
          >
            {photoError}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput
          id={`${formId}-name`}
          label="Full Name"
          required
          autoComplete="name"
          placeholder="e.g. Neha Patel"
          error={errors.name?.message}
          {...register("name")}
        />

        <FormInput
          id={`${formId}-phone`}
          label="Phone Number"
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+91 98205 66778"
          className="tabular-nums"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>

      {duplicateMatch && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-lg bg-status-partial-bg px-4 py-3 text-status-partial"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1 text-body-md">
            <p className="font-semibold">
              Phone number already exists in your directory
            </p>
            <p className="text-label-sm leading-relaxed">
              {`${duplicateMatch.name} (${duplicateMatch.studentCode}) uses ${duplicateMatch.phone}. If this is a sibling sharing a parent's number, you can still save.`}
            </p>
            <div className="pt-0.5">
              <Link
                href={`/tutor/students/${duplicateMatch.id}`}
                prefetch={true}
                className="inline-flex min-h-11 items-center rounded-sm text-label-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-status-partial-bg"
              >
                {`Open ${duplicateMatch.name}'s profile`}
              </Link>
            </div>
          </div>
        </div>
      )}

      <FormInput
        id={`${formId}-email`}
        label="Email (Optional)"
        type="email"
        autoComplete="email"
        placeholder="student@example.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <FormTextarea
        id={`${formId}-address`}
        label="Address (Optional)"
        rows={2}
        maxLength={STUDENT_ADDRESS_MAX}
        placeholder="e.g. Kothrud, Pune"
        hint={`${addressLength}/${STUDENT_ADDRESS_MAX} characters`}
        className="resize-none"
        error={errors.address?.message}
        {...register("address")}
      />

      <Controller
        name="batchIds"
        control={control}
        render={({ field }) => {
          const currentIds = (field.value as string[]) ?? [];
          const toggleBatch = (batchId: string) => {
            const exists = currentIds.includes(batchId);
            const next = exists
              ? currentIds.filter((id) => id !== batchId)
              : [...currentIds, batchId];
            field.onChange(next);
          };

          return (
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-label-lg font-semibold text-on-surface">
                  Assign Batches
                  <span aria-hidden="true" className="ml-1 text-status-unpaid">
                    *
                  </span>
                </span>
                <span className="text-label-sm text-on-surface-muted tabular-nums">
                  {currentIds.length === 0
                    ? "Select 1 or more"
                    : `${currentIds.length} ${
                        currentIds.length === 1 ? "batch" : "batches"
                      } selected`}
                </span>
              </div>

              <div
                role="group"
                aria-label="Assign batches"
                className="flex flex-wrap gap-2"
              >
                {activeBatches.map((batch) => {
                  const isSelected = currentIds.includes(batch.id);
                  return (
                    <button
                      key={batch.id}
                      type="button"
                      aria-pressed={isSelected}
                      title={batch.name}
                      onClick={() => toggleBatch(batch.id)}
                      className={cn(
                        "inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-label-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,opacity,transform] duration-[var(--duration-state-change)] ease-state-change outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]",
                        isSelected
                          ? "bg-primary text-on-primary shadow-card"
                          : "border border-outline/60 bg-surface text-on-surface shadow-card hover:bg-surface-subtle"
                      )}
                    >
                      <span>{batch.code}</span>
                      {isSelected && (
                        <Check className="size-3.5" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedBatches.length > 0 && (
                <p className="text-label-sm text-on-surface-muted">
                  {selectedBatches.map((b) => b.name).join(" · ")}
                </p>
              )}

              {mode === "edit" && (
                <p className="text-label-sm text-on-surface-muted">
                  Unchecking a batch moves it to Past Batches so history is preserved.
                </p>
              )}

              {errors.batchIds?.message && (
                <p
                  role="alert"
                  className="text-label-sm font-medium text-status-unpaid"
                >
                  {errors.batchIds.message}
                </p>
              )}
            </div>
          );
        }}
      />

      {/* Info callout replacing SMS invite toggle (SMS is not in V1) */}
      {mode === "create" && (
        <div className="flex items-start gap-3 rounded-lg border border-outline/60 bg-surface p-4 shadow-card dark:bg-surface-subtle/35">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-pastel-mint text-on-pastel-mint"
          >
            <KeyRound className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-label-lg font-semibold text-on-surface">
              Student Login Details
            </p>
            <p className="mt-0.5 text-label-sm text-on-surface-muted">
              A sample phone login and temporary password will be shown once right after you save. Share them manually with the student.
            </p>
          </div>
        </div>
      )}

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
                : "Save Student"}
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
      <div className="col-span-12 xl:col-span-7">
        {/* Mobile fields sit directly on background; elevated card from md+ */}
        <div className="md:rounded-2xl md:border md:border-outline/60 md:bg-surface md:p-6 md:shadow-card">
          {fields}
        </div>
      </div>

      {/* Live preview panel on tablet/laptop (below form) and wide desktop (right rail) */}
      <aside
        aria-label="Live student directory preview"
        className="col-span-12 hidden flex-col gap-4 md:flex xl:sticky xl:top-7 xl:col-span-5"
      >
        <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
          <div className="flex flex-col gap-1">
            <p className="text-label-sm font-semibold uppercase tracking-wide text-on-surface-muted">
              Directory Preview
            </p>
            <p className="text-body-md text-on-surface-muted">
              Even across multiple batches, this student appears once with all assigned batch tags.
            </p>
          </div>

          <StudentRow
            name={previewName}
            initials={getInitials(previewName)}
            avatarSrc={photoDataUrl}
            meta={previewMeta}
            batches={selectedBatches.map((batch) => ({
              label: batch.code,
              tone: getBatchTone(batch.id),
            }))}
            feeStatus="unset"
            className="border border-outline/60 bg-background/60 shadow-none"
          />

          <div className="flex flex-col gap-2 rounded-xl bg-surface-subtle/70 p-4 text-body-md">
            <p className="text-label-sm font-semibold text-on-surface">
              After you save
            </p>
            <ul className="flex flex-col gap-1.5 text-label-sm text-on-surface-muted">
              <li>
                • Assigned Student ID:{" "}
                <span className="font-semibold text-on-surface tabular-nums">
                  {previewStudentCode}
                </span>
              </li>
              <li>• Enrolled in all selected batches immediately</li>
              <li>• Sample login credentials displayed once</li>
              <li>• Preview only — changes stay in memory</li>
            </ul>
          </div>
        </Card>
      </aside>
    </div>
  );
}
