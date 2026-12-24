import * as React from "react";
import Link from "next/link";
import { Card, type PastelTone } from "@/components/card";
import { cn } from "@/lib/utils";

export type StatCardTone = "surface" | PastelTone;

export interface StatCardProps {
  label: string;
  /** Optional shorter visual label rendered below `sm` (screen readers still read `label`). */
  shortLabel?: string;
  value: string | number;
  /** Optional compact formatted value rendered below `sm` (e.g. `₹32.5k`). */
  compactValue?: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: StatCardTone;
  /** "compact" fits 3-up rows on 360px phones; "default" fits desktop dashboard summary cards. */
  size?: "compact" | "default";
  href?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Pastel or elevated KPI summary card with tabular numerals for counts and ₹ totals.
 */
export function StatCard({
  label,
  shortLabel,
  value,
  compactValue,
  subtitle,
  icon,
  tone = "lavender",
  size = "default",
  href,
  disabled = false,
  className,
}: StatCardProps) {
  const isCompact = size === "compact";
  const isSurface = tone === "surface";

  const cardContent = (
    <Card
      variant={isSurface ? "elevated" : "pastel"}
      tone={isSurface ? undefined : tone}
      interactive={Boolean(href)}
      disabled={disabled}
      className={cn(
        "h-full gap-0",
        isCompact
          ? "rounded-lg px-3 py-3 sm:px-4 sm:py-4"
          : "rounded-2xl px-4 py-4 lg:px-5 lg:py-5",
        className
      )}
    >
      <div
        className={cn(
          "flex h-full items-center justify-between gap-2.5 lg:gap-3",
          isCompact && "items-start"
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              "truncate text-label-sm",
              isSurface ? "text-on-surface-muted" : "opacity-85"
            )}
          >
            {shortLabel ? (
              <>
                <span className="sr-only sm:hidden">{label}</span>
                <span aria-hidden="true" className="sm:hidden">
                  {shortLabel}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </>
            ) : (
              label
            )}
          </span>
          <span
            className={cn(
              "whitespace-nowrap tabular-nums",
              isCompact
                ? "truncate text-title-md font-bold sm:text-title-lg"
                : "mt-0.5 text-headline-lg font-extrabold xl:text-display-lg"
            )}
          >
            {compactValue !== undefined ? (
              <>
                <span className="sm:hidden">{compactValue}</span>
                <span className="hidden sm:inline">{value}</span>
              </>
            ) : (
              value
            )}
          </span>
          {subtitle && (
            <span
              className={cn(
                "truncate text-label-sm",
                isCompact ? "mt-0.5" : "mt-1",
                isSurface ? "text-on-surface-muted" : "opacity-85"
              )}
            >
              {subtitle}
            </span>
          )}
        </div>

        {icon && !isCompact && (
          <span
            aria-hidden="true"
            className={cn(
              "hidden size-11 shrink-0 items-center justify-center rounded-full lg:flex xl:size-12",
              isSurface
                ? "bg-surface-subtle text-on-surface"
                : "bg-surface text-on-surface shadow-card"
            )}
          >
            {icon}
          </span>
        )}
      </div>
    </Card>
  );

  if (href && !disabled) {
    return (
      <Link
        href={href}
        prefetch={true}
        className={cn(
          "block h-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          isCompact ? "rounded-lg" : "rounded-2xl"
        )}
      >
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
