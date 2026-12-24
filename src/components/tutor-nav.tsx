"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BottomNav,
  SidebarNav,
  TUTOR_NAV_ITEMS,
  TUTOR_SIDEBAR_ITEMS,
} from "@/components/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { COACHING_IDENTITY } from "@/lib/sample-data";

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "");
}

function getTutorSidebarActiveId(pathname: string): string {
  const path = normalizePathname(pathname);
  if (path === "/tutor") return "home";
  if (path === "/tutor/batches" || path.startsWith("/tutor/batches/")) {
    return "batches";
  }
  if (path === "/tutor/students" || path.startsWith("/tutor/students/")) {
    return "students";
  }
  if (path === "/tutor/tests" || path.startsWith("/tutor/tests/")) {
    return "tests";
  }
  if (path === "/tutor/fees" || path.startsWith("/tutor/fees/")) {
    return "fees";
  }
  if (
    path === "/tutor/announcements" ||
    path.startsWith("/tutor/announcements/")
  ) {
    return "announcements";
  }
  if (path === "/tutor/settings" || path.startsWith("/tutor/settings/")) {
    return "settings";
  }
  return "";
}

function getTutorBottomActiveId(pathname: string): string {
  const path = normalizePathname(pathname);
  if (path === "/tutor") return "home";
  if (path === "/tutor/batches" || path.startsWith("/tutor/batches/")) {
    return "batches";
  }
  if (path === "/tutor/students" || path.startsWith("/tutor/students/")) {
    return "students";
  }
  if (path === "/tutor/fees" || path.startsWith("/tutor/fees/")) {
    return "fees";
  }
  if (
    path === "/tutor/more" ||
    path === "/tutor/tests" ||
    path.startsWith("/tutor/tests/") ||
    path === "/tutor/announcements" ||
    path.startsWith("/tutor/announcements/") ||
    path === "/tutor/settings" ||
    path.startsWith("/tutor/settings/")
  ) {
    return "more";
  }
  return "";
}

function useOptimisticTab(routeActiveId: string, pathname: string) {
  const [pending, setPending] = React.useState<{
    id: string;
    fromPath: string;
  } | null>(null);

  const activeId =
    pending && pending.fromPath === pathname ? pending.id : routeActiveId;

  const onNavigate = React.useCallback(
    (id: string) => {
      if (id === routeActiveId) return;
      setPending({ id, fromPath: pathname });
    },
    [pathname, routeActiveId]
  );

  return { activeId, onNavigate };
}

function TutorSidebarFooter() {
  return (
    <div className="flex flex-col items-center gap-3 lg:items-stretch">
      <Link
        href="/tutor/settings"
        prefetch={true}
        title={`${COACHING_IDENTITY.coachingName} settings`}
        className="flex min-h-11 items-center justify-center gap-3 rounded-full p-0.5 transition-colors duration-[var(--duration-state-change)] ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface lg:justify-start lg:px-1.5"
      >
        <span className="relative size-10 shrink-0 overflow-hidden rounded-full border border-outline/60 bg-surface-subtle">
          <Image
            src={COACHING_IDENTITY.avatarUrl}
            alt=""
            fill
            sizes="40px"
            className="object-cover"
          />
        </span>
        <span className="hidden min-w-0 flex-1 flex-col lg:flex">
          <span className="truncate text-label-sm font-semibold text-on-surface">
            {COACHING_IDENTITY.coachingName}
          </span>
          <span className="truncate text-label-sm text-on-surface-muted">
            {COACHING_IDENTITY.tutorName}
          </span>
        </span>
        <span className="sr-only">
          {`${COACHING_IDENTITY.coachingName} settings`}
        </span>
      </Link>

      <div className="flex items-center justify-center lg:justify-between lg:gap-2 lg:px-1.5">
        <span className="hidden text-label-sm text-on-surface-muted lg:inline">
          Theme
        </span>
        <ThemeToggle variant="icon" />
      </div>
    </div>
  );
}

export function TutorSidebarFrame({
  activeId,
  onNavigate,
}: {
  activeId: string;
  onNavigate?: (id: string) => void;
}) {
  return (
    <SidebarNav
      items={TUTOR_SIDEBAR_ITEMS}
      activeId={activeId}
      onNavigate={onNavigate}
      workspaceName="Tutor Workspace"
      logoHref="/tutor"
      logoAriaLabel="ClassCove Tutor home"
      footer={<TutorSidebarFooter />}
      className="md:sticky md:top-0 md:h-dvh md:overflow-y-auto"
    />
  );
}

export function TutorSidebarNav() {
  const pathname = usePathname();
  const routeActiveId = getTutorSidebarActiveId(pathname);
  const { activeId, onNavigate } = useOptimisticTab(routeActiveId, pathname);
  return <TutorSidebarFrame activeId={activeId} onNavigate={onNavigate} />;
}

export function TutorBottomNavFrame({
  activeId,
  onNavigate,
}: {
  activeId: string;
  onNavigate?: (id: string) => void;
}) {
  return (
    <BottomNav
      role="tutor"
      items={TUTOR_NAV_ITEMS}
      activeId={activeId}
      onNavigate={onNavigate}
    />
  );
}

export function TutorBottomNav() {
  const pathname = usePathname();
  const routeActiveId = getTutorBottomActiveId(pathname);
  const { activeId, onNavigate } = useOptimisticTab(routeActiveId, pathname);
  return <TutorBottomNavFrame activeId={activeId} onNavigate={onNavigate} />;
}
