import { Card } from "@/components/card";
import { LoadingSkeleton, Skeleton } from "@/components/loading-skeleton";

/**
 * Layout-matched loading skeleton for `/tutor/batches` on phone and desktop.
 */
export function MyBatchesSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading batches"
      className="flex flex-col gap-5 md:gap-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <Skeleton className="size-8 shrink-0 rounded-sm md:hidden" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-8 w-40 md:h-9 md:w-48" />
            <Skeleton className="hidden h-4 w-64 md:block" />
          </div>
        </div>
        <Skeleton className="size-11 shrink-0 rounded-full md:w-36" />
      </div>

      {/* Desktop stat strip */}
      <div className="hidden gap-4 md:grid md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} variant="elevated" className="rounded-2xl p-5 py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3.5 w-28" />
              </div>
              <Skeleton className="size-12 shrink-0 rounded-full" />
            </div>
          </Card>
        ))}
      </div>

      {/* Search + filter chips */}
      <div className="flex flex-col gap-3">
        <Skeleton className="h-12 w-full rounded-full md:max-w-md" />
        <div className="flex gap-2 overflow-hidden">
          <Skeleton className="h-11 w-32 shrink-0 rounded-full" />
          <Skeleton className="h-11 w-28 shrink-0 rounded-full" />
          <Skeleton className="h-11 w-28 shrink-0 rounded-full" />
          <Skeleton className="hidden h-11 w-28 shrink-0 rounded-full sm:block" />
        </div>
      </div>

      {/* Batch cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card
            key={index}
            variant="elevated"
            className="gap-4 rounded-2xl p-5 py-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-6 w-40" />
              </div>
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>
            <Skeleton className="h-4 w-48" />
            <div className="flex items-center justify-between pt-1">
              <div className="flex -space-x-1">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="size-8 rounded-full" />
              </div>
              <Skeleton className="size-11 rounded-full" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/**
 * Layout-matched loading skeleton for `/tutor/batches/[batchId]`.
 */
export function BatchDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading batch details"
      className="flex flex-col gap-5 md:gap-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex gap-2">
            <Skeleton className="size-11 rounded-full md:w-28" />
            <Skeleton className="hidden h-11 w-32 rounded-full md:block" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-8 w-64 max-w-full" />
        </div>
      </div>

      {/* Main 12-col layout */}
      <div className="grid grid-cols-12 gap-5 md:gap-6">
        <div className="col-span-12 lg:hidden">
          <Card variant="elevated" className="gap-3 rounded-2xl p-4 py-4">
            <Skeleton className="h-32 w-full rounded-xl" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-20" />
            </div>
          </Card>
        </div>

        <div className="col-span-12 flex flex-col gap-3 lg:col-span-8">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-11 w-28 rounded-full lg:hidden" />
          </div>
          <div className="md:hidden">
            <LoadingSkeleton variant="student-list" count={4} label="Loading students" />
          </div>
          <div className="hidden md:block">
            <Card
              role="status"
              aria-label="Loading students"
              variant="elevated"
              className="gap-0 overflow-hidden rounded-2xl p-0 py-0"
            >
              <div className="grid grid-cols-5 gap-4 border-b border-outline px-5 py-3.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="ml-auto h-4 w-12" />
              </div>
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="grid grid-cols-5 items-center gap-4 border-b border-outline/60 px-5 py-4 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-8 shrink-0 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="ml-auto size-8 rounded-full" />
                </div>
              ))}
            </Card>
          </div>
        </div>

        <div className="col-span-12 flex flex-col gap-5 lg:col-span-4">
          <Card variant="elevated" className="hidden gap-4 rounded-2xl p-5 py-5 lg:flex">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-4 w-44" />
            <div className="grid grid-cols-3 gap-2">
              <Skeleton className="h-14 rounded-xl" />
              <Skeleton className="h-14 rounded-xl" />
              <Skeleton className="h-14 rounded-xl" />
            </div>
          </Card>
          <LoadingSkeleton variant="card" label="Loading batch tests" />
        </div>
      </div>
    </div>
  );
}

/**
 * Layout-matched loading skeleton for `/tutor/batches/new` and `/tutor/batches/[batchId]/edit`.
 */
export function BatchFormSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading batch form"
      className="flex flex-col gap-5 md:gap-6"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="size-11 rounded-full" />
          <Skeleton className="size-11 rounded-full" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-7">
          <Card variant="elevated" className="gap-5 rounded-2xl p-5 py-5 md:p-6">
            <Skeleton className="h-12 w-full rounded-md" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-12 rounded-md" />
              <Skeleton className="h-12 rounded-md" />
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="size-11 rounded-full" />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-12 rounded-md" />
              <Skeleton className="h-12 rounded-md" />
            </div>
            <Skeleton className="h-12 w-full rounded-full" />
          </Card>
        </div>

        <div className="hidden lg:col-span-5 lg:block">
          <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-44 w-full rounded-2xl" />
          </Card>
        </div>
      </div>
    </div>
  );
}
