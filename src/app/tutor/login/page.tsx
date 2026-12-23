import Image from "next/image";
import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { TutorAuthForm } from "@/components/auth/tutor-auth-form";

export default function TutorLoginPage() {
  const desktopAside = (
    <div className="flex w-full flex-col justify-between gap-6 rounded-2xl bg-pastel-lavender p-6 text-on-pastel-lavender xl:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="inline-flex items-center rounded-full bg-surface px-4 py-2 text-label-sm font-semibold text-on-surface">
          Private coaching workspace
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-pastel-mustard px-3.5 py-1.5 text-label-sm font-semibold text-on-pastel-mustard">
            Batches &amp; Tests
          </span>
          <span className="rounded-full bg-pastel-mint px-3.5 py-1.5 text-label-sm font-semibold text-on-pastel-mint">
            ₹{"\u00A0"}Fee Ledger
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-surface p-2 shadow-card">
        <Image
          src="/images/tutor-auth-illustration.png"
          alt="Illustration of a tutor and two students studying around a table"
          width={1200}
          height={896}
          preload
          className="aspect-[4/3] h-auto max-h-[380px] w-full rounded-lg object-cover dark:brightness-90 dark:contrast-95"
        />
      </div>

      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="max-w-sm">
          <h2 className="text-title-lg text-balance">
            Calm, organized tuition management.
          </h2>
          <p className="mt-1 text-body-md opacity-85 text-pretty">
            Manage batches, publish test ranks, and track offline ₹{"\u00A0"}
            fees in one friendly workspace.
          </p>
        </div>

        <div className="inline-flex w-fit shrink-0 items-center gap-2.5 rounded-xl bg-surface px-4 py-3 text-on-surface shadow-card">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-full bg-surface-subtle text-on-surface"
          >
            <BookOpenCheck className="size-4" />
          </span>
          <span className="text-label-sm font-semibold">
            Tutor &amp; Student Portals
          </span>
        </div>
      </div>
    </div>
  );

  const footer = (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-4 lg:mx-0 lg:max-w-none">
      {/* Compact pastel summary strip for phones/tablets */}
      <div className="flex flex-col gap-2 rounded-xl bg-pastel-lavender p-4 text-on-pastel-lavender lg:hidden">
        <p className="text-label-lg">One calm workspace for your coaching</p>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-surface px-3 py-1 text-label-sm font-semibold text-on-surface">
            Batches
          </span>
          <span className="rounded-full bg-pastel-mustard px-3 py-1 text-label-sm font-semibold text-on-pastel-mustard">
            Test Ranks
          </span>
          <span className="rounded-full bg-pastel-mint px-3 py-1 text-label-sm font-semibold text-on-pastel-mint">
            ₹{"\u00A0"}Fee Ledger
          </span>
        </div>
      </div>

      <p className="text-body-md text-on-surface-muted">
        Are you a student?{" "}
        <Link
          href="/s/login"
          prefetch={true}
          className="inline-flex min-h-11 items-center rounded-sm font-semibold text-link underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:min-h-0"
        >
          Switch to Student Sign In
        </Link>
      </p>
    </div>
  );

  return (
    <AuthShell
      portalLabel="Tutor Portal"
      aside={desktopAside}
      footer={footer}
    >
      <TutorAuthForm />
    </AuthShell>
  );
}
