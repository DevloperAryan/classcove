"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ClipboardList, Users } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { EnterMarksSkeleton } from "@/components/tutor/tests/tests-skeletons";
import {
  useTestsDemo,
  type SaveTestMarkEntry,
} from "@/components/tutor/tests/tests-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { computePercentage } from "@/lib/calculations";
import { getInitials } from "@/lib/format";
import { getActiveBatchStudents, type StudentRecord } from "@/lib/sample-data";
import {
  MARKS_REMARKS_MAX,
  createMarksEntrySchema,
  formatMarksValue,
  validateMarkInput,
} from "@/lib/schemas/test";
import { cn } from "@/lib/utils";

export interface EnterMarksViewProps {
  testId: string;
}

interface MarksDraftRow {
  studentId: string;
  marksText: string;
  isAbsent: boolean;
  remarks: string;
}

function buildInitialRows(
  roster: readonly StudentRecord[],
  testId: string,
  testMarks: readonly {
    testId: string;
    studentId: string;
    marksObtained: number | null;
    isAbsent: boolean;
    remarks?: string;
  }[]
): MarksDraftRow[] {
  const markByStudent = new Map(
    testMarks
      .filter((mark) => mark.testId === testId)
      .map((mark) => [mark.studentId, mark])
  );

  return roster.map((student) => {
    const existing = markByStudent.get(student.id);
    return {
      studentId: student.id,
      marksText:
        existing && !existing.isAbsent && existing.marksObtained !== null
          ? formatMarksValue(existing.marksObtained)
          : "",
      isAbsent: Boolean(existing?.isAbsent),
      remarks: existing?.remarks ?? "",
    };
  });
}

function serializeDraftRows(rows: readonly MarksDraftRow[]): string {
  return JSON.stringify(
    rows.map((row) => ({
      s: row.studentId,
      m: row.isAbsent ? "" : row.marksText.trim(),
      a: row.isAbsent,
      r: row.remarks.trim(),
    }))
  );
}

/**
 * Enter Marks screen (`/tutor/tests/[testId]/marks`).
 * Supports numeric-keypad decimal marks, Absent toggles, optional remarks,
 * live percentages, partial saves, sticky Save bar cleared above bottom nav,
 * and unsaved-changes leave confirmation.
 */
export function EnterMarksView({ testId }: EnterMarksViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const { batches, memberships, students, tests, testMarks, saveTestMarks } =
    useTestsDemo();

  const test = React.useMemo(
    () => tests.find((item) => item.id === testId),
    [tests, testId]
  );

  const batch = React.useMemo(
    () => (test ? batches.find((item) => item.id === test.batchId) : undefined),
    [batches, test]
  );

  const roster = React.useMemo(() => {
    if (!test) return [];
    const active = getActiveBatchStudents(test.batchId, memberships, students);
    const activeIds = new Set(active.map((s) => s.id));
    const extras = testMarks
      .filter((m) => m.testId === test.id && !activeIds.has(m.studentId))
      .map((m) => students.find((s) => s.id === m.studentId))
      .filter((s): s is StudentRecord => Boolean(s));
    return [...active, ...extras];
  }, [memberships, students, test, testMarks]);

  const initialSnapshot = React.useMemo(
    () => (test ? buildInitialRows(roster, test.id, testMarks) : []),
    [roster, test, testMarks]
  );

  const [rows, setRows] = React.useState<MarksDraftRow[]>(initialSnapshot);
  const [baselineSnapshot, setBaselineSnapshot] = React.useState<string>(() =>
    serializeDraftRows(initialSnapshot)
  );
  const [filterMode, setFilterMode] = React.useState<
    "all" | "pending" | "absent"
  >("all");
  const [submittedOnce, setSubmittedOnce] = React.useState(false);
  const [rowErrors, setRowErrors] = React.useState<Record<string, string>>({});
  const [remarkErrors, setRemarkErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [pendingLeaveHref, setPendingLeaveHref] = React.useState<string | null>(
    null
  );
  const allowLeaveRef = React.useRef(false);

  // Sync draft rows when navigating to a different testId
  const lastTestIdRef = React.useRef<string>(testId);
  React.useEffect(() => {
    if (lastTestIdRef.current !== testId) {
      lastTestIdRef.current = testId;
      setRows(initialSnapshot);
      setBaselineSnapshot(serializeDraftRows(initialSnapshot));
      setRowErrors({});
      setRemarkErrors({});
      setSubmittedOnce(false);
      setFilterMode("all");
      allowLeaveRef.current = false;
    }
  }, [initialSnapshot, testId]);

  const currentSnapshot = React.useMemo(() => serializeDraftRows(rows), [rows]);
  const isDirty = currentSnapshot !== baselineSnapshot;

  const changedCount = React.useMemo(() => {
    try {
      const baseList = JSON.parse(baselineSnapshot) as Array<{
        s: string;
        m: string;
        a: boolean;
        r: string;
      }>;
      const baseById = new Map(baseList.map((item) => [item.s, item]));
      let count = 0;
      for (const row of rows) {
        const base = baseById.get(row.studentId);
        if (!base) {
          count += 1;
          continue;
        }
        const m = row.isAbsent ? "" : row.marksText.trim();
        const r = row.remarks.trim();
        if (m !== base.m || row.isAbsent !== base.a || r !== base.r) {
          count += 1;
        }
      }
      return count;
    } catch {
      return isDirty ? 1 : 0;
    }
  }, [baselineSnapshot, isDirty, rows]);

  // Warn on browser refresh / tab close when there are unsaved changes
  React.useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (allowLeaveRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Intercept in-app <a> clicks (sidebar, bottom nav, header back link, etc.) when dirty
  React.useEffect(() => {
    if (!isDirty) return;
    const handleDocumentClick = (event: MouseEvent) => {
      if (allowLeaveRef.current) return;
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      const resolved = new URL(anchor.href, window.location.href);
      if (resolved.origin !== window.location.origin) return;
      if (
        resolved.pathname === window.location.pathname &&
        resolved.search === window.location.search
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      setPendingLeaveHref(resolved.pathname + resolved.search + resolved.hash);
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () =>
      document.removeEventListener("click", handleDocumentClick, true);
  }, [isDirty]);

  const maxMarks = test?.maxMarks ?? 100;

  const liveStats = React.useMemo(() => {
    let graded = 0;
    let absent = 0;
    let pending = 0;
    let invalid = 0;
    let obtainedSum = 0;

    for (const row of rows) {
      if (row.isAbsent) {
        absent += 1;
        continue;
      }
      const trimmed = row.marksText.trim();
      if (trimmed === "") {
        pending += 1;
        continue;
      }
      const check = validateMarkInput(trimmed, maxMarks);
      if (check.ok && check.value !== null) {
        graded += 1;
        obtainedSum += check.value;
      } else {
        invalid += 1;
      }
    }

    const averagePct =
      graded > 0 && maxMarks > 0
        ? Math.round((obtainedSum / (graded * maxMarks)) * 100)
        : null;

    return { graded, absent, pending, invalid, averagePct };
  }, [maxMarks, rows]);

  const studentById = React.useMemo(
    () => new Map(roster.map((student) => [student.id, student])),
    [roster]
  );

  const visibleRows = React.useMemo(() => {
    if (filterMode === "absent") return rows.filter((row) => row.isAbsent);
    if (filterMode === "pending") {
      return rows.filter(
        (row) => !row.isAbsent && row.marksText.trim() === ""
      );
    }
    return rows;
  }, [filterMode, rows]);

  const updateRowMarks = (studentId: string, nextValue: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.studentId === studentId ? { ...row, marksText: nextValue } : row
      )
    );

    const check = validateMarkInput(nextValue, maxMarks);
    setRowErrors((prev) => {
      if (check.ok) {
        if (!(studentId in prev)) return prev;
        const copy = { ...prev };
        delete copy[studentId];
        return copy;
      }
      return { ...prev, [studentId]: check.error };
    });
  };

  const toggleRowAbsent = (studentId: string) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.studentId !== studentId) return row;
        const nextAbsent = !row.isAbsent;
        return {
          ...row,
          isAbsent: nextAbsent,
          marksText: nextAbsent ? "" : row.marksText,
        };
      })
    );

    setRowErrors((prev) => {
      if (!(studentId in prev)) return prev;
      const copy = { ...prev };
      delete copy[studentId];
      return copy;
    });
  };

  const updateRowRemarks = (studentId: string, nextRemarks: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.studentId === studentId ? { ...row, remarks: nextRemarks } : row
      )
    );

    setRemarkErrors((prev) => {
      if (nextRemarks.trim().length <= MARKS_REMARKS_MAX) {
        if (!(studentId in prev)) return prev;
        const copy = { ...prev };
        delete copy[studentId];
        return copy;
      }
      return {
        ...prev,
        [studentId]: `Keep remarks within ${MARKS_REMARKS_MAX} characters.`,
      };
    });
  };

  const handleSave = () => {
    if (!test) return;
    setSubmittedOnce(true);

    const schema = createMarksEntrySchema(test.maxMarks);
    const parsed = schema.safeParse({ entries: rows });

    if (!parsed.success) {
      const nextRowErrors: Record<string, string> = {};
      const nextRemarkErrors: Record<string, string> = {};

      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "entries" && typeof issue.path[1] === "number") {
          const row = rows[issue.path[1]];
          if (!row) continue;
          if (issue.path[2] === "marksText") {
            nextRowErrors[row.studentId] = issue.message;
          } else if (issue.path[2] === "remarks") {
            nextRemarkErrors[row.studentId] = issue.message;
          }
        }
      }

      setRowErrors(nextRowErrors);
      setRemarkErrors(nextRemarkErrors);
      setFilterMode("all");

      toast.error("Fix invalid marks before saving", {
        description: `Marks must be between 0 and ${formatMarksValue(test.maxMarks)}.`,
      });
      return;
    }

    const entries: SaveTestMarkEntry[] = parsed.data.entries.map((entry) => {
      if (entry.isAbsent) {
        return {
          studentId: entry.studentId,
          marksObtained: null,
          isAbsent: true,
          remarks: entry.remarks || undefined,
        };
      }
      const check = validateMarkInput(entry.marksText, test.maxMarks);
      return {
        studentId: entry.studentId,
        marksObtained: check.ok ? check.value : null,
        isAbsent: false,
        remarks: entry.remarks || undefined,
      };
    });

    saveTestMarks(test.id, entries);

    const savedSnapshotRows: MarksDraftRow[] = entries.map((entry) => ({
      studentId: entry.studentId,
      marksText:
        !entry.isAbsent && entry.marksObtained !== null
          ? formatMarksValue(entry.marksObtained)
          : "",
      isAbsent: entry.isAbsent,
      remarks: entry.remarks ?? "",
    }));

    setRows(savedSnapshotRows);
    setBaselineSnapshot(serializeDraftRows(savedSnapshotRows));
    setRowErrors({});
    setRemarkErrors({});
    setSubmittedOnce(false);

    const gradedCount = entries.filter(
      (e) => !e.isAbsent && e.marksObtained !== null
    ).length;
    const absentCount = entries.filter((e) => e.isAbsent).length;
    const pendingCount = entries.length - gradedCount - absentCount;

    toast.success("Marks saved", {
      description: `${gradedCount} graded · ${absentCount} absent · ${pendingCount} pending`,
      action: {
        label: "View Results",
        onClick: () => router.push(`/tutor/tests/${test.id}`),
      },
    });
  };

  const handleConfirmLeave = () => {
    if (!pendingLeaveHref) return;
    const destination = pendingLeaveHref;
    allowLeaveRef.current = true;
    setPendingLeaveHref(null);
    router.push(destination);
  };

  const handleDiscardReset = () => {
    setRows(initialSnapshot);
    setBaselineSnapshot(serializeDraftRows(initialSnapshot));
    setRowErrors({});
    setRemarkErrors({});
    setSubmittedOnce(false);
  };

  if (stateParam === "loading") {
    return <EnterMarksSkeleton />;
  }

  if (!test) {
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
          description="Return to Tests & Marks to choose an available test."
          action={{
            label: "Back to Tests",
            href: "/tutor/tests",
          }}
        />
      </div>
    );
  }

  const invalidCount =
    Object.keys(rowErrors).length + Object.keys(remarkErrors).length;
  const backHref = `/tutor/tests/${test.id}`;

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeader
        backHref={backHref}
        backLabel="Back to test results"
        eyebrow={`${batch?.code ?? "BATCH"} · Max ${test.maxMarks} Marks`}
        title="Enter Marks"
        subtitle={`${test.name}. You can save partly filled marks and finish later.`}
        actions={
          <Button
            type="button"
            variant="surface"
            size="icon"
            aria-label="Save marks"
            onClick={handleSave}
          >
            <Check aria-hidden="true" />
          </Button>
        }
      />

      {roster.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          tone="lavender"
          title="No students in this batch yet"
          description="Add students to this batch before entering test marks."
          action={{
            label: "Open Batch",
            href: `/tutor/batches/${test.batchId}`,
          }}
          secondaryAction={{
            label: "Back to Test",
            href: backHref,
          }}
        />
      ) : (
        <>
          {/* Live summary strip */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-4">
            <Card
              variant="pastel"
              tone="mint"
              className="gap-0.5 rounded-xl p-3 py-3 sm:p-4"
            >
              <span className="truncate text-label-sm opacity-85">Graded</span>
              <span className="text-title-md font-bold tabular-nums sm:text-title-lg">
                {liveStats.graded}
              </span>
            </Card>
            <Card
              variant="elevated"
              className="gap-0.5 rounded-xl p-3 py-3 sm:p-4"
            >
              <span className="truncate text-label-sm text-on-surface-muted">
                Absent
              </span>
              <span className="text-title-md font-bold text-status-unpaid tabular-nums sm:text-title-lg">
                {liveStats.absent}
              </span>
            </Card>
            <Card
              variant="elevated"
              className="gap-0.5 rounded-xl p-3 py-3 sm:p-4"
            >
              <span className="truncate text-label-sm text-on-surface-muted">
                Pending
              </span>
              <span className="text-title-md font-bold text-on-surface tabular-nums sm:text-title-lg">
                {liveStats.pending}
              </span>
            </Card>
            <Card
              variant="pastel"
              tone="mustard"
              className="gap-0.5 rounded-xl p-3 py-3 sm:p-4"
            >
              <span className="truncate text-label-sm opacity-85">
                Live Avg
              </span>
              <span className="text-title-md font-bold tabular-nums sm:text-title-lg">
                {liveStats.averagePct !== null
                  ? `${liveStats.averagePct}%`
                  : "—"}
              </span>
            </Card>
          </div>

          {/* Filter pills */}
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            <Chip
              active={filterMode === "all"}
              count={rows.length}
              countStyle="pill"
              onClick={() => setFilterMode("all")}
            >
              All
            </Chip>
            <Chip
              active={filterMode === "pending"}
              count={liveStats.pending}
              countStyle="pill"
              onClick={() => setFilterMode("pending")}
            >
              Pending
            </Chip>
            <Chip
              active={filterMode === "absent"}
              count={liveStats.absent}
              countStyle="pill"
              onClick={() => setFilterMode("absent")}
            >
              Absent
            </Chip>
          </div>

          {visibleRows.length === 0 ? (
            <EmptyState
              icon={<Check className="size-6" />}
              tone="mint"
              title={
                filterMode === "pending"
                  ? "All students have an entry"
                  : "No students marked absent"
              }
              description="Switch back to All to review or update every student's marks."
              action={{
                label: "Show all students",
                onClick: () => setFilterMode("all"),
              }}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {/* Desktop column headings */}
              <div className="hidden grid-cols-12 items-center gap-4 px-5 text-label-sm font-semibold text-on-surface-muted lg:grid">
                <div className="col-span-4">Student</div>
                <div className="col-span-2 text-center">{`Marks / ${test.maxMarks}`}</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1 text-center">Absent</div>
                <div className="col-span-3">Remarks (optional)</div>
              </div>

              {visibleRows.map((row) => {
                const student = studentById.get(row.studentId);
                const studentName = student?.name ?? "Student";
                const initials = getInitials(studentName);
                const validation = row.isAbsent
                  ? { ok: true as const, value: null }
                  : validateMarkInput(row.marksText, test.maxMarks);
                const fieldError =
                  rowErrors[row.studentId] ??
                  (!validation.ok ? validation.error : undefined);
                const remarkError = remarkErrors[row.studentId];
                const livePct =
                  !row.isAbsent && validation.ok && validation.value !== null
                    ? computePercentage(validation.value, test.maxMarks)
                    : null;
                const desktopErrorId = `marks-err-d-${row.studentId}`;
                const mobileErrorId = `marks-err-m-${row.studentId}`;
                const desktopRemarkErrId = `remarks-err-d-${row.studentId}`;
                const mobileRemarkErrId = `remarks-err-m-${row.studentId}`;

                const renderStatus = (errId: string) =>
                  fieldError ? (
                    <span
                      id={errId}
                      role="alert"
                      className="text-label-sm font-medium text-status-unpaid"
                    >
                      {fieldError}
                    </span>
                  ) : row.isAbsent ? (
                    <span className="text-label-sm font-medium text-status-unpaid">
                      Marked Absent
                    </span>
                  ) : livePct !== null ? (
                    <span className="text-label-sm font-medium text-status-paid tabular-nums">
                      {`${livePct}% · Present`}
                    </span>
                  ) : (
                    <span className="text-label-sm text-on-surface-muted">
                      Pending · Not entered
                    </span>
                  );

                return (
                  <Card
                    key={row.studentId}
                    variant="elevated"
                    className={cn(
                      "gap-3 rounded-2xl p-4 py-4 transition-colors duration-[var(--duration-state-change)] lg:p-4",
                      fieldError && "border-status-unpaid"
                    )}
                  >
                    {/* Desktop single-row grid (1024px+) */}
                    <div className="hidden grid-cols-12 items-center gap-4 lg:grid">
                      <div className="col-span-4 flex min-w-0 items-center gap-3">
                        <Avatar size="lg" className="shrink-0">
                          {student?.avatarUrl && (
                            <AvatarImage
                              src={student.avatarUrl}
                              alt={studentName}
                            />
                          )}
                          <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-label-lg text-on-surface">
                            {studentName}
                          </span>
                          {student?.studentCode && (
                            <span className="text-label-sm text-on-surface-muted tabular-nums">
                              {student.studentCode}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="col-span-2 flex justify-center">
                        <Input
                          type="text"
                          inputMode="decimal"
                          value={row.isAbsent ? "" : row.marksText}
                          disabled={row.isAbsent}
                          placeholder={row.isAbsent ? "AB" : "—"}
                          aria-label={`Marks for ${studentName} out of ${test.maxMarks}`}
                          aria-invalid={fieldError ? true : undefined}
                          aria-describedby={fieldError ? desktopErrorId : undefined}
                          onChange={(event) =>
                            updateRowMarks(row.studentId, event.target.value)
                          }
                          className="w-24 text-center font-semibold tabular-nums"
                        />
                      </div>

                      <div className="col-span-2 min-w-0">
                        {renderStatus(desktopErrorId)}
                      </div>

                      <div className="col-span-1 flex justify-center">
                        <button
                          type="button"
                          aria-pressed={row.isAbsent}
                          aria-label={`Mark ${studentName} absent`}
                          onClick={() => toggleRowAbsent(row.studentId)}
                          className={cn(
                            "inline-flex min-h-11 items-center justify-center rounded-full px-3 text-label-sm font-semibold whitespace-nowrap transition-colors duration-[var(--duration-state-change)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                            row.isAbsent
                              ? "bg-status-unpaid-bg text-status-unpaid"
                              : "border border-outline bg-surface text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface"
                          )}
                        >
                          Absent
                        </button>
                      </div>

                      <div className="col-span-3 flex flex-col gap-1">
                        <Input
                          type="text"
                          value={row.remarks}
                          maxLength={MARKS_REMARKS_MAX}
                          placeholder="Optional remark"
                          aria-label={`Remarks for ${studentName}`}
                          aria-invalid={remarkError ? true : undefined}
                          aria-describedby={
                            remarkError ? desktopRemarkErrId : undefined
                          }
                          onChange={(event) =>
                            updateRowRemarks(row.studentId, event.target.value)
                          }
                        />
                        {remarkError && (
                          <span
                            id={desktopRemarkErrId}
                            role="alert"
                            className="text-label-sm font-medium text-status-unpaid"
                          >
                            {remarkError}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Phone & tablet stacked card (<1024px) */}
                    <div className="flex flex-col gap-3 lg:hidden">
                      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <Avatar size="lg" className="shrink-0">
                            {student?.avatarUrl && (
                              <AvatarImage
                                src={student.avatarUrl}
                                alt={studentName}
                              />
                            )}
                            <AvatarFallback>{initials}</AvatarFallback>
                          </Avatar>
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="truncate text-label-lg text-on-surface">
                              {studentName}
                            </span>
                            {renderStatus(mobileErrorId)}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                          <button
                            type="button"
                            aria-pressed={row.isAbsent}
                            aria-label={`Mark ${studentName} absent`}
                            onClick={() => toggleRowAbsent(row.studentId)}
                            className={cn(
                              "inline-flex min-h-11 items-center justify-center rounded-full px-3.5 text-label-sm font-semibold whitespace-nowrap transition-colors duration-[var(--duration-state-change)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                              row.isAbsent
                                ? "bg-status-unpaid-bg text-status-unpaid"
                                : "border border-outline bg-surface text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface"
                            )}
                          >
                            Absent
                          </button>

                          {!row.isAbsent && (
                            <div className="flex items-center gap-1.5">
                              <Input
                                type="text"
                                inputMode="decimal"
                                value={row.marksText}
                                placeholder="—"
                                aria-label={`Marks for ${studentName} out of ${test.maxMarks}`}
                                aria-invalid={fieldError ? true : undefined}
                                aria-describedby={
                                  fieldError ? mobileErrorId : undefined
                                }
                                onChange={(event) =>
                                  updateRowMarks(
                                    row.studentId,
                                    event.target.value
                                  )
                                }
                                className="w-[76px] rounded-md px-2 text-center font-semibold tabular-nums"
                              />
                              <span className="text-label-sm text-on-surface-muted tabular-nums sm:hidden">
                                {`/ ${test.maxMarks}`}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <Input
                          type="text"
                          value={row.remarks}
                          maxLength={MARKS_REMARKS_MAX}
                          placeholder="Optional remark (e.g. Q4 sign)"
                          aria-label={`Remarks for ${studentName}`}
                          aria-invalid={remarkError ? true : undefined}
                          aria-describedby={
                            remarkError ? mobileRemarkErrId : undefined
                          }
                          onChange={(event) =>
                            updateRowRemarks(row.studentId, event.target.value)
                          }
                          className="rounded-sm bg-background dark:bg-surface-subtle/70"
                        />
                        {remarkError && (
                          <span
                            id={mobileRemarkErrId}
                            role="alert"
                            className="text-label-sm font-medium text-status-unpaid"
                          >
                            {remarkError}
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Sticky Save bar positioned strictly above mobile BottomNav (~86px tall + safe area) */}
          <div
            data-testid="sticky-save-bar"
            className="sticky bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-20 md:bottom-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-outline/80 bg-surface/95 px-4 py-3 shadow-card backdrop-blur-xs">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label-sm font-semibold text-on-surface tabular-nums">
                  {invalidCount > 0 || (submittedOnce && liveStats.invalid > 0)
                    ? `${Math.max(invalidCount, liveStats.invalid)} invalid ${Math.max(invalidCount, liveStats.invalid) === 1 ? "entry" : "entries"}`
                    : isDirty
                      ? `${changedCount} unsaved ${changedCount === 1 ? "change" : "changes"}`
                      : "All changes saved"}
                </span>
                <span className="hidden truncate text-label-sm text-on-surface-muted tabular-nums sm:inline">
                  {`${liveStats.graded} graded · ${liveStats.absent} absent · ${liveStats.pending} pending`}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {isDirty && (
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    onClick={handleDiscardReset}
                    className="hidden sm:inline-flex"
                  >
                    Reset
                  </Button>
                )}
                <Button
                  type="button"
                  variant="default"
                  size="lg"
                  onClick={handleSave}
                  className="min-w-[132px] sm:min-w-[152px]"
                >
                  <Check aria-hidden="true" />
                  <span>Save Marks</span>
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Unsaved-changes guard dialog */}
      <ConfirmDialog
        open={pendingLeaveHref !== null}
        onOpenChange={(open) => {
          if (!open) setPendingLeaveHref(null);
        }}
        title="Discard unsaved marks?"
        description="You have unsaved mark changes. If you leave now, those edits will be lost."
        confirmLabel="Discard Changes"
        cancelLabel="Keep Editing"
        variant="destructive"
        onConfirm={handleConfirmLeave}
      />

      {/* Helpful quick return link when saved cleanly */}
      {!isDirty && roster.length > 0 && (
        <div className="flex justify-center pb-1 md:justify-end">
          <Link
            href={backHref}
            prefetch={true}
            className="inline-flex min-h-10 items-center rounded-sm text-label-sm font-semibold text-link underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            View Test Results
          </Link>
        </div>
      )}
    </div>
  );
}
