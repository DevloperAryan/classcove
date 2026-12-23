import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  logoHref?: string;
  logoAriaLabel?: string;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * ClassCove page header supporting optional back navigation, mobile role-home logo link, eyebrow metadata, subtitle, and right actions.
 */
export function PageHeader({
  title,
  eyebrow,
  subtitle,
  backHref,
  backLabel = "Go back",
  logoHref,
  logoAriaLabel = "ClassCove home",
  actions,
  className,
}: PageHeaderProps) {
  if (backHref) {
    return (
      <header className={cn("flex flex-col gap-3", className)}>
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="surface"
            size="icon"
            aria-label={backLabel}
            nativeButton={false}
            render={<Link href={backHref} prefetch={true} />}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>

          {actions && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          {eyebrow && (
            <p className="truncate text-label-sm text-on-surface-muted">
              {eyebrow}
            </p>
          )}
          <h1 className="text-headline-lg text-balance text-on-background">
            {title}
          </h1>
          {subtitle && (
            <p className="text-body-md text-on-surface-muted">{subtitle}</p>
          )}
        </div>
      </header>
    );
  }

  return (
    <header
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        {logoHref && (
          <Logo
            variant="icon"
            size="sm"
            href={logoHref}
            ariaLabel={logoAriaLabel}
            className="md:hidden"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {eyebrow && (
            <p className="truncate text-label-sm text-on-surface-muted">
              {eyebrow}
            </p>
          )}
          <h1 className="text-headline-lg text-balance text-on-background">
            {title}
          </h1>
          {subtitle && (
            <p className="text-body-md text-on-surface-muted">{subtitle}</p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
