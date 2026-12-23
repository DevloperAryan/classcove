import { Settings } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ThemeToggle } from "@/components/theme-toggle";

export default function TutorSettingsPage() {
  return (
    <>
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="Settings"
        subtitle="Coaching identity, theme preference, and workspace options."
        actions={<ThemeToggle variant="icon" />}
      />

      <EmptyState
        icon={<Settings className="size-6" />}
        tone="lavender"
        title="Coaching settings coming soon"
        description="Edit your coaching name, tutor profile, contact details, and workspace preferences here."
        action={{
          label: "Back to Dashboard",
          href: "/tutor",
        }}
      />
    </>
  );
}
