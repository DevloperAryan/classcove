import { UserPlus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function NewStudentPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/students"
        eyebrow="Students"
        title="Add Student"
        subtitle="Create a student profile and assign batches."
      />

      <EmptyState
        icon={<UserPlus className="size-6" />}
        tone="lavender"
        title="Add student form coming soon"
        description="Student details, batch assignment, and account options will appear here."
        action={{
          label: "Back to Students",
          href: "/tutor/students",
        }}
      />
    </>
  );
}
