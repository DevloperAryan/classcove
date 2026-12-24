import { Suspense } from "react";
import { TestResultView } from "@/components/tutor/tests/test-result-view";
import { TestResultSkeleton } from "@/components/tutor/tests/tests-skeletons";

export default async function TutorTestResultPage({
  params,
}: PageProps<"/tutor/tests/[testId]">) {
  const { testId } = await params;

  return (
    <Suspense fallback={<TestResultSkeleton />}>
      <TestResultView testId={testId} />
    </Suspense>
  );
}
