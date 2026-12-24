"use client";

import * as React from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  ClipboardList,
  Home,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Megaphone,
  Settings,
  User,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

export interface NavItem {
  id: string;
  label: string;
  href?: string;
  icon: LucideIcon;
  badge?: number | string;
  disabled?: boolean;
}

export const TUTOR_NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Home", href: "/tutor", icon: Home },
  { id: "batches", label: "Batches", href: "/tutor/batches", icon: Layers },
  { id: "students", label: "Students", href: "/tutor/students", icon: Users },
  { id: "fees", label: "Fees", href: "/tutor/fees", icon: Wallet },
  { id: "more", label: "More", href: "/tutor/more", icon: LayoutGrid },
];

export const TUTOR_SIDEBAR_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Dashboard", href: "/tutor", icon: LayoutDashboard },
  { id: "batches", label: "My Batches", href: "/tutor/batches", icon: Layers },
  { id: "students", label: "Students", href: "/tutor/students", icon: Users },
  {
    id: "tests",
    label: "Tests & Marks",
    href: "/tutor/tests",
    icon: ClipboardList,
  },
  { id: "fees", label: "Fees Tracker", href: "/tutor/fees", icon: Wallet },
  {
    id: "announcements",
    label: "Announcements",
    href: "/tutor/announcements",
    icon: Megaphone,
  },
  { id: "settings", label: "Settings", href: "/tutor/settings", icon: Settings },
];

export const STUDENT_NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Home", href: "/s", icon: Home },
  { id: "results", label: "Results", href: "/s/results", icon: Award },
  { id: "fees", label: "Fees", href: "/s/fees", icon: Wallet },
  { id: "alerts", label: "Alerts", href: "/s/alerts", icon: Bell },
  { id: "profile", label: "Profile", href: "/s/profile", icon: User },
];

function renderNavElement(
  item: NavItem,
  isActive: boolean,
  onSelect: ((id: string) => void) | undefined,
  onNavigate: ((id: string) => void) | undefined,
  className: string,
  ariaLabel: string | undefined,
  title: string | undefined,
  children: React.ReactNode
) {
  if (onSelect || !item.href) {
    return (
      <button
        key={item.id}
        type="button"
        disabled={item.disabled}
        aria-label={ariaLabel}
        title={title}
        aria-current={isActive ? "page" : undefined}
        onClick={() => onSelect?.(item.id)}
        className={className}
      >
        {children}
      </button>
    );
  }

  if (item.disabled) {
    return (
      <span
        key={item.id}
        aria-disabled="true"
        aria-label={ariaLabel}
        title={title}
        className={cn(className, "pointer-events-none opacity-50")}
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      key={item.id}
      href={item.href}
      prefetch={true}
      aria-label={ariaLabel}
      title={title}
      aria-current={isActive ? "page" : undefined}
      onNavigate={onNavigate ? () => onNavigate(item.id) : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}

export interface BottomNavProps {
  role?: "tutor" | "student";
  items?: readonly NavItem[];
  activeId: string;
  onSelect?: (id: string) => void;
  onNavigate?: (id: string) => void;
  /** "fixed" pins to the bottom on mobile (<768px); "embedded" renders inline for preview frames. */
  mode?: "fixed" | "embedded";
  ariaLabel?: string;
  className?: string;
}

/**
 * Floating pill-style mobile bottom navigation bar (5 items, active item as solid primary pill).
 */
export function BottomNav({
  role = "tutor",
  items,
  activeId,
  onSelect,
  onNavigate,
  mode = "fixed",
  ariaLabel,
  className,
}: BottomNavProps) {
  const navItems =
    items ?? (role === "student" ? STUDENT_NAV_ITEMS : TUTOR_NAV_ITEMS);
  const label =
    ariaLabel ??
    (role === "student" ? "Student navigation" : "Tutor navigation");

  return (
    <nav
      aria-label={label}
      className={cn(
        mode === "fixed"
          ? "sticky bottom-0 z-30 mt-auto bg-background/95 px-3 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-xs sm:px-5 md:hidden"
          : "w-full",
        className
      )}
    >
      <div className="mx-auto flex w-full max-w-[390px] items-center justify-between gap-0.5 rounded-full border border-outline/60 bg-surface px-1.5 py-2 shadow-card sm:gap-1 sm:px-2.5">
        {navItems.map((item) => {
          const isActive = item.id === activeId;
          const Icon = item.icon;

          const itemClass = cn(
            "relative min-h-11 rounded-full transition-[color,background-color,opacity,transform] duration-[var(--duration-state-change)] ease-state-change outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
            isActive
              ? "inline-flex shrink-0 items-center justify-center gap-1 bg-primary px-2.5 py-2 text-on-primary sm:gap-1.5 sm:px-3.5"
              : "flex min-w-11 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 py-1 text-on-surface-muted hover:text-on-surface"
          );

          return renderNavElement(
            item,
            isActive,
            onSelect,
            onNavigate,
            itemClass,
            undefined,
            undefined,
            <>
              <Icon
                className={cn(
                  "shrink-0",
                  isActive ? "size-4 sm:size-[18px]" : "size-5"
                )}
                strokeWidth={isActive ? 2.25 : 1.9}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "max-w-full whitespace-nowrap text-label-sm",
                  isActive ? "font-semibold" : "font-medium"
                )}
              >
                {item.label}
              </span>
            </>
          );
        })}
      </div>
    </nav>
  );
}

export interface SidebarNavProps {
  items?: readonly NavItem[];
  activeId: string;
  onSelect?: (id: string) => void;
  onNavigate?: (id: string) => void;
  workspaceName?: string;
  logoHref?: string;
  logoAriaLabel?: string;
  /** "responsive" shows icon-only rail on tablet (768-1023px) and 240px sidebar on desktop (1024px+). */
  layout?: "responsive" | "collapsed" | "expanded";
  footer?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}

/**
 * Tutor sidebar navigation: icon-only rail at 768-1023px and full 240px sidebar at 1024px+.
 */
export function SidebarNav({
  items = TUTOR_NAV_ITEMS,
  activeId,
  onSelect,
  onNavigate,
  workspaceName = "Bright Academy",
  logoHref,
  logoAriaLabel = "ClassCove Tutor home",
  layout = "responsive",
  footer,
  ariaLabel = "Tutor sidebar navigation",
  className,
}: SidebarNavProps) {
  const isResponsive = layout === "responsive";
  const isCollapsedOnly = layout === "collapsed";

  return (
    <aside
      aria-label={ariaLabel}
      className={cn(
        "flex shrink-0 flex-col justify-between border-r border-outline/70 bg-surface p-3 text-on-surface",
        isResponsive && "hidden md:flex md:w-[76px] lg:w-[240px] lg:p-4",
        isCollapsedOnly && "w-[76px]",
        layout === "expanded" && "w-[240px] p-4",
        className
      )}
    >
      <div className="flex flex-col gap-5">
        <div
          className={cn(
            "flex items-center gap-3 px-1 pt-1",
            isResponsive && "justify-center lg:justify-start lg:px-2",
            isCollapsedOnly && "justify-center",
            layout === "expanded" && "px-2"
          )}
        >
          {isCollapsedOnly ? (
            <Logo
              variant="icon"
              size="md"
              href={logoHref}
              ariaLabel={logoAriaLabel}
            />
          ) : layout === "expanded" ? (
            <div className="flex flex-col gap-1">
              <Logo
                variant="full"
                size="sm"
                href={logoHref}
                ariaLabel={logoAriaLabel}
                className={logoHref ? "justify-start" : undefined}
              />
              {workspaceName && (
                <span className="truncate text-label-sm text-on-surface-muted">
                  {workspaceName}
                </span>
              )}
            </div>
          ) : (
            <>
              <Logo
                variant="icon"
                size="md"
                href={logoHref}
                ariaLabel={logoAriaLabel}
                className="lg:hidden"
              />
              <div className="hidden flex-col gap-1 lg:flex">
                <Logo
                  variant="full"
                  size="sm"
                  href={logoHref}
                  ariaLabel={logoAriaLabel}
                  className={logoHref ? "justify-start" : undefined}
                />
                {workspaceName && (
                  <span className="truncate text-label-sm text-on-surface-muted">
                    {workspaceName}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        <nav className="flex flex-col gap-1.5">
          {items.map((item) => {
            const isActive = item.id === activeId;
            const Icon = item.icon;

            const itemClass = cn(
              "inline-flex min-h-11 items-center rounded-full text-label-lg transition-[color,background-color,opacity] duration-[var(--duration-state-change)] ease-state-change outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
              isResponsive &&
                "w-11 justify-center px-0 lg:w-full lg:justify-start lg:gap-3 lg:px-4",
              isCollapsedOnly && "w-11 justify-center px-0 mx-auto",
              layout === "expanded" && "w-full justify-start gap-3 px-4",
              isActive
                ? "bg-primary text-on-primary shadow-card"
                : "text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface"
            );

            return renderNavElement(
              item,
              isActive,
              onSelect,
              onNavigate,
              itemClass,
              isCollapsedOnly ? item.label : undefined,
              isCollapsedOnly || isResponsive ? item.label : undefined,
              <>
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span
                  className={cn(
                    "truncate",
                    isCollapsedOnly && "sr-only",
                    isResponsive && "sr-only lg:not-sr-only"
                  )}
                >
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2 py-0.5 text-label-sm tabular-nums",
                      isActive
                        ? "bg-on-primary/15 text-on-primary"
                        : "bg-surface-subtle text-on-surface",
                      isCollapsedOnly && "hidden",
                      isResponsive && "hidden lg:inline-flex"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </>
            );
          })}
        </nav>
      </div>

      {footer && (
        <div
          className={cn(
            "border-t border-outline/60 pt-3",
            isResponsive && "flex justify-center lg:block",
            isCollapsedOnly && "flex justify-center"
          )}
        >
          {footer}
        </div>
      )}
    </aside>
  );
}

export interface TopNavProps {
  items?: readonly NavItem[];
  activeId: string;
  onSelect?: (id: string) => void;
  onNavigate?: (id: string) => void;
  logoHref?: string;
  logoAriaLabel?: string;
  actions?: React.ReactNode;
  /** "responsive" hides below 768px; "embedded" stays visible inside preview frames. */
  mode?: "responsive" | "embedded";
  ariaLabel?: string;
  className?: string;
}

/**
 * Student top navigation bar for tablet (768px+) and desktop (max 1100px content width).
 */
export function TopNav({
  items = STUDENT_NAV_ITEMS,
  activeId,
  onSelect,
  onNavigate,
  logoHref,
  logoAriaLabel = "ClassCove Student home",
  actions,
  mode = "responsive",
  ariaLabel = "Student top navigation",
  className,
}: TopNavProps) {
  return (
    <header
      className={cn(
        "w-full border-b border-outline/60 bg-surface text-on-surface",
        mode === "responsive" ? "hidden md:block" : "block",
        className
      )}
    >
      <div className="mx-auto flex min-h-16 w-full max-w-[1100px] items-center justify-between gap-4 px-5 py-2.5">
        <Logo
          variant="full"
          size="sm"
          href={logoHref}
          ariaLabel={logoAriaLabel}
        />

        <nav
          aria-label={ariaLabel}
          className="flex flex-wrap items-center gap-1.5"
        >
          {items.map((item) => {
            const isActive = item.id === activeId;
            const Icon = item.icon;

            const itemClass = cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-label-sm font-semibold transition-[color,background-color,opacity] duration-[var(--duration-state-change)] ease-state-change outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
              isActive
                ? "bg-primary text-on-primary shadow-card"
                : "text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface"
            );

            return renderNavElement(
              item,
              isActive,
              onSelect,
              onNavigate,
              itemClass,
              undefined,
              undefined,
              <>
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </>
            );
          })}
        </nav>

        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>
    </header>
  );
}
