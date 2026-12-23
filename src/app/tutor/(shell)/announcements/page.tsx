import { Megaphone, Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorAnnouncementsPage() {
  return (
    <>
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="Announcements"
        subtitle="Broadcast updates to a specific batch or all students."
      />

      <EmptyState
        icon={<Megaphone className="size-6" />}
        tone="peach"
        title="No announcements published yet"
        description="Share exam schedules, extra classes, or fee reminders with your students."
        action={{
          label: "New Announcement",
          href: "/tutor/announcements/new",
          icon: <Plus className="size-4" aria-hidden="true" />,
        }}
      />
    </>
  );
}
