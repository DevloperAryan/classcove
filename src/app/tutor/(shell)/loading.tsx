import { LoadingSkeleton, Skeleton } from "@/components/loading-skeleton";

export default function TutorLoading() {
  return (
    <div className="flex flex-col gap-6" aria-label="Loading page">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-9 w-48 max-w-full" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>

      <LoadingSkeleton variant="card" />
    </div>
  );
}
