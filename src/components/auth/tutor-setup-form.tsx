"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Building2,
  Check,
  HelpCircle,
  Phone,
  Trash2,
  Upload,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { AuthPreviewNotice } from "@/components/auth/auth-preview-notice";
import { AuthShell } from "@/components/auth/auth-shell";
import { FormInput, FormTextarea } from "@/components/form-field";
import { FormSheet } from "@/components/form-sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
  SHORT_DESCRIPTION_MAX,
  tutorSetupSchema,
  type TutorSetupValues,
} from "@/lib/schemas/auth";

export function TutorSetupForm() {
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [submitted, setSubmitted] = React.useState<TutorSetupValues | null>(
    null
  );
  const [photoPreviewUrl, setPhotoPreviewUrl] = React.useState<string | null>(
    null
  );
  const [photoName, setPhotoName] = React.useState<string | null>(null);
  const [photoError, setPhotoError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TutorSetupValues>({
    resolver: zodResolver(tutorSetupSchema),
    mode: "onTouched",
    defaultValues: {
      coachingName: "",
      tutorName: "",
      contactNumber: "",
      shortDescription: "",
    },
  });

  const watchedValues = useWatch({ control });
  const descriptionLength = watchedValues.shortDescription?.length ?? 0;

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
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setPhotoPreviewUrl(null);
    setPhotoName(null);
    setPhotoError(null);
  };

  const topBar = (
    <header className="flex items-center justify-between gap-3">
      <Button
        variant="surface"
        size="icon"
        aria-label="Go back to tutor sign in"
        nativeButton={false}
        render={<Link href="/tutor/login" prefetch={true} />}
      >
        <ArrowLeft aria-hidden="true" />
      </Button>
      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle variant="icon" />
        <Button
          type="button"
          variant="surface"
          size="icon"
          aria-label="Setup help"
          onClick={() => setHelpOpen(true)}
        >
          <HelpCircle aria-hidden="true" />
        </Button>
      </div>
    </header>
  );

  const previewAside = (
    <div className="flex w-full flex-col justify-between gap-6 rounded-2xl bg-pastel-mint p-6 text-on-pastel-mint xl:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-surface px-3.5 py-1.5 text-label-sm font-semibold text-on-surface">
          Student Home Preview
        </span>
        <span className="text-label-sm opacity-80">Updates live</span>
      </div>

      {/* Live coaching identity card preview */}
      <div className="flex flex-col gap-4 rounded-xl bg-surface p-5 text-on-surface shadow-card">
        <div className="flex items-center gap-3.5">
          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pastel-mint text-on-pastel-mint">
            {photoPreviewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoPreviewUrl}
                alt="Coaching photo preview"
                className="size-full object-cover"
              />
            ) : (
              <Building2 className="size-6" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={
                watchedValues.coachingName?.trim()
                  ? "truncate text-title-md text-on-surface"
                  : "truncate text-title-md text-on-surface-muted"
              }
            >
              {watchedValues.coachingName?.trim() || "Your Coaching Name"}
            </p>
            <p
              className={
                watchedValues.tutorName?.trim()
                  ? "truncate text-body-md text-on-surface"
                  : "truncate text-body-md text-on-surface-muted"
              }
            >
              {watchedValues.tutorName?.trim() || "Tutor Name"}
            </p>
          </div>
        </div>

        <p className="text-body-md text-on-surface-muted">
          {watchedValues.shortDescription?.trim() ||
            "Add a short note about the classes and subjects you teach."}
        </p>

        <div className="flex items-center gap-2 rounded-md bg-surface-subtle px-3.5 py-2.5 text-body-md">
          <Phone
            className="size-4 shrink-0 text-on-surface-muted"
            aria-hidden="true"
          />
          <span
            className={
              watchedValues.contactNumber?.trim()
                ? "truncate tabular-nums text-on-surface"
                : "truncate tabular-nums text-on-surface-muted"
            }
          >
            {watchedValues.contactNumber?.trim() || "+91 XXXXX XXXXX"}
          </span>
        </div>
      </div>

      {/* Onboarding steps */}
      <div className="flex flex-col gap-2.5">
        <p className="text-label-lg">Getting started</p>
        <ol className="flex flex-col gap-2 text-body-md">
          <li className="flex items-center gap-2.5">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-surface text-label-sm font-semibold text-on-surface">
              1
            </span>
            <span className="font-semibold">Set your coaching identity</span>
          </li>
          <li className="flex items-center gap-2.5 opacity-80">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-surface/65 text-label-sm font-semibold text-on-surface">
              2
            </span>
            <span>Create your first batch</span>
          </li>
          <li className="flex items-center gap-2.5 opacity-80">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-surface/65 text-label-sm font-semibold text-on-surface">
              3
            </span>
            <span>Add students &amp; share logins</span>
          </li>
        </ol>
      </div>
    </div>
  );

  return (
    <AuthShell split="setup" topBar={topBar} aside={previewAside}>
      <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col gap-6 pt-1 lg:mx-0 lg:max-w-none lg:flex-none lg:py-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-headline-lg text-balance text-on-background">
            Set Up Your Office
          </h1>
          <p className="text-body-md text-on-surface-muted">
            Students will see this coaching identity on their home screen.
          </p>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-4">
            <AuthPreviewNotice
              title="Coaching office details validated"
              description={`UI preview only — "${submitted.coachingName}" by ${submitted.tutorName} passed validation. Saving to the database will be connected later.`}
              actionLabel="Go to Tutor Dashboard"
              actionHref="/tutor"
              onReset={() => setSubmitted(null)}
            />
            <p className="flex items-center gap-2 text-label-sm text-on-surface-muted">
              <Check className="size-4 text-on-surface" aria-hidden="true" />
              <span>You can update these details anytime in Settings.</span>
            </p>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit((values) => setSubmitted(values))}
            className="flex flex-1 flex-col gap-4"
          >
            {/* Coaching photo picker card */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3.5 rounded-lg border border-outline/60 bg-surface p-4 shadow-card sm:gap-4 dark:bg-surface-subtle/40">
                <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pastel-mint text-on-pastel-mint sm:size-16">
                  {photoPreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoPreviewUrl}
                      alt="Selected coaching photo"
                      className="size-full object-cover"
                    />
                  ) : (
                    <Building2 className="size-6 sm:size-7" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-title-md text-on-surface">
                    Coaching Photo
                  </h2>
                  <p className="text-label-sm leading-snug text-on-surface-muted">
                    {photoName ? (
                      <span className="block truncate">{photoName}</span>
                    ) : (
                      "PNG, JPG or WebP (max 2 MB)"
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
                    <span>{photoPreviewUrl ? "Change" : "Upload"}</span>
                  </Button>
                  {photoPreviewUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove coaching photo"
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

            <FormInput
              id="setup-coaching-name"
              label="Coaching Name"
              required
              autoComplete="organization"
              placeholder="e.g. Sharma Maths Academy"
              error={errors.coachingName?.message}
              {...register("coachingName")}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                id="setup-tutor-name"
                label="Tutor Name"
                required
                autoComplete="name"
                placeholder="e.g. Rajesh Kulkarni"
                error={errors.tutorName?.message}
                {...register("tutorName")}
              />

              <FormInput
                id="setup-contact-number"
                label="Contact Number"
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98204 51230"
                className="tabular-nums"
                error={errors.contactNumber?.message}
                {...register("contactNumber")}
              />
            </div>

            <FormTextarea
              id="setup-short-description"
              label="Short Description"
              rows={3}
              maxLength={SHORT_DESCRIPTION_MAX}
              placeholder="Class 9–12 Mathematics & Physics coaching in Pune."
              hint={`Optional · ${descriptionLength}/${SHORT_DESCRIPTION_MAX} characters`}
              className="resize-none"
              error={errors.shortDescription?.message}
              {...register("shortDescription")}
            />

            <div className="mt-auto pt-4 sm:mt-2">
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full"
              >
                Create Coaching Office
              </Button>
            </div>
          </form>
        )}
      </div>

      <FormSheet
        open={helpOpen}
        onOpenChange={setHelpOpen}
        size="sm"
        title="About your coaching identity"
        description="Only you can edit these details. Students see your coaching name, tutor name, photo, contact number, and short description on their home screen."
        footer={
          <Button
            type="button"
            className="w-full"
            onClick={() => setHelpOpen(false)}
          >
            Got it
          </Button>
        }
      >
        <ul className="flex flex-col gap-2.5 text-body-md text-on-surface-muted">
          <li>• Use a name your students already recognize.</li>
          <li>
            • Your contact number helps students reach you about timings or fees.
          </li>
          <li>• Coaching photo and short description are optional.</li>
          <li>• Photo uploads are previewed locally until storage is wired.</li>
        </ul>
      </FormSheet>
    </AuthShell>
  );
}
