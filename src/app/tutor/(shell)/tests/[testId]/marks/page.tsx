import { Suspense } from "react";
import { EnterMarksView } from "@/components/tutor/tests/enter-marks-view";
import { EnterMarksSkeleton } from "@/components/tutor/tests/tests-skeletons";

export default async function TutorEnterMarksPage({
  params,
}: PageProps<"/tutor/tests/[testId]/marks">) {
  const { testId } = await params;

  return (
    <Suspense fallback={<EnterMarksSkeleton />}>
      <EnterMarksView testId={testId} />
    </Suspense>
  );
}
