import { Suspense } from "react";
import { FeesTrackerSkeleton } from "@/components/tutor/fees/fees-skeletons";
import { FeesTrackerView } from "@/components/tutor/fees/fees-tracker-view";

export default function TutorFeesPage() {
  return (
    <Suspense fallback={<FeesTrackerSkeleton />}>
      <FeesTrackerView />
    </Suspense>
  );
}
