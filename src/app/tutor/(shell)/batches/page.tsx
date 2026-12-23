import { Layers, Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorBatchesPage() {
  return (
    <>
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="My Batches"
        subtitle="Organize subjects, schedules, and enrolled students."
      />

      <EmptyState
        icon={<Layers className="size-6" />}
        tone="peach"
        title="No batches created yet"
        description="Create your first batch with a unique batch code, subjects, days, and class timings."
        action={{
          label: "Create Batch",
          href: "/tutor/batches/new",
          icon: <Plus className="size-4" aria-hidden="true" />,
        }}
      />
    </>
  );
}
