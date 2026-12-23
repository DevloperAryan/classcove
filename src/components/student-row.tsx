import * as React from "react";
import Link from "next/link";
import { Card, type PastelTone } from "@/components/card";
import { Chip } from "@/components/chip";
import { ProgressBar, type ProgressTone } from "@/components/progress-bar";
import { StatusPill, type FeeStatus } from "@/components/status-pill";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface StudentRowBatchTag {
  label: string;
  tone?: PastelTone | "subtle";
}

export interface StudentRowProgress {
  value: number;
  max?: number;
  tone?: ProgressTone;
  label?: string;
  valueText?: string;
  showValue?: boolean;
}

export interface StudentRowProps {
  name: string;
  initials: string;
  avatarSrc?: string;
  meta?: string;
  batches?: readonly StudentRowBatchTag[];
  feeStatus?: FeeStatus;
  progress?: StudentRowProgress;
  /** Optional trailing slot (e.g. ₹ balance or remove action button), kept outside the link to avoid nested interactives. */
  trailing?: React.ReactNode;
  href?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable elevated list row card for student directories, fee trackers, and batch rosters.
 */
export function StudentRow({
  name,
  initials,
  avatarSrc,
  meta,
  batches,
  feeStatus,
  progress,
  trailing,
  href,
  disabled = false,
  className,
}: StudentRowProps) {
  const identityContent = (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <Avatar size="lg" className="shrink-0">
        {avatarSrc && <AvatarImage src={avatarSrc} alt={name} />}
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-label-lg text-on-surface">{name}</p>
        {meta && (
          <p className="truncate text-label-sm text-on-surface-muted tabular-nums">
            {meta}
          </p>
        )}
        {batches && batches.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {batches.map((batch) => (
              <Chip
                key={batch.label}
                variant="batch"
                tone={batch.tone ?? "lavender"}
              >
                {batch.label}
              </Chip>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Card
      variant="list-row"
      interactive={Boolean(href)}
      disabled={disabled}
      className={cn("gap-3 px-4 py-4", className)}
    >
      <div className="flex items-center justify-between gap-3">
        {href && !disabled ? (
          <Link
            href={href}
            prefetch={true}
            className="flex min-h-11 min-w-0 flex-1 items-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {identityContent}
          </Link>
        ) : (
          identityContent
        )}

        {(feeStatus || trailing) && (
          <div className="flex shrink-0 items-center gap-2">
            {feeStatus && <StatusPill status={feeStatus} />}
            {trailing}
          </div>
        )}
      </div>

      {progress && (
        <ProgressBar
          value={progress.value}
          max={progress.max}
          tone={progress.tone ?? "mint"}
          label={progress.label}
          valueText={progress.valueText}
          showValue={progress.showValue ?? Boolean(progress.label || progress.valueText)}
          ariaLabel={`${name} payment progress`}
          size="sm"
        />
      )}
    </Card>
  );
}
