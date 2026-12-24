"use client";

import * as React from "react";
import { Chip } from "@/components/chip";
import { FormSheet } from "@/components/form-sheet";
import type { FeeStatus } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { getBatchTone, type BatchRecord } from "@/lib/sample-data";

export type StudentSortOption =
  | "default"
  | "name"
  | "code"
  | "pending-desc"
  | "newest";

const FEE_STATUS_OPTIONS: readonly {
  value: FeeStatus;
  label: string;
  tone: "unpaid" | "partial" | "paid" | "default";
}[] = [
  { value: "unpaid", label: "Unpaid", tone: "unpaid" },
  { value: "partial", label: "Partial", tone: "partial" },
  { value: "paid", label: "Paid", tone: "paid" },
  { value: "unset", label: "Not Set", tone: "default" },
];

const SORT_OPTIONS: readonly { value: StudentSortOption; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "name", label: "Name (A–Z)" },
  { value: "code", label: "Student ID" },
  { value: "pending-desc", label: "Highest pending" },
  { value: "newest", label: "Newest first" },
];

export interface StudentFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  batches: readonly BatchRecord[];
  selectedBatchId: string | null;
  selectedFeeStatus: FeeStatus | null;
  sortBy: StudentSortOption;
  onApply: (next: {
    selectedBatchId: string | null;
    selectedFeeStatus: FeeStatus | null;
    sortBy: StudentSortOption;
  }) => void;
  onClearAll: () => void;
}

/**
 * Combinable Batch + Fee Status + Sort sheet for Students Directory.
 * Opens as a bottom sheet on phones and a centered dialog on desktop.
 */
export function StudentFilterSheet({
  open,
  onOpenChange,
  batches,
  selectedBatchId,
  selectedFeeStatus,
  sortBy,
  onApply,
  onClearAll,
}: StudentFilterSheetProps) {
  const [draftBatchId, setDraftBatchId] = React.useState<string | null>(
    selectedBatchId
  );
  const [draftFeeStatus, setDraftFeeStatus] = React.useState<FeeStatus | null>(
    selectedFeeStatus
  );
  const [draftSort, setDraftSort] = React.useState<StudentSortOption>(sortBy);

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title="Filter & Sort Students"
      description="Combine batch and fee status filters to narrow your directory."
      footer={
        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDraftBatchId(null);
              setDraftFeeStatus(null);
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
              onApply({
                selectedBatchId: draftBatchId,
                selectedFeeStatus: draftFeeStatus,
                sortBy: draftSort,
              });
              onOpenChange(false);
            }}
            className="flex-1"
          >
            Apply Filters
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <p className="text-label-lg font-semibold text-on-surface">Batch</p>
          <div className="flex flex-wrap gap-2">
            <Chip
              active={draftBatchId === null}
              onClick={() => setDraftBatchId(null)}
              className="border-outline"
            >
              All Batches
            </Chip>
            {batches.map((batch) => {
              const isSelected = draftBatchId === batch.id;
              return (
                <Chip
                  key={batch.id}
                  tone={getBatchTone(batch.id)}
                  active={isSelected}
                  onClick={() => setDraftBatchId(isSelected ? null : batch.id)}
                >
                  {batch.code}
                </Chip>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <p className="text-label-lg font-semibold text-on-surface">
            Fee Status
          </p>
          <div className="flex flex-wrap gap-2">
            <Chip
              active={draftFeeStatus === null}
              onClick={() => setDraftFeeStatus(null)}
              className="border-outline"
            >
              All Statuses
            </Chip>
            {FEE_STATUS_OPTIONS.map((option) => {
              const isSelected = draftFeeStatus === option.value;
              return (
                <Chip
                  key={option.value}
                  tone={option.tone}
                  active={isSelected}
                  onClick={() =>
                    setDraftFeeStatus(isSelected ? null : option.value)
                  }
                  className={
                    option.tone === "default" ? "border-outline" : undefined
                  }
                >
                  {option.label}
                </Chip>
              );
            })}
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
                className="border-outline"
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
