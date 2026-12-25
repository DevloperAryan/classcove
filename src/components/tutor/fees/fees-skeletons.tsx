import { Card } from "@/components/card";
import { Skeleton } from "@/components/loading-skeleton";

/**
 * Layout-matched loading skeleton for `/tutor/fees`.
 */
export function FeesTrackerSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading fees tracker"
      className="flex flex-col gap-5 md:gap-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <Skeleton className="size-8 shrink-0 rounded-sm md:hidden" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-8 w-40 md:h-9 md:w-48" />
            <Skeleton className="hidden h-4 w-72 md:block" />
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Skeleton className="size-11 rounded-full md:w-32" />
          <Skeleton className="size-11 rounded-full md:hidden" />
        </div>
      </div>

      {/* 3 summary KPI cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card
            key={index}
            variant="elevated"
            className="rounded-lg p-3 py-3 sm:p-4 md:rounded-2xl md:p-5 md:py-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-14 sm:w-20" />
                <Skeleton className="h-5 w-16 sm:h-7 sm:w-24 md:h-8 md:w-28" />
                <Skeleton className="hidden h-3.5 w-24 md:block" />
              </div>
              <Skeleton className="hidden size-11 shrink-0 rounded-full lg:block xl:size-12" />
            </div>
          </Card>
        ))}
      </div>

      {/* Search + filter chips + sort toolbar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Skeleton className="h-12 w-full rounded-full md:max-w-sm" />
          <Skeleton className="hidden h-11 w-56 rounded-md md:block" />
        </div>
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-11 w-24 shrink-0 rounded-full" />
          ))}
        </div>
      </div>

      {/* Mobile stacked fee cards (< 768px) */}
      <div className="flex flex-col gap-3 md:hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} variant="elevated" className="gap-3 rounded-lg p-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3.5 w-40" />
                </div>
              </div>
              <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
            </div>
            <Skeleton className="h-1.5 w-full rounded-full" />
          </Card>
        ))}
      </div>

      {/* Desktop table (>= 768px) */}
      <Card
        variant="elevated"
        className="hidden gap-0 overflow-hidden rounded-2xl p-0 py-0 md:block"
      >
        <div className="grid grid-cols-5 gap-4 border-b border-outline px-5 py-3.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="ml-auto h-4 w-16" />
          <Skeleton className="ml-auto h-4 w-16" />
        </div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-5 items-center gap-4 border-b border-outline/60 px-5 py-4 last:border-b-0"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-36" />
              </div>
            </div>
            <Skeleton className="h-4 w-20" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-1.5 w-28 rounded-full" />
            </div>
            <Skeleton className="ml-auto h-4 w-16" />
            <Skeleton className="ml-auto h-6 w-16 rounded-full" />
          </div>
        ))}
      </Card>
    </div>
  );
}

/**
 * Layout-matched loading skeleton for `/tutor/fees/[feeId]`.
 */
export function FeeDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading fee details"
      className="flex flex-col gap-5 md:gap-6"
    >
      {/* Top action bar */}
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="size-11 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="hidden h-11 w-28 rounded-full lg:block" />
          <Skeleton className="hidden h-11 w-32 rounded-full lg:block" />
          <Skeleton className="size-11 rounded-full" />
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-12 items-start gap-5 md:gap-6">
        <div className="col-span-12 flex flex-col gap-5 lg:col-span-5 xl:col-span-4">
          {/* Student identity */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Skeleton className="size-12 shrink-0 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3.5 w-44" />
              </div>
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>

          {/* Pastel balance hero */}
          <Skeleton className="h-44 w-full rounded-2xl" />

          {/* Desktop summary card */}
          <Card variant="elevated" className="hidden gap-3 rounded-2xl p-5 py-5 lg:flex">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </Card>
        </div>

        <div className="col-span-12 flex flex-col gap-3 lg:col-span-7 xl:col-span-8">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-20" />
          </div>
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} variant="elevated" className="gap-2 rounded-2xl p-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-3.5 w-32" />
                </div>
                <Skeleton className="size-9 rounded-full" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
