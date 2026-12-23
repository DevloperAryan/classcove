"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { AuthIconInput, PasswordInput } from "@/components/auth/auth-inputs";
import { AuthPreviewNotice } from "@/components/auth/auth-preview-notice";
import { FormField } from "@/components/form-field";
import { FormSheet } from "@/components/form-sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  tutorForgotPasswordSchema,
  tutorRegisterSchema,
  tutorSignInSchema,
  type TutorForgotPasswordValues,
  type TutorRegisterValues,
  type TutorSignInValues,
} from "@/lib/schemas/auth";
import { cn } from "@/lib/utils";

type AuthMode = "signin" | "register";

export function TutorAuthForm() {
  const [mode, setMode] = React.useState<AuthMode>("signin");
  const [forgotOpen, setForgotOpen] = React.useState(false);

  const isRegister = mode === "register";

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode);
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6 py-2 lg:mx-0 lg:max-w-none lg:py-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-display-lg text-balance text-on-background">
          {isRegister ? "Create your office" : "Welcome back"}
        </h1>
        <p className="text-body-lg text-pretty text-on-surface-muted">
          {isRegister
            ? "Create your tutor account, then set up your coaching identity in the next step."
            : "Sign in to manage your batches, test ranks, and fee records."}
        </p>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 gap-1 rounded-full bg-surface-subtle p-1.5"
      >
        <button
          id="tutor-tab-signin"
          type="button"
          role="tab"
          aria-selected={!isRegister}
          aria-controls="tutor-panel-signin"
          onClick={() => handleModeChange("signin")}
          className={cn(
            "min-h-11 rounded-full px-4 text-label-lg transition-[color,background-color,box-shadow] duration-[var(--duration-state-change)] ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-subtle",
            !isRegister
              ? "bg-surface text-on-surface shadow-card"
              : "bg-transparent text-on-surface-muted hover:text-on-surface"
          )}
        >
          Sign in
        </button>
        <button
          id="tutor-tab-register"
          type="button"
          role="tab"
          aria-selected={isRegister}
          aria-controls="tutor-panel-register"
          onClick={() => handleModeChange("register")}
          className={cn(
            "min-h-11 rounded-full px-4 text-label-lg transition-[color,background-color,box-shadow] duration-[var(--duration-state-change)] ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-subtle",
            isRegister
              ? "bg-surface text-on-surface shadow-card"
              : "bg-transparent text-on-surface-muted hover:text-on-surface"
          )}
        >
          Create account
        </button>
      </div>

      {!isRegister ? (
        <div
          id="tutor-panel-signin"
          role="tabpanel"
          aria-labelledby="tutor-tab-signin"
        >
          <TutorSignInForm onForgotPassword={() => setForgotOpen(true)} />
        </div>
      ) : (
        <div
          id="tutor-panel-register"
          role="tabpanel"
          aria-labelledby="tutor-tab-register"
        >
          <TutorRegisterForm />
        </div>
      )}

      <ForgotPasswordSheet open={forgotOpen} onOpenChange={setForgotOpen} />
    </div>
  );
}

function TutorSignInForm({
  onForgotPassword,
}: {
  onForgotPassword: () => void;
}) {
  const [submittedEmail, setSubmittedEmail] = React.useState<string | null>(
    null
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TutorSignInValues>({
    resolver: zodResolver(tutorSignInSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = (values: TutorSignInValues) => {
    setSubmittedEmail(values.email);
  };

  if (submittedEmail) {
    return (
      <AuthPreviewNotice
        title="Sign-in details validated"
        description={`UI preview only — ${submittedEmail} passed validation. Authentication will be connected in a later step.`}
        actionLabel="Open Tutor Dashboard"
        actionHref="/tutor"
        onReset={() => setSubmittedEmail(null)}
      />
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <FormField
        id="tutor-signin-email"
        label="Email address"
        required
        error={errors.email?.message}
      >
        {(controlProps) => (
          <AuthIconInput
            {...controlProps}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="tutor@example.com"
            icon={<Mail />}
            {...register("email")}
          />
        )}
      </FormField>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="tutor-signin-password" className="gap-1">
            <span>Password</span>
            <span aria-hidden="true" className="text-status-unpaid">
              *
            </span>
          </Label>
          <button
            type="button"
            onClick={onForgotPassword}
            className="inline-flex min-h-11 items-center rounded-sm px-1 text-label-sm font-semibold text-link underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:min-h-8"
          >
            Forgot password?
          </button>
        </div>
        <PasswordInput
          id="tutor-signin-password"
          autoComplete="current-password"
          placeholder="Enter your password"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={
            errors.password ? "tutor-signin-password-error" : undefined
          }
          icon={<Lock />}
          {...register("password")}
        />
        {errors.password?.message && (
          <p
            id="tutor-signin-password-error"
            role="alert"
            className="text-label-sm font-medium text-status-unpaid"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Controller
          control={control}
          name="rememberMe"
          render={({ field }) => (
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 select-none">
              <Checkbox
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
                name={field.name}
              />
              <span className="text-body-md text-on-surface-muted">
                Keep me signed in
              </span>
            </label>
          )}
        />
        <span className="shrink-0 text-label-sm text-on-surface-muted">
          Tutor account
        </span>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="mt-1 w-full"
      >
        <span>Sign in</span>
        <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  );
}

function TutorRegisterForm() {
  const [submittedEmail, setSubmittedEmail] = React.useState<string | null>(
    null
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TutorRegisterValues>({
    resolver: zodResolver(tutorRegisterSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (values: TutorRegisterValues) => {
    setSubmittedEmail(values.email);
  };

  if (submittedEmail) {
    return (
      <AuthPreviewNotice
        title="Account details validated"
        description={`UI preview only — ${submittedEmail} passed validation. Next, tutors set up their coaching name, tutor name, and contact details.`}
        actionLabel="Continue to Office Setup"
        actionHref="/tutor/setup"
        onReset={() => setSubmittedEmail(null)}
      />
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <FormField
        id="tutor-register-email"
        label="Email address"
        required
        error={errors.email?.message}
      >
        {(controlProps) => (
          <AuthIconInput
            {...controlProps}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="tutor@example.com"
            icon={<Mail />}
            {...register("email")}
          />
        )}
      </FormField>

      <FormField
        id="tutor-register-password"
        label="Password"
        required
        hint="Use at least 8 characters."
        error={errors.password?.message}
      >
        {(controlProps) => (
          <PasswordInput
            {...controlProps}
            autoComplete="new-password"
            placeholder="Create a password"
            icon={<Lock />}
            {...register("password")}
          />
        )}
      </FormField>

      <FormField
        id="tutor-register-confirm"
        label="Confirm password"
        required
        error={errors.confirmPassword?.message}
      >
        {(controlProps) => (
          <PasswordInput
            {...controlProps}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            icon={<Lock />}
            {...register("confirmPassword")}
          />
        )}
      </FormField>

      <p className="text-label-sm text-on-surface-muted">
        You will add your coaching name and contact details on the next screen.
      </p>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="mt-1 w-full"
      >
        <span>Create account</span>
        <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  );
}

function ForgotPasswordSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [sentTo, setSentTo] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TutorForgotPasswordValues>({
    resolver: zodResolver(tutorForgotPasswordSchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSentTo(null);
      reset();
    }
    onOpenChange(nextOpen);
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={handleOpenChange}
      size="sm"
      title="Reset your password"
      description="Enter the email address for your tutor account. Reset emails will be sent once authentication is connected."
    >
      {sentTo ? (
        <AuthPreviewNotice
          title="Reset request validated"
          description={`UI preview only — a reset link for ${sentTo} will be sent once Supabase Auth is wired.`}
          onReset={() => setSentTo(null)}
        />
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit((values) => setSentTo(values.email))}
          className="flex flex-col gap-4 pb-1"
        >
          <FormField
            id="forgot-password-email"
            label="Email address"
            required
            error={errors.email?.message}
          >
            {(controlProps) => (
              <AuthIconInput
                {...controlProps}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="tutor@example.com"
                icon={<Mail />}
                {...register("email")}
              />
            )}
          </FormField>

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            Send reset link
          </Button>
        </form>
      )}
    </FormSheet>
  );
}
