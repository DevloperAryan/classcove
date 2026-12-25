import { Suspense } from "react";
import { FeeDetailView } from "@/components/tutor/fees/fee-detail-view";
import { FeeDetailSkeleton } from "@/components/tutor/fees/fees-skeletons";

export default async function TutorFeeDetailPage({
  params,
}: PageProps<"/tutor/fees/[feeId]">) {
  const { feeId } = await params;

  return (
    <Suspense fallback={<FeeDetailSkeleton />}>
      <FeeDetailView feeId={feeId} />
    </Suspense>
  );
}
