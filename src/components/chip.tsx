"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PastelTone } from "@/components/card";

export type ChipTone =
  | "default"
  | PastelTone
  | "paid"
  | "partial"
  | "unpaid";

const FILTER_TONE_CLASSES: Record<ChipTone, string> = {
  default:
    "bg-surface text-on-surface border border-outline/60 shadow-card hover:bg-surface-subtle",
  lavender:
    "bg-pastel-lavender text-on-pastel-lavender border border-transparent hover:opacity-90",
  mustard:
    "bg-pastel-mustard text-on-pastel-mustard border border-transparent hover:opacity-90",
  mint: "bg-pastel-mint text-on-pastel-mint border border-transparent hover:opacity-90",
  peach:
    "bg-pastel-peach text-on-pastel-peach border border-transparent hover:opacity-90",
  paid: "bg-status-paid-bg text-status-paid border border-transparent hover:opacity-90",
  partial:
    "bg-status-partial-bg text-status-partial border border-transparent hover:opacity-90",
  unpaid:
    "bg-status-unpaid-bg text-status-unpaid border border-transparent hover:opacity-90",
};

const BATCH_TONE_CLASSES: Record<PastelTone | "subtle", string> = {
  lavender: "bg-pastel-lavender text-on-pastel-lavender",
  mustard: "bg-pastel-mustard text-on-pastel-mustard",
  mint: "bg-pastel-mint text-on-pastel-mint",
  peach: "bg-pastel-peach text-on-pastel-peach",
  subtle: "bg-surface-subtle text-on-surface-subtle",
};

export interface FilterChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "filter";
  active?: boolean;
  tone?: ChipTone;
  count?: number | string;
  /** "inline" renders `All (84)`; "pill" renders the inner white count badge seen on Batches. */
  countStyle?: "inline" | "pill";
  icon?: React.ReactNode;
}

export interface BatchChipProps {
  variant: "batch";
  children: React.ReactNode;
  tone?: PastelTone | "subtle";
  className?: string;
}

export type ChipProps = FilterChipProps | BatchChipProps;

/**
 * Rounded-full ClassCove chip supporting filter chips (with counts) and batch tag pills.
 */
export function Chip(props: ChipProps) {
  if (props.variant === "batch") {
    const { children, tone = "lavender", className } = props;
    return (
      <Badge
        variant="ghost"
        className={cn(
          "rounded-full border-transparent px-2.5 py-0.5 text-label-sm font-medium",
          BATCH_TONE_CLASSES[tone],
          className
        )}
      >
        {children}
      </Badge>
    );
  }

  const {
    variant: _variant,
    active = false,
    tone = "default",
    count,
    countStyle,
    icon,
    disabled = false,
    children,
    className,
    type = "button",
    ...rest
  } = props;
  void _variant;

  const isPastel =
    tone === "lavender" ||
    tone === "mustard" ||
    tone === "mint" ||
    tone === "peach";
  const resolvedCountStyle = countStyle ?? (isPastel ? "pill" : "inline");

  const activeClasses =
    "bg-primary text-on-primary border border-transparent shadow-card";

  return (
    <button
      type={type}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 py-2 text-label-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,opacity,transform] duration-[var(--duration-state-change)] ease-state-change outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        resolvedCountStyle === "pill" && count !== undefined && "pr-2",
        active ? activeClasses : FILTER_TONE_CLASSES[tone],
        className
      )}
      {...rest}
    >
      {icon && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>
        {children}
        {count !== undefined && resolvedCountStyle === "inline" && (
          <span className="tabular-nums">{` (${count})`}</span>
        )}
      </span>
      {count !== undefined && resolvedCountStyle === "pill" && (
        <span
          className={cn(
            "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-label-sm font-semibold tabular-nums",
            active
              ? "bg-on-primary text-primary"
              : "bg-surface text-on-surface"
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
