import { Suspense } from "react";
import { BatchFormPage } from "@/components/tutor/batches/batch-form-page";
import { BatchFormSkeleton } from "@/components/tutor/batches/batches-skeletons";

export default async function EditBatchPage({
  params,
}: PageProps<"/tutor/batches/[batchId]/edit">) {
  const { batchId } = await params;

  return (
    <Suspense fallback={<BatchFormSkeleton />}>
      <BatchFormPage mode="edit" batchId={batchId} />
    </Suspense>
  );
}
