import * as React from "react";
import Link from "next/link";
import { Inbox } from "lucide-react";
import { Card, type PastelTone } from "@/components/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  tone?: "subtle" | PastelTone;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  className?: string;
}

const ICON_WELL_CLASSES: Record<NonNullable<EmptyStateProps["tone"]>, string> = {
  subtle: "bg-surface-subtle text-on-surface",
  lavender: "bg-pastel-lavender text-on-pastel-lavender",
  mustard: "bg-pastel-mustard text-on-pastel-mustard",
  mint: "bg-pastel-mint text-on-pastel-mint",
  peach: "bg-pastel-peach text-on-pastel-peach",
};

function renderAction(
  action: EmptyStateAction,
  variant: "default" | "outline"
) {
  if (action.href && !action.onClick) {
    return (
      <Button
        variant={variant}
        disabled={action.disabled}
        nativeButton={false}
        render={<Link href={action.href} />}
      >
        {action.icon}
        <span>{action.label}</span>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={variant}
      disabled={action.disabled}
      onClick={action.onClick}
    >
      {action.icon}
      <span>{action.label}</span>
    </Button>
  );
}

/**
 * Friendly empty state card with icon badge, clear message, and optional CTA buttons.
 */
export function EmptyState({
  icon,
  title,
  description,
  tone = "subtle",
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <Card
      variant="elevated"
      className={cn("items-center px-6 py-10 text-center", className)}
    >
      <div
        aria-hidden="true"
        className={cn(
          "flex size-14 items-center justify-center rounded-full",
          ICON_WELL_CLASSES[tone]
        )}
      >
        {icon ?? <Inbox className="size-6" />}
      </div>

      <div className="flex max-w-sm flex-col gap-1.5">
        <h3 className="text-title-md text-on-surface">{title}</h3>
        <p className="text-body-md text-on-surface-muted">{description}</p>
      </div>

      {(action || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {action && renderAction(action, "default")}
          {secondaryAction && renderAction(secondaryAction, "outline")}
        </div>
      )}
    </Card>
  );
}
