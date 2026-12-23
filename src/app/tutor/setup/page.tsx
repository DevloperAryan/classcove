import { Building2 } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ThemeToggle } from "@/components/theme-toggle";

export default function TutorSetupPage() {
  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-background text-on-background">
      <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-5 pt-5 pb-10 md:px-6 md:pt-8">
        <PageHeader
          backHref="/tutor/login"
          eyebrow="Onboarding"
          title="Set Up Your Office"
          subtitle="Configure coaching name, tutor identity, and contact details."
          actions={<ThemeToggle variant="icon" />}
        />

        <EmptyState
          icon={<Building2 className="size-6" />}
          tone="mint"
          title="Coaching identity setup coming soon"
          description="Once authentication and database tables are wired, tutors will configure their office here."
          action={{
            label: "Go to Dashboard",
            href: "/tutor",
          }}
        />
      </main>
    </div>
  );
}
