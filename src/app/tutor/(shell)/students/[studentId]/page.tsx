import { User } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorStudentDetailPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/students"
        eyebrow="Student Profile"
        title="Student Details"
        subtitle="Enrolled batches, test performance history, and fee summary."
      />

      <EmptyState
        icon={<User className="size-6" />}
        tone="peach"
        title="Student profile view coming soon"
        description="Full student profile, batch memberships, test marks, and fee status will load here."
        action={{
          label: "Back to Students",
          href: "/tutor/students",
        }}
      />
    </>
  );
}
