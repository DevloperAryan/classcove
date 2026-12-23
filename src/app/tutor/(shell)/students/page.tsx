import { UserPlus, Users } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorStudentsPage() {
  return (
    <>
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="Students"
        subtitle="Directory of all enrolled students across your batches."
      />

      <EmptyState
        icon={<Users className="size-6" />}
        tone="mint"
        title="No students added yet"
        description="Add a student profile once and enroll them across one or more batches."
        action={{
          label: "Add Student",
          href: "/tutor/students/new",
          icon: <UserPlus className="size-4" aria-hidden="true" />,
        }}
      />
    </>
  );
}
