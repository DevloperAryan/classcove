"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Card } from "@/components/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  retryDisabled?: boolean;
  variant?: "card" | "inline";
  className?: string;
}

/**
 * Accessible error message block with semantic unpaid/error tokens and optional retry action.
 */
export function ErrorMessage({
  title = "Unable to load data",
  message,
  onRetry,
  retryLabel = "Try again",
  retryDisabled = false,
  variant = "card",
  className,
}: ErrorMessageProps) {
  if (variant === "inline") {
    return (
      <div
        role="alert"
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-md border border-status-unpaid/25 bg-status-unpaid-bg px-4 py-3 text-status-unpaid",
          className
        )}
      >
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-label-lg">{title}</p>
            <p className="text-body-md opacity-90">{message}</p>
          </div>
        </div>
        {onRetry && (
          <Button
            type="button"
            variant="surface"
            size="sm"
            disabled={retryDisabled}
            onClick={onRetry}
            className="min-h-11 px-4"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            <span>{retryLabel}</span>
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card
      role="alert"
      variant="elevated"
      className={cn(
        "items-center border-status-unpaid/25 px-6 py-8 text-center",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full bg-status-unpaid-bg text-status-unpaid"
      >
        <AlertCircle className="size-6" />
      </div>

      <div className="flex max-w-sm flex-col gap-1.5">
        <h3 className="text-title-md text-on-surface">{title}</h3>
        <p className="text-body-md text-on-surface-muted">{message}</p>
      </div>

      {onRetry && (
        <Button
          type="button"
          variant="outline"
          disabled={retryDisabled}
          onClick={onRetry}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          <span>{retryLabel}</span>
        </Button>
      )}
    </Card>
  );
}
