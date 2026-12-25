"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Plus,
  Wallet,
} from "lucide-react";
import { Card } from "@/components/card";
import { Chip, type ChipTone } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { FormSheet } from "@/components/form-sheet";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/responsive-table";
import { SearchBar } from "@/components/search-bar";
import { StatCard } from "@/components/stat-card";
import { StatusPill, type FeeStatus } from "@/components/status-pill";
import { AddFeeSheet } from "@/components/tutor/fees/add-fee-sheet";
import { FeesTrackerSkeleton } from "@/components/tutor/fees/fees-skeletons";
import { useFeesDemo } from "@/components/tutor/fees/fees-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  computeFeeProgressPct,
  computeFeeSummary,
  computeFeesTrackerTotals,
  type ComputedFeeSummary,
} from "@/lib/calculations";
import {
  formatDateFull,
  formatDateShort,
  formatINR,
  getInitials,
} from "@/lib/format";
import {
  SAMPLE_TODAY,
  type BatchRecord,
  type FeeRecord,
  type StudentRecord,
} from "@/lib/sample-data";
import { normalizeIndianPhone } from "@/lib/schemas/auth";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | FeeStatus;
type FeeSortOption =
  | "pending-desc"
  | "pending-asc"
  | "due-asc"
  | "due-desc"
  | "name-asc";

const SORT_OPTIONS: readonly { value: FeeSortOption; label: string }[] = [
  { value: "pending-desc", label: "Pending: High to low" },
  { value: "pending-asc", label: "Pending: Low to high" },
  { value: "due-asc", label: "Due date: Earliest" },
  { value: "due-desc", label: "Due date: Latest" },
  { value: "name-asc", label: "Student: A to Z" },
];

const STATUS_FILTER_META: readonly {
  value: StatusFilter;
  label: string;
  tone: ChipTone;
  inactiveClasses?: string;
}[] = [
  { value: "all", label: "All", tone: "default" },
  { value: "paid", label: "Paid", tone: "paid" },
  { value: "partial", label: "Partial", tone: "partial" },
  { value: "unpaid", label: "Unpaid", tone: "unpaid" },
  {
    value: "unset",
    label: "Not Set",
    tone: "default",
    inactiveClasses:
      "bg-status-unset-bg text-status-unset border-transparent hover:opacity-90",
  },
];

interface EnrichedFeeRow {
  record: FeeRecord;
  student: StudentRecord | undefined;
  studentName: string;
  studentCode: string;
  studentPhoneNormalized: string;
  studentInitials: string;
  studentAvatarUrl?: string;
  batch: BatchRecord | undefined;
  batchCode: string;
  batchName: string;
  summary: ComputedFeeSummary;
  progressPct: number;
  isOverdue: boolean;
  href: string;
}

function compareFees(a: EnrichedFeeRow, b: EnrichedFeeRow, sort: FeeSortOption) {
  const aUnset = a.summary.status === "unset";
  const bUnset = b.summary.status === "unset";

  if (sort === "name-asc") {
    return (
      a.studentName.localeCompare(b.studentName) ||
      a.record.title.localeCompare(b.record.title)
    );
  }

  // Keep "Not Set" entries grouped neatly after configured entries for amount/date sorts.
  if (aUnset !== bUnset) return aUnset ? 1 : -1;

  if (sort === "pending-desc") {
    return (
      b.summary.pendingAmount - a.summary.pendingAmount ||
      (a.record.dueDate ?? "9999-12-31").localeCompare(
        b.record.dueDate ?? "9999-12-31"
      ) ||
      a.studentName.localeCompare(b.studentName)
    );
  }

  if (sort === "pending-asc") {
    return (
      a.summary.pendingAmount - b.summary.pendingAmount ||
      a.studentName.localeCompare(b.studentName)
    );
  }

  if (sort === "due-asc") {
    return (
      (a.record.dueDate ?? "9999-12-31").localeCompare(
        b.record.dueDate ?? "9999-12-31"
      ) ||
      b.summary.pendingAmount - a.summary.pendingAmount ||
      a.studentName.localeCompare(b.studentName)
    );
  }

  // due-desc
  return (
    (b.record.dueDate ?? "0000-01-01").localeCompare(
      a.record.dueDate ?? "0000-01-01"
    ) ||
    b.summary.pendingAmount - a.summary.pendingAmount ||
    a.studentName.localeCompare(b.studentName)
  );
}

/**
 * Fees Tracker screen (`/tutor/fees`).
 * Matches the mobile design below 768px and uses a self-designed KPI strip,
 * toolbar, and elevated 5-column ledger table on tablet/desktop.
 */
export function FeesTrackerView() {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const { students, batches, feeRecords, feePayments } = useFeesDemo();

  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortBy, setSortBy] = React.useState<FeeSortOption>("pending-desc");
  const [addFeeOpen, setAddFeeOpen] = React.useState(false);
  const [sortSheetOpen, setSortSheetOpen] = React.useState(false);

  const totals = React.useMemo(
    () => computeFeesTrackerTotals(feeRecords, feePayments, SAMPLE_TODAY),
    [feeRecords, feePayments]
  );

  const enrichedRows = React.useMemo<EnrichedFeeRow[]>(() => {
    const studentById = new Map(students.map((s) => [s.id, s]));
    const batchById = new Map(batches.map((b) => [b.id, b]));

    return feeRecords.map((record) => {
      const student = studentById.get(record.studentId);
      const batch = batchById.get(record.batchId);
      const summary = computeFeeSummary(record, feePayments);
      const studentName = student?.name ?? "Student";
      const isOverdue =
        summary.pendingAmount > 0 &&
        record.dueDate !== null &&
        record.dueDate < SAMPLE_TODAY;

      return {
        record,
        student,
        studentName,
        studentCode: student?.studentCode ?? "",
        studentPhoneNormalized: normalizeIndianPhone(student?.phone ?? ""),
        studentInitials: getInitials(studentName),
        studentAvatarUrl: student?.avatarUrl,
        batch,
        batchCode: batch?.code ?? "",
        batchName: batch?.name ?? "Batch",
        summary,
        progressPct: computeFeeProgressPct(
          summary.paidTotal,
          summary.totalAmount
        ),
        isOverdue,
        href: `/tutor/fees/${record.id}`,
      };
    });
  }, [feeRecords, feePayments, students, batches]);

  const filteredRows = React.useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const digitsQuery = trimmed.replace(/\D/g, "");

    return enrichedRows
      .filter((row) => {
        if (statusFilter !== "all" && row.summary.status !== statusFilter) {
          return false;
        }
        if (!trimmed) return true;
        if (row.studentName.toLowerCase().includes(trimmed)) return true;
        if (row.studentCode.toLowerCase().includes(trimmed)) return true;
        if (row.batchCode.toLowerCase().includes(trimmed)) return true;
        if (row.batchName.toLowerCase().includes(trimmed)) return true;
        if (row.record.title.toLowerCase().includes(trimmed)) return true;
        if (
          digitsQuery.length >= 3 &&
          row.studentPhoneNormalized.includes(digitsQuery)
        ) {
          return true;
        }
        return false;
      })
      .sort((a, b) => compareFees(a, b, sortBy));
  }, [enrichedRows, statusFilter, searchQuery, sortBy]);

  if (stateParam === "loading") {
    return <FeesTrackerSkeleton />;
  }

  if (stateParam === "empty" || feeRecords.length === 0) {
    return (
      <>
        <PageHeader
          logoHref="/tutor"
          logoAriaLabel="ClassCove Tutor home"
          title="Fees Tracker"
          subtitle="Track offline tuition fees, due dates, and pending student balances."
          actions={
            <Button type="button" onClick={() => setAddFeeOpen(true)}>
              <Plus className="size-4" aria-hidden="true" />
              <span>Add Fee</span>
            </Button>
          }
        />

        <EmptyState
          icon={<Wallet className="size-6" />}
          tone="peach"
          title="No fee records yet"
          description="Add a fee entry for a student to track offline payments, due dates, and pending balances."
          action={{
            label: "Add Fee",
            onClick: () => setAddFeeOpen(true),
          }}
        />

        <AddFeeSheet open={addFeeOpen} onOpenChange={setAddFeeOpen} />
      </>
    );
  }

  const hasFilters = statusFilter !== "all" || searchQuery.trim().length > 0;
  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label ?? SORT_OPTIONS[0].label;

  const columns: ResponsiveTableColumn<EnrichedFeeRow>[] = [
    {
      id: "student",
      header: "Student",
      mobilePrimary: true,
      className: "min-w-[168px] whitespace-normal px-3 py-3.5 lg:min-w-[200px] lg:px-5",
      cell: (row) => (
        <Link
          href={row.href}
          prefetch={true}
          className="group -mx-2 flex min-h-11 items-center gap-2.5 rounded-sm px-2 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface lg:gap-3"
        >
          <Avatar size="lg" className="shrink-0">
            {row.studentAvatarUrl && (
              <AvatarImage src={row.studentAvatarUrl} alt="" />
            )}
            <AvatarFallback>{row.studentInitials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-label-lg font-semibold text-on-surface underline-offset-4 group-hover:underline">
              {row.studentName}
            </p>
            <p className="truncate text-label-sm text-on-surface-muted">
              {row.batchCode ? `${row.batchCode} · ${row.record.title}` : row.record.title}
            </p>
          </div>
        </Link>
      ),
    },
    {
      id: "dueDate",
      header: "Due Date",
      className: "whitespace-nowrap px-2.5 tabular-nums lg:px-3",
      cell: (row) =>
        row.record.dueDate ? (
          <div className="flex flex-col">
            <span className="text-body-md text-on-surface lg:hidden">
              {formatDateShort(row.record.dueDate)}
            </span>
            <span className="hidden text-body-md text-on-surface lg:inline">
              {formatDateFull(row.record.dueDate)}
            </span>
            {row.isOverdue && (
              <span className="inline-flex items-center gap-1 text-label-sm font-medium text-on-surface-muted">
                <Calendar className="size-3 shrink-0" aria-hidden="true" />
                <span>Overdue</span>
              </span>
            )}
          </div>
        ) : (
          <span className="text-body-md text-on-surface-muted">—</span>
        ),
    },
    {
      id: "progress",
      header: "Collected / Total",
      className: "hidden min-w-[148px] px-3 lg:table-cell",
      cell: (row) =>
        row.summary.totalAmount !== null ? (
          <div className="flex max-w-[180px] flex-col gap-1.5">
            <span className="text-label-sm font-medium whitespace-nowrap text-on-surface tabular-nums">
              {`${formatINR(row.summary.paidTotal)} / ${formatINR(row.summary.totalAmount)}`}
            </span>
            <ProgressBar
              value={row.progressPct}
              max={100}
              tone="mint"
              size="sm"
              showValue={false}
              ariaLabel={`${row.studentName} payment progress`}
            />
          </div>
        ) : (
          <span className="text-label-sm text-on-surface-muted">
            Not configured
          </span>
        ),
    },
    {
      id: "pending",
      header: "Pending",
      align: "right",
      className: "whitespace-nowrap px-2.5 tabular-nums lg:px-3",
      cell: (row) =>
        row.summary.status === "unset" ? (
          <span className="text-body-md text-on-surface-muted">—</span>
        ) : (
          <div className="flex flex-col items-end">
            <span
              className={cn(
                "text-label-lg font-bold",
                row.summary.pendingAmount === 0
                  ? "text-on-surface-muted"
                  : "text-on-surface"
              )}
            >
              {formatINR(row.summary.pendingAmount)}
            </span>
            <span className="text-label-sm text-on-surface-muted lg:hidden">
              {`${formatINR(row.summary.paidTotal)} / ${formatINR(row.summary.totalAmount ?? 0)}`}
            </span>
          </div>
        ),
    },
    {
      id: "status",
      header: "Status",
      className: "whitespace-nowrap pr-3 pl-2.5 lg:pr-5 lg:pl-3",
      cell: (row) => (
        <div className="flex items-center justify-between gap-1.5">
          <StatusPill status={row.summary.status} />
          <Link
            href={row.href}
            prefetch={true}
            aria-label={`Open fee ledger for ${row.studentName}`}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-on-surface-muted transition-colors hover:bg-surface-subtle hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:size-10"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      {/* Header matching mobile screenshot below md and dashboard rhythm on md+ */}
      <div className="flex flex-col gap-1">
        <PageHeader
          logoHref="/tutor"
          logoAriaLabel="ClassCove Tutor home"
          title="Fees Tracker"
          actions={
            <>
              {/* Mobile circle buttons */}
              <Button
                type="button"
                variant="surface"
                size="icon"
                aria-label="Sort fees"
                onClick={() => setSortSheetOpen(true)}
                className="relative md:hidden"
              >
                <ArrowUpDown aria-hidden="true" />
                {sortBy !== "pending-desc" && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 size-2 rounded-full bg-progress-mint ring-2 ring-surface"
                  />
                )}
              </Button>
              <Button
                type="button"
                size="icon"
                aria-label="Add fee"
                onClick={() => setAddFeeOpen(true)}
                className="md:hidden"
              >
                <Plus aria-hidden="true" />
              </Button>

              {/* Desktop primary pill button */}
              <Button
                type="button"
                onClick={() => setAddFeeOpen(true)}
                className="hidden md:inline-flex"
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>Add Fee</span>
              </Button>
            </>
          }
          className="items-center"
        />
        <p className="hidden text-body-md text-on-surface-muted md:block">
          Track offline tuition fees, record payments, and monitor pending balances.
        </p>
      </div>

      {/* Mobile compact 3-up KPI strip matching fees_tracker_light/dark screenshot */}
      <section
        aria-label="Fee totals summary"
        className="grid grid-cols-3 gap-2 sm:gap-3 md:hidden"
      >
        <Card
          variant="elevated"
          className="gap-0 rounded-lg px-2.5 py-3 sm:px-4 sm:py-3.5"
        >
          <span className="truncate text-label-sm text-on-surface-muted">
            Total Due
          </span>
          <span className="mt-0.5 text-label-lg font-bold whitespace-nowrap text-on-surface tabular-nums sm:text-title-md">
            {formatINR(totals.totalDue)}
          </span>
        </Card>

        <Card
          variant="pastel"
          tone="mint"
          className="gap-0 rounded-lg px-2.5 py-3 sm:px-4 sm:py-3.5"
        >
          <span className="truncate text-label-sm opacity-85">Collected</span>
          <span className="mt-0.5 text-label-lg font-bold whitespace-nowrap tabular-nums sm:text-title-md">
            {formatINR(totals.collected)}
          </span>
        </Card>

        <Card
          variant="pastel"
          tone="peach"
          className="gap-0 rounded-lg px-2.5 py-3 sm:px-4 sm:py-3.5"
        >
          <span className="truncate text-label-sm opacity-85">Pending</span>
          <span className="mt-0.5 text-label-lg font-bold whitespace-nowrap tabular-nums sm:text-title-md">
            {formatINR(totals.pending)}
          </span>
        </Card>
      </section>

      {/* Desktop spacious 3-up KPI row matching Tutor Dashboard design */}
      <section
        aria-label="Fee totals summary"
        className="hidden gap-4 md:grid md:grid-cols-3"
      >
        <StatCard
          label="Total Due"
          value={formatINR(totals.totalDue)}
          subtitle={`${totals.configuredCount} configured ${totals.configuredCount === 1 ? "record" : "records"}`}
          tone="surface"
          icon={<Wallet className="size-5" />}
        />
        <StatCard
          label="Collected"
          value={formatINR(totals.collected)}
          subtitle={`${totals.collectionPct}% collected`}
          tone="mint"
          icon={<CheckCircle2 className="size-5" />}
        />
        <StatCard
          label="Pending"
          value={formatINR(totals.pending)}
          subtitle={
            totals.pendingStudentsCount === 0
              ? "All fees settled"
              : `${totals.pendingStudentsCount} ${totals.pendingStudentsCount === 1 ? "student" : "students"} due`
          }
          tone="peach"
          icon={<Clock className="size-5" />}
        />
      </section>

      {/* Search, filter chips, and sort controls */}
      <section
        aria-label="Search, filter, and sort fees"
        className="flex flex-col gap-3"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <SearchBar
            value={searchQuery}
            onValueChange={setSearchQuery}
            ariaLabel="Search fee records"
            placeholder="Search student, batch, or period..."
            className="md:max-w-md"
          />

          {/* Desktop sort select */}
          <div className="hidden items-center gap-2 md:flex">
            <span className="shrink-0 text-label-sm text-on-surface-muted">
              Sort by
            </span>
            <Select
              items={SORT_OPTIONS}
              value={sortBy}
              onValueChange={(next) => {
                if (next) setSortBy(next as FeeSortOption);
              }}
            >
              <SelectTrigger
                aria-label="Sort fees"
                className="min-h-11 w-[212px] rounded-full bg-surface px-4"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Status filter chips */}
        <div className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {STATUS_FILTER_META.map((item) => {
            const isActive = statusFilter === item.value;
            return (
              <Chip
                key={item.value}
                variant="filter"
                active={isActive}
                tone={item.tone}
                count={totals.statusCounts[item.value]}
                onClick={() => setStatusFilter(item.value)}
                className={cn(!isActive && item.inactiveClasses)}
              >
                {item.label}
              </Chip>
            );
          })}
        </div>

        {/* Compact result & active sort summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-label-sm text-on-surface-muted">
          <p className="tabular-nums">
            {`${filteredRows.length} of ${feeRecords.length} ${feeRecords.length === 1 ? "record" : "records"}`}
            <span className="md:hidden">{` · ${activeSortLabel}`}</span>
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setSearchQuery("");
              }}
              className="min-h-11 rounded-sm px-2 font-semibold text-link underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-0"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Stacked cards on mobile, elevated table on desktop */}
      <ResponsiveTable
        columns={columns}
        data={filteredRows}
        getRowKey={(row) => row.record.id}
        caption="Student fee records and pending balances"
        emptyState={
          <EmptyState
            icon={<Wallet className="size-6" />}
            tone="lavender"
            title="No matching fee records"
            description="Try a different search term or clear your status filter to see all fee records."
            action={{
              label: "Clear filters",
              onClick: () => {
                setStatusFilter("all");
                setSearchQuery("");
              },
            }}
          />
        }
        renderMobileCard={(row) => {
          const isUnset = row.summary.status === "unset";
          const isPaid = row.summary.status === "paid";

          const metaText = isUnset
            ? row.batchCode
              ? `${row.batchCode} · Fee not configured`
              : "Fee not configured"
            : isPaid
              ? `${formatINR(row.summary.paidTotal)} / ${formatINR(row.summary.totalAmount ?? 0)} · Paid`
              : `${formatINR(row.summary.paidTotal)} / ${formatINR(row.summary.totalAmount ?? 0)}${
                  row.record.dueDate
                    ? ` · Due ${formatDateShort(row.record.dueDate)}`
                    : ""
                }`;

          return (
            <Link
              href={row.href}
              prefetch={true}
              className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Card
                variant="list-row"
                interactive
                className="gap-3 rounded-lg px-4 py-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar size="lg" className="shrink-0">
                      {row.studentAvatarUrl && (
                        <AvatarImage src={row.studentAvatarUrl} alt="" />
                      )}
                      <AvatarFallback>{row.studentInitials}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h2 className="truncate text-label-lg font-semibold text-on-surface">
                        {row.studentName}
                      </h2>
                      <p className="truncate text-label-sm text-on-surface-muted tabular-nums">
                        {metaText}
                      </p>
                    </div>
                  </div>
                  <StatusPill status={row.summary.status} />
                </div>

                {!isUnset && (
                  <ProgressBar
                    value={row.progressPct}
                    max={100}
                    tone="mint"
                    size="sm"
                    showValue={false}
                    ariaLabel={`${row.studentName} fee payment progress`}
                  />
                )}

                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-label-sm text-on-surface-muted">
                  <span className="min-w-0">
                    {row.batchCode
                      ? `${row.batchCode} · ${row.record.title}`
                      : row.record.title}
                  </span>
                  {!isUnset && row.summary.pendingAmount > 0 ? (
                    <span className="shrink-0 font-semibold whitespace-nowrap text-on-surface tabular-nums">
                      {row.isOverdue
                        ? `Overdue · ${formatINR(row.summary.pendingAmount)} left`
                        : `${formatINR(row.summary.pendingAmount)} left`}
                    </span>
                  ) : null}
                </div>
              </Card>
            </Link>
          );
        }}
      />

      {/* Mobile sort picker sheet */}
      <FormSheet
        open={sortSheetOpen}
        onOpenChange={setSortSheetOpen}
        title="Sort Fees"
        description="Choose how fee records are ordered."
        size="sm"
      >
        <div role="radiogroup" aria-label="Sort fees" className="flex flex-col gap-2">
          {SORT_OPTIONS.map((option) => {
            const selected = sortBy === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setSortBy(option.value);
                  setSortSheetOpen(false);
                }}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 rounded-md border px-4 py-3 text-left text-body-md font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "border-primary bg-primary text-on-primary"
                    : "border-outline/70 bg-surface text-on-surface hover:bg-surface-subtle"
                )}
              >
                <span>{option.label}</span>
                {selected && <Check className="size-4 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </FormSheet>

      {/* Add Fee form sheet / dialog */}
      <AddFeeSheet open={addFeeOpen} onOpenChange={setAddFeeOpen} />
    </div>
  );
}
