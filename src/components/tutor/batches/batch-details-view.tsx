"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronRight,
  ClipboardList,
  Clock,
  Layers,
  Pencil,
  Plus,
  SearchX,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { FormSheet } from "@/components/form-sheet";
import { PageHeader } from "@/components/page-header";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/responsive-table";
import { SearchBar } from "@/components/search-bar";
import { SectionHeader } from "@/components/section-header";
import { StatusPill, type FeeStatus } from "@/components/status-pill";
import { StudentRow } from "@/components/student-row";
import { AddStudentSheet } from "@/components/tutor/batches/add-student-sheet";
import { BatchForm } from "@/components/tutor/batches/batch-form";
import { BatchDetailsSkeleton } from "@/components/tutor/batches/batches-skeletons";
import {
  useBatchesDemo,
  type BatchWriteInput,
} from "@/components/tutor/batches/batches-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { computeTestSummary } from "@/lib/calculations";
import { formatDateShort, getInitials } from "@/lib/format";
import {
  formatBatchSchedule,
  getActiveBatchStudents,
  getBatchFeeStatus,
  getBatchTone,
  type StudentRecord,
} from "@/lib/sample-data";
import { cn } from "@/lib/utils";

interface EnrolledStudentRow {
  student: StudentRecord;
  initials: string;
  feeId: string | null;
  feeStatus: FeeStatus;
  pendingAmount: number;
}

export interface BatchDetailsViewProps {
  batchId: string;
}

/**
 * Batch Details screen (`/tutor/batches/[batchId]`).
 * Matches the mobile design below 768px and uses a 12-column desktop roster + info/tests rail at xl+.
 */
export function BatchDetailsView({ batchId }: BatchDetailsViewProps) {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const {
    identity,
    batches,
    memberships,
    students,
    tests,
    testMarks,
    feeRecords,
    feePayments,
    updateBatch,
    addStudentsToBatch,
    removeStudentFromBatch,
  } = useBatchesDemo();

  const [editSheetOpen, setEditSheetOpen] = React.useState(false);
  const [addSheetOpen, setAddSheetOpen] = React.useState(false);
  const [studentQuery, setStudentQuery] = React.useState("");
  const [studentToRemove, setStudentToRemove] =
    React.useState<StudentRecord | null>(null);
  const [removeDialogOpen, setRemoveDialogOpen] = React.useState(false);

  const batch = React.useMemo(
    () => batches.find((item) => item.id === batchId),
    [batches, batchId]
  );

  const activeStudents = React.useMemo(
    () =>
      batch ? getActiveBatchStudents(batch.id, memberships, students) : [],
    [batch, memberships, students]
  );

  const enrolledRows = React.useMemo<EnrolledStudentRow[]>(() => {
    if (!batch) return [];
    return activeStudents.map((student) => {
      const fee = getBatchFeeStatus(
        student.id,
        batch.id,
        feeRecords,
        feePayments
      );
      return {
        student,
        initials: getInitials(student.name),
        feeId: fee.feeId,
        feeStatus: fee.status,
        pendingAmount: fee.pendingAmount,
      };
    });
  }, [activeStudents, batch, feePayments, feeRecords]);

  const filteredRows = React.useMemo(() => {
    const normalized = studentQuery.trim().toLowerCase();
    if (!normalized) return enrolledRows;

    return enrolledRows.filter(
      ({ student }) =>
        student.name.toLowerCase().includes(normalized) ||
        student.studentCode.toLowerCase().includes(normalized) ||
        student.phone.toLowerCase().includes(normalized)
    );
  }, [enrolledRows, studentQuery]);

  const batchTests = React.useMemo(() => {
    if (!batch) return [];
    return tests
      .filter((test) => test.batchId === batch.id)
      .map((test) => ({
        test,
        summary: computeTestSummary(test, testMarks, activeStudents),
      }))
      .sort((a, b) => b.test.date.localeCompare(a.test.date));
  }, [activeStudents, batch, testMarks, tests]);

  const averageScorePct = React.useMemo(() => {
    const graded = batchTests.filter(
      (item) => item.summary.classAveragePct !== null
    );
    if (graded.length === 0) return null;
    const sum = graded.reduce(
      (acc, item) => acc + (item.summary.classAveragePct ?? 0),
      0
    );
    return Math.round(sum / graded.length);
  }, [batchTests]);

  const existingCodes = React.useMemo(
    () => batches.map((item) => item.code),
    [batches]
  );

  if (stateParam === "loading") {
    return <BatchDetailsSkeleton />;
  }

  if (!batch) {
    return (
      <>
        <PageHeader
          backHref="/tutor/batches"
          backLabel="Back to My Batches"
          eyebrow="My Batches"
          title="Batch Not Found"
          subtitle="This batch doesn't exist in your workspace."
        />

        <EmptyState
          icon={<Layers className="size-6" />}
          tone="peach"
          title="We couldn't find that batch"
          description="Return to My Batches to view your active batches or create a new one."
          action={{
            label: "Back to My Batches",
            href: "/tutor/batches",
          }}
        />
      </>
    );
  }

  const batchTone = getBatchTone(batch.id);
  const schedule = formatBatchSchedule(batch);
  const studentCountLabel = `${activeStudents.length} ${
    activeStudents.length === 1 ? "Student" : "Students"
  }`;

  const handleEditBatch = (data: BatchWriteInput) => {
    const updated = updateBatch(batch.id, data);
    if (!updated) {
      toast.error("Could not update batch. Please try again.");
      return;
    }
    setEditSheetOpen(false);
    toast.success(`Saved changes to ${updated.name}`);
  };

  const openRemoveDialog = (student: StudentRecord) => {
    setStudentToRemove(student);
    setRemoveDialogOpen(true);
  };

  const handleConfirmRemove = () => {
    if (!studentToRemove) return;
    const removed = removeStudentFromBatch(batch.id, studentToRemove.id);
    if (removed) {
      toast.success(`Removed ${removed.name} from ${batch.name}`);
    }
    setRemoveDialogOpen(false);
  };

  const columns: ResponsiveTableColumn<EnrolledStudentRow>[] = [
    {
      id: "student",
      header: "Student",
      mobilePrimary: true,
      className: "min-w-[180px]",
      cell: ({ student, initials }) => (
        <Link
          href={`/tutor/students/${student.id}`}
          prefetch={true}
          className="flex min-h-11 items-center gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <Avatar size="default" className="shrink-0">
            {student.avatarUrl && (
              <AvatarImage src={student.avatarUrl} alt="" />
            )}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <span className="truncate font-semibold text-on-surface underline-offset-4 hover:underline">
            {student.name}
          </span>
        </Link>
      ),
    },
    {
      id: "code",
      header: "Student ID",
      className: "text-on-surface-muted tabular-nums whitespace-nowrap",
      cell: ({ student }) => student.studentCode,
    },
    {
      id: "phone",
      header: "Phone",
      className: "hidden sm:table-cell text-on-surface-muted tabular-nums whitespace-nowrap",
      cell: ({ student }) => student.phone,
    },
    {
      id: "fee",
      header: "Fee Status",
      cell: ({ feeId, feeStatus, student }) =>
        feeId ? (
          <Link
            href={`/tutor/fees/${feeId}`}
            prefetch={true}
            aria-label={`${student.name} fee status: ${feeStatus}`}
            className="inline-flex min-h-11 items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <StatusPill status={feeStatus} />
          </Link>
        ) : (
          <StatusPill status="unset" />
        ),
    },
    {
      id: "remove",
      header: "Action",
      align: "right",
      className: "w-20",
      cell: ({ student }) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Remove ${student.name} from ${batch.name}`}
          onClick={() => openRemoveDialog(student)}
          className="text-on-surface-muted hover:bg-status-unpaid-bg hover:text-status-unpaid"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      ),
    },
  ];

  const batchInfoCard = (isDesktopRail: boolean) => {
    const showTabletHorizontal = !isDesktopRail && Boolean(batch.illustration);

    return (
      <Card
        variant="pastel"
        tone={batchTone}
        className={cn(
          "gap-3 rounded-2xl p-4 py-4",
          isDesktopRail && "p-5 py-5",
          showTabletHorizontal && "md:flex-row md:items-center md:gap-5 md:p-5 md:py-5"
        )}
      >
        {batch.illustration && (
          <div
            className={cn(
              "relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-surface/65",
              showTabletHorizontal && "md:w-72 md:shrink-0"
            )}
          >
            <Image
              src={batch.illustration.src}
              alt={batch.illustration.alt}
              fill
              sizes={
                isDesktopRail
                  ? "(max-width: 1279px) 100vw, 340px"
                  : "(max-width: 767px) 100vw, 288px"
              }
              preload
              className="object-cover object-[50%_25%]"
            />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-label-sm">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
              <Clock className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{schedule}</span>
            </span>
            {!isDesktopRail && (
              <span className="shrink-0 font-semibold tabular-nums md:hidden">
                {studentCountLabel}
              </span>
            )}
          </div>

          {batch.subjects.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {batch.subjects.map((subject) => (
                <span
                  key={subject}
                  className="rounded-full bg-surface/85 px-2.5 py-0.5 text-label-sm font-medium text-on-surface dark:bg-surface/80"
                >
                  {subject}
                </span>
              ))}
            </div>
          )}

          <dl
            className={cn(
              "grid grid-cols-3 gap-2 pt-1",
              !isDesktopRail && "hidden md:grid md:max-w-sm"
            )}
          >
            <div className="rounded-xl bg-surface/80 px-2.5 py-2 text-center text-on-surface dark:bg-surface/75">
              <dt className="text-label-sm text-on-surface-muted">Students</dt>
              <dd className="mt-0.5 text-title-md font-bold tabular-nums">
                {activeStudents.length}
              </dd>
            </div>
            <div className="rounded-xl bg-surface/80 px-2.5 py-2 text-center text-on-surface dark:bg-surface/75">
              <dt className="text-label-sm text-on-surface-muted">Tests</dt>
              <dd className="mt-0.5 text-title-md font-bold tabular-nums">
                {batchTests.length}
              </dd>
            </div>
            <div className="rounded-xl bg-surface/80 px-2.5 py-2 text-center text-on-surface dark:bg-surface/75">
              <dt className="text-label-sm text-on-surface-muted">Avg</dt>
              <dd className="mt-0.5 text-title-md font-bold tabular-nums">
                {averageScorePct !== null ? `${averageScorePct}%` : "—"}
              </dd>
            </div>
          </dl>
        </div>
      </Card>
    );
  };

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeader
        backHref="/tutor/batches"
        backLabel="Back to My Batches"
        eyebrow={`${batch.code} · ${identity.coachingName}`}
        title={batch.name}
        actions={
          <>
            <Button
              type="button"
              variant="surface"
              size="icon"
              aria-label="Edit batch"
              onClick={() => setEditSheetOpen(true)}
              className="md:hidden"
            >
              <Pencil aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="surface"
              onClick={() => setEditSheetOpen(true)}
              className="hidden md:inline-flex"
            >
              <Pencil className="size-4" aria-hidden="true" />
              <span>Edit Batch</span>
            </Button>
            <Button
              type="button"
              onClick={() => setAddSheetOpen(true)}
              className="hidden md:inline-flex"
            >
              <UserPlus className="size-4" aria-hidden="true" />
              <span>Add Student</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-12 items-start gap-5 md:gap-6">
        {/* Phone/tablet/laptop (<1280px) pastel info hero matching mobile design order */}
        <div className="col-span-12 xl:hidden">{batchInfoCard(false)}</div>

        {/* Students Section */}
        <section
          aria-labelledby="batch-students-heading"
          className="col-span-12 flex flex-col gap-3 md:gap-4 xl:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="batch-students-heading"
              className="text-title-md text-on-background tabular-nums md:text-title-lg"
            >
              {`Students (${activeStudents.length})`}
            </h2>

            {activeStudents.length > 0 && (
              <Button
                type="button"
                size="default"
                onClick={() => setAddSheetOpen(true)}
                className="md:hidden"
              >
                Add Student
              </Button>
            )}

            {activeStudents.length > 0 && (
              <div className="hidden w-64 md:block">
                <SearchBar
                  value={studentQuery}
                  onValueChange={setStudentQuery}
                  placeholder="Filter enrolled students..."
                  ariaLabel="Filter enrolled students"
                />
              </div>
            )}
          </div>

          {activeStudents.length === 0 ? (
            <EmptyState
              icon={<Users className="size-6" />}
              tone="mint"
              title="No students enrolled yet"
              description="Add existing students from your directory to start tracking tests and offline fees for this batch."
              action={{
                label: "Add Student",
                onClick: () => setAddSheetOpen(true),
                icon: <UserPlus className="size-4" aria-hidden="true" />,
              }}
            />
          ) : filteredRows.length === 0 ? (
            <EmptyState
              icon={<SearchX className="size-6" />}
              tone="subtle"
              title="No matching students"
              description="No enrolled student matches your filter."
              action={{
                label: "Clear filter",
                onClick: () => setStudentQuery(""),
              }}
            />
          ) : (
            <ResponsiveTable
              columns={columns}
              data={filteredRows}
              getRowKey={(row) => row.student.id}
              caption={`${batch.name} enrolled students`}
              renderMobileCard={({ student, initials }) => (
                <StudentRow
                  name={student.name}
                  initials={initials}
                  avatarSrc={student.avatarUrl}
                  meta={student.studentCode}
                  href={`/tutor/students/${student.id}`}
                  trailing={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${student.name} from ${batch.name}`}
                      onClick={() => openRemoveDialog(student)}
                      className="text-on-surface-muted hover:bg-status-unpaid-bg hover:text-status-unpaid"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </Button>
                  }
                />
              )}
            />
          )}
        </section>

        {/* Right rail on xl+: Pastel Info Card + Batch Tests */}
        <aside className="col-span-12 flex flex-col gap-5 xl:col-span-4">
          <div className="hidden xl:block">{batchInfoCard(true)}</div>

          <section
            aria-label="Batch tests"
            className="flex flex-col gap-3 md:gap-4"
          >
            <SectionHeader
              title="Batch Tests"
              actionHref="/tutor/tests"
              actionContext="batch tests"
            />

            {batchTests.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="size-6" />}
                tone="lavender"
                title="No tests for this batch yet"
                description="Schedule a test to record marks, compute percentages, and calculate batch ranks."
                action={{
                  label: "Create Test",
                  href: "/tutor/tests/new",
                  icon: <Plus className="size-4" aria-hidden="true" />,
                }}
                className="py-8"
              />
            ) : (
              <div className="flex flex-col gap-2.5">
                {batchTests.map(({ test, summary }) => (
                  <Link
                    key={test.id}
                    href={`/tutor/tests/${test.id}`}
                    prefetch={true}
                    className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Card
                      variant="pastel"
                      tone={test.tone}
                      interactive
                      className="flex-row items-center justify-between gap-3 rounded-2xl p-4 py-4"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-label-lg font-semibold">
                          {test.name}
                        </h3>
                        <p className="mt-0.5 text-label-sm opacity-85 tabular-nums">
                          {`${formatDateShort(test.date)} · Max ${test.maxMarks} Marks`}
                        </p>
                        {summary.classAveragePct !== null && (
                          <div className="mt-2 hidden sm:flex">
                            <Chip
                              variant="batch"
                              tone="subtle"
                              className="bg-surface/85 text-on-surface tabular-nums dark:bg-surface/80"
                            >
                              {`Avg ${summary.classAveragePct}% · ${summary.statusLabel}`}
                            </Chip>
                          </div>
                        )}
                      </div>

                      <ChevronRight
                        className="size-5 shrink-0 opacity-80"
                        aria-hidden="true"
                      />
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>

      <p className="text-label-sm text-on-surface-muted">
        Preview mode — changes stay in memory until you refresh.
      </p>

      <AddStudentSheet
        open={addSheetOpen}
        onOpenChange={setAddSheetOpen}
        batchId={batch.id}
        batchName={batch.name}
        students={students}
        memberships={memberships}
        onAddStudents={(ids) => addStudentsToBatch(batch.id, ids)}
      />

      <FormSheet
        open={editSheetOpen}
        onOpenChange={setEditSheetOpen}
        size="md"
        title="Edit Batch"
        description="Update schedule, subjects, and timing for this batch."
        footer={
          <Button
            type="submit"
            form="edit-batch-sheet-form"
            size="lg"
            className="w-full"
          >
            Save Changes
          </Button>
        }
      >
        <BatchForm
          key={editSheetOpen ? `edit-${batch.id}-open` : `edit-${batch.id}-closed`}
          mode="edit"
          initialBatch={batch}
          existingCodes={existingCodes}
          formId="edit-batch-sheet-form"
          showSubmitButton={false}
          onSubmitValid={handleEditBatch}
        />
      </FormSheet>

      <ConfirmDialog
        open={removeDialogOpen}
        onOpenChange={setRemoveDialogOpen}
        variant="destructive"
        title={
          studentToRemove
            ? `Remove ${studentToRemove.name}?`
            : "Remove student?"
        }
        description={
          studentToRemove
            ? `Remove ${studentToRemove.name} from ${batch.name}? Their student profile, past test marks, and fee history will be kept.`
            : "Their student profile will be kept."
        }
        confirmLabel="Remove Student"
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}
