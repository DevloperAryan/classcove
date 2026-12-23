"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import {
  BottomNav,
  STUDENT_NAV_ITEMS,
  TopNav,
} from "@/components/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "");
}

function getStudentActiveId(pathname: string): string {
  const path = normalizePathname(pathname);
  if (path === "/s") return "home";
  if (path === "/s/results" || path.startsWith("/s/results/")) {
    return "results";
  }
  if (path === "/s/fees" || path.startsWith("/s/fees/")) {
    return "fees";
  }
  if (path === "/s/alerts" || path.startsWith("/s/alerts/")) {
    return "alerts";
  }
  if (
    path === "/s/profile" ||
    path.startsWith("/s/profile/") ||
    path === "/s/settings" ||
    path.startsWith("/s/settings/")
  ) {
    return "profile";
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

export function StudentTopNavFrame({
  activeId,
  onNavigate,
}: {
  activeId: string;
  onNavigate?: (id: string) => void;
}) {
  return (
    <TopNav
      items={STUDENT_NAV_ITEMS}
      activeId={activeId}
      onNavigate={onNavigate}
      logoHref="/s"
      logoAriaLabel="ClassCove Student home"
      className="md:sticky md:top-0 md:z-30"
      actions={
        <>
          <ThemeToggle variant="icon" />
          <Button
            variant="surface"
            size="icon"
            aria-label="Student settings"
            nativeButton={false}
            render={<Link href="/s/settings" prefetch={true} />}
          >
            <Settings aria-hidden="true" />
          </Button>
        </>
      }
    />
  );
}

export function StudentTopNav() {
  const pathname = usePathname();
  const routeActiveId = getStudentActiveId(pathname);
  const { activeId, onNavigate } = useOptimisticTab(routeActiveId, pathname);
  return <StudentTopNavFrame activeId={activeId} onNavigate={onNavigate} />;
}

export function StudentBottomNavFrame({
  activeId,
  onNavigate,
}: {
  activeId: string;
  onNavigate?: (id: string) => void;
}) {
  return (
    <BottomNav
      role="student"
      items={STUDENT_NAV_ITEMS}
      activeId={activeId}
      onNavigate={onNavigate}
    />
  );
}

export function StudentBottomNav() {
  const pathname = usePathname();
  const routeActiveId = getStudentActiveId(pathname);
  const { activeId, onNavigate } = useOptimisticTab(routeActiveId, pathname);
  return <StudentBottomNavFrame activeId={activeId} onNavigate={onNavigate} />;
}
