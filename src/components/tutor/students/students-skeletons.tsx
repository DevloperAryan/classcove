import { Card } from "@/components/card";
import { LoadingSkeleton, Skeleton } from "@/components/loading-skeleton";

/**
 * Layout-matched loading skeleton for `/tutor/students` on phone and desktop.
 */
export function StudentsDirectorySkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading students directory"
      className="flex flex-col gap-5 md:gap-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <Skeleton className="size-8 shrink-0 rounded-sm md:hidden" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-8 w-36 md:h-9 md:w-44" />
            <Skeleton className="hidden h-4 w-72 md:block" />
          </div>
        </div>
        <Skeleton className="size-11 shrink-0 rounded-full md:w-36" />
      </div>

      {/* Desktop KPI strip */}
      <div className="hidden gap-4 md:grid md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} variant="elevated" className="rounded-2xl p-5 py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="hidden size-12 shrink-0 rounded-full lg:block" />
            </div>
          </Card>
        ))}
      </div>

      {/* Search + filter chips */}
      <div className="flex flex-col gap-3">
        <Skeleton className="h-12 w-full rounded-full lg:max-w-md" />
        <div className="flex gap-2 overflow-hidden">
          <Skeleton className="h-11 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-11 w-28 shrink-0 rounded-full" />
          <Skeleton className="h-11 w-28 shrink-0 rounded-full" />
          <Skeleton className="h-11 w-24 shrink-0 rounded-full" />
          <Skeleton className="hidden h-11 w-24 shrink-0 rounded-full sm:block" />
        </div>
      </div>

      {/* Phone stacked student cards */}
      <div className="md:hidden">
        <LoadingSkeleton
          variant="student-list"
          count={5}
          label="Loading students"
        />
      </div>

      {/* Desktop table skeleton */}
      <Card
        variant="elevated"
        className="hidden gap-0 overflow-hidden rounded-2xl p-0 py-0 md:block"
      >
        <div className="grid grid-cols-6 gap-4 border-b border-outline px-5 py-3.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="ml-auto h-4 w-12" />
        </div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-6 items-center gap-4 border-b border-outline/60 px-5 py-4 last:border-b-0"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-28" />
            <div className="flex gap-1.5">
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="ml-auto size-9 rounded-full" />
          </div>
        ))}
      </Card>
    </div>
  );
}

/**
 * Layout-matched loading skeleton for `/tutor/students/new`.
 */
export function StudentFormSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading add student form"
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
        <div className="col-span-12 xl:col-span-7">
          <Card variant="elevated" className="gap-5 rounded-2xl p-5 py-5 md:p-6">
            <div className="flex items-center gap-4 rounded-xl bg-surface-subtle/50 p-4">
              <Skeleton className="size-16 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3.5 w-40" />
              </div>
              <Skeleton className="h-11 w-24 rounded-full" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-12 rounded-md" />
              <Skeleton className="h-12 rounded-md" />
            </div>
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-11 w-28 rounded-full" />
              <Skeleton className="h-11 w-24 rounded-full" />
              <Skeleton className="h-11 w-24 rounded-full" />
            </div>
            <Skeleton className="h-12 w-full rounded-full" />
          </Card>
        </div>

        <div className="hidden xl:col-span-5 xl:block">
          <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </Card>
        </div>
      </div>
    </div>
  );
}

/**
 * Layout-matched loading skeleton for `/tutor/students/[studentId]`.
 */
export function StudentProfileSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading student profile"
      className="flex flex-col gap-5 md:gap-6"
    >
      {/* Top back/edit bar */}
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="size-11 rounded-full" />
        <Skeleton className="size-11 rounded-full md:w-32" />
      </div>

      {/* Hero identity card */}
      <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 shrink-0 rounded-full md:size-20" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-7 w-44 max-w-full" />
            <Skeleton className="h-4 w-56 max-w-full" />
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-12 items-start gap-5 md:gap-6">
        <div className="col-span-12 flex flex-col gap-5 xl:col-span-8">
          {/* Test History */}
          <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </Card>

          {/* Payment History */}
          <Card variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </Card>
        </div>

        <div className="col-span-12 flex flex-col gap-5 xl:col-span-4">
          {/* Fee Summary */}
          <Card variant="elevated" className="gap-3 rounded-2xl p-5 py-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-9 w-44" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-2.5 w-full rounded-full" />
          </Card>

          {/* Batches */}
          <Card variant="elevated" className="gap-3 rounded-2xl p-5 py-5">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </Card>

          {/* Announcements */}
          <Card variant="elevated" className="gap-3 rounded-2xl p-5 py-5">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </Card>
        </div>
      </div>
    </div>
  );
}
