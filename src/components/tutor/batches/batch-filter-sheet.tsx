"use client";

import * as React from "react";
import { Chip } from "@/components/chip";
import { FormSheet } from "@/components/form-sheet";
import { Button } from "@/components/ui/button";
import { WEEKDAYS_MON_FIRST, type WeekdayShort } from "@/lib/format";

export type BatchSortOption = "default" | "name" | "code" | "students-desc";

const SORT_OPTIONS: readonly { value: BatchSortOption; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "name", label: "Name (A–Z)" },
  { value: "code", label: "Code (A–Z)" },
  { value: "students-desc", label: "Most students" },
];

export interface BatchFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDay: WeekdayShort | null;
  sortBy: BatchSortOption;
  onApply: (next: {
    selectedDay: WeekdayShort | null;
    sortBy: BatchSortOption;
  }) => void;
  onClearAll: () => void;
}

/**
 * Filter & sort sheet (bottom sheet on phones, dialog on desktop) for My Batches.
 */
export function BatchFilterSheet({
  open,
  onOpenChange,
  selectedDay,
  sortBy,
  onApply,
  onClearAll,
}: BatchFilterSheetProps) {
  const [draftDay, setDraftDay] = React.useState<WeekdayShort | null>(
    selectedDay
  );
  const [draftSort, setDraftSort] = React.useState<BatchSortOption>(sortBy);

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title="Filter & Sort Batches"
      description="Narrow batches by schedule day or change how cards are ordered."
      footer={
        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDraftDay(null);
              setDraftSort("default");
              onClearAll();
              onOpenChange(false);
            }}
            className="flex-1"
          >
            Clear All
          </Button>
          <Button
            type="button"
            onClick={() => {
              onApply({ selectedDay: draftDay, sortBy: draftSort });
              onOpenChange(false);
            }}
            className="flex-1"
          >
            Apply
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <p className="text-label-lg font-semibold text-on-surface">
            Class Day
          </p>
          <div className="flex flex-wrap gap-2">
            <Chip
              active={draftDay === null}
              onClick={() => setDraftDay(null)}
            >
              All Days
            </Chip>
            {WEEKDAYS_MON_FIRST.map((day) => (
              <Chip
                key={day}
                active={draftDay === day}
                onClick={() => setDraftDay(draftDay === day ? null : day)}
              >
                {day}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <p className="text-label-lg font-semibold text-on-surface">
            Sort Order
          </p>
          <div className="flex flex-wrap gap-2">
            {SORT_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                active={draftSort === option.value}
                onClick={() => setDraftSort(option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </FormSheet>
  );
}
