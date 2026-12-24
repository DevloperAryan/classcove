import { Card } from "@/components/card";
import { LoadingSkeleton, Skeleton } from "@/components/loading-skeleton";

/**
 * Layout-matched loading skeleton for the mobile and desktop Tutor Dashboard.
 */
export function TutorDashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="flex flex-col gap-5 md:gap-6"
    >
      {/* Header skeleton */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="size-8 shrink-0 rounded-sm md:hidden" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-7 w-44 md:h-8 md:w-56" />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Skeleton className="hidden h-12 w-60 rounded-full md:block lg:w-72" />
            <Skeleton className="hidden size-11 rounded-full md:block" />
            <Skeleton className="size-11 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-9 w-56 md:hidden" />
      </div>

      {/* Stat cards skeleton */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 md:gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card
            key={index}
            variant="elevated"
            className="gap-2 rounded-lg p-3 py-3 md:rounded-2xl md:p-5 md:py-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-16 md:w-24" />
                <Skeleton className="h-6 w-14 md:h-8 md:w-28" />
                <Skeleton className="hidden h-3.5 w-24 md:block" />
              </div>
              <Skeleton className="hidden size-12 shrink-0 rounded-full md:block" />
            </div>
          </Card>
        ))}
      </div>

      {/* Quick actions skeleton */}
      <div className="flex items-center gap-2.5 overflow-hidden">
        <Skeleton className="h-11 w-32 shrink-0 rounded-full" />
        <Skeleton className="h-11 w-32 shrink-0 rounded-full" />
        <Skeleton className="h-11 w-32 shrink-0 rounded-full" />
      </div>

      {/* Main 12-col content skeleton */}
      <div className="grid grid-cols-12 gap-5 md:gap-6">
        {/* Batches */}
        <div className="order-1 col-span-12 flex flex-col gap-3 xl:col-span-7">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-4 w-14" />
          </div>
          <div className="flex gap-3 overflow-hidden md:grid md:grid-cols-2 md:gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Card
                key={index}
                variant="elevated"
                className={`w-[264px] shrink-0 gap-4 rounded-2xl p-5 py-5 md:w-auto ${
                  index >= 2 ? "hidden md:flex" : "flex"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-3.5 w-20" />
                    <Skeleton className="h-6 w-36" />
                  </div>
                  <Skeleton className="h-7 w-12 rounded-full" />
                </div>
                <Skeleton className="hidden h-24 w-full rounded-xl md:block" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="size-10 rounded-full" />
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Pending fees & announcements (order-3 below Recent Tests on <xl, right column on xl+) */}
        <div className="order-3 col-span-12 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 xl:order-2 xl:col-span-5 xl:grid-cols-1 xl:content-start">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-14" />
            </div>
            <LoadingSkeleton variant="student-list" count={3} label="Loading pending fees" />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-4 w-14" />
            </div>
            <LoadingSkeleton variant="card" label="Loading announcements" />
          </div>
        </div>

        {/* Recent tests (order-2 on <xl matching mobile & tablet, full-width order-3 on xl+) */}
        <div className="order-2 col-span-12 flex flex-col gap-3 xl:order-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-14" />
          </div>
          <div className="grid grid-cols-2 gap-3 md:hidden">
            {Array.from({ length: 2 }).map((_, index) => (
              <Card
                key={index}
                variant="elevated"
                className="gap-3 rounded-2xl p-4 py-4"
              >
                <Skeleton className="size-9 rounded-full" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-2 w-full rounded-full" />
              </Card>
            ))}
          </div>
          <div className="hidden md:block">
            <LoadingSkeleton variant="table" count={3} label="Loading recent tests" />
          </div>
        </div>
      </div>
    </div>
  );
}
