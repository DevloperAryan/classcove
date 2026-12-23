import { cn } from "@/lib/utils";

export type ProgressTone = "mint" | "mustard";
export type ProgressTrackTone = "subtle" | "frosted";

export interface ProgressBarProps {
  value: number;
  max?: number;
  /** "mint" for standard/mint cards; "mustard" renders near-black in Light and warm yellow in Dark. */
  tone?: ProgressTone;
  trackTone?: ProgressTrackTone;
  label?: string;
  valueText?: string;
  showValue?: boolean;
  ariaLabel?: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * ClassCove progress bar adhering to DESIGN.md mint and mustard card rules.
 */
export function ProgressBar({
  value,
  max = 100,
  tone = "mint",
  trackTone = "subtle",
  label,
  valueText,
  showValue = true,
  ariaLabel,
  size = "md",
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(value, safeMax));
  const percent = Math.round((clamped / safeMax) * 100);
  const displayValue = valueText ?? `${percent}%`;

  const trackClasses =
    trackTone === "frosted"
      ? tone === "mustard"
        ? "bg-on-pastel-mustard/15 dark:bg-surface/50"
        : "bg-surface/65 dark:bg-surface/50"
      : "bg-surface-subtle";

  const fillClasses =
    tone === "mustard" ? "bg-progress-mustard" : "bg-progress-mint";

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <div
        role="progressbar"
        aria-label={ariaLabel ?? label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className={cn(
          "w-full overflow-hidden rounded-full",
          size === "sm" ? "h-1.5" : "h-2",
          trackClasses
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-[var(--duration-surface-enter)] ease-surface-enter",
            fillClasses
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-label-sm">
          <span className="truncate opacity-85">{label ?? ""}</span>
          {showValue && (
            <span className="shrink-0 font-semibold tabular-nums">
              {displayValue}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
