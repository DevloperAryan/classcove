"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Layers, Plus, SearchX, Users } from "lucide-react";
import { toast } from "sonner";
import { BatchCard, type BatchAvatar } from "@/components/batch-card";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { FormSheet } from "@/components/form-sheet";
import { PageHeader } from "@/components/page-header";
import { SearchBar } from "@/components/search-bar";
import { StatCard } from "@/components/stat-card";
import {
  BatchFilterSheet,
  type BatchSortOption,
} from "@/components/tutor/batches/batch-filter-sheet";
import { BatchForm } from "@/components/tutor/batches/batch-form";
import { MyBatchesSkeleton } from "@/components/tutor/batches/batches-skeletons";
import {
  useBatchesDemo,
  type BatchWriteInput,
} from "@/components/tutor/batches/batches-store";
import { Button } from "@/components/ui/button";
import {
  getInitials,
  getWeekdayShort,
  type WeekdayShort,
} from "@/lib/format";
import {
  SAMPLE_TODAY,
  formatBatchSchedule,
  getActiveBatchStudents,
  getBatchTone,
  getSubjectFilterCounts,
} from "@/lib/sample-data";

const SORT_LABELS: Record<BatchSortOption, string> = {
  default: "Default",
  name: "Name (A–Z)",
  code: "Code (A–Z)",
  "students-desc": "Most students",
};

/**
 * My Batches screen (`/tutor/batches`).
 * Matches the mobile design below 768px and expands into a KPI strip + multi-column pastel grid on desktop.
 */
export function MyBatchesView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const { batches, memberships, students, createBatch } = useBatchesDemo();

  const [query, setQuery] = React.useState("");
  const [selectedSubject, setSelectedSubject] = React.useState<string | null>(
    null
  );
  const [selectedDay, setSelectedDay] = React.useState<WeekdayShort | null>(
    null
  );
  const [sortBy, setSortBy] = React.useState<BatchSortOption>("default");
  const [filterSheetOpen, setFilterSheetOpen] = React.useState(false);
  const [createSheetOpen, setCreateSheetOpen] = React.useState(false);

  const activeBatches = React.useMemo(
    () => (stateParam === "empty" ? [] : batches.filter((b) => b.isActive)),
    [batches, stateParam]
  );

  const subjectChips = React.useMemo(
    () => getSubjectFilterCounts(activeBatches),
    [activeBatches]
  );

  const batchCards = React.useMemo(() => {
    return activeBatches.map((batch) => {
      const enrolled = getActiveBatchStudents(batch.id, memberships, students);
      const avatars: BatchAvatar[] = enrolled.slice(0, 3).map((student) => ({
        name: student.name,
        initials: getInitials(student.name),
        src: student.avatarUrl,
      }));

      return {
        batch,
        studentCount: enrolled.length,
        avatars,
        schedule: formatBatchSchedule(batch),
        tone: getBatchTone(batch.id),
      };
    });
  }, [activeBatches, memberships, students]);

  const filteredCards = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = batchCards.filter(({ batch }) => {
      if (selectedSubject) {
        const hasSubject = batch.subjects.some(
          (s) => s.toLowerCase() === selectedSubject.toLowerCase()
        );
        if (!hasSubject) return false;
      }

      if (selectedDay && !batch.days.includes(selectedDay)) {
        return false;
      }

      if (!normalizedQuery) return true;

      return (
        batch.name.toLowerCase().includes(normalizedQuery) ||
        batch.code.toLowerCase().includes(normalizedQuery) ||
        batch.subjects.some((s) => s.toLowerCase().includes(normalizedQuery))
      );
    });

    if (sortBy === "name") {
      return [...filtered].sort((a, b) =>
        a.batch.name.localeCompare(b.batch.name)
      );
    }
    if (sortBy === "code") {
      return [...filtered].sort((a, b) =>
        a.batch.code.localeCompare(b.batch.code)
      );
    }
    if (sortBy === "students-desc") {
      return [...filtered].sort(
        (a, b) =>
          b.studentCount - a.studentCount ||
          a.batch.name.localeCompare(b.batch.name)
      );
    }
    return filtered;
  }, [batchCards, query, selectedDay, selectedSubject, sortBy]);

  const todayWeekday = getWeekdayShort(SAMPLE_TODAY);
  const classesTodayCount = activeBatches.filter((batch) =>
    batch.days.includes(todayWeekday)
  ).length;
  const totalSeats = batchCards.reduce(
    (sum, item) => sum + item.studentCount,
    0
  );
  const uniqueEnrolledIds = React.useMemo(() => {
    const ids = new Set<string>();
    const activeBatchIds = new Set(activeBatches.map((b) => b.id));
    for (const m of memberships) {
      if (m.status === "active" && activeBatchIds.has(m.batchId)) {
        ids.add(m.studentId);
      }
    }
    return ids.size;
  }, [activeBatches, memberships]);

  const existingCodes = React.useMemo(
    () => batches.map((batch) => batch.code),
    [batches]
  );

  const hasActiveFilters = Boolean(
    query.trim() || selectedSubject || selectedDay || sortBy !== "default"
  );
  const sheetFilterActive = Boolean(selectedDay || sortBy !== "default");

  const clearAllFilters = () => {
    setQuery("");
    setSelectedSubject(null);
    setSelectedDay(null);
    setSortBy("default");
  };

  const handleCreateBatch = (data: BatchWriteInput) => {
    const created = createBatch(data);
    setCreateSheetOpen(false);
    toast.success(`Created ${created.name} (${created.code})`, {
      action: {
        label: "Open",
        onClick: () => router.push(`/tutor/batches/${created.id}`),
      },
    });
  };

  if (stateParam === "loading") {
    return <MyBatchesSkeleton />;
  }

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="My Batches"
        subtitle="Organize subjects, schedules, and enrolled students."
        actions={
          <>
            <Button
              type="button"
              size="icon"
              aria-label="Create batch"
              onClick={() => setCreateSheetOpen(true)}
              className="md:hidden"
            >
              <Plus aria-hidden="true" />
            </Button>
            <Button
              type="button"
              onClick={() => setCreateSheetOpen(true)}
              className="hidden md:inline-flex"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Create Batch</span>
            </Button>
          </>
        }
      />

      {/* Desktop summary strip */}
      <section
        aria-label="Batch summary"
        className="hidden gap-4 md:grid md:grid-cols-3"
      >
        <StatCard
          tone="lavender"
          label="Active Batches"
          value={activeBatches.length}
          subtitle={
            subjectChips.length === 1
              ? "1 subject"
              : `${subjectChips.length} subjects`
          }
          icon={<Layers className="size-5" aria-hidden="true" />}
        />
        <StatCard
          tone="mint"
          label="Total Enrollments"
          value={totalSeats}
          subtitle={
            uniqueEnrolledIds === 1
              ? "1 unique student"
              : `${uniqueEnrolledIds} unique students`
          }
          icon={<Users className="size-5" aria-hidden="true" />}
        />
        <StatCard
          tone="peach"
          label="Classes Today"
          value={classesTodayCount}
          subtitle={`${todayWeekday} schedule`}
          icon={<CalendarDays className="size-5" aria-hidden="true" />}
        />
      </section>

      {activeBatches.length === 0 ? (
        <EmptyState
          icon={<Layers className="size-6" />}
          tone="peach"
          title="No batches created yet"
          description="Create your first batch with a unique code, subjects, class days, and start/end timings."
          action={{
            label: "Create Batch",
            onClick: () => setCreateSheetOpen(true),
            icon: <Plus className="size-4" aria-hidden="true" />,
          }}
        />
      ) : (
        <>
          {/* Search + Subject filter chips */}
          <div className="flex flex-col gap-3 md:gap-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <SearchBar
                value={query}
                onValueChange={setQuery}
                onFilterClick={() => setFilterSheetOpen(true)}
                filterActive={sheetFilterActive}
                filterLabel="Filter and sort batches"
                placeholder="Search batch name or code..."
                ariaLabel="Search batches"
                className="lg:max-w-md"
              />

              {/* Subtle result count on desktop */}
              <p className="hidden text-body-md text-on-surface-muted tabular-nums lg:block">
                {filteredCards.length === activeBatches.length
                  ? `${activeBatches.length} ${activeBatches.length === 1 ? "batch" : "batches"}`
                  : `Showing ${filteredCards.length} of ${activeBatches.length} batches`}
              </p>
            </div>

            {subjectChips.length > 0 && (
              <div
                aria-label="Filter by subject"
                className="-mx-5 flex scroll-px-5 items-center gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
              >
                {subjectChips.map((chip) => {
                  const isActive =
                    selectedSubject?.toLowerCase() ===
                    chip.subject.toLowerCase();
                  return (
                    <Chip
                      key={chip.subject}
                      tone={chip.tone}
                      count={chip.count}
                      countStyle="pill"
                      active={isActive}
                      onClick={() =>
                        setSelectedSubject(isActive ? null : chip.subject)
                      }
                    >
                      {chip.subject}
                    </Chip>
                  );
                })}
              </div>
            )}

            {(selectedDay || sortBy !== "default") && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-outline/60 bg-surface px-3.5 py-2 text-label-sm text-on-surface-muted shadow-card">
                <span className="min-w-0">
                  {[
                    selectedDay ? `Day: ${selectedDay}` : null,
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

          {/* Batch Cards Grid */}
          {filteredCards.length === 0 ? (
            <EmptyState
              icon={<SearchX className="size-6" />}
              tone="lavender"
              title="No matching batches"
              description={
                hasActiveFilters
                  ? "No batches match your search or selected filters. Try clearing them to see all batches."
                  : "Create a new batch to get started."
              }
              action={{
                label: "Clear filters",
                onClick: clearAllFilters,
              }}
              secondaryAction={{
                label: "Create Batch",
                onClick: () => setCreateSheetOpen(true),
                icon: <Plus className="size-4" aria-hidden="true" />,
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
              {filteredCards.map(
                ({ batch, studentCount, avatars, schedule, tone }) => (
                  <BatchCard
                    key={batch.id}
                    code={batch.code}
                    name={batch.name}
                    schedule={schedule}
                    studentCount={studentCount}
                    tone={tone}
                    avatars={avatars}
                    href={`/tutor/batches/${batch.id}`}
                    actionLabel={`Open ${batch.name}`}
                  />
                )
              )}
            </div>
          )}

          <p className="text-label-sm text-on-surface-muted">
            Preview mode — changes stay in memory until you refresh.
          </p>
        </>
      )}

      <BatchFilterSheet
        key={filterSheetOpen ? "filter-open" : "filter-closed"}
        open={filterSheetOpen}
        onOpenChange={setFilterSheetOpen}
        selectedDay={selectedDay}
        sortBy={sortBy}
        onApply={({ selectedDay: nextDay, sortBy: nextSort }) => {
          setSelectedDay(nextDay);
          setSortBy(nextSort);
        }}
        onClearAll={clearAllFilters}
      />

      <FormSheet
        open={createSheetOpen}
        onOpenChange={setCreateSheetOpen}
        size="md"
        title="Create Batch"
        description="Set schedule and timing for your students."
        footer={
          <Button type="submit" form="create-batch-sheet-form" size="lg" className="w-full">
            Save Batch
          </Button>
        }
      >
        <BatchForm
          key={createSheetOpen ? "create-open" : "create-closed"}
          mode="create"
          existingCodes={existingCodes}
          formId="create-batch-sheet-form"
          showSubmitButton={false}
          onSubmitValid={handleCreateBatch}
        />
      </FormSheet>
    </div>
  );
}
