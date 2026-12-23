import * as React from "react";
import { Suspense } from "react";
import {
  StudentBottomNav,
  StudentBottomNavFrame,
  StudentTopNav,
  StudentTopNavFrame,
} from "@/components/student-nav";

export interface StudentShellProps {
  children: React.ReactNode;
}

/**
 * Responsive Student app shell under /s (Server Component wrapping isolated client nav slots):
 * - < 768px: bottom navigation (Home, Results, Fees, Alerts, Profile)
 * - 768px+: top navigation bar + 1100px max content container
 */
export function StudentShell({ children }: StudentShellProps) {
  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-clip bg-background text-on-background">
      <Suspense fallback={<StudentTopNavFrame activeId="" />}>
        <StudentTopNav />
      </Suspense>

      <main className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col gap-6 px-5 pt-5 pb-8 md:px-6 md:pt-7 md:pb-10">
        {children}
      </main>

      <Suspense fallback={<StudentBottomNavFrame activeId="" />}>
        <StudentBottomNav />
      </Suspense>
    </div>
  );
}
