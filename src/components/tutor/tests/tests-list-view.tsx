"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  FilePenLine,
  LayoutGrid,
  List,
  Plus,
  X,
} from "lucide-react";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/responsive-table";
import { SearchBar } from "@/components/search-bar";
import { StatCard } from "@/components/stat-card";
import { TestsListSkeleton } from "@/components/tutor/tests/tests-skeletons";
import { useTestsDemo } from "@/components/tutor/tests/tests-store";
import { Button } from "@/components/ui/button";
import {
  computeTestSummary,
  type ComputedTestSummary,
} from "@/lib/calculations";
import { formatDateFull, formatDateShort } from "@/lib/format";
import {
  SAMPLE_TODAY,
  getActiveBatchStudents,
  getBatchTone,
  type BatchRecord,
  type TestRecord,
} from "@/lib/sample-data";
import { cn } from "@/lib/utils";

interface EnrichedTestItem {
  test: TestRecord;
  batch: BatchRecord | undefined;
  batchCode: string;
  batchName: string;
  summary: ComputedTestSummary;
}

const MONTH_NAMES_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAY_TWO_LETTERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function parseIsoUtc(isoDate: string): Date {
  const [y = 2026, m = 1, d = 1] = isoDate.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toIsoUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getWeekStartSunday(isoDate: string): string {
  const dt = parseIsoUtc(isoDate);
  dt.setUTCDate(dt.getUTCDate() - dt.getUTCDay());
  return toIsoUtc(dt);
}

function addDaysIso(isoDate: string, days: number): string {
  const dt = parseIsoUtc(isoDate);
  dt.setUTCDate(dt.getUTCDate() + days);
  return toIsoUtc(dt);
}

function formatMonthYearLabel(weekStartIso: string): string {
  // Use Wednesday (middle of the week) for the displayed month label
  const mid = parseIsoUtc(addDaysIso(weekStartIso, 3));
  return `${MONTH_NAMES_FULL[mid.getUTCMonth()] ?? ""} ${mid.getUTCFullYear()}`;
}

function getDefaultWeekStart(tests: readonly TestRecord[]): string {
  // Prefer the week containing the latest test on or before today (matches reference screenshot week)
  const pastOrToday = tests
    .map((t) => t.date)
    .filter((d) => d <= SAMPLE_TODAY)
    .sort((a, b) => b.localeCompare(a));
  return getWeekStartSunday(pastOrToday[0] ?? SAMPLE_TODAY);
}

function TestProgressBadge({ summary }: { summary: ComputedTestSummary }) {
  const isGraded = summary.statusLabel === "Graded";
  const isInProgress = summary.statusLabel === "In Progress";

  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-0.5 text-label-sm font-semibold tabular-nums",
        isGraded
          ? "bg-status-paid-bg text-status-paid"
          : isInProgress
            ? "bg-status-partial-bg text-status-partial"
            : "bg-status-unset-bg text-status-unset"
      )}
    >
      {isInProgress
        ? `${summary.gradedCount}/${summary.totalStudents} entered`
        : summary.statusLabel}
    </span>
  );
}

function PastelTestCard({ item }: { item: EnrichedTestItem }) {
  const { test, batchCode, summary } = item;
  const progressTone = test.tone === "mustard" ? "mustard" : "mint";
  const hasAnyGrades = summary.gradedCount > 0;
  const averageLabel =
    summary.classAveragePct !== null ? `${summary.classAveragePct}% avg` : "Not graded";

  return (
    <Card
      variant="pastel"
      tone={test.tone}
      className="h-full justify-between gap-4 rounded-2xl p-4 py-4 sm:p-5"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="truncate text-label-sm opacity-85 tabular-nums">
              {`${batchCode} · ${test.maxMarks} Marks`}
            </p>
            <Link
              href={`/tutor/tests/${test.id}`}
              prefetch={true}
              className="rounded-sm text-title-md font-bold leading-snug underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              {test.name}
            </Link>
          </div>
          <span className="shrink-0 rounded-full bg-surface/80 px-2.5 py-1 text-label-sm font-semibold text-on-surface tabular-nums dark:bg-surface/65">
            {formatDateShort(test.date)}
          </span>
        </div>

        <p className="truncate text-body-md opacity-85">
          {test.topic ? `${test.subject} · ${test.topic}` : test.subject}
        </p>

        <ProgressBar
          value={summary.gradedCount}
          max={Math.max(1, summary.totalStudents)}
          tone={progressTone}
          trackTone="frosted"
          size="sm"
          label={
            summary.absentCount > 0
              ? `${averageLabel} · ${summary.absentCount} absent`
              : averageLabel
          }
          valueText={`${summary.gradedCount}/${summary.totalStudents} Entered`}
          ariaLabel={`${test.name} marks entry progress`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          variant="surface"
          size="default"
          nativeButton={false}
          render={<Link href={`/tutor/tests/${test.id}`} prefetch={true} />}
          className="flex-1 px-3.5 text-label-sm"
        >
          <Award aria-hidden="true" />
          <span>{hasAnyGrades ? "View Results" : "Details"}</span>
        </Button>

        <Button
          variant="default"
          size="default"
          nativeButton={false}
          render={
            <Link href={`/tutor/tests/${test.id}/marks`} prefetch={true} />
          }
          className="flex-1 px-3.5 text-label-sm"
        >
          <FilePenLine aria-hidden="true" />
          <span>{hasAnyGrades ? "Edit Marks" : "Enter Marks"}</span>
        </Button>
      </div>
    </Card>
  );
}

const TEST_TABLE_COLUMNS: readonly ResponsiveTableColumn<EnrichedTestItem>[] = [
  {
    id: "name",
    header: "Test Name",
    mobilePrimary: true,
    className: "whitespace-normal px-4 xl:px-5",
    cell: (item) => (
      <div className="flex flex-col gap-0.5 py-0.5">
        <Link
          href={`/tutor/tests/${item.test.id}`}
          prefetch={true}
          className="inline-flex min-h-8 items-center rounded-sm font-semibold leading-snug text-on-surface underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {item.test.name}
        </Link>
        {item.test.topic && (
          <span className="line-clamp-1 text-label-sm text-on-surface-muted">
            {item.test.topic}
          </span>
        )}
      </div>
    ),
  },
  {
    id: "batch",
    header: "Batch",
    className: "px-3 xl:px-4",
    cell: (item) => (
      <Chip
        variant="batch"
        tone={item.batch ? getBatchTone(item.batch.id) : "subtle"}
      >
        {item.batchCode}
      </Chip>
    ),
  },
  {
    id: "subject",
    header: "Subject",
    className: "hidden lg:table-cell px-3 xl:px-4",
    cell: (item) => (
      <span className="text-on-surface-muted">{item.test.subject}</span>
    ),
  },
  {
    id: "date",
    header: "Date",
    className: "px-3 xl:px-4",
    cell: (item) => (
      <span className="text-on-surface-muted tabular-nums">
        <span className="xl:hidden">{formatDateShort(item.test.date)}</span>
        <span className="hidden xl:inline">{formatDateFull(item.test.date)}</span>
      </span>
    ),
  },
  {
    id: "progress",
    header: "Graded",
    className: "min-w-[140px] px-3 xl:px-4",
    cell: (item) => (
      <div className="flex flex-col gap-1.5">
        <TestProgressBadge summary={item.summary} />
        <span className="text-label-sm text-on-surface-muted tabular-nums">
          {`${item.summary.gradedCount}/${item.summary.totalStudents} · Max ${item.test.maxMarks}${item.summary.absentCount > 0 ? ` · ${item.summary.absentCount} AB` : ""}`}
        </span>
      </div>
    ),
  },
  {
    id: "average",
    header: "Class Avg",
    align: "right",
    className: "px-3 xl:px-4",
    cell: (item) => (
      <span className="font-semibold text-on-surface tabular-nums">
        {item.summary.classAveragePct !== null
          ? `${item.summary.classAveragePct}%`
          : "—"}
      </span>
    ),
  },
  {
    id: "actions",
    header: "Actions",
    align: "right",
    className: "px-4 xl:px-5",
    cell: (item) => (
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={
            <Link href={`/tutor/tests/${item.test.id}`} prefetch={true} />
          }
        >
          Results
        </Button>
        <Button
          variant="default"
          size="sm"
          nativeButton={false}
          render={
            <Link href={`/tutor/tests/${item.test.id}/marks`} prefetch={true} />
          }
        >
          {item.summary.gradedCount > 0 ? "Marks" : "Enter"}
        </Button>
      </div>
    ),
  },
];

/**
 * Tests directory screen (`/tutor/tests`).
 * Includes a week calendar strip inspired by the mobile design, batch filter chips,
 * search, By date / By batch toggle, pastel mobile cards, and a self-designed desktop layout.
 */
export function TestsListView() {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");
  const initialBatchParam = searchParams.get("batch") ?? "all";

  const { batches, memberships, students, tests, testMarks } = useTestsDemo();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedBatchId, setSelectedBatchId] = React.useState<string>(
    initialBatchParam && batches.some((b) => b.id === initialBatchParam)
      ? initialBatchParam
      : "all"
  );
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<"date" | "batch">("date");
  const [weekStart, setWeekStart] = React.useState<string>(() =>
    getDefaultWeekStart(tests)
  );

  const enrichedTests = React.useMemo<EnrichedTestItem[]>(() => {
    const batchById = new Map(batches.map((b) => [b.id, b]));
    return tests
      .map((test) => {
        const batch = batchById.get(test.batchId);
        const batchStudents = getActiveBatchStudents(
          test.batchId,
          memberships,
          students
        );
        const summary = computeTestSummary(test, testMarks, batchStudents);
        return {
          test,
          batch,
          batchCode: batch?.code ?? "BATCH",
          batchName: batch?.name ?? "Batch",
          summary,
        };
      })
      .sort((a, b) => b.test.date.localeCompare(a.test.date));
  }, [batches, memberships, students, testMarks, tests]);

  const testDatesSet = React.useMemo(
    () => new Set(enrichedTests.map((item) => item.test.date)),
    [enrichedTests]
  );

  const testCountByBatch = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const item of enrichedTests) {
      map.set(item.test.batchId, (map.get(item.test.batchId) ?? 0) + 1);
    }
    return map;
  }, [enrichedTests]);

  const stats = React.useMemo(() => {
    const totalTests = enrichedTests.length;
    const gradedTests = enrichedTests.filter(
      (item) => item.summary.statusLabel === "Graded"
    ).length;
    const inProgressTests = enrichedTests.filter(
      (item) => item.summary.statusLabel === "In Progress"
    ).length;
    const pendingEntries = enrichedTests.reduce(
      (sum, item) => sum + item.summary.pendingCount,
      0
    );
    const testsNeedingMarks = enrichedTests.filter(
      (item) => item.summary.statusLabel !== "Graded"
    ).length;

    return {
      totalTests,
      gradedTests,
      inProgressTests,
      pendingEntries,
      testsNeedingMarks,
    };
  }, [enrichedTests]);

  const weekDays = React.useMemo(() => {
    return Array.from({ length: 7 }).map((_, idx) => {
      const iso = addDaysIso(weekStart, idx);
      const dt = parseIsoUtc(iso);
      return {
        iso,
        dayNum: dt.getUTCDate(),
        weekdayLabel: WEEKDAY_TWO_LETTERS[dt.getUTCDay()] ?? "",
        hasTest: testDatesSet.has(iso),
        isToday: iso === SAMPLE_TODAY,
      };
    });
  }, [weekStart, testDatesSet]);

  const filteredTests = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedTests.filter((item) => {
      if (selectedBatchId !== "all" && item.test.batchId !== selectedBatchId) {
        return false;
      }
      if (selectedDate && item.test.date !== selectedDate) {
        return false;
      }
      if (!q) return true;
      return (
        item.test.name.toLowerCase().includes(q) ||
        item.test.shortTitle.toLowerCase().includes(q) ||
        item.test.subject.toLowerCase().includes(q) ||
        (item.test.topic?.toLowerCase().includes(q) ?? false) ||
        item.batchCode.toLowerCase().includes(q) ||
        item.batchName.toLowerCase().includes(q)
      );
    });
  }, [enrichedTests, searchQuery, selectedBatchId, selectedDate]);

  const groupedByBatch = React.useMemo(() => {
    const groups = new Map<
      string,
      { batch: BatchRecord | undefined; batchCode: string; batchName: string; items: EnrichedTestItem[] }
    >();

    for (const item of filteredTests) {
      const existing = groups.get(item.test.batchId);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.set(item.test.batchId, {
          batch: item.batch,
          batchCode: item.batchCode,
          batchName: item.batchName,
          items: [item],
        });
      }
    }

    return [...groups.entries()].map(([batchId, group]) => ({
      batchId,
      ...group,
    }));
  }, [filteredTests]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedBatchId !== "all" ||
    selectedDate !== null;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedBatchId("all");
    setSelectedDate(null);
  };

  if (stateParam === "loading") {
    return <TestsListSkeleton />;
  }

  const showEmptyWorkspace = stateParam === "empty" || tests.length === 0;
  const createTestHref =
    selectedBatchId !== "all"
      ? `/tutor/tests/new?batch=${selectedBatchId}`
      : "/tutor/tests/new";
  const activeBatchRecord =
    selectedBatchId !== "all"
      ? batches.find((batch) => batch.id === selectedBatchId)
      : undefined;

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="Tests & Marks"
        subtitle="Schedule batch tests, enter marks, and publish competition ranks."
        actions={
          <>
            <Button
              variant="surface"
              size="icon"
              aria-label="Create test"
              nativeButton={false}
              render={<Link href={createTestHref} prefetch={true} />}
              className="md:hidden"
            >
              <Plus aria-hidden="true" />
            </Button>
            <Button
              variant="default"
              size="default"
              nativeButton={false}
              render={<Link href={createTestHref} prefetch={true} />}
              className="hidden md:inline-flex"
            >
              <Plus aria-hidden="true" />
              <span>Create Test</span>
            </Button>
          </>
        }
      />

      {showEmptyWorkspace ? (
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          tone="mint"
          title="No tests created yet"
          description="Schedule your first test for any batch to start entering marks and calculating class ranks."
          action={{
            label: "Create Test",
            href: "/tutor/tests/new",
            icon: <Plus className="size-4" aria-hidden="true" />,
          }}
        />
      ) : (
        <>
          {/* Desktop / tablet pastel KPI strip */}
          <div className="hidden gap-4 md:grid md:grid-cols-3">
            <StatCard
              label="Total Tests"
              value={stats.totalTests}
              subtitle={`Across ${testCountByBatch.size} ${testCountByBatch.size === 1 ? "batch" : "batches"}`}
              tone="lavender"
              icon={<ClipboardList className="size-5" />}
            />
            <StatCard
              label="Graded Tests"
              value={stats.gradedTests}
              subtitle={
                stats.inProgressTests > 0
                  ? `${stats.inProgressTests} in progress`
                  : "All graded up to date"
              }
              tone="mint"
              icon={<CheckCircle2 className="size-5" />}
            />
            <StatCard
              label="Marks Pending"
              value={stats.testsNeedingMarks}
              subtitle={
                stats.pendingEntries > 0
                  ? `${stats.pendingEntries} student ${stats.pendingEntries === 1 ? "entry" : "entries"} left`
                  : "Every student graded"
              }
              tone="mustard"
              icon={<Clock className="size-5" />}
            />
          </div>

          {/* Week calendar strip (matches mobile screenshot) + desktop toolbar layout */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
            <Card
              variant="elevated"
              className="gap-3 rounded-2xl p-3.5 py-3.5 sm:p-4 xl:col-span-5"
            >
              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Previous week"
                  onClick={() => setWeekStart((prev) => addDaysIso(prev, -7))}
                  className="text-on-surface-muted hover:text-on-surface"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </Button>
                <span className="flex items-center gap-1.5 text-label-lg text-on-surface">
                  <Calendar
                    className="size-4 text-on-surface-muted"
                    aria-hidden="true"
                  />
                  {formatMonthYearLabel(weekStart)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Next week"
                  onClick={() => setWeekStart((prev) => addDaysIso(prev, 7))}
                  className="text-on-surface-muted hover:text-on-surface"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </Button>
              </div>

              <div className="grid grid-cols-7 gap-0.5 text-center sm:gap-1">
                {weekDays.map((day) => {
                  const isSelected = selectedDate === day.iso;
                  return (
                    <button
                      key={day.iso}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`${formatDateFull(day.iso)}${day.hasTest ? ", has test" : ""}`}
                      onClick={() =>
                        setSelectedDate((prev) =>
                          prev === day.iso ? null : day.iso
                        )
                      }
                      className={cn(
                        "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 transition-colors duration-[var(--duration-state-change)] ease-state-change outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                        isSelected
                          ? "bg-primary text-on-primary shadow-card"
                          : day.isToday
                            ? "bg-surface-subtle font-semibold text-on-surface"
                            : "text-on-surface hover:bg-surface-subtle"
                      )}
                    >
                      <span
                        className={cn(
                          "text-label-sm leading-none",
                          isSelected
                            ? "text-on-primary/85"
                            : "text-on-surface-muted"
                        )}
                      >
                        {day.weekdayLabel}
                      </span>
                      <span className="mt-0.5 text-label-sm font-bold leading-none tabular-nums">
                        {day.dayNum}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 size-1.5 rounded-full",
                          day.hasTest
                            ? isSelected
                              ? "bg-on-primary"
                              : "bg-progress-mint"
                            : "bg-transparent"
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              {selectedDate && (
                <div className="flex items-center justify-between gap-2 border-t border-outline/60 pt-2.5">
                  <span className="text-label-sm text-on-surface-muted tabular-nums">
                    Showing {formatDateFull(selectedDate)}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedDate(null)}
                    className="h-auto min-h-9 px-2.5 text-label-sm"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    <span>Clear date</span>
                  </Button>
                </div>
              )}
            </Card>

            {/* Search + Batch filter chips + By date / By batch toggle */}
            <div className="flex min-w-0 flex-col gap-3 xl:col-span-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <SearchBar
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                  placeholder="Search tests or batches..."
                  ariaLabel="Search tests"
                  className="flex-1"
                />

                <div
                  role="group"
                  aria-label="Test grouping"
                  className="inline-flex w-full shrink-0 rounded-full border border-outline/60 bg-surface p-1 shadow-card sm:w-auto"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === "date"}
                    onClick={() => setViewMode("date")}
                    className={cn(
                      "inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-label-sm font-semibold transition-colors duration-[var(--duration-state-change)] outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-initial",
                      viewMode === "date"
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-muted hover:text-on-surface"
                    )}
                  >
                    <List className="size-4" aria-hidden="true" />
                    <span>By date</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === "batch"}
                    onClick={() => setViewMode("batch")}
                    className={cn(
                      "inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-label-sm font-semibold transition-colors duration-[var(--duration-state-change)] outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-initial",
                      viewMode === "batch"
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-muted hover:text-on-surface"
                    )}
                  >
                    <LayoutGrid className="size-4" aria-hidden="true" />
                    <span>By batch</span>
                  </button>
                </div>
              </div>

              {/* Scrollable batch filter chips on mobile, wrapped on desktop */}
              <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
                <Chip
                  active={selectedBatchId === "all"}
                  count={enrichedTests.length}
                  countStyle="pill"
                  onClick={() => setSelectedBatchId("all")}
                >
                  All
                </Chip>
                {batches.map((batch) => (
                  <Chip
                    key={batch.id}
                    active={selectedBatchId === batch.id}
                    tone={getBatchTone(batch.id)}
                    count={testCountByBatch.get(batch.id) ?? 0}
                    countStyle="pill"
                    onClick={() => setSelectedBatchId(batch.id)}
                  >
                    {batch.code}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          {/* Filtered list or empty filter state */}
          {filteredTests.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="size-6" />}
              tone="subtle"
              title="No matching tests"
              description={
                selectedDate
                  ? `No tests are scheduled on ${formatDateFull(selectedDate)}${activeBatchRecord ? ` for ${activeBatchRecord.code}` : ""}.`
                  : activeBatchRecord
                    ? `No tests found for ${activeBatchRecord.name}. Create one to start grading.`
                    : "Try clearing your search or batch filter to see all tests."
              }
              action={
                hasActiveFilters
                  ? {
                      label: "Clear filters",
                      onClick: clearFilters,
                    }
                  : undefined
              }
              secondaryAction={{
                label: activeBatchRecord
                  ? `Create Test for ${activeBatchRecord.code}`
                  : "Create Test",
                href: createTestHref,
                icon: <Plus className="size-4" aria-hidden="true" />,
              }}
            />
          ) : viewMode === "batch" ? (
            <div className="flex flex-col gap-6">
              {groupedByBatch.map((group) => (
                <section key={group.batchId} className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Chip
                        variant="batch"
                        tone={
                          group.batch ? getBatchTone(group.batch.id) : "subtle"
                        }
                      >
                        {group.batchCode}
                      </Chip>
                      <h2 className="truncate text-title-md text-on-background">
                        {group.batchName}
                      </h2>
                      <span className="shrink-0 text-label-sm text-on-surface-muted tabular-nums">
                        {`${group.items.length} ${group.items.length === 1 ? "test" : "tests"}`}
                      </span>
                    </div>
                    <Link
                      href={`/tutor/tests/new?batch=${group.batchId}`}
                      prefetch={true}
                      className="inline-flex min-h-9 items-center gap-1 rounded-sm text-label-sm font-semibold text-link underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                      <span>Add test</span>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {group.items.map((item) => (
                      <PastelTestCard key={item.test.id} item={item} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-title-md text-on-background">
                  {selectedDate
                    ? `Tests on ${formatDateShort(selectedDate)}`
                    : activeBatchRecord
                      ? `${activeBatchRecord.code} Tests`
                      : "Batch Tests"}
                </h2>
                <span className="text-label-sm text-on-surface-muted tabular-nums">
                  {`${filteredTests.length} ${filteredTests.length === 1 ? "test" : "tests"}`}
                </span>
              </div>

              {/* Phone, tablet & compact laptop (<1280px): pastel card grid with full actions */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:hidden">
                {filteredTests.map((item) => (
                  <PastelTestCard key={item.test.id} item={item} />
                ))}
              </div>

              {/* Wide desktop (>=1280px): full data table with unclipped Actions column */}
              <div className="hidden xl:block">
                <ResponsiveTable
                  columns={TEST_TABLE_COLUMNS}
                  data={filteredTests}
                  getRowKey={(item) => item.test.id}
                  caption="Batch tests and grading progress"
                />
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
