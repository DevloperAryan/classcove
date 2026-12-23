import { Bell } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function StudentAlertsPage() {
  return (
    <>
      <PageHeader
        logoHref="/s"
        logoAriaLabel="ClassCove Student home"
        title="Alerts"
        subtitle="Announcements from your tutor for your batches or all students."
      />

      <EmptyState
        icon={<Bell className="size-6" />}
        tone="peach"
        title="No announcements yet"
        description="Updates about test schedules, extra sessions, and holidays from your tutor will show here."
        action={{
          label: "Back to Home",
          href: "/s",
        }}
      />
    </>
  );
}
