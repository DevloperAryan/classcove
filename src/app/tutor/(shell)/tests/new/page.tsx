import { Suspense } from "react";
import { CreateTestView } from "@/components/tutor/tests/create-test-view";
import { CreateTestSkeleton } from "@/components/tutor/tests/tests-skeletons";

export default function NewTestPage() {
  return (
    <Suspense fallback={<CreateTestSkeleton />}>
      <CreateTestView />
    </Suspense>
  );
}
