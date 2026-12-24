import Link from "next/link";
import {
  Atom,
  BookOpen,
  ClipboardList,
  FlaskConical,
  Plus,
  Zap,
} from "lucide-react";
import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";
import { ProgressBar } from "@/components/progress-bar";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/responsive-table";
import { SectionHeader } from "@/components/section-header";
import { formatDateFull, formatDateShort } from "@/lib/format";
import type { DashboardTestItem } from "@/lib/sample-data";

function renderSubjectIcon(subject: string) {
  const normalized = subject.toLowerCase();
  if (normalized.includes("physics")) return <Zap className="size-4" aria-hidden="true" />;
  if (normalized.includes("chemistry")) return <FlaskConical className="size-4" aria-hidden="true" />;
  if (normalized.includes("science") || normalized.includes("biology")) {
    return <Atom className="size-4" aria-hidden="true" />;
  }
  return <BookOpen className="size-4" aria-hidden="true" />;
}

const TEST_COLUMNS: readonly ResponsiveTableColumn<DashboardTestItem>[] = [
  {
    id: "name",
    header: "Test Name",
    mobilePrimary: true,
    className: "whitespace-normal px-3.5 xl:px-5",
    cell: (test) => (
      <Link
        href={test.href}
        prefetch={true}
        className="inline-flex min-h-9 items-center rounded-sm font-semibold leading-snug text-on-surface underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        {test.name}
      </Link>
    ),
  },
  {
    id: "batch",
    header: "Batch",
    className: "px-3 xl:px-5",
    cell: (test) => (
      <span className="text-on-surface-muted">
        <span className="xl:hidden">{test.batchCode}</span>
        <span className="hidden xl:inline">{test.batchName}</span>
      </span>
    ),
  },
  {
    id: "date",
    header: "Date",
    className: "px-3 xl:px-5",
    cell: (test) => (
      <span className="text-on-surface-muted tabular-nums">
        <span className="xl:hidden">{formatDateShort(test.date)}</span>
        <span className="hidden xl:inline">{formatDateFull(test.date)}</span>
      </span>
    ),
  },
  {
    id: "topScorer",
    header: "Top Scorer",
    className: "hidden lg:table-cell px-3 xl:px-5",
    cell: (test) => {
      if (!test.summary.topScorer) {
        return (
          <span className="text-on-surface-muted">
            {test.summary.statusLabel === "Upcoming"
              ? "Not graded yet"
              : "Pending entries"}
          </span>
        );
      }
      return (
        <span className="tabular-nums">
          {`${test.summary.topScorer.studentName} (${test.summary.topScorer.percentage}%)`}
        </span>
      );
    },
  },
  {
    id: "progress",
    header: "Status",
    className: "px-3 xl:px-5",
    cell: (test) => (
      <span className="text-on-surface-muted tabular-nums">
        {test.summary.statusLabel === "In Progress"
          ? `${test.summary.gradedCount}/${test.summary.totalStudents} graded`
          : test.summary.statusLabel}
      </span>
    ),
  },
  {
    id: "average",
    header: "Class Avg",
    align: "right",
    className: "px-3.5 xl:px-5",
    cell: (test) => (
      <span className="font-semibold text-on-surface tabular-nums">
        {test.summary.classAveragePct !== null
          ? `${test.summary.classAveragePct}%`
          : "—"}
      </span>
    ),
  },
];

export interface RecentTestsSectionProps {
  tests: readonly DashboardTestItem[];
}

/**
 * Displays recent tests as a 2-up pastel grid on phones and a full-width data table on tablet/desktop.
 */
export function RecentTestsSection({ tests }: RecentTestsSectionProps) {
  const gradedOrActive = tests.filter((test) => test.summary.gradedCount > 0);
  const mobileTests = (gradedOrActive.length >= 2 ? gradedOrActive : tests).slice(0, 2);

  return (
    <section className="flex flex-col gap-3 md:gap-4">
      <div className="md:hidden">
        <SectionHeader
          title="Recent Tests"
          actionHref="/tutor/tests"
          actionContext="recent tests"
        />
      </div>
      <div className="hidden md:block">
        <SectionHeader
          title="Recent Tests & Result Activity"
          actionHref="/tutor/tests"
          actionContext="recent tests"
        />
      </div>

      {tests.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          tone="mint"
          title="No tests created yet"
          description="Schedule a test to enter marks, compute percentages, and rank each batch automatically."
          action={{
            label: "Create Test",
            href: "/tutor/tests/new",
            icon: <Plus className="size-4" aria-hidden="true" />,
          }}
        />
      ) : (
        <>
          {/* Phone (< 768px): 2-column compact pastel test cards */}
          <div className="grid grid-cols-2 gap-3 md:hidden">
            {mobileTests.map((test) => {
              const progressTone =
                test.tone === "mustard" ? "mustard" : "mint";
              const averageValue = test.summary.classAveragePct;

              return (
                <Link
                  key={test.id}
                  href={test.href}
                  prefetch={true}
                  className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Card
                    variant="pastel"
                    tone={test.tone}
                    interactive
                    className="h-full justify-between gap-3 rounded-2xl p-4 py-4"
                  >
                    <div className="flex flex-col gap-3">
                      <span className="flex size-9 items-center justify-center rounded-full bg-surface text-on-surface shadow-card">
                        {renderSubjectIcon(test.subject)}
                      </span>
                      <h3 className="line-clamp-2 min-h-[2.75rem] text-body-lg font-semibold leading-snug">
                        {test.shortTitle}
                      </h3>
                    </div>

                    <ProgressBar
                      value={averageValue ?? 0}
                      max={100}
                      tone={progressTone}
                      trackTone="frosted"
                      size="sm"
                      label={test.summary.statusLabel}
                      valueText={
                        averageValue !== null ? `${averageValue}%` : "—"
                      }
                      ariaLabel={`${test.name} class average`}
                    />
                  </Card>
                </Link>
              );
            })}
          </div>

          {/* Tablet & Desktop (>= 768px): full-width elevated table */}
          <div className="hidden md:block">
            <ResponsiveTable
              columns={TEST_COLUMNS}
              data={tests}
              getRowKey={(test) => test.id}
              caption="Recent tests and class averages"
            />
          </div>
        </>
      )}
    </section>
  );
}
