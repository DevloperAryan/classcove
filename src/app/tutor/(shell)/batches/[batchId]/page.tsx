import { Suspense } from "react";
import { BatchDetailsView } from "@/components/tutor/batches/batch-details-view";
import { BatchDetailsSkeleton } from "@/components/tutor/batches/batches-skeletons";

export default async function BatchDetailsPage({
  params,
}: PageProps<"/tutor/batches/[batchId]">) {
  const { batchId } = await params;

  return (
    <Suspense fallback={<BatchDetailsSkeleton />}>
      <BatchDetailsView batchId={batchId} />
    </Suspense>
  );
}
