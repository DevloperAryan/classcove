"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { Button } from "@/components/ui/button";
import { getBatchTone } from "@/lib/sample-data";
import type { AddStudentResult } from "@/components/tutor/students/students-store";

export interface StudentCredentialsCardProps {
  result: AddStudentResult;
  coachingName: string;
  hadDuplicatePhone?: boolean;
  onAddAnother: () => void;
}

/**
 * One-time post-save credentials screen showing sample phone and temporary password.
 * Passwords are never persisted to the directory or profile store.
 */
export function StudentCredentialsCard({
  result,
  coachingName,
  hadDuplicatePhone = false,
  onAddAnother,
}: StudentCredentialsCardProps) {
  const [showPassword, setShowPassword] = React.useState(true);
  const [copiedField, setCopiedField] = React.useState<
    "phone" | "password" | "all" | null
  >(null);

  const { student, generatedPassword, assignedBatches } = result;

  const copyText = async (
    value: string,
    field: "phone" | "password" | "all",
    label: string
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`Copied ${label}`);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 2000);
    } catch {
      toast.error("Could not copy automatically. Please select and copy the text.");
    }
  };

  const fullSnippet = `${coachingName} — Student Login\nStudent: ${student.name} (${student.studentCode})\nPhone: ${student.phone}\nPassword: ${generatedPassword}`;

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <Card
        variant="pastel"
        tone="mint"
        className="gap-3 rounded-2xl p-5 py-5 md:p-6"
      >
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-surface text-status-paid shadow-card"
          >
            <CheckCircle2 className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-title-lg font-bold">Student Added</h2>
            <p className="mt-1 text-body-md opacity-90">
              <span className="font-semibold">{student.name}</span>{" "}
              <span className="tabular-nums">({student.studentCode})</span> is now enrolled in{" "}
              {assignedBatches.length === 1
                ? "1 batch."
                : `${assignedBatches.length} batches.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {assignedBatches.map((batch) => (
            <Chip
              key={batch.id}
              variant="batch"
              tone={getBatchTone(batch.id)}
              className="bg-surface/90 text-on-surface dark:bg-surface/85"
            >
              {batch.code}
            </Chip>
          ))}
        </div>
      </Card>

      <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-title-md font-semibold text-on-surface">
              Sample Login Details
            </h3>
            <p className="text-label-sm text-on-surface-muted">
              Students sign in with their registered phone and password.
            </p>
          </div>
          <span className="rounded-full bg-status-partial-bg px-3 py-1 text-label-sm font-semibold text-status-partial">
            Shown once
          </span>
        </div>

        {/* Phone row */}
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle/70 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-label-sm text-on-surface-muted">
              Registered Phone
            </p>
            <p className="mt-0.5 truncate text-body-lg font-semibold text-on-surface tabular-nums select-all">
              {student.phone}
            </p>
          </div>
          <Button
            type="button"
            variant="surface"
            size="icon"
            aria-label="Copy phone number"
            onClick={() => copyText(student.phone, "phone", "phone number")}
          >
            {copiedField === "phone" ? (
              <Check className="size-4 text-status-paid" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>

        {/* Password row */}
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle/70 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-label-sm text-on-surface-muted">
              Sample Password
            </p>
            <p className="mt-0.5 truncate font-mono text-body-lg font-semibold tracking-wider text-on-surface select-all">
              {showPassword ? generatedPassword : "••••••••••••"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="surface"
              size="icon"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </Button>
            <Button
              type="button"
              variant="surface"
              size="icon"
              aria-label="Copy sample password"
              onClick={() =>
                copyText(generatedPassword, "password", "sample password")
              }
            >
              {copiedField === "password" ? (
                <Check className="size-4 text-status-paid" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={() => copyText(fullSnippet, "all", "login details")}
          className="w-full"
        >
          {copiedField === "all" ? (
            <>
              <Check className="size-4 text-status-paid" aria-hidden="true" />
              <span>Copied Login Details</span>
            </>
          ) : (
            <>
              <Copy className="size-4" aria-hidden="true" />
              <span>Copy Login Details</span>
            </>
          )}
        </Button>

        <div className="flex items-start gap-2.5 rounded-xl bg-status-partial-bg px-4 py-3 text-status-partial">
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p className="text-label-sm leading-relaxed">
            Copy these details now — once you leave this screen, the sample password will not be shown again.{" "}
            <span className="font-semibold">UI preview only:</span> no SMS or Supabase account was created.
            {hadDuplicatePhone
              ? " Note: another student profile also uses this phone number."
              : ""}
          </p>
        </div>
      </Card>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href={`/tutor/students/${student.id}`} prefetch={true} />}
          className="flex-1"
        >
          View Student Profile
        </Button>
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<Link href="/tutor/students" prefetch={true} />}
          className="flex-1"
        >
          Back to Students
        </Button>
      </div>

      <Button
        type="button"
        variant="ghost"
        onClick={onAddAnother}
        className="mx-auto text-link"
      >
        <UserPlus className="size-4" aria-hidden="true" />
        <span>Add Another Student</span>
      </Button>
    </div>
  );
}
