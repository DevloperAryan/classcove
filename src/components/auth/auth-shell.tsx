import * as React from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

export interface AuthShellProps {
  /** Compact pill label shown next to the theme toggle (e.g. "Tutor Portal"). */
  portalLabel?: string;
  /** Desktop right-hand pastel panel; hidden on mobile unless rendered separately inside the form slot. */
  aside: React.ReactNode;
  /** Optional footer note displayed at the bottom of the left column. */
  footer?: React.ReactNode;
  /** Custom top bar override (used by /tutor/setup which shows a back button + help icon). */
  topBar?: React.ReactNode;
  /** Adjusts the column split between form and side panel on lg+ screens. */
  split?: "auth" | "setup";
  children: React.ReactNode;
}

/**
 * Responsive ClassCove auth & onboarding shell.
 * Single-column phone-first layout (360px+) that expands to a rounded split card on desktop (1024px+).
 */
export function AuthShell({
  portalLabel,
  aside,
  footer,
  topBar,
  split = "auth",
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-background text-on-background">
      <div
        className={cn(
          "mx-auto flex min-h-dvh w-full flex-col lg:items-center lg:justify-center lg:px-8 lg:py-8",
          split === "setup" ? "lg:max-w-[1040px]" : "lg:max-w-[1200px]"
        )}
      >
        <main
          className={cn(
            "flex flex-1 flex-col px-4 pt-4 pb-8 sm:px-5 lg:w-full lg:flex-none lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-8 lg:rounded-2xl lg:border lg:border-outline/70 lg:bg-surface lg:p-6 lg:shadow-card xl:p-8",
            split === "auth" && "lg:min-h-[680px] xl:min-h-[720px]"
          )}
        >
          {/* Left column: branding + form */}
          <section
            className={cn(
              "flex min-w-0 flex-1 flex-col justify-between gap-6 lg:px-2 lg:py-2",
              split === "setup" ? "lg:col-span-7" : "lg:col-span-5"
            )}
          >
            {topBar ?? (
              <header className="flex items-center justify-between gap-3">
                <Logo href="/" size="sm" preload ariaLabel="ClassCove home" />
                <div className="flex shrink-0 items-center gap-2">
                  {portalLabel && (
                    <span className="hidden rounded-full bg-surface-subtle px-3 py-1.5 text-label-sm font-semibold text-on-surface-muted sm:inline-flex">
                      {portalLabel}
                    </span>
                  )}
                  <ThemeToggle variant="icon" />
                </div>
              </header>
            )}

            <div className="flex flex-1 flex-col justify-center">
              {children}
            </div>

            {footer && <div className="pt-2">{footer}</div>}
          </section>

          {/* Right column: desktop pastel panel */}
          <aside
            className={cn(
              "hidden min-w-0 lg:flex",
              split === "setup" ? "lg:col-span-5" : "lg:col-span-7"
            )}
          >
            {aside}
          </aside>
        </main>
      </div>
    </div>
  );
}
