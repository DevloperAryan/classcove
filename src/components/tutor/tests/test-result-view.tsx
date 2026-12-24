"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePenLine,
  Share2,
  TrendingDown,
  TrendingUp,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { Card, type PastelTone } from "@/components/card";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TestResultSkeleton } from "@/components/tutor/tests/tests-skeletons";
import { useTestsDemo } from "@/components/tutor/tests/tests-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  computeTestResults,
  computeTestSummary,
  type ComputedTestResultRow,
} from "@/lib/calculations";
import { formatDateFull, getInitials } from "@/lib/format";
import { getActiveBatchStudents, getBatchTone, type StudentRecord } from "@/lib/sample-data";
import { formatMarksValue } from "@/lib/schemas/test";
import { cn } from "@/lib/utils";

export interface TestResultViewProps {
  testId: string;
}

interface DisplayResultRow extends ComputedTestResultRow {
  student: StudentRecord | undefined;
  highlightTone: PastelTone | null;
}

/**
 * Assigns pastel tones matching the mobile design for ranks 1–3 (lavender, mint, peach).
 * Tied ranks <= 3 stay highlighted without promoting rank 4+.
 */
function getTopThreeTone(
  rank: number | null,
  seenRank2Count: number
): PastelTone | null {
  if (rank === null || rank > 3) return null;
  if (rank === 1) return "lavender";
  if (rank === 2) return seenRank2Count === 0 ? "mint" : "peach";
  return "peach";
}

function RankingRowCard({
  row,
  maxMarks,
}: {
  row: DisplayResultRow;
  maxMarks: number;
}) {
  const isTopThree = row.highlightTone !== null;
  const isFirst = row.rank === 1;
  const avatarUrl = row.student?.avatarUrl;
  const initials = getInitials(row.studentName);

  const badgeNode =
    row.rank !== null ? (
      <span
        aria-label={`Rank ${row.rank}`}
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-label-sm font-bold tabular-nums",
          isFirst
            ? "bg-primary text-on-primary"
            : isTopThree
              ? "bg-surface text-on-surface shadow-card"
              : "bg-surface-subtle text-on-surface"
        )}
      >
        {`#${row.rank}`}
      </span>
    ) : (
      <span
        aria-label="No rank"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-label-sm font-semibold text-on-surface-muted"
      >
        —
      </span>
    );

  const content = (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {badgeNode}

        <Avatar size="lg" className="shrink-0">
          {avatarUrl && <AvatarImage src={avatarUrl} alt={row.studentName} />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Link
            href={`/tutor/students/${row.studentId}`}
            prefetch={true}
            className={cn(
              "w-fit max-w-full truncate rounded-sm text-label-lg underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              isTopThree
                ? "focus-visible:ring-offset-transparent"
                : "text-on-surface focus-visible:ring-offset-surface"
            )}
          >
            {row.studentName}
          </Link>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-label-sm opacity-85">
            {row.isAbsent ? (
              <span className="inline-flex items-center rounded-full bg-status-unpaid-bg px-2 py-0.5 font-semibold text-status-unpaid">
                Absent
              </span>
            ) : row.marksObtained !== null ? (
              <span className="tabular-nums">
                {`${formatMarksValue(row.marksObtained)} / ${formatMarksValue(maxMarks)}`}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-status-unset-bg px-2 py-0.5 font-semibold text-status-unset">
                Pending
              </span>
            )}
          </div>

          {row.remarks && (
            <p className="line-clamp-2 text-label-sm opacity-80">
              {row.remarks}
            </p>
          )}
        </div>
      </div>

      <div className="shrink-0 text-right">
        {row.percentage !== null ? (
          <span className="text-title-md font-bold tabular-nums">
            {`${row.percentage}%`}
          </span>
        ) : row.isAbsent ? (
          <span className="text-label-sm font-medium text-status-unpaid">
            No rank
          </span>
        ) : (
          <span className="text-label-sm text-on-surface-muted">—</span>
        )}
      </div>
    </div>
  );

  if (row.highlightTone) {
    return (
      <Card
        variant="pastel"
        tone={row.highlightTone}
        className="gap-0 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4"
      >
        {content}
      </Card>
    );
  }

  return (
    <Card
      variant="elevated"
      className="gap-0 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4"
    >
      {content}
    </Card>
  );
}

/**
 * Test Result screen (`/tutor/tests/[testId]`).
 * Matches the mobile mustard summary hero + top-3 pastel rankings and scales into
 * a self-designed 2-column layout on desktop (1024px+).
 */
export function TestResultView({ testId }: TestResultViewProps) {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const { batches, memberships, students, tests, testMarks } = useTestsDemo();

  const test = React.useMemo(
    () => tests.find((item) => item.id === testId),
    [tests, testId]
  );

  const batch = React.useMemo(
    () => (test ? batches.find((item) => item.id === test.batchId) : undefined),
    [batches, test]
  );

  const participants = React.useMemo(() => {
    if (!test) return [];
    const active = getActiveBatchStudents(test.batchId, memberships, students);
    const activeIds = new Set(active.map((s) => s.id));
    const extras = testMarks
      .filter((m) => m.testId === test.id && !activeIds.has(m.studentId))
      .map((m) => students.find((s) => s.id === m.studentId))
      .filter((s): s is StudentRecord => Boolean(s));
    return [...active, ...extras];
  }, [memberships, students, test, testMarks]);

  const { summary, rankedRows, absentRows, pendingRows } = React.useMemo(() => {
    if (!test) {
      return {
        summary: null,
        rankedRows: [] as DisplayResultRow[],
        absentRows: [] as DisplayResultRow[],
        pendingRows: [] as DisplayResultRow[],
      };
    }

    const studentById = new Map(students.map((s) => [s.id, s]));
    const computedSummary = computeTestSummary(test, testMarks, participants);
    const computedRows = computeTestResults(test, testMarks, participants);

    const presentRanked = computedRows
      .filter((row) => !row.isAbsent && row.rank !== null)
      .sort(
        (a, b) =>
          (a.rank ?? Number.MAX_SAFE_INTEGER) -
            (b.rank ?? Number.MAX_SAFE_INTEGER) ||
          a.studentName.localeCompare(b.studentName)
      );

    let seenRank2 = 0;
    const rankedDisplay: DisplayResultRow[] = presentRanked.map((row) => {
      const tone = getTopThreeTone(row.rank, seenRank2);
      if (row.rank === 2) seenRank2 += 1;
      return {
        ...row,
        student: studentById.get(row.studentId),
        highlightTone: tone,
      };
    });

    const absentDisplay: DisplayResultRow[] = computedRows
      .filter((row) => row.isAbsent)
      .sort((a, b) => a.studentName.localeCompare(b.studentName))
      .map((row) => ({
        ...row,
        student: studentById.get(row.studentId),
        highlightTone: null,
      }));

    const pendingDisplay: DisplayResultRow[] = computedRows
      .filter((row) => !row.isAbsent && row.marksObtained === null)
      .sort((a, b) => a.studentName.localeCompare(b.studentName))
      .map((row) => ({
        ...row,
        student: studentById.get(row.studentId),
        highlightTone: null,
      }));

    return {
      summary: computedSummary,
      rankedRows: rankedDisplay,
      absentRows: absentDisplay,
      pendingRows: pendingDisplay,
    };
  }, [participants, students, test, testMarks]);

  const handleShare = async () => {
    if (!test || !summary) return;
    const lines = [
      `${test.name} (${batch?.code ?? "Batch"})`,
      `Date: ${formatDateFull(test.date)} · Max Marks: ${test.maxMarks}`,
      summary.classAveragePct !== null
        ? `Class Average: ${summary.classAveragePct}%`
        : "Class Average: Not graded yet",
      "",
      ...rankedRows.map(
        (row) =>
          `#${row.rank} ${row.studentName}: ${formatMarksValue(row.marksObtained ?? 0)}/${test.maxMarks} (${row.percentage}%)`
      ),
      ...absentRows.map((row) => `Absent: ${row.studentName}`),
    ];

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(lines.join("\n"));
        toast.success("Result summary copied", {
          description: "Ready to paste in your batch group or message.",
        });
      } else {
        toast.error("Copy not available in this browser");
      }
    } catch {
      toast.error("Could not copy summary", {
        description: "Try copying manually from the result list.",
      });
    }
  };

  if (stateParam === "loading") {
    return <TestResultSkeleton />;
  }

  if (!test || !summary) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          backHref="/tutor/tests"
          backLabel="Back to tests"
          eyebrow="Tests & Marks"
          title="Test not found"
        />
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          tone="subtle"
          title="We couldn't find that test"
          description="It may have been cleared after reloading this UI preview. Return to Tests to view available tests."
          action={{
            label: "Back to Tests",
            href: "/tutor/tests",
          }}
        />
      </div>
    );
  }

  const batchTone = batch ? getBatchTone(batch.id) : "subtle";
  const eyebrow = `${batch?.code ?? "BATCH"} · ${formatDateFull(test.date)}`;
  const hasAnyRanked = rankedRows.length > 0;
  const hasAnyEntries = summary.gradedCount > 0;

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeader
        backHref="/tutor/tests"
        backLabel="Back to tests"
        eyebrow={eyebrow}
        title={test.name}
        subtitle={
          test.topic
            ? `${test.subject} · ${test.topic}`
            : `${test.subject} · Max ${test.maxMarks} marks`
        }
        actions={
          <>
            <Button
              variant="default"
              size="default"
              nativeButton={false}
              render={
                <Link href={`/tutor/tests/${test.id}/marks`} prefetch={true} />
              }
              className="hidden sm:inline-flex"
            >
              <FilePenLine aria-hidden="true" />
              <span>{hasAnyEntries ? "Edit Marks" : "Enter Marks"}</span>
            </Button>
            <Button
              type="button"
              variant="surface"
              size="icon"
              aria-label="Share results"
              onClick={handleShare}
            >
              <Share2 aria-hidden="true" />
            </Button>
          </>
        }
      />

      {/* Mobile primary CTA */}
      <div className="sm:hidden">
        <Button
          variant="default"
          size="lg"
          nativeButton={false}
          render={
            <Link href={`/tutor/tests/${test.id}/marks`} prefetch={true} />
          }
          className="w-full"
        >
          <FilePenLine aria-hidden="true" />
          <span>{hasAnyEntries ? "Edit Marks" : "Enter Marks"}</span>
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-5 md:gap-6 lg:items-start">
        {/* Left summary column (full width on mobile, 4-col sticky rail on desktop) */}
        <div className="col-span-12 flex flex-col gap-4 lg:sticky lg:top-6 lg:col-span-4">
          {/* Mustard hero summary card matching mobile screenshot */}
          <Card
            variant="pastel"
            tone="mustard"
            className="gap-4 rounded-2xl p-5 py-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-label-sm opacity-85">Class Average</span>
                <p className="text-display-lg font-extrabold leading-none tabular-nums">
                  {summary.classAveragePct !== null
                    ? `${summary.classAveragePct}%`
                    : "—"}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 text-right">
                <span className="text-label-sm opacity-85">Top Score</span>
                <p className="text-title-lg font-bold leading-tight tabular-nums">
                  {summary.topScorer
                    ? `${formatMarksValue(summary.topScorer.marksObtained)} / ${test.maxMarks}`
                    : `— / ${test.maxMarks}`}
                </p>
                {summary.topScorer && (
                  <span className="max-w-[140px] truncate text-label-sm opacity-85">
                    {summary.topScorer.studentName}
                  </span>
                )}
              </div>
            </div>
          </Card>

          {/* Secondary metrics */}
          <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-2 lg:gap-3">
            <Card
              variant="elevated"
              className="gap-1 rounded-xl p-3.5 py-3.5"
            >
              <span className="flex items-center gap-1.5 text-label-sm text-on-surface-muted">
                <CheckCircle2
                  className="size-3.5 shrink-0 text-status-paid"
                  aria-hidden="true"
                />
                <span>Graded</span>
              </span>
              <span className="text-title-lg font-bold text-on-surface tabular-nums">
                {`${rankedRows.length}/${summary.totalStudents}`}
              </span>
            </Card>

            <Card
              variant="elevated"
              className="gap-1 rounded-xl p-3.5 py-3.5"
            >
              <span className="flex items-center gap-1.5 text-label-sm text-on-surface-muted">
                <UserX
                  className="size-3.5 shrink-0 text-status-unpaid"
                  aria-hidden="true"
                />
                <span>Absent</span>
              </span>
              <span className="text-title-lg font-bold text-on-surface tabular-nums">
                {summary.absentCount}
              </span>
            </Card>

            <Card
              variant="elevated"
              className="gap-1 rounded-xl p-3.5 py-3.5 lg:col-span-2"
            >
              <span className="flex items-center gap-1.5 text-label-sm text-on-surface-muted">
                <Clock
                  className="size-3.5 shrink-0 text-on-surface-muted"
                  aria-hidden="true"
                />
                <span className="lg:hidden">Pending</span>
                <span className="hidden lg:inline">Pending Entries</span>
              </span>
              <span className="text-title-lg font-bold text-on-surface tabular-nums">
                {summary.pendingCount}
              </span>
            </Card>
          </div>

          {/* Desktop details & highest/lowest card */}
          <Card
            variant="elevated"
            className="hidden gap-4 rounded-2xl p-5 py-5 lg:flex"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-lg text-on-surface">Test Details</span>
              {batch && (
                <Chip variant="batch" tone={batchTone}>
                  {batch.code}
                </Chip>
              )}
            </div>

            <dl className="flex flex-col gap-2.5 text-body-md">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-on-surface-muted">
                  <Calendar className="size-4" aria-hidden="true" />
                  <span>Date</span>
                </dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {formatDateFull(test.date)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-on-surface-muted">
                  <TrendingUp
                    className="size-4 text-status-paid"
                    aria-hidden="true"
                  />
                  <span>Highest</span>
                </dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {summary.highestPct !== null ? `${summary.highestPct}%` : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-on-surface-muted">
                  <TrendingDown
                    className="size-4 text-on-surface-muted"
                    aria-hidden="true"
                  />
                  <span>Lowest</span>
                </dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {summary.lowestPct !== null ? `${summary.lowestPct}%` : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-on-surface-muted">Max Marks</dt>
                <dd className="font-semibold text-on-surface tabular-nums">
                  {test.maxMarks}
                </dd>
              </div>
            </dl>
          </Card>
        </div>

        {/* Right Rankings column */}
        <div className="col-span-12 flex flex-col gap-5 lg:col-span-8">
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-title-md text-on-background">Rankings</h2>
                {hasAnyRanked && (
                  <span className="text-label-sm text-on-surface-muted tabular-nums">
                    {`${rankedRows.length} ranked`}
                  </span>
                )}
              </div>
              <span className="text-label-sm text-on-surface-muted">
                Ties share rank (1, 2, 2, 4)
              </span>
            </div>

            {!hasAnyRanked ? (
              <EmptyState
                icon={<Award className="size-6" />}
                tone="mustard"
                title={
                  hasAnyEntries
                    ? "No present scores recorded yet"
                    : "No marks entered yet"
                }
                description={
                  hasAnyEntries
                    ? "Only absent students are recorded so far. Enter marks for present students to calculate ranks."
                    : "Enter student marks for this test to automatically calculate percentages and tied rankings."
                }
                action={{
                  label: "Enter Marks",
                  href: `/tutor/tests/${test.id}/marks`,
                  icon: <FilePenLine className="size-4" aria-hidden="true" />,
                }}
              />
            ) : (
              <div className="flex flex-col gap-3">
                {rankedRows.map((row) => (
                  <RankingRowCard
                    key={row.studentId}
                    row={row}
                    maxMarks={test.maxMarks}
                  />
                ))}
              </div>
            )}
          </section>

          {absentRows.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-title-md text-on-background">Absent</h2>
                <span className="text-label-sm text-on-surface-muted tabular-nums">
                  {`${absentRows.length} ${absentRows.length === 1 ? "student" : "students"} · No rank`}
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                {absentRows.map((row) => (
                  <RankingRowCard
                    key={row.studentId}
                    row={row}
                    maxMarks={test.maxMarks}
                  />
                ))}
              </div>
            </section>
          )}

          {pendingRows.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-title-md text-on-background">
                    Pending Marks
                  </h2>
                  <span className="text-label-sm text-on-surface-muted tabular-nums">
                    {pendingRows.length}
                  </span>
                </div>
                <Link
                  href={`/tutor/tests/${test.id}/marks`}
                  prefetch={true}
                  className="inline-flex min-h-9 items-center rounded-sm text-label-sm font-semibold text-link underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Complete marks
                </Link>
              </div>
              <div className="flex flex-col gap-2.5">
                {pendingRows.map((row) => (
                  <RankingRowCard
                    key={row.studentId}
                    row={row}
                    maxMarks={test.maxMarks}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
