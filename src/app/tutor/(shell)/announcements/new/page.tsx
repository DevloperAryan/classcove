import { Send } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function NewAnnouncementPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/announcements"
        eyebrow="Announcements"
        title="New Announcement"
        subtitle="Write a message and choose whether to notify all students or one batch."
      />

      <EmptyState
        icon={<Send className="size-6" />}
        tone="peach"
        title="Announcement composer coming soon"
        description="Audience picker, title, and message fields will be added here."
        action={{
          label: "Back to Announcements",
          href: "/tutor/announcements",
        }}
      />
    </>
  );
}
