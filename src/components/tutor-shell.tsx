import * as React from "react";
import { Suspense } from "react";
import {
  TutorBottomNav,
  TutorBottomNavFrame,
  TutorSidebarFrame,
  TutorSidebarNav,
} from "@/components/tutor-nav";

export interface TutorShellProps {
  children: React.ReactNode;
}

/**
 * Responsive Tutor app shell (Server Component wrapping isolated client nav slots):
 * - < 768px: bottom navigation (Home, Batches, Students, Fees, More)
 * - 768px–1023px: icon-only left sidebar (7 links)
 * - 1024px+: full 240px left sidebar (7 links) + 1200px max content container
 */
export function TutorShell({ children }: TutorShellProps) {
  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-clip bg-background text-on-background md:flex-row">
      <Suspense fallback={<TutorSidebarFrame activeId="" />}>
        <TutorSidebarNav />
      </Suspense>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-6 px-5 pt-5 pb-8 md:px-6 md:pt-7 md:pb-10 lg:px-8">
          {children}
        </main>

        <Suspense fallback={<TutorBottomNavFrame activeId="" />}>
          <TutorBottomNav />
        </Suspense>
      </div>
    </div>
  );
}
