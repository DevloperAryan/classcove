import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface AuthPreviewNoticeProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onReset?: () => void;
  className?: string;
}

/**
 * Inline confirmation card shown after valid client-side submission while auth is UI-only.
 */
export function AuthPreviewNotice({
  title,
  description,
  actionLabel,
  actionHref,
  onReset,
  className,
}: AuthPreviewNoticeProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-outline bg-surface-subtle p-4 text-on-surface",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <CheckCircle2
          className="mt-0.5 size-5 shrink-0 text-on-surface"
          aria-hidden="true"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-label-lg text-on-surface">{title}</p>
          <p className="text-body-md text-on-surface-muted">{description}</p>
        </div>
      </div>

      {(actionHref || onReset) && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {actionHref && actionLabel && (
            <Link
              href={actionHref}
              prefetch={true}
              className={cn(buttonVariants({ size: "sm" }), "min-h-11 px-4")}
            >
              <span>{actionLabel}</span>
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
          {onReset && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="min-h-11 px-4"
            >
              Edit details
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
