import { Suspense } from "react";
import { MyBatchesSkeleton } from "@/components/tutor/batches/batches-skeletons";
import { MyBatchesView } from "@/components/tutor/batches/my-batches-view";

export default function TutorBatchesPage() {
  return (
    <Suspense fallback={<MyBatchesSkeleton />}>
      <MyBatchesView />
    </Suspense>
  );
}
