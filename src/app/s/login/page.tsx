import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { StudentLoginForm } from "@/components/auth/student-login-form";

export default function StudentLoginPage() {
  const desktopAside = (
    <div className="flex w-full flex-col justify-between gap-6 rounded-2xl bg-pastel-mint p-6 text-on-pastel-mint xl:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="inline-flex items-center rounded-full bg-surface px-4 py-2 text-label-sm font-semibold text-on-surface">
          Student Portal · Read-only
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-pastel-lavender px-3.5 py-1.5 text-label-sm font-semibold text-on-pastel-lavender">
            Test Ranks
          </span>
          <span className="rounded-full bg-pastel-peach px-3.5 py-1.5 text-label-sm font-semibold text-on-pastel-peach">
            ₹{"\u00A0"}Receipts
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-surface p-2 shadow-card">
        <Image
          src="/images/student-auth-illustration.png"
          alt="Illustration of a student studying at a desk with a notebook and laptop"
          width={1376}
          height={768}
          preload
          className="aspect-[16/9] h-auto max-h-[380px] w-full rounded-lg object-cover dark:brightness-90 dark:contrast-95"
        />
      </div>

      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="max-w-sm">
          <h2 className="text-title-lg text-balance">
            Your batches, results, and fees in one place.
          </h2>
          <p className="mt-1 text-body-md opacity-85 text-pretty">
            Check test scores, class rank, announcements, and offline ₹{"\u00A0"}
            payment history anytime.
          </p>
        </div>

        <div className="inline-flex w-fit shrink-0 items-center gap-2.5 rounded-xl bg-surface px-4 py-3 text-on-surface shadow-card">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-full bg-surface-subtle text-on-surface"
          >
            <ShieldCheck className="size-4" />
          </span>
          <span className="text-label-sm font-semibold">
            Private to your account
          </span>
        </div>
      </div>
    </div>
  );

  const footer = (
    <p className="mx-auto w-full max-w-[440px] text-body-md text-on-surface-muted lg:mx-0 lg:max-w-none">
      Are you a tutor?{" "}
      <Link
        href="/tutor/login"
        prefetch={true}
        className="inline-flex min-h-11 items-center rounded-sm font-semibold text-link underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:min-h-0"
      >
        Switch to Tutor Sign In
      </Link>
    </p>
  );

  return (
    <AuthShell
      portalLabel="Student Portal"
      aside={desktopAside}
      footer={footer}
    >
      <StudentLoginForm />
    </AuthShell>
  );
}
