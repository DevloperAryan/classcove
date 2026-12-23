"use client";

import * as React from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Lock, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { AuthIconInput, PasswordInput } from "@/components/auth/auth-inputs";
import { AuthPreviewNotice } from "@/components/auth/auth-preview-notice";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  normalizeIndianPhone,
  studentLoginSchema,
  type StudentLoginValues,
} from "@/lib/schemas/auth";

export function StudentLoginForm() {
  const [submittedPhone, setSubmittedPhone] = React.useState<string | null>(
    null
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudentLoginValues>({
    resolver: zodResolver(studentLoginSchema),
    mode: "onTouched",
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  const onSubmit = (values: StudentLoginValues) => {
    const digits = normalizeIndianPhone(values.phone);
    setSubmittedPhone(
      digits.length === 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-between gap-6 py-1 sm:justify-center lg:mx-0 lg:max-w-none lg:flex-none lg:py-6">
      <div className="flex flex-col gap-5">
        {/* Mobile hero illustration matching student_login_light/dark */}
        <div className="overflow-hidden rounded-2xl bg-pastel-mint p-3.5 lg:hidden">
          <div className="overflow-hidden rounded-xl bg-surface">
            <Image
              src="/images/student-auth-illustration.png"
              alt="Illustration of a student studying at a desk with a notebook and laptop"
              width={1376}
              height={768}
              preload
              className="aspect-[16/9] h-auto w-full object-cover dark:brightness-90 dark:contrast-95"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <h1 className="text-display-lg text-balance text-on-background">
            Welcome, Student!
          </h1>
          <p className="text-body-lg text-pretty text-on-surface-muted">
            Sign in to view your batches, test ranks, and ₹{"\u00A0"}fee
            receipts.
          </p>
        </div>
      </div>

      {/* Form anchored comfortably near the bottom on phones */}
      <div className="flex flex-col gap-4 pt-2 lg:pt-0">
        {submittedPhone ? (
          <AuthPreviewNotice
            title="Sign-in details validated"
            description={`UI preview only — mobile number +91 ${submittedPhone} passed validation. Student login will be connected later.`}
            actionLabel="Open Student Home"
            actionHref="/s"
            onReset={() => setSubmittedPhone(null)}
          />
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <FormField
              id="student-login-phone"
              label="Registered Phone"
              required
              error={errors.phone?.message}
            >
              {(controlProps) => (
                <AuthIconInput
                  {...controlProps}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+91 98201 11223"
                  className="tabular-nums"
                  icon={<Phone />}
                  {...register("phone")}
                />
              )}
            </FormField>

            <FormField
              id="student-login-password"
              label="Password"
              required
              error={errors.password?.message}
            >
              {(controlProps) => (
                <PasswordInput
                  {...controlProps}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  icon={<Lock />}
                  {...register("password")}
                />
              )}
            </FormField>

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="mt-1 w-full"
            >
              <span>Sign In</span>
              <ArrowRight aria-hidden="true" />
            </Button>
          </form>
        )}

        <p className="text-label-sm text-on-surface-muted">
          Your tutor creates your account and shares your phone number and
          password.
        </p>
      </div>
    </div>
  );
}
