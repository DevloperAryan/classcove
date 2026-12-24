import Link from "next/link";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  /** Optional screen-reader suffix appended to "See all" (e.g. "batches"). */
  actionContext?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
}

/**
 * Section title paired with an optional DESIGN.md gold/yellow "See all" link.
 */
export function SectionHeader({
  title,
  actionLabel = "See all",
  actionHref,
  actionContext,
  headingLevel = "h2",
  className,
}: SectionHeaderProps) {
  const Heading = headingLevel;

  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <Heading className="min-w-0 truncate text-title-md text-on-background md:text-title-lg">
        {title}
      </Heading>

      {actionHref && (
        <Link
          href={actionHref}
          prefetch={true}
          className="inline-flex min-h-11 shrink-0 items-center rounded-sm px-1 text-label-sm font-semibold text-link underline-offset-4 transition-opacity duration-[var(--duration-state-change)] ease-state-change hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:text-label-lg"
        >
          <span>{actionLabel}</span>
          {actionContext && (
            <span className="sr-only">{` ${actionContext}`}</span>
          )}
        </Link>
      )}
    </div>
  );
}
