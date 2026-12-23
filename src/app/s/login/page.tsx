import { GraduationCap } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ThemeToggle } from "@/components/theme-toggle";

export default function StudentLoginPage() {
  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-background text-on-background">
      <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-5 pt-5 pb-10 md:px-6 md:pt-8">
        <PageHeader
          backHref="/"
          eyebrow="Student Portal"
          title="Student Sign In"
          subtitle="Sign in with your registered phone number to view batches, marks, and fees."
          actions={<ThemeToggle variant="icon" />}
        />

        <EmptyState
          icon={<GraduationCap className="size-6" />}
          tone="mint"
          title="Student sign-in not wired yet"
          description="You can open the Student portal directly to verify the navigation and layouts."
          action={{
            label: "Open Student Home",
            href: "/s",
          }}
        />
      </main>
    </div>
  );
}
