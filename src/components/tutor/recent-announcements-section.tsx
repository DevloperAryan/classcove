import Link from "next/link";
import { Megaphone, Plus } from "lucide-react";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { formatRelativeDay } from "@/lib/format";
import type { DashboardAnnouncementItem } from "@/lib/sample-data";

export interface RecentAnnouncementsSectionProps {
  announcements: readonly DashboardAnnouncementItem[];
  referenceDate: string;
}

/**
 * Displays recent coaching announcements with audience chips and relative publication dates.
 */
export function RecentAnnouncementsSection({
  announcements,
  referenceDate,
}: RecentAnnouncementsSectionProps) {
  const visibleAnnouncements = announcements.slice(0, 2);

  return (
    <section className="flex h-full flex-col gap-3 md:gap-4">
      <div className="md:hidden">
        <SectionHeader
          title="Announcements"
          actionHref="/tutor/announcements"
          actionContext="announcements"
        />
      </div>

      {announcements.length === 0 ? (
        <div className="flex h-full flex-col gap-3">
          <div className="hidden md:block">
            <SectionHeader
              title="Announcements"
              actionHref="/tutor/announcements"
              actionContext="announcements"
            />
          </div>
          <EmptyState
            icon={<Megaphone className="size-6" />}
            tone="lavender"
            title="No announcements yet"
            description="Share schedule updates, test reminders, or extra revision classes with one batch or all students."
            action={{
              label: "New Announcement",
              href: "/tutor/announcements/new",
              icon: <Plus className="size-4" aria-hidden="true" />,
            }}
          />
        </div>
      ) : (
        <>
          {/* Mobile (< 768px): clean elevated card list */}
          <div className="flex flex-col gap-2.5 md:hidden">
            {visibleAnnouncements.map((item) => (
              <Link
                key={item.id}
                href="/tutor/announcements"
                prefetch={true}
                className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Card
                  variant="list-row"
                  interactive
                  className="gap-1.5 rounded-lg p-4 py-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Chip variant="batch" tone={item.audienceTone}>
                      {item.audienceLabel}
                    </Chip>
                    <span className="shrink-0 text-label-sm text-on-surface-muted tabular-nums">
                      {formatRelativeDay(item.publishedAt, referenceDate)}
                    </span>
                  </div>
                  <h3 className="mt-1 text-label-lg text-on-surface">
                    {item.title}
                  </h3>
                  <p className="line-clamp-2 text-body-md text-on-surface-muted">
                    {item.message}
                  </p>
                </Card>
              </Link>
            ))}
          </div>

          {/* Tablet & Desktop (>= 768px): nested subtle rows matching desktop screenshot */}
          <Card
            variant="elevated"
            className="hidden h-full gap-3 rounded-2xl p-5 py-5 md:flex"
          >
            <div className="lg:hidden">
              <SectionHeader
                title="Announcements"
                actionHref="/tutor/announcements"
                actionContext="announcements"
              />
            </div>
            <div className="hidden lg:block">
              <SectionHeader
                title="Recent Announcements"
                actionHref="/tutor/announcements"
                actionContext="announcements"
              />
            </div>

            <div className="flex flex-col gap-2.5">
              {visibleAnnouncements.map((item) => (
                <Link
                  key={item.id}
                  href="/tutor/announcements"
                  prefetch={true}
                  className="flex flex-col gap-1.5 rounded-xl bg-surface-subtle/75 p-4 transition-colors duration-[var(--duration-state-change)] ease-state-change hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Chip variant="batch" tone={item.audienceTone}>
                      {item.audienceLabel}
                    </Chip>
                    <span className="shrink-0 text-label-sm text-on-surface-muted tabular-nums">
                      {formatRelativeDay(item.publishedAt, referenceDate)}
                    </span>
                  </div>
                  <h3 className="text-label-lg text-on-surface">
                    {item.title}
                  </h3>
                  <p className="line-clamp-2 text-body-md text-on-surface-muted">
                    {item.message}
                  </p>
                </Link>
              ))}
            </div>
          </Card>
        </>
      )}
    </section>
  );
}
