"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  SearchX,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/responsive-table";
import { SearchBar } from "@/components/search-bar";
import { StatCard } from "@/components/stat-card";
import { StatusPill, type FeeStatus } from "@/components/status-pill";
import {
  StudentFilterSheet,
  type StudentSortOption,
} from "@/components/tutor/students/student-filter-sheet";
import { StudentsDirectorySkeleton } from "@/components/tutor/students/students-skeletons";
import { useStudentsDemo } from "@/components/tutor/students/students-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatINR, formatINRCompact } from "@/lib/format";
import { normalizeIndianPhone } from "@/lib/schemas/auth";
import { SAMPLE_TODAY, getBatchTone } from "@/lib/sample-data";
import {
  getStudentDirectoryRows,
  type StudentDirectoryRow,
} from "@/lib/student-selectors";

const PAGE_SIZE = 8;

const SORT_LABELS: Record<StudentSortOption, string> = {
  default: "Default",
  name: "Name (A–Z)",
  code: "Student ID",
  "pending-desc": "Highest pending",
  newest: "Newest first",
};

const FEE_STATUS_LABELS: Record<FeeStatus, string> = {
  paid: "Paid",
  partial: "Partial",
  unpaid: "Unpaid",
  unset: "Not Set",
};

/**
 * Students Directory screen (`/tutor/students`).
 * Shows each unique student once with all assigned batch tags.
 * Matches the mobile design below 768px and uses a self-designed KPI strip + data table on desktop.
 */
export function StudentsDirectoryView() {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const { batches, students, memberships, feeRecords, feePayments } =
    useStudentsDemo();

  const [query, setQuery] = React.useState("");
  const [selectedBatchId, setSelectedBatchId] = React.useState<string | null>(
    null
  );
  const [selectedFeeStatus, setSelectedFeeStatus] =
    React.useState<FeeStatus | null>(null);
  const [sortBy, setSortBy] = React.useState<StudentSortOption>("default");
  const [page, setPage] = React.useState(1);
  const [filterSheetOpen, setFilterSheetOpen] = React.useState(false);

  const activeBatches = React.useMemo(
    () => batches.filter((batch) => batch.isActive),
    [batches]
  );

  const allRows = React.useMemo(() => {
    if (stateParam === "empty") return [];
    return getStudentDirectoryRows(
      students,
      batches,
      memberships,
      feeRecords,
      feePayments
    );
  }, [batches, feePayments, feeRecords, memberships, stateParam, students]);

  const filteredRows = React.useMemo(() => {
    const trimmedQuery = query.trim().toLowerCase();
    const digitQuery = query.replace(/\D/g, "");
    const normalizedQueryPhone = normalizeIndianPhone(query);

    const matched = allRows.filter((row) => {
      if (selectedBatchId) {
        const inBatch = row.currentBatches.some(
          (item) => item.batch.id === selectedBatchId
        );
        if (!inBatch) return false;
      }

      if (selectedFeeStatus && row.feeSummary.status !== selectedFeeStatus) {
        return false;
      }

      if (!trimmedQuery) return true;

      const nameMatch = row.student.name.toLowerCase().includes(trimmedQuery);
      const codeMatch = row.student.studentCode
        .toLowerCase()
        .includes(trimmedQuery);
      const phoneTextMatch = row.student.phone
        .toLowerCase()
        .includes(trimmedQuery);
      const phoneDigitsMatch =
        digitQuery.length >= 3 &&
        (row.normalizedPhone.includes(digitQuery) ||
          (normalizedQueryPhone.length >= 3 &&
            row.normalizedPhone.includes(normalizedQueryPhone)));

      return nameMatch || codeMatch || phoneTextMatch || phoneDigitsMatch;
    });

    if (sortBy === "name") {
      return [...matched].sort((a, b) =>
        a.student.name.localeCompare(b.student.name)
      );
    }
    if (sortBy === "code") {
      return [...matched].sort((a, b) =>
        a.student.studentCode.localeCompare(b.student.studentCode)
      );
    }
    if (sortBy === "pending-desc") {
      return [...matched].sort(
        (a, b) =>
          b.feeSummary.pendingAmount - a.feeSummary.pendingAmount ||
          a.student.name.localeCompare(b.student.name)
      );
    }
    if (sortBy === "newest") {
      return [...matched].sort(
        (a, b) =>
          b.student.joinedAt.localeCompare(a.student.joinedAt) ||
          b.student.studentCode.localeCompare(a.student.studentCode)
      );
    }
    return matched;
  }, [allRows, query, selectedBatchId, selectedFeeStatus, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedRows = filteredRows.slice(startIndex, startIndex + PAGE_SIZE);

  // Summary metrics across unique students
  const currentMonthPrefix = SAMPLE_TODAY.slice(0, 7);
  const newThisMonthCount = allRows.filter((r) =>
    r.student.joinedAt.startsWith(currentMonthPrefix)
  ).length;
  const multiBatchCount = allRows.filter(
    (r) => r.currentBatches.length > 1
  ).length;
  const paidCount = allRows.filter((r) => r.feeSummary.status === "paid").length;
  const partialCount = allRows.filter(
    (r) => r.feeSummary.status === "partial"
  ).length;
  const unpaidCount = allRows.filter(
    (r) => r.feeSummary.status === "unpaid"
  ).length;
  const totalPendingFees = allRows.reduce(
    (sum, r) => sum + r.feeSummary.pendingAmount,
    0
  );
  const pendingStudentsCount = allRows.filter(
    (r) => r.feeSummary.pendingAmount > 0
  ).length;

  const selectedBatch = selectedBatchId
    ? activeBatches.find((b) => b.id === selectedBatchId) ?? null
    : null;

  const hasAnyFilter = Boolean(
    query.trim() ||
      selectedBatchId ||
      selectedFeeStatus ||
      sortBy !== "default"
  );
  const sheetFilterActive = Boolean(
    selectedBatchId || selectedFeeStatus || sortBy !== "default"
  );

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const toggleBatchChip = (batchId: string) => {
    setSelectedBatchId((prev) => (prev === batchId ? null : batchId));
    setPage(1);
  };

  const toggleFeeChip = (status: FeeStatus) => {
    setSelectedFeeStatus((prev) => (prev === status ? null : status));
    setPage(1);
  };

  const clearAllFilters = () => {
    setQuery("");
    setSelectedBatchId(null);
    setSelectedFeeStatus(null);
    setSortBy("default");
    setPage(1);
  };

  if (stateParam === "loading") {
    return <StudentsDirectorySkeleton />;
  }

  const columns: ResponsiveTableColumn<StudentDirectoryRow>[] = [
    {
      id: "student",
      header: "Student",
      mobilePrimary: true,
      className: "min-w-0 whitespace-normal px-4 xl:min-w-[200px] xl:px-5",
      cell: ({ student, initials }) => (
        <Link
          href={`/tutor/students/${student.id}`}
          prefetch={true}
          className="flex min-h-11 items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface xl:gap-3"
        >
          <Avatar size="default" className="shrink-0">
            {student.avatarUrl && (
              <AvatarImage src={student.avatarUrl} alt="" />
            )}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-on-surface underline-offset-4 hover:underline">
              {student.name}
            </span>
            <span className="block truncate text-label-sm font-normal text-on-surface-muted tabular-nums xl:hidden">
              {student.phone}
            </span>
          </span>
        </Link>
      ),
    },
    {
      id: "code",
      header: "ID",
      className:
        "whitespace-nowrap px-3 text-on-surface-muted tabular-nums xl:px-5",
      cell: ({ student }) => student.studentCode,
    },
    {
      id: "phone",
      header: "Phone",
      className:
        "hidden whitespace-nowrap px-5 text-on-surface-muted tabular-nums xl:table-cell",
      cell: ({ student }) => student.phone,
    },
    {
      id: "batches",
      header: "Batches",
      className: "min-w-[116px] whitespace-normal px-3 xl:min-w-[160px] xl:px-5",
      cell: ({ currentBatches }) =>
        currentBatches.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {currentBatches.map(({ batch, tone }) => (
              <Chip key={batch.id} variant="batch" tone={tone}>
                {batch.code}
              </Chip>
            ))}
          </div>
        ) : (
          <span className="text-label-sm text-on-surface-muted">
            No active batch
          </span>
        ),
    },
    {
      id: "feeStatus",
      header: "Fee",
      className: "px-3 xl:px-5",
      cell: ({ feeSummary }) => (
        <div className="flex flex-col items-start gap-0.5">
          <StatusPill status={feeSummary.status} />
          {feeSummary.pendingAmount > 0 && (
            <span className="pl-1 text-label-sm font-medium text-on-surface-muted tabular-nums xl:hidden">
              {formatINR(feeSummary.pendingAmount)}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "pending",
      header: "Pending",
      align: "right",
      className: "hidden whitespace-nowrap px-5 tabular-nums xl:table-cell",
      cell: ({ feeSummary }) =>
        feeSummary.pendingAmount > 0 ? (
          <span className="font-semibold text-on-surface">
            {formatINR(feeSummary.pendingAmount)}
          </span>
        ) : (
          <span className="text-on-surface-muted">—</span>
        ),
    },
    {
      id: "action",
      header: "View",
      align: "right",
      className: "w-14 pr-4 pl-2 xl:w-16 xl:pr-5",
      cell: ({ student }) => (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`View ${student.name}'s profile`}
          nativeButton={false}
          render={<Link href={`/tutor/students/${student.id}`} prefetch={true} />}
          className="text-on-surface-muted hover:text-on-surface"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      ),
    },
  ];

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  );

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="Students"
        subtitle="Unique student profiles across all your batches."
        actions={
          <>
            <Button
              size="icon"
              aria-label="Add student"
              nativeButton={false}
              render={<Link href="/tutor/students/new" prefetch={true} />}
              className="md:hidden"
            >
              <UserPlus aria-hidden="true" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/tutor/students/new" prefetch={true} />}
              className="hidden md:inline-flex"
            >
              <UserPlus className="size-4" aria-hidden="true" />
              <span>Add Student</span>
            </Button>
          </>
        }
      />

      {/* Desktop summary strip */}
      <section
        aria-label="Students summary"
        className="hidden gap-4 md:grid md:grid-cols-3"
      >
        <StatCard
          tone="lavender"
          label="Total Students"
          value={allRows.length}
          subtitle={
            multiBatchCount > 0
              ? `${multiBatchCount} multi-batch · +${newThisMonthCount} new`
              : `${newThisMonthCount} joined this month`
          }
          icon={<Users className="size-5" aria-hidden="true" />}
        />
        <StatCard
          tone="mint"
          label="Fees Paid"
          value={paidCount}
          subtitle={`${partialCount} partial · ${unpaidCount} unpaid`}
          icon={<UserCheck className="size-5" aria-hidden="true" />}
        />
        <StatCard
          tone="peach"
          label="Pending Fees"
          value={formatINR(totalPendingFees)}
          compactValue={formatINRCompact(totalPendingFees)}
          subtitle={
            pendingStudentsCount === 1
              ? "1 student due"
              : `${pendingStudentsCount} students due`
          }
          icon={<IndianRupee className="size-5" aria-hidden="true" />}
        />
      </section>

      {allRows.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          tone="mint"
          title="No students added yet"
          description="Add a student profile once and enroll them across one or more batches."
          action={{
            label: "Add Student",
            href: "/tutor/students/new",
            icon: <UserPlus className="size-4" aria-hidden="true" />,
          }}
        />
      ) : (
        <>
          {/* Search + Combinable Filter Chips */}
          <div className="flex flex-col gap-3 md:gap-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <SearchBar
                value={query}
                onValueChange={handleQueryChange}
                onFilterClick={() => setFilterSheetOpen(true)}
                filterActive={sheetFilterActive}
                filterLabel="Filter and sort students"
                placeholder="Name, ID or phone..."
                ariaLabel="Search students by name, ID, or phone"
                className="lg:max-w-md"
              />

              <p className="hidden text-body-md text-on-surface-muted tabular-nums lg:block">
                {filteredRows.length === allRows.length
                  ? `${allRows.length} unique ${
                      allRows.length === 1 ? "student" : "students"
                    }`
                  : `${filteredRows.length} of ${allRows.length} students`}
              </p>
            </div>

            <div
              aria-label="Filter students by batch or fee status"
              className="-mx-5 flex scroll-px-5 items-center gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
            >
              <Chip
                active={!selectedBatchId && !selectedFeeStatus}
                count={allRows.length}
                countStyle="inline"
                onClick={() => {
                  setSelectedBatchId(null);
                  setSelectedFeeStatus(null);
                  setPage(1);
                }}
              >
                All
              </Chip>

              {activeBatches.map((batch) => (
                <Chip
                  key={batch.id}
                  active={selectedBatchId === batch.id}
                  tone={getBatchTone(batch.id)}
                  onClick={() => toggleBatchChip(batch.id)}
                >
                  {batch.code}
                </Chip>
              ))}

              <span
                aria-hidden="true"
                className="mx-0.5 hidden h-6 w-px shrink-0 bg-outline xl:block"
              />

              <Chip
                tone="unpaid"
                active={selectedFeeStatus === "unpaid"}
                onClick={() => toggleFeeChip("unpaid")}
              >
                Unpaid
              </Chip>
              <Chip
                tone="partial"
                active={selectedFeeStatus === "partial"}
                onClick={() => toggleFeeChip("partial")}
              >
                Partial
              </Chip>
              <Chip
                tone="paid"
                active={selectedFeeStatus === "paid"}
                onClick={() => toggleFeeChip("paid")}
              >
                Paid
              </Chip>
              <Chip
                tone="default"
                active={selectedFeeStatus === "unset"}
                onClick={() => toggleFeeChip("unset")}
              >
                Not Set
              </Chip>
            </div>

            {(selectedBatch || selectedFeeStatus || sortBy !== "default") && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-outline/60 bg-surface px-3.5 py-2 text-label-sm text-on-surface-muted shadow-card">
                <span className="min-w-0">
                  {[
                    selectedBatch ? `Batch: ${selectedBatch.code}` : null,
                    selectedFeeStatus
                      ? `Fee: ${FEE_STATUS_LABELS[selectedFeeStatus]}`
                      : null,
                    sortBy !== "default"
                      ? `Sorted by ${SORT_LABELS[sortBy]}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="min-h-11 px-3 text-link"
                >
                  Clear filters
                </Button>
              </div>
            )}
          </div>

          {/* Results: stacked cards on phone, table on desktop */}
          {filteredRows.length === 0 ? (
            <EmptyState
              icon={<SearchX className="size-6" />}
              tone="lavender"
              title="No matching students"
              description={
                hasAnyFilter
                  ? "Try adjusting your search query, batch, or fee status filters."
                  : "Add your first student to get started."
              }
              action={{
                label: "Clear filters",
                onClick: clearAllFilters,
              }}
              secondaryAction={{
                label: "Add Student",
                href: "/tutor/students/new",
                icon: <UserPlus className="size-4" aria-hidden="true" />,
              }}
            />
          ) : (
            <>
              <ResponsiveTable
                columns={columns}
                data={paginatedRows}
                getRowKey={(row) => row.student.id}
                caption="Students directory"
                renderMobileCard={({
                  student,
                  initials,
                  currentBatches,
                  feeSummary,
                }) => (
                  <Link
                    href={`/tutor/students/${student.id}`}
                    prefetch={true}
                    className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Card
                      variant="list-row"
                      interactive
                      className="flex-row items-start gap-3 px-4 py-4"
                    >
                      <Avatar size="lg" className="mt-0.5 shrink-0">
                        {student.avatarUrl && (
                          <AvatarImage src={student.avatarUrl} alt={student.name} />
                        )}
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>

                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-label-lg font-semibold text-on-surface">
                              {student.name}
                            </p>
                            <p className="text-label-sm text-on-surface-muted tabular-nums">
                              {student.studentCode}
                            </p>
                          </div>
                          <StatusPill status={feeSummary.status} />
                        </div>

                        <p className="text-label-sm text-on-surface-muted tabular-nums">
                          {student.phone}
                        </p>

                        {currentBatches.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {currentBatches.map(({ batch, tone }) => (
                              <Chip
                                key={batch.id}
                                variant="batch"
                                tone={tone}
                                className="px-2 py-0.5"
                              >
                                {batch.code}
                              </Chip>
                            ))}
                          </div>
                        )}
                      </div>
                    </Card>
                  </Link>
                )}
              />

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Students directory pagination"
                  className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-outline/60 bg-surface px-4 py-3 shadow-card sm:flex-row"
                >
                  <p className="text-label-sm text-on-surface-muted tabular-nums">
                    {`Showing ${startIndex + 1}–${Math.min(
                      startIndex + PAGE_SIZE,
                      filteredRows.length
                    )} of ${filteredRows.length} students`}
                  </p>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      disabled={currentPage <= 1}
                      aria-label="Previous page"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </Button>

                    <div className="flex items-center gap-1 sm:hidden">
                      <span className="px-3 text-label-sm font-semibold text-on-surface tabular-nums">
                        {`Page ${currentPage} of ${totalPages}`}
                      </span>
                    </div>

                    <div className="hidden items-center gap-1 sm:flex">
                      {pageNumbers.map((pageNumber) => (
                        <Button
                          key={pageNumber}
                          type="button"
                          variant={
                            pageNumber === currentPage ? "default" : "ghost"
                          }
                          size="icon"
                          aria-label={`Page ${pageNumber}`}
                          aria-current={
                            pageNumber === currentPage ? "page" : undefined
                          }
                          onClick={() => setPage(pageNumber)}
                          className="tabular-nums"
                        >
                          {pageNumber}
                        </Button>
                      ))}
                    </div>

                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      disabled={currentPage >= totalPages}
                      aria-label="Next page"
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </nav>
              )}
            </>
          )}

          <p className="text-label-sm text-on-surface-muted">
            Preview mode — changes stay in memory until you refresh.
          </p>
        </>
      )}

      <StudentFilterSheet
        key={filterSheetOpen ? "student-filter-open" : "student-filter-closed"}
        open={filterSheetOpen}
        onOpenChange={setFilterSheetOpen}
        batches={activeBatches}
        selectedBatchId={selectedBatchId}
        selectedFeeStatus={selectedFeeStatus}
        sortBy={sortBy}
        onApply={({
          selectedBatchId: nextBatchId,
          selectedFeeStatus: nextFeeStatus,
          sortBy: nextSort,
        }) => {
          setSelectedBatchId(nextBatchId);
          setSelectedFeeStatus(nextFeeStatus);
          setSortBy(nextSort);
          setPage(1);
        }}
        onClearAll={clearAllFilters}
      />
    </div>
  );
}
