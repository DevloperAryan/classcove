"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Layers, X } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { BatchForm } from "@/components/tutor/batches/batch-form";
import {
  useBatchesDemo,
  type BatchWriteInput,
} from "@/components/tutor/batches/batches-store";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/format";
import { getActiveBatchStudents } from "@/lib/sample-data";

export interface BatchFormPageProps {
  mode: "create" | "edit";
  batchId?: string;
}

/**
 * Full-page Create/Edit Batch route for `/tutor/batches/new` and `/tutor/batches/[batchId]/edit`.
 * Matches the mobile design on phones and pairs the form card with a live BatchCard preview on desktop.
 */
export function BatchFormPage({ mode, batchId }: BatchFormPageProps) {
  const router = useRouter();
  const { batches, memberships, students, createBatch, updateBatch } =
    useBatchesDemo();

  const existingBatch = React.useMemo(
    () =>
      mode === "edit" && batchId
        ? batches.find((batch) => batch.id === batchId)
        : undefined,
    [batches, batchId, mode]
  );

  const existingCodes = React.useMemo(
    () => batches.map((batch) => batch.code),
    [batches]
  );

  const previewStudents = React.useMemo(() => {
    if (!existingBatch) return [];
    return getActiveBatchStudents(existingBatch.id, memberships, students);
  }, [existingBatch, memberships, students]);

  const previewAvatars = React.useMemo(
    () =>
      previewStudents.slice(0, 3).map((student) => ({
        name: student.name,
        initials: getInitials(student.name),
        src: student.avatarUrl,
      })),
    [previewStudents]
  );

  if (mode === "edit" && !existingBatch) {
    return (
      <>
        <PageHeader
          backHref="/tutor/batches"
          backLabel="Back to My Batches"
          eyebrow="My Batches"
          title="Batch Not Found"
          subtitle="This batch may have been removed or the link is invalid."
        />

        <EmptyState
          icon={<Layers className="size-6" />}
          tone="peach"
          title="We couldn't find that batch"
          description="Return to My Batches to view your active batches or create a new one."
          action={{
            label: "Back to My Batches",
            href: "/tutor/batches",
          }}
        />
      </>
    );
  }

  const backHref =
    mode === "edit" && existingBatch
      ? `/tutor/batches/${existingBatch.id}`
      : "/tutor/batches";

  const handleSubmit = (data: BatchWriteInput) => {
    if (mode === "edit" && existingBatch) {
      const updated = updateBatch(existingBatch.id, data);
      if (!updated) {
        toast.error("Could not update batch. Please try again.");
        return;
      }
      toast.success(`Saved changes to ${updated.name}`);
      router.push(`/tutor/batches/${updated.id}`);
      return;
    }

    const created = createBatch(data);
    toast.success(`Created ${created.name} (${created.code})`);
    router.push(`/tutor/batches/${created.id}`);
  };

  return (
    <div className="flex flex-col gap-5 pb-4 md:gap-6">
      <PageHeader
        backHref={backHref}
        backLabel={
          mode === "edit" ? "Back to Batch Details" : "Back to My Batches"
        }
        title={mode === "edit" ? "Edit Batch" : "Create Batch"}
        subtitle={
          mode === "edit"
            ? "Update schedule, subjects, and timing for this batch."
            : "Set schedule and timing for your students."
        }
        actions={
          <Button
            variant="surface"
            size="icon"
            aria-label="Close"
            nativeButton={false}
            render={<Link href={backHref} prefetch={true} />}
          >
            <X aria-hidden="true" />
          </Button>
        }
      />

      <BatchForm
        mode={mode}
        initialBatch={existingBatch}
        existingCodes={existingCodes}
        showLivePreview
        previewStudentCount={previewStudents.length}
        previewAvatars={previewAvatars}
        onSubmitValid={handleSubmit}
      />
    </div>
  );
}
