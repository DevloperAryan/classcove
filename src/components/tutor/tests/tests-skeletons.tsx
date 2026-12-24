import { Card } from "@/components/card";
import { Skeleton } from "@/components/loading-skeleton";

/**
 * Layout-matched loading skeleton for `/tutor/tests`.
 */
export function TestsListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading tests"
      className="flex flex-col gap-5 md:gap-6"
    >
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

      {/* Week strip */}
      <Card variant="elevated" className="gap-3 rounded-2xl p-4 py-4">
        <div className="flex items-center justify-between">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="size-8 rounded-full" />
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, index) => (
            <Skeleton key={index} className="h-14 rounded-full" />
          ))}
        </div>
      </Card>

      {/* Search + filter chips */}
      <div className="flex flex-col gap-3">
        <Skeleton className="h-12 w-full rounded-full md:max-w-md" />
        <div className="flex gap-2 overflow-hidden">
          <Skeleton className="h-11 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-11 w-28 shrink-0 rounded-full" />
          <Skeleton className="h-11 w-28 shrink-0 rounded-full" />
          <Skeleton className="hidden h-11 w-28 shrink-0 rounded-full sm:block" />
        </div>
      </div>

      {/* Mobile / tablet / laptop cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card
            key={index}
            variant="elevated"
            className="gap-3 rounded-2xl p-4 py-4"
          >
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-6 w-44 max-w-full" />
            <Skeleton className="h-4 w-52 max-w-full" />
            <Skeleton className="mt-1 h-2 w-full rounded-full" />
            <div className="flex gap-2 pt-1">
              <Skeleton className="h-11 flex-1 rounded-full" />
              <Skeleton className="h-11 flex-1 rounded-full" />
            </div>
          </Card>
        ))}
      </div>

      {/* Wide desktop table */}
      <Card
        variant="elevated"
        className="hidden gap-0 overflow-hidden rounded-2xl p-0 py-0 xl:block"
      >
        <div className="grid grid-cols-6 gap-4 border-b border-outline px-5 py-3.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="ml-auto h-4 w-16" />
        </div>
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-6 items-center gap-4 border-b border-outline/60 px-5 py-4 last:border-b-0"
          >
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-2 w-24 rounded-full" />
            <Skeleton className="ml-auto h-4 w-12" />
          </div>
        ))}
      </Card>
    </div>
  );
}

/**
 * Layout-matched loading skeleton for `/tutor/tests/new`.
 */
export function CreateTestSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading create test form"
      className="flex flex-col gap-5 md:gap-6"
    >
      <div className="flex flex-col gap-3">
        <Skeleton className="size-11 rounded-full" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-7">
          <Card variant="elevated" className="gap-5 rounded-2xl p-5 py-5 md:p-6">
            <Skeleton className="h-12 w-full rounded-md" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-12 rounded-md" />
              <Skeleton className="h-12 rounded-md" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-12 rounded-md" />
              <Skeleton className="h-12 rounded-md" />
            </div>
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-12 w-full rounded-full" />
          </Card>
        </div>

        <div className="hidden lg:col-span-5 lg:block">
          <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-44 w-full rounded-2xl" />
          </Card>
        </div>
      </div>
    </div>
  );
}

/**
 * Layout-matched loading skeleton for `/tutor/tests/[testId]`.
 */
export function TestResultSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading test results"
      className="flex flex-col gap-5 md:gap-6"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex gap-2">
            <Skeleton className="h-11 w-32 rounded-full" />
            <Skeleton className="size-11 rounded-full" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-8 w-64 max-w-full" />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-5 md:gap-6">
        <div className="col-span-12 flex flex-col gap-4 lg:col-span-4">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-3 lg:grid-cols-2">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
        </div>

        <div className="col-span-12 flex flex-col gap-3 lg:col-span-8">
          <Skeleton className="h-6 w-28" />
          {Array.from({ length: 5 }).map((_, index) => (
            <Card
              key={index}
              variant="elevated"
              className="flex-row items-center justify-between rounded-2xl p-4 py-4"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <Skeleton className="size-10 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
              </div>
              <Skeleton className="h-6 w-12" />
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Layout-matched loading skeleton for `/tutor/tests/[testId]/marks`.
 */
export function EnterMarksSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading marks sheet"
      className="flex flex-col gap-5 md:gap-6"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="size-11 rounded-full" />
          <Skeleton className="size-11 rounded-full" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-4 w-56 max-w-full" />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5 md:gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-16 rounded-xl md:h-20" />
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Card
            key={index}
            variant="elevated"
            className="gap-3 rounded-2xl p-4 py-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-11 w-20 rounded-full" />
                <Skeleton className="h-11 w-18 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-11 w-full rounded-sm" />
          </Card>
        ))}
      </div>
    </div>
  );
}
