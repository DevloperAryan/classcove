import { Card } from "@/components/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type LoadingSkeletonVariant =
  | "stat-row"
  | "batch-list"
  | "student-list"
  | "table"
  | "card";

export interface LoadingSkeletonProps {
  variant?: LoadingSkeletonVariant;
  count?: number;
  label?: string;
  className?: string;
}

/**
 * Layout-matched loading skeletons for ClassCove stats, batch cards, student rows, and tables.
 */
export function LoadingSkeleton({
  variant = "student-list",
  count = 3,
  label = "Loading content",
  className,
}: LoadingSkeletonProps) {
  if (variant === "stat-row") {
    return (
      <div
        role="status"
        aria-label={label}
        className={cn("grid grid-cols-3 gap-3", className)}
      >
        {Array.from({ length: count }).map((_, index) => (
          <Card key={index} variant="elevated" className="gap-2 p-3.5 py-3.5">
            <Skeleton className="h-3.5 w-14" />
            <Skeleton className="h-6 w-16" />
          </Card>
        ))}
      </div>
    );
  }

  if (variant === "batch-list") {
    return (
      <div
        role="status"
        aria-label={label}
        className={cn("flex flex-col gap-3", className)}
      >
        {Array.from({ length: count }).map((_, index) => (
          <Card key={index} variant="elevated" className="gap-4 rounded-2xl p-5 py-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-6 w-44" />
              </div>
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>
            <Skeleton className="h-4 w-48" />
            <div className="flex items-center justify-between">
              <div className="flex -space-x-2">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="size-8 rounded-full" />
              </div>
              <Skeleton className="size-9 rounded-full" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (variant === "table") {
    return (
      <Card
        role="status"
        aria-label={label}
        variant="elevated"
        className={cn("gap-0 overflow-hidden p-0 py-0", className)}
      >
        <div className="grid grid-cols-4 gap-4 border-b border-outline px-4 py-3.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="ml-auto h-4 w-16" />
        </div>
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-4 items-center gap-4 border-b border-outline/60 px-4 py-4 last:border-b-0"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="ml-auto h-6 w-16 rounded-full" />
          </div>
        ))}
      </Card>
    );
  }

  if (variant === "card") {
    return (
      <Card
        role="status"
        aria-label={label}
        variant="elevated"
        className={cn("gap-3 p-5 py-5", className)}
      >
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </Card>
    );
  }

  return (
    <div
      role="status"
      aria-label={label}
      className={cn("flex flex-col gap-3", className)}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={index}
          variant="list-row"
          className="flex-row items-center justify-between gap-3 px-4 py-4"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3.5 w-44 max-w-full" />
            </div>
          </div>
          <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
        </Card>
      ))}
    </div>
  );
}

export { Skeleton };
