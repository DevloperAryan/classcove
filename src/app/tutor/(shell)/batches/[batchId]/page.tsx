import { Layers } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function BatchDetailsPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/batches"
        eyebrow="Batch Details"
        title="Batch Overview"
        subtitle="Schedule, enrolled students, and batch test history."
      />

      <EmptyState
        icon={<Layers className="size-6" />}
        tone="mint"
        title="Batch details coming soon"
        description="Enrolled students, batch tests, and roster management will appear on this page."
        action={{
          label: "Back to My Batches",
          href: "/tutor/batches",
        }}
      />
    </>
  );
}
