import { Layers } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function NewBatchPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/batches"
        eyebrow="My Batches"
        title="Create Batch"
        subtitle="Set batch code, subjects, class days, and timing."
      />

      <EmptyState
        icon={<Layers className="size-6" />}
        tone="lavender"
        title="Batch creation form coming soon"
        description="Batch creation fields and validation will be added after the component and data steps."
        action={{
          label: "Back to My Batches",
          href: "/tutor/batches",
        }}
      />
    </>
  );
}
