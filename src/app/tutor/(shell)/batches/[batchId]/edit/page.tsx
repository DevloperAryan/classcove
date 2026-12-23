import { Pencil } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function EditBatchPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/batches"
        eyebrow="My Batches"
        title="Edit Batch"
        subtitle="Update batch name, subjects, days, or class timing."
      />

      <EmptyState
        icon={<Pencil className="size-6" />}
        tone="peach"
        title="Batch editing form coming soon"
        description="You will be able to update schedule and batch metadata here."
        action={{
          label: "Back to My Batches",
          href: "/tutor/batches",
        }}
      />
    </>
  );
}
