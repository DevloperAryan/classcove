import { Settings } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ThemeToggle } from "@/components/theme-toggle";

export default function StudentSettingsPage() {
  return (
    <>
      <PageHeader
        backHref="/s/profile"
        eyebrow="My Profile"
        title="Settings"
        subtitle="Appearance theme and student account preferences."
        actions={<ThemeToggle variant="icon" />}
      />

      <EmptyState
        icon={<Settings className="size-6" />}
        tone="lavender"
        title="Student settings coming soon"
        description="Theme controls and sign-out options will be finalized once authentication is connected."
        action={{
          label: "Back to Profile",
          href: "/s/profile",
        }}
      />
    </>
  );
}
