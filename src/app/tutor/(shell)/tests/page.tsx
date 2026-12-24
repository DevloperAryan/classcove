import { Suspense } from "react";
import { TestsListView } from "@/components/tutor/tests/tests-list-view";
import { TestsListSkeleton } from "@/components/tutor/tests/tests-skeletons";

export default function TutorTestsPage() {
  return (
    <Suspense fallback={<TestsListSkeleton />}>
      <TestsListView />
    </Suspense>
  );
}
