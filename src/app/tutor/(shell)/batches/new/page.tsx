import { Suspense } from "react";
import { BatchFormPage } from "@/components/tutor/batches/batch-form-page";
import { BatchFormSkeleton } from "@/components/tutor/batches/batches-skeletons";

export default function NewBatchPage() {
  return (
    <Suspense fallback={<BatchFormSkeleton />}>
      <BatchFormPage mode="create" />
    </Suspense>
  );
}
