import { Suspense } from "react";
import { TutorDashboardSkeleton } from "@/components/tutor/tutor-dashboard-skeleton";
import { TutorDashboardView } from "@/components/tutor/tutor-dashboard-view";
import { getTutorDashboardData } from "@/lib/sample-data";

export default function TutorDashboardPage() {
  const data = getTutorDashboardData();

  return (
    <Suspense fallback={<TutorDashboardSkeleton />}>
      <TutorDashboardView data={data} />
    </Suspense>
  );
}
