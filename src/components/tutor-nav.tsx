"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  BottomNav,
  SidebarNav,
  TUTOR_NAV_ITEMS,
  TUTOR_SIDEBAR_ITEMS,
} from "@/components/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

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
    <div className="flex items-center justify-center lg:justify-between lg:gap-3">
      <div className="hidden min-w-0 flex-col lg:flex">
        <span className="truncate text-label-sm font-semibold text-on-surface">
          Bright Academy
        </span>
        <span className="truncate text-label-sm text-on-surface-muted">
          Theme
        </span>
      </div>
      <ThemeToggle variant="icon" />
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
