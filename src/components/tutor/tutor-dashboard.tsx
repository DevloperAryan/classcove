import Image from "next/image";
import Link from "next/link";
import {
  ClipboardPlus,
  Layers,
  Megaphone,
  Plus,
  PlusCircle,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { BatchCard } from "@/components/batch-card";
import { EmptyState } from "@/components/empty-state";
import { Logo } from "@/components/logo";
import { SectionHeader } from "@/components/section-header";
import { StatCard } from "@/components/stat-card";
import { DashboardSearchForm } from "@/components/tutor/dashboard-search-form";
import { PendingFeesSection } from "@/components/tutor/pending-fees-section";
import { RecentAnnouncementsSection } from "@/components/tutor/recent-announcements-section";
import { RecentTestsSection } from "@/components/tutor/recent-tests-section";
import { TutorDashboardSkeleton } from "@/components/tutor/tutor-dashboard-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { formatINR, formatINRCompact } from "@/lib/format";
import type { TutorDashboardData } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS = [
  {
    label: "Add Student",
    href: "/tutor/students/new",
    icon: UserPlus,
  },
  {
    label: "Create Batch",
    href: "/tutor/batches/new",
    icon: PlusCircle,
  },
  {
    label: "Create Test",
    href: "/tutor/tests/new",
    icon: ClipboardPlus,
  },
] as const;

export interface TutorDashboardProps {
  data: TutorDashboardData;
  isLoading?: boolean;
}

/**
 * Responsive Tutor Dashboard matching the ClassCove mobile and desktop designs in Light and Dark themes.
 */
export function TutorDashboard({
  data,
  isLoading = false,
}: TutorDashboardProps) {
  if (isLoading) {
    return <TutorDashboardSkeleton />;
  }

  const { identity, referenceDate, stats, batches, recentTests, pendingFees, announcements } =
    data;
  const desktopBatches = batches.slice(0, 4);
  const isWorkspaceEmpty =
    batches.length === 0 &&
    stats.totalStudents === 0 &&
    recentTests.length === 0 &&
    pendingFees.length === 0 &&
    announcements.length === 0;

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      {/* Header & Greeting */}
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          {/* Mobile: open-book mark + coaching name & tutor greeting */}
          <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
            <Logo
              variant="icon"
              size="sm"
              href="/tutor"
              ariaLabel="ClassCove Tutor home"
              className="md:hidden"
            />
            <div className="min-w-0">
              <p className="truncate text-label-sm text-on-surface-muted md:text-body-md">
                <span className="md:hidden">{identity.coachingName}</span>
                <span className="hidden md:inline">
                  {`${identity.coachingName} · Hi, ${identity.tutorFirstName}`}
                </span>
              </p>
              <p className="truncate text-label-lg text-on-background md:hidden">
                {`Hi, ${identity.tutorFirstName}`}
              </p>
              <h1 className="hidden text-headline-lg text-balance text-on-background md:block">
                {"Let's Teach Today!"}
              </h1>
            </div>
          </div>

          {/* Right actions: search (md+), announcements link (md+), tutor picture (all) */}
          <div className="flex shrink-0 items-center gap-2.5 md:gap-3">
            <div className="hidden w-64 md:block lg:w-72">
              <DashboardSearchForm />
            </div>

            <Link
              href="/tutor/announcements"
              prefetch={true}
              aria-label="View announcements"
              className={cn(
                buttonVariants({ variant: "surface", size: "icon" }),
                "hidden md:inline-flex"
              )}
            >
              <Megaphone aria-hidden="true" />
            </Link>

            <Link
              href="/tutor/settings"
              prefetch={true}
              aria-label={`${identity.coachingName} profile and settings`}
              className="relative size-11 shrink-0 overflow-hidden rounded-full border-2 border-surface bg-surface-subtle shadow-card transition-opacity duration-[var(--duration-state-change)] ease-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Image
                src={identity.avatarUrl}
                alt={identity.tutorName}
                fill
                sizes="44px"
                preload
                className="object-cover"
              />
            </Link>
          </div>
        </div>

        {/* Mobile display greeting */}
        <h1 className="text-display-lg text-balance text-on-background md:hidden">
          {"Let's Teach Today!"}
        </h1>
      </header>

      {/* 3 KPI Stat Cards (compact 3-up on phones, full pastel cards on md+) */}
      <section aria-label="Coaching summary statistics">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 md:hidden">
          <StatCard
            size="compact"
            tone="lavender"
            label="Total Batches"
            shortLabel="Batches"
            value={stats.totalBatches}
            href="/tutor/batches"
          />
          <StatCard
            size="compact"
            tone="mint"
            label="Total Students"
            shortLabel="Students"
            value={stats.totalStudents}
            href="/tutor/students"
          />
          <StatCard
            size="compact"
            tone="peach"
            label="Pending Fees"
            shortLabel="Pending"
            value={formatINR(stats.totalPendingFees)}
            compactValue={formatINRCompact(stats.totalPendingFees)}
            href="/tutor/fees"
          />
        </div>

        <div className="hidden gap-4 md:grid md:grid-cols-3">
          <StatCard
            tone="lavender"
            label="Total Batches"
            value={stats.totalBatches}
            subtitle={
              stats.classesToday === 1
                ? "1 class today"
                : `${stats.classesToday} classes today`
            }
            icon={<Layers className="size-5" aria-hidden="true" />}
            href="/tutor/batches"
          />
          <StatCard
            tone="mint"
            label="Total Students"
            value={stats.totalStudents}
            subtitle={
              stats.newStudentsThisMonth > 0
                ? `+${stats.newStudentsThisMonth} joined in Dec`
                : "Across active batches"
            }
            icon={<Users className="size-5" aria-hidden="true" />}
            href="/tutor/students"
          />
          <StatCard
            tone="peach"
            label="Pending Fees"
            value={formatINR(stats.totalPendingFees)}
            subtitle={
              stats.pendingStudentsCount === 0
                ? "All caught up"
                : stats.pendingStudentsCount === 1
                  ? "1 student due"
                  : `${stats.pendingStudentsCount} students due`
            }
            icon={<Wallet className="size-5" aria-hidden="true" />}
            href="/tutor/fees"
          />
        </div>
      </section>

      {/* Quick Actions */}
      <nav
        aria-label="Quick actions"
        className="-mx-5 flex scroll-px-5 snap-x items-center gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
      >
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              prefetch={true}
              className={cn(
                buttonVariants({ variant: "surface" }),
                "min-h-11 shrink-0 snap-start px-4 text-label-sm md:text-label-lg"
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{action.label}</span>
            </Link>
          );
        })}
      </nav>

      {isWorkspaceEmpty ? (
        <EmptyState
          icon={<Layers className="size-6" />}
          tone="lavender"
          title="Welcome to your coaching dashboard"
          description="Create your first batch and add students to start tracking tests, marks, offline fees, and announcements."
          action={{
            label: "Create Batch",
            href: "/tutor/batches/new",
            icon: <Plus className="size-4" aria-hidden="true" />,
          }}
          secondaryAction={{
            label: "Add Student",
            href: "/tutor/students/new",
            icon: <UserPlus className="size-4" aria-hidden="true" />,
          }}
        />
      ) : (
        <div className="grid grid-cols-12 gap-5 md:gap-6">
          {/* My Batches */}
          <section className="order-1 col-span-12 flex flex-col gap-3 md:gap-4 xl:col-span-7">
            <SectionHeader
              title="My Batches"
              actionHref="/tutor/batches"
              actionContext="batches"
            />

            {batches.length === 0 ? (
              <EmptyState
                icon={<Layers className="size-6" />}
                tone="lavender"
                title="No active batches yet"
                description="Create a batch with its code, subjects, days, and timing to enroll students."
                action={{
                  label: "Create Batch",
                  href: "/tutor/batches/new",
                  icon: <Plus className="size-4" aria-hidden="true" />,
                }}
              />
            ) : (
              <>
                {/* Phone (< 768px): horizontal snap carousel without illustrations */}
                <div className="-mx-5 flex scroll-px-5 snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden">
                  {batches.map((batch) => (
                    <div
                      key={batch.id}
                      className="w-[264px] shrink-0 snap-start"
                    >
                      <BatchCard
                        code={batch.code}
                        name={batch.name}
                        schedule={batch.schedule}
                        studentCount={batch.studentCount}
                        studentCountLabel={String(batch.studentCount)}
                        tone={batch.tone}
                        avatars={batch.avatars}
                        footerNote={batch.footerNote}
                        href={batch.href}
                        actionLabel={`Open ${batch.name}`}
                      />
                    </div>
                  ))}
                </div>

                {/* Tablet & Desktop (>= 768px): 2×2 pastel grid with illustrations on featured cards */}
                <div className="hidden gap-4 md:grid md:grid-cols-2">
                  {desktopBatches.map((batch) => (
                    <BatchCard
                      key={batch.id}
                      code={batch.code}
                      name={batch.name}
                      schedule={batch.schedule}
                      studentCount={batch.studentCount}
                      studentCountLabel={String(batch.studentCount)}
                      tone={batch.tone}
                      avatars={batch.avatars}
                      illustration={batch.illustration}
                      footerNote={batch.footerNote}
                      href={batch.href}
                      actionLabel={`Open ${batch.name}`}
                    />
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Pending Fees & Announcements (side-by-side at md/lg, right rail at xl+) */}
          <div className="order-3 col-span-12 grid grid-cols-1 gap-5 md:grid-cols-2 md:items-stretch md:gap-6 xl:order-2 xl:col-span-5 xl:grid-cols-1 xl:content-start">
            <PendingFeesSection fees={pendingFees} />
            <RecentAnnouncementsSection
              announcements={announcements}
              referenceDate={referenceDate}
            />
          </div>

          {/* Recent Tests (2nd on phone/tablet/1024px, full-width bottom row on xl+) */}
          <div className="order-2 col-span-12 xl:order-3">
            <RecentTestsSection tests={recentTests} />
          </div>
        </div>
      )}
    </div>
  );
}
