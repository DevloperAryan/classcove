"use client";

import { useSearchParams } from "next/navigation";
import { TutorDashboard } from "@/components/tutor/tutor-dashboard";
import { TutorDashboardSkeleton } from "@/components/tutor/tutor-dashboard-skeleton";
import type { TutorDashboardData } from "@/lib/sample-data";

export interface TutorDashboardViewProps {
  data: TutorDashboardData;
}

/**
 * Client wrapper enabling optional UI-only `?state=loading` and `?state=empty` preview modes.
 */
export function TutorDashboardView({ data }: TutorDashboardViewProps) {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  if (stateParam === "loading") {
    return <TutorDashboardSkeleton />;
  }

  if (stateParam === "empty") {
    return (
      <TutorDashboard
        data={{
          ...data,
          stats: {
            totalBatches: 0,
            classesToday: 0,
            totalStudents: 0,
            newStudentsThisMonth: 0,
            totalPendingFees: 0,
            pendingStudentsCount: 0,
          },
          batches: [],
          recentTests: [],
          pendingFees: [],
          announcements: [],
        }}
      />
    );
  }

  return <TutorDashboard data={data} />;
}
