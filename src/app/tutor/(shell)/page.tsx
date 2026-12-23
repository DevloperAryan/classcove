import { LayoutDashboard, Plus, UserPlus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorDashboardPage() {
  return (
    <>
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        eyebrow="Bright Academy"
        title="Dashboard"
        subtitle="Overview of your batches, students, tests, and pending fees."
      />

      <EmptyState
        icon={<LayoutDashboard className="size-6" />}
        tone="lavender"
        title="Your coaching dashboard is ready"
        description="Summary stats, active batches, recent tests, and fee reminders will appear here once connected."
        action={{
          label: "Create Batch",
          href: "/tutor/batches/new",
          icon: <Plus className="size-4" aria-hidden="true" />,
        }}
        secondaryAction={{
          label: "Add Student",
          href: "/tutor/students/new",
          icon: <UserPlus className="size-4" aria-hidden="true" />,
        }}
      />
    </>
  );
}
