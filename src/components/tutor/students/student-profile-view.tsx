"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  ClipboardList,
  Clock,
  Copy,
  Check,
  Eye,
  EyeOff,
  AlertTriangle,
  IndianRupee,
  KeyRound,
  Layers,
  Mail,
  MapPin,
  Megaphone,
  Pencil,
  Phone,
  ReceiptText,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { FormSheet } from "@/components/form-sheet";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/responsive-table";
import { SectionHeader } from "@/components/section-header";
import { StatusPill } from "@/components/status-pill";
import { StudentForm } from "@/components/tutor/students/student-form";
import { StudentProfileSkeleton } from "@/components/tutor/students/students-skeletons";
import {
  useStudentsDemo,
  type StudentWriteInput,
} from "@/components/tutor/students/students-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  formatDateFull,
  formatDateShort,
  formatINR,
  formatRelativeDay,
  getInitials,
} from "@/lib/format";
import { SAMPLE_TODAY, formatBatchSchedule } from "@/lib/sample-data";
import { generateSamplePassword } from "@/lib/schemas/student";
import {
  getStudentAnnouncements,
  getStudentBatches,
  getStudentOverallFeeSummary,
  getStudentTestHistory,
  type StudentTestHistoryItem,
} from "@/lib/student-selectors";
import { cn } from "@/lib/utils";

export interface StudentProfileViewProps {
  studentId: string;
}

/**
 * Student Profile — Tutor view (`/tutor/students/[studentId]`).
 * Matches the mobile design order below 1024px and uses a self-designed
 * hero + 2-column dashboard layout on desktop.
 */
export function StudentProfileView({ studentId }: StudentProfileViewProps) {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const {
    batches,
    students,
    memberships,
    tests,
    testMarks,
    feeRecords,
    feePayments,
    announcements,
    findStudentByPhone,
    updateStudent,
  } = useStudentsDemo();

  const [editSheetOpen, setEditSheetOpen] = React.useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = React.useState(false);
  const [resetPasswordValue, setResetPasswordValue] = React.useState<
    string | null
  >(null);
  const [showResetPassword, setShowResetPassword] = React.useState(true);
  const [copiedResetField, setCopiedResetField] = React.useState<
    "password" | "all" | null
  >(null);

  const student = React.useMemo(
    () => students.find((item) => item.id === studentId),
    [students, studentId]
  );

  const { current: currentBatches, past: pastBatches } = React.useMemo(
    () =>
      student
        ? getStudentBatches(student.id, batches, memberships)
        : { current: [], past: [] },
    [batches, memberships, student]
  );

  const feeSummary = React.useMemo(
    () =>
      student
        ? getStudentOverallFeeSummary(
            student.id,
            feeRecords,
            feePayments,
            batches
          )
        : null,
    [batches, feePayments, feeRecords, student]
  );

  const testHistory = React.useMemo(
    () =>
      student
        ? getStudentTestHistory(
            student.id,
            tests,
            testMarks,
            batches,
            memberships,
            students
          )
        : {
            rows: [],
            stats: {
              attemptedCount: 0,
              absentCount: 0,
              pendingCount: 0,
              averagePct: null,
              highestPct: null,
              lowestPct: null,
            },
          },
    [batches, memberships, student, students, testMarks, tests]
  );

  const studentAnnouncements = React.useMemo(
    () =>
      student
        ? getStudentAnnouncements(student.id, announcements, batches, memberships)
        : [],
    [announcements, batches, memberships, student]
  );

  if (stateParam === "loading") {
    return <StudentProfileSkeleton />;
  }

  if (!student || !feeSummary) {
    return (
      <>
        <PageHeader
          backHref="/tutor/students"
          backLabel="Back to Students"
          eyebrow="Students"
          title="Student Not Found"
          subtitle="This student profile doesn't exist in your workspace."
        />

        <EmptyState
          icon={<User className="size-6" />}
          tone="peach"
          title="We couldn't find that student"
          description="Return to the Students Directory to view all enrolled students or add a new one."
          action={{
            label: "Back to Students",
            href: "/tutor/students",
          }}
        />
      </>
    );
  }

  const initials = getInitials(student.name);
  const currentBatchIds = currentBatches.map((item) => item.batch.id);
  const telHref = `tel:${student.phone.replace(/[^\d+]/g, "")}`;

  const handleEditStudent = (input: StudentWriteInput) => {
    const updated = updateStudent(student.id, input);
    if (!updated) {
      toast.error("Could not update student profile. Please try again.");
      return;
    }
    setEditSheetOpen(false);
    toast.success(`Saved changes to ${updated.name}`);
  };

  const handleConfirmResetPassword = () => {
    const nextPassword = generateSamplePassword();
    setShowResetPassword(true);
    setCopiedResetField(null);
    setResetPasswordValue(nextPassword);
    toast.success(`Generated new sample password for ${student.name}`);
  };

  const handleResetSheetOpenChange = (open: boolean) => {
    if (!open) {
      setResetPasswordValue(null);
      setCopiedResetField(null);
    }
  };

  const copyResetText = async (
    value: string,
    field: "password" | "all",
    label: string
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedResetField(field);
      toast.success(`Copied ${label}`);
      window.setTimeout(() => {
        setCopiedResetField((current) => (current === field ? null : current));
      }, 2000);
    } catch {
      toast.error("Could not copy automatically. Please select and copy the text.");
    }
  };

  const feeHeadline =
    feeSummary.status === "unset"
      ? "Not Set"
      : feeSummary.pendingAmount > 0
        ? `${formatINR(feeSummary.pendingAmount)} Pending`
        : "All Paid";

  const feeBreakdown =
    feeSummary.status === "unset"
      ? "No fee amount configured for this student yet."
      : feeSummary.totalAmount !== null
        ? [
            `${formatINR(feeSummary.paidTotal)} paid of ${formatINR(
              feeSummary.totalAmount
            )}`,
            feeSummary.nextDueDate
              ? `Due ${formatDateShort(feeSummary.nextDueDate)}`
              : null,
          ]
            .filter(Boolean)
            .join(" · ")
        : "";

  const feeProgressValue =
    feeSummary.totalAmount && feeSummary.totalAmount > 0
      ? Math.min(100, Math.round((feeSummary.paidTotal / feeSummary.totalAmount) * 100))
      : 0;

  const feeDetailHref = feeSummary.primaryFeeId
    ? `/tutor/fees/${feeSummary.primaryFeeId}`
    : "/tutor/fees";

  const feeSummaryCard = (
    <Card
      variant="pastel"
      tone="peach"
      className="gap-3 rounded-2xl p-5 py-5"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-label-lg font-semibold">Monthly Fee Summary</p>
        <StatusPill status={feeSummary.status} />
      </div>

      <div className="flex flex-col gap-0.5">
        <p className="text-display-lg font-extrabold tracking-tight tabular-nums">
          {feeHeadline}
        </p>
        <p className="text-body-md opacity-85 tabular-nums">{feeBreakdown}</p>
      </div>

      {feeSummary.totalAmount !== null && feeSummary.totalAmount > 0 && (
        <ProgressBar
          value={feeProgressValue}
          max={100}
          tone="mint"
          showValue
          valueText={`${feeProgressValue}%`}
          ariaLabel={`${student.name} fee paid progress`}
          size="sm"
          className="pt-1"
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-label-sm">
        <span className="opacity-80 tabular-nums">
          {feeSummary.lastPaymentDate
            ? `Last paid ${formatDateShort(feeSummary.lastPaymentDate)}`
            : feeSummary.records.length > 0
              ? `${feeSummary.records.length} ${
                  feeSummary.records.length === 1 ? "fee record" : "fee records"
                }`
              : "No ledger entries"}
        </span>
        <Link
          href={feeDetailHref}
          prefetch={true}
          className="inline-flex min-h-11 items-center gap-1 rounded-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pastel-peach"
        >
          <span>{feeSummary.primaryFeeId ? "Open ledger" : "Fees tracker"}</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );

  const testColumns: ResponsiveTableColumn<StudentTestHistoryItem>[] = [
    {
      id: "test",
      header: "Test",
      mobilePrimary: true,
      className: "min-w-[140px] whitespace-normal px-4",
      cell: (item) => (
        <Link
          href={item.href}
          prefetch={true}
          className="flex min-h-11 flex-col justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <span className="font-semibold text-on-surface underline-offset-4 hover:underline">
            {item.test.name}
          </span>
          <span className="text-label-sm text-on-surface-muted">
            {item.test.subject}
            {!item.isAbsent && item.remarks ? ` · ${item.remarks}` : ""}
          </span>
        </Link>
      ),
    },
    {
      id: "batch",
      header: "Batch",
      className: "px-3",
      cell: (item) => (
        <Chip variant="batch" tone={item.batchTone}>
          {item.batchCode}
        </Chip>
      ),
    },
    {
      id: "date",
      header: "Date",
      className: "whitespace-nowrap px-3 text-on-surface-muted tabular-nums",
      cell: (item) => formatDateShort(item.test.date),
    },
    {
      id: "marks",
      header: "Marks",
      align: "right",
      className: "whitespace-nowrap px-3 tabular-nums",
      cell: (item) =>
        item.isAbsent ? (
          <span className="text-label-sm font-semibold text-status-unpaid">
            Absent
          </span>
        ) : item.isPending ? (
          <span className="text-label-sm text-on-surface-muted">Pending</span>
        ) : (
          <span className="font-medium text-on-surface">
            {`${item.marksObtained}/${item.maxMarks}`}
          </span>
        ),
    },
    {
      id: "result",
      header: "Result",
      align: "right",
      className: "whitespace-nowrap pr-4 pl-3 tabular-nums",
      cell: (item) =>
        item.isAbsent ? (
          <span className="text-label-sm text-on-surface-muted">
            {item.remarks ?? "—"}
          </span>
        ) : item.isPending ? (
          <span className="text-label-sm text-on-surface-muted">Ungraded</span>
        ) : (
          <div className="flex flex-col items-end">
            <span className="font-bold text-on-surface">{`${item.percentage}%`}</span>
            <span
              className={cn(
                "text-label-sm font-semibold",
                item.rank === 1 ? "text-status-paid" : "text-on-surface-muted"
              )}
            >
              {item.rank !== null ? `Rank #${item.rank}` : "—"}
            </span>
          </div>
        ),
    },
  ];

  const batchesSection = (
    <section
      aria-labelledby="student-batches-heading"
      className="flex flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="student-batches-heading"
          className="text-title-md text-on-background md:text-title-lg"
        >
          Batches
        </h2>
        <span className="text-label-sm text-on-surface-muted tabular-nums">
          {`${currentBatches.length} current`}
          {pastBatches.length > 0 ? ` · ${pastBatches.length} past` : ""}
        </span>
      </div>

      {currentBatches.length === 0 ? (
        <EmptyState
          icon={<Layers className="size-6" />}
          tone="lavender"
          title="No active batches"
          description="Edit this profile to assign the student to one or more batches."
          action={{
            label: "Edit Student",
            onClick: () => setEditSheetOpen(true),
          }}
          className="py-8"
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {currentBatches.map(({ batch, membership, tone }) => (
            <Link
              key={batch.id}
              href={`/tutor/batches/${batch.id}`}
              prefetch={true}
              className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Card
                variant="list-row"
                interactive
                className="flex-row items-center justify-between gap-3 rounded-2xl px-4 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip variant="batch" tone={tone}>
                      {batch.code}
                    </Chip>
                    <span className="truncate text-label-lg font-semibold text-on-surface">
                      {batch.name}
                    </span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-label-sm text-on-surface-muted">
                    <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{formatBatchSchedule(batch)}</span>
                  </p>
                  <p className="mt-0.5 text-label-sm text-on-surface-muted tabular-nums">
                    {`Joined ${formatDateFull(membership.joinedAt)}`}
                  </p>
                </div>
                <ChevronRight
                  className="size-5 shrink-0 text-on-surface-muted"
                  aria-hidden="true"
                />
              </Card>
            </Link>
          ))}
        </div>
      )}

      {pastBatches.length > 0 && (
        <div className="flex flex-col gap-2 pt-1">
          <p className="text-label-sm font-semibold text-on-surface-muted">
            Past Batches
          </p>
          {pastBatches.map(({ batch, membership }) => (
            <Link
              key={`${batch.id}-${membership.joinedAt}`}
              href={`/tutor/batches/${batch.id}`}
              prefetch={true}
              className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Card
                variant="list-row"
                interactive
                className="flex-row items-center justify-between gap-3 rounded-2xl border-dashed bg-surface-subtle/45 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip variant="batch" tone="subtle">
                      {batch.code}
                    </Chip>
                    <span className="truncate text-body-md font-semibold text-on-surface-muted">
                      {batch.name}
                    </span>
                  </div>
                  <p className="mt-1 text-label-sm text-on-surface-muted tabular-nums">
                    {membership.leftAt
                      ? `${formatDateShort(membership.joinedAt)} – ${formatDateFull(
                          membership.leftAt
                        )}`
                      : `Joined ${formatDateFull(membership.joinedAt)}`}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-surface-subtle px-2.5 py-0.5 text-label-sm font-medium text-on-surface-muted">
                  Past
                </span>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );

  const announcementsSection = (
    <section
      aria-labelledby="student-announcements-heading"
      className="flex flex-col gap-3"
    >
      <SectionHeader
        title="Announcements"
        actionHref="/tutor/announcements"
        actionContext="announcements"
      />

      {studentAnnouncements.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="size-6" />}
          tone="subtle"
          title="No announcements yet"
          description="Announcements for all students or this student's current batches will appear here."
          className="py-8"
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {studentAnnouncements.map(
            ({ announcement, audienceLabel, audienceTone }) => (
              <Card
                key={announcement.id}
                variant="list-row"
                className="gap-2 rounded-2xl px-4 py-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <Chip variant="batch" tone={audienceTone}>
                    {audienceLabel}
                  </Chip>
                  <span className="shrink-0 text-label-sm text-on-surface-muted tabular-nums">
                    {formatRelativeDay(announcement.publishedAt, SAMPLE_TODAY)}
                  </span>
                </div>
                <h3 className="text-label-lg font-semibold text-on-surface">
                  {announcement.title}
                </h3>
                <p className="text-body-md text-on-surface-muted">
                  {announcement.message}
                </p>
              </Card>
            )
          )}
        </div>
      )}
    </section>
  );

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      {/* Top action bar matching mobile screenshot */}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="surface"
          size="icon"
          aria-label="Back to Students"
          nativeButton={false}
          render={<Link href="/tutor/students" prefetch={true} />}
        >
          <ArrowLeft aria-hidden="true" />
        </Button>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="surface"
            size="icon"
            aria-label="Edit student"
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
            <span>Edit Student</span>
          </Button>
        </div>
      </div>

      {/* Hero Student Identity — bare on phone matching Stitch, elevated card on desktop */}
      <section
        aria-label="Student information"
        className="flex flex-col gap-4 md:rounded-2xl md:border md:border-outline/60 md:bg-surface md:p-6 md:shadow-card"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar className="size-16 shrink-0 md:size-20">
              {student.avatarUrl && (
                <AvatarImage src={student.avatarUrl} alt={student.name} />
              )}
              <AvatarFallback className="bg-pastel-lavender text-title-lg font-bold text-on-pastel-lavender md:text-headline-lg">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-headline-lg font-bold text-on-background">
                {student.name}
              </h1>
              <p className="mt-0.5 text-body-md text-on-surface-muted tabular-nums">
                {`ID: ${student.studentCode} · ${student.phone}`}
              </p>

              {/* Current batch chips */}
              {currentBatches.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {currentBatches.map(({ batch, tone }) => (
                    <Link
                      key={batch.id}
                      href={`/tutor/batches/${batch.id}`}
                      prefetch={true}
                      className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Chip variant="batch" tone={tone}>
                        {batch.code}
                      </Chip>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={() => setResetConfirmOpen(true)}
            >
              <KeyRound className="size-4" aria-hidden="true" />
              <span>Reset password</span>
            </Button>
            <Button
              variant="secondary"
              size="default"
              nativeButton={false}
              render={<a href={telHref} />}
            >
              <Phone className="size-4" aria-hidden="true" />
              <span>Call Student</span>
            </Button>
          </div>
        </div>

        {/* Contact & metadata strip */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-outline/60 pt-3.5 text-body-md text-on-surface-muted">
          <a
            href={telHref}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-sm tabular-nums hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-0"
          >
            <Phone className="size-4 shrink-0" aria-hidden="true" />
            <span>{student.phone}</span>
          </a>

          {student.email && (
            <a
              href={`mailto:${student.email}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-sm hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-0"
            >
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              <span className="break-all">{student.email}</span>
            </a>
          )}

          {student.address && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span>{student.address}</span>
            </span>
          )}

          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="size-4 shrink-0" aria-hidden="true" />
            <span>{`Joined ${formatDateFull(student.joinedAt)}`}</span>
          </span>
        </div>

        {/* Phone quick action for resetting password */}
        <div className="flex items-center gap-2 sm:hidden">
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={() => setResetConfirmOpen(true)}
            className="flex-1"
          >
            <KeyRound className="size-4" aria-hidden="true" />
            <span>Reset password</span>
          </Button>
          <Button
            variant="secondary"
            size="default"
            nativeButton={false}
            render={<a href={telHref} />}
            className="shrink-0"
          >
            <Phone className="size-4" aria-hidden="true" />
            <span>Call</span>
          </Button>
        </div>
      </section>

      {/* Phone/tablet/laptop Fee Summary sits immediately below identity (matches Stitch screenshot) */}
      <div className="xl:hidden">{feeSummaryCard}</div>

      {/* Main 12-column responsive layout (2-col split activates at xl+ so Test History table never clips at 1024px) */}
      <div className="grid grid-cols-12 items-start gap-5 md:gap-6">
        {/* Primary column: Test History + Payment History */}
        <div className="col-span-12 flex flex-col gap-6 xl:col-span-8">
          {/* Test History */}
          <section
            aria-labelledby="student-tests-heading"
            className="flex flex-col gap-3 md:gap-4"
          >
            <SectionHeader
              title="Test History"
              actionHref="/tutor/tests"
              actionContext="tests"
            />

            {testHistory.stats.attemptedCount > 0 && (
              <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-outline/60 bg-surface px-3.5 py-3 shadow-card">
                  <dt className="text-label-sm text-on-surface-muted">
                    Attempted
                  </dt>
                  <dd className="mt-0.5 text-title-md font-bold text-on-surface tabular-nums">
                    {testHistory.stats.attemptedCount}
                  </dd>
                </div>
                <div className="rounded-xl border border-outline/60 bg-surface px-3.5 py-3 shadow-card">
                  <dt className="text-label-sm text-on-surface-muted">
                    Average
                  </dt>
                  <dd className="mt-0.5 text-title-md font-bold text-on-surface tabular-nums">
                    {testHistory.stats.averagePct !== null
                      ? `${testHistory.stats.averagePct}%`
                      : "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-outline/60 bg-surface px-3.5 py-3 shadow-card">
                  <dt className="text-label-sm text-on-surface-muted">
                    Highest
                  </dt>
                  <dd className="mt-0.5 text-title-md font-bold text-status-paid tabular-nums">
                    {testHistory.stats.highestPct !== null
                      ? `${testHistory.stats.highestPct}%`
                      : "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-outline/60 bg-surface px-3.5 py-3 shadow-card">
                  <dt className="text-label-sm text-on-surface-muted">
                    Lowest
                  </dt>
                  <dd className="mt-0.5 text-title-md font-bold text-on-surface tabular-nums">
                    {testHistory.stats.lowestPct !== null
                      ? `${testHistory.stats.lowestPct}%`
                      : "—"}
                  </dd>
                </div>
              </dl>
            )}

            {testHistory.rows.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="size-6" />}
                tone="mint"
                title="No test history yet"
                description="Once tests are graded for this student's batches, marks, percentages, and ranks will appear here."
                action={{
                  label: "View Tests",
                  href: "/tutor/tests",
                }}
                className="py-8"
              />
            ) : (
              <ResponsiveTable
                columns={testColumns}
                data={testHistory.rows}
                getRowKey={(item) => item.test.id}
                caption={`${student.name} test history`}
                renderMobileCard={(item) => (
                  <Link
                    href={item.href}
                    prefetch={true}
                    className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Card
                      variant="list-row"
                      interactive
                      className="flex-row items-center justify-between gap-3 px-4 py-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-label-lg font-semibold text-on-surface">
                          {item.test.name}
                        </p>
                        <p className="mt-0.5 truncate text-label-sm text-on-surface-muted tabular-nums">
                          {`${item.batchCode} · ${formatDateShort(item.test.date)}`}
                          {!item.isAbsent && !item.isPending
                            ? ` · ${item.marksObtained}/${item.maxMarks}`
                            : ""}
                        </p>
                        {item.remarks && (
                          <p className="mt-1 truncate text-label-sm text-on-surface-muted">
                            {item.remarks}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 text-right tabular-nums">
                        {item.isAbsent ? (
                          <span className="inline-flex rounded-full bg-status-unpaid-bg px-2.5 py-0.5 text-label-sm font-semibold text-status-unpaid">
                            Absent
                          </span>
                        ) : item.isPending ? (
                          <span className="inline-flex rounded-full bg-status-unset-bg px-2.5 py-0.5 text-label-sm font-semibold text-status-unset">
                            Pending
                          </span>
                        ) : (
                          <>
                            <p className="text-label-lg font-bold text-on-surface">
                              {`${item.percentage}%`}
                            </p>
                            <p
                              className={cn(
                                "text-label-sm font-semibold",
                                item.rank === 1
                                  ? "text-status-paid"
                                  : "text-on-surface-muted"
                              )}
                            >
                              {item.rank !== null ? `Rank #${item.rank}` : "—"}
                            </p>
                          </>
                        )}
                      </div>
                    </Card>
                  </Link>
                )}
              />
            )}
          </section>

          {/* Mobile/tablet/laptop order places Batches right after Test History */}
          <div className="xl:hidden">{batchesSection}</div>

          {/* Fee Records & Payment History */}
          <section
            aria-labelledby="student-payments-heading"
            className="flex flex-col gap-3 md:gap-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="student-payments-heading"
                className="text-title-md text-on-background md:text-title-lg"
              >
                Payment History
              </h2>
              {feeSummary.voidedPaymentCount > 0 && (
                <span className="text-label-sm text-on-surface-muted tabular-nums">
                  {`${feeSummary.voidedPaymentCount} voided kept for audit`}
                </span>
              )}
            </div>

            {feeSummary.records.length > 0 && (
              <div
                className={cn(
                  "grid grid-cols-1 gap-2.5",
                  feeSummary.records.length > 1 && "sm:grid-cols-2"
                )}
              >
                {feeSummary.records.map((detail) => (
                  <Link
                    key={detail.record.id}
                    href={`/tutor/fees/${detail.record.id}`}
                    prefetch={true}
                    className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Card
                      variant="list-row"
                      interactive
                      className="gap-2 rounded-2xl px-4 py-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Chip variant="batch" tone={detail.batchTone}>
                          {detail.batchCode}
                        </Chip>
                        <StatusPill status={detail.summary.status} />
                      </div>
                      <p className="truncate text-label-lg font-semibold text-on-surface">
                        {detail.record.title}
                      </p>
                      <p className="text-label-sm text-on-surface-muted tabular-nums">
                        {detail.summary.totalAmount !== null
                          ? `${formatINR(detail.summary.paidTotal)} paid of ${formatINR(
                              detail.summary.totalAmount
                            )}${
                              detail.record.dueDate
                                ? ` · Due ${formatDateShort(detail.record.dueDate)}`
                                : ""
                            }`
                          : "Fee total not configured yet"}
                      </p>
                    </Card>
                  </Link>
                ))}
              </div>
            )}

            {feeSummary.payments.length === 0 ? (
              <EmptyState
                icon={<ReceiptText className="size-6" />}
                tone="peach"
                title="No payments recorded yet"
                description="Offline cash, UPI, bank transfer, or cheque entries recorded in Fees will appear here."
                action={{
                  label: feeSummary.primaryFeeId
                    ? "Open Fee Ledger"
                    : "Go to Fees",
                  href: feeDetailHref,
                  icon: <IndianRupee className="size-4" aria-hidden="true" />,
                }}
                className="py-8"
              />
            ) : (
              <Card
                variant="elevated"
                className="gap-0 divide-y divide-outline/60 overflow-hidden rounded-2xl p-0 py-0"
              >
                {feeSummary.payments.map(
                  ({ payment, feeTitle, batchCode }) => {
                    const isVoided = Boolean(payment.voidedAt);
                    return (
                      <div
                        key={payment.id}
                        className={cn(
                          "flex items-start justify-between gap-3 px-4 py-4 md:px-5",
                          isVoided && "bg-surface-subtle/40"
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                "text-label-lg font-semibold tabular-nums",
                                isVoided
                                  ? "text-on-surface-muted"
                                  : "text-on-surface"
                              )}
                            >
                              {formatDateFull(payment.paidAt)}
                            </span>
                            {payment.mode && (
                              <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-label-sm font-medium text-on-surface-muted">
                                {payment.mode}
                              </span>
                            )}
                            {isVoided && (
                              <span className="rounded-full bg-status-unpaid-bg px-2.5 py-0.5 text-label-sm font-semibold text-status-unpaid">
                                Voided
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 text-label-sm text-on-surface-muted">
                            {`${batchCode} · ${feeTitle}`}
                            {payment.note ? ` · ${payment.note}` : ""}
                          </p>

                          {isVoided && (
                            <p className="mt-1 text-label-sm font-medium text-status-unpaid">
                              {`Voided${
                                payment.voidedAt
                                  ? ` on ${formatDateShort(payment.voidedAt)}`
                                  : ""
                              }${
                                payment.voidReason
                                  ? `: ${payment.voidReason}`
                                  : ""
                              }`}
                            </p>
                          )}
                        </div>

                        <p
                          className={cn(
                            "shrink-0 text-label-lg font-bold tabular-nums",
                            isVoided
                              ? "text-on-surface-muted line-through"
                              : "text-status-paid"
                          )}
                        >
                          {formatINR(payment.amount)}
                        </p>
                      </div>
                    );
                  }
                )}
              </Card>
            )}
          </section>

          {/* Mobile/tablet/laptop order keeps Announcements below Payment History */}
          <div className="xl:hidden">{announcementsSection}</div>
        </div>

        {/* Wide desktop sticky right rail */}
        <aside className="hidden flex-col gap-5 xl:sticky xl:top-7 xl:col-span-4 xl:flex">
          {feeSummaryCard}
          {batchesSection}
          {announcementsSection}
        </aside>
      </div>

      <p className="text-label-sm text-on-surface-muted">
        Preview mode — changes stay in memory until you refresh.
      </p>

      <FormSheet
        open={editSheetOpen}
        onOpenChange={setEditSheetOpen}
        size="lg"
        className="md:max-w-xl"
        title="Edit Student"
        description="Update contact details, photo, or assigned batches."
        footer={
          <Button
            type="submit"
            form="edit-student-sheet-form"
            size="lg"
            className="w-full"
          >
            Save Changes
          </Button>
        }
      >
        <StudentForm
          key={
            editSheetOpen
              ? `edit-${student.id}-open`
              : `edit-${student.id}-closed`
          }
          mode="edit"
          initialStudent={student}
          initialBatchIds={currentBatchIds}
          batches={batches}
          findStudentByPhone={findStudentByPhone}
          formId="edit-student-sheet-form"
          showSubmitButton={false}
          onSubmitValid={(input) => handleEditStudent(input)}
        />
      </FormSheet>

      <ConfirmDialog
        open={resetConfirmOpen}
        onOpenChange={setResetConfirmOpen}
        title={`Reset password for ${student.name}?`}
        description={`This generates a new sample password for ${student.name} (${student.studentCode}). Once connected to Supabase, their previous password will stop working immediately.`}
        confirmLabel="Reset password"
        cancelLabel="Cancel"
        onConfirm={handleConfirmResetPassword}
      />

      <FormSheet
        open={resetPasswordValue !== null}
        onOpenChange={handleResetSheetOpenChange}
        size="sm"
        title="New Sample Password"
        description={`${student.name} (${student.studentCode}) · ${student.phone}`}
        footer={
          <Button
            type="button"
            size="lg"
            onClick={() => handleResetSheetOpenChange(false)}
            className="w-full"
          >
            Done
          </Button>
        }
      >
        {resetPasswordValue && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-body-md text-on-surface-muted">
                Share this password with the student manually.
              </p>
              <span className="shrink-0 rounded-full bg-status-partial-bg px-3 py-1 text-label-sm font-semibold text-status-partial">
                Shown once
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-subtle/70 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-label-sm text-on-surface-muted">
                  Sample New Password
                </p>
                <p className="mt-0.5 truncate font-mono text-body-lg font-semibold tracking-wider text-on-surface select-all">
                  {showResetPassword ? resetPasswordValue : "••••••••••••"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="surface"
                  size="icon"
                  aria-label={
                    showResetPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowResetPassword((prev) => !prev)}
                >
                  {showResetPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </Button>
                <Button
                  type="button"
                  variant="surface"
                  size="icon"
                  aria-label="Copy new password"
                  onClick={() =>
                    copyResetText(resetPasswordValue, "password", "new password")
                  }
                >
                  {copiedResetField === "password" ? (
                    <Check
                      className="size-4 text-status-paid"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="size-4" aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="default"
              onClick={() =>
                copyResetText(
                  `Phone: ${student.phone}\nNew Password: ${resetPasswordValue}`,
                  "all",
                  "login details"
                )
              }
              className="w-full"
            >
              {copiedResetField === "all" ? (
                <>
                  <Check
                    className="size-4 text-status-paid"
                    aria-hidden="true"
                  />
                  <span>Copied Login Details</span>
                </>
              ) : (
                <>
                  <Copy className="size-4" aria-hidden="true" />
                  <span>Copy Phone &amp; New Password</span>
                </>
              )}
            </Button>

            <div className="flex items-start gap-2.5 rounded-xl bg-status-partial-bg px-4 py-3 text-status-partial">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p className="text-label-sm leading-relaxed">
                Copy this password now — once you close this dialog, it will not be shown again.{" "}
                <span className="font-semibold">UI preview only:</span> no real account password was changed.
              </p>
            </div>
          </div>
        )}
      </FormSheet>
    </div>
  );
}
