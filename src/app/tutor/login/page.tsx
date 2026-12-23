import { KeyRound } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ThemeToggle } from "@/components/theme-toggle";

export default function TutorLoginPage() {
  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-background text-on-background">
      <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-5 pt-5 pb-10 md:px-6 md:pt-8">
        <PageHeader
          backHref="/"
          eyebrow="Tutor Portal"
          title="Tutor Sign In"
          subtitle="Sign in or create your coaching office account."
          actions={<ThemeToggle variant="icon" />}
        />

        <EmptyState
          icon={<KeyRound className="size-6" />}
          tone="lavender"
          title="Tutor authentication not wired yet"
          description="You can preview the Tutor workspace or onboarding placeholder without signing in."
          action={{
            label: "Open Tutor Dashboard",
            href: "/tutor",
          }}
          secondaryAction={{
            label: "Tutor Setup",
            href: "/tutor/setup",
          }}
        />
      </main>
    </div>
  );
}
