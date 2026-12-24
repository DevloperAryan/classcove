"use client";

import * as React from "react";
import Link from "next/link";
import { UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { FormSheet } from "@/components/form-sheet";
import { SearchBar } from "@/components/search-bar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { getInitials } from "@/lib/format";
import type { BatchMembership, StudentRecord } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

export interface AddStudentSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  batchId: string;
  batchName: string;
  students: readonly StudentRecord[];
  memberships: readonly BatchMembership[];
  onAddStudents: (studentIds: readonly string[]) => number;
}

/**
 * Responsive sheet/dialog for enrolling existing workspace students into a batch.
 */
export function AddStudentSheet({
  open,
  onOpenChange,
  batchId,
  batchName,
  students,
  memberships,
  onAddStudents,
}: AddStudentSheetProps) {
  const [query, setQuery] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setQuery("");
      setSelectedIds([]);
    }
    onOpenChange(nextOpen);
  };

  const activeIds = React.useMemo(
    () =>
      new Set(
        memberships
          .filter((m) => m.batchId === batchId && m.status === "active")
          .map((m) => m.studentId)
      ),
    [batchId, memberships]
  );

  const pastIds = React.useMemo(
    () =>
      new Set(
        memberships
          .filter((m) => m.batchId === batchId && m.status === "past")
          .map((m) => m.studentId)
      ),
    [batchId, memberships]
  );

  const availableStudents = React.useMemo(
    () => students.filter((student) => !activeIds.has(student.id)),
    [activeIds, students]
  );

  const filteredStudents = React.useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return availableStudents;

    return availableStudents.filter(
      (student) =>
        student.name.toLowerCase().includes(normalized) ||
        student.studentCode.toLowerCase().includes(normalized) ||
        student.phone.toLowerCase().includes(normalized)
    );
  }, [availableStudents, query]);

  const toggleStudent = (studentId: string) => {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleAdd = () => {
    if (selectedIds.length === 0) return;
    const count = onAddStudents(selectedIds);
    toast.success(
      count === 1
        ? `Added 1 student to ${batchName}`
        : `Added ${count} students to ${batchName}`
    );
    handleOpenChange(false);
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={handleOpenChange}
      size="md"
      title="Add Students"
      description={`Select existing students to enroll in ${batchName}.`}
      footer={
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/tutor/students/new"
            prefetch={true}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "w-full sm:w-auto"
            )}
          >
            <UserPlus className="size-4" aria-hidden="true" />
            <span>New Student</span>
          </Link>

          <Button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleAdd}
            className="w-full sm:w-auto"
          >
            {selectedIds.length === 0
              ? "Add Selected"
              : selectedIds.length === 1
                ? "Add 1 Student"
                : `Add ${selectedIds.length} Students`}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {availableStudents.length === 0 ? (
          <EmptyState
            icon={<Users className="size-6" />}
            tone="mint"
            title="All students are enrolled"
            description="Every student in your directory is already active in this batch."
            className="border-none py-8 shadow-none"
          />
        ) : (
          <>
            <SearchBar
              value={query}
              onValueChange={setQuery}
              placeholder="Search name, ID, or phone..."
              ariaLabel="Search students to add"
            />

            {filteredStudents.length === 0 ? (
              <EmptyState
                icon={<Users className="size-6" />}
                tone="subtle"
                title="No matching students"
                description="Try another name, student ID, or phone number."
                action={{
                  label: "Clear search",
                  onClick: () => setQuery(""),
                }}
                className="border-none py-8 shadow-none"
              />
            ) : (
              <ul className="flex flex-col gap-2">
                {filteredStudents.map((student) => {
                  const checked = selectedIds.includes(student.id);
                  const isPastMember = pastIds.has(student.id);
                  const checkboxId = `add-stu-${student.id}`;

                  return (
                    <li key={student.id}>
                      <label
                        htmlFor={checkboxId}
                        className={cn(
                          "flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 transition-colors duration-[var(--duration-state-change)] ease-state-change",
                          checked
                            ? "border-primary bg-surface-subtle/70"
                            : "border-outline/70 bg-surface hover:bg-surface-subtle/40"
                        )}
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={checked}
                          onCheckedChange={() => toggleStudent(student.id)}
                        />

                        <Avatar size="default" className="shrink-0">
                          {student.avatarUrl && (
                            <AvatarImage src={student.avatarUrl} alt="" />
                          )}
                          <AvatarFallback>
                            {getInitials(student.name)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-label-lg text-on-surface">
                              {student.name}
                            </p>
                            {isPastMember && (
                              <Chip variant="batch" tone="subtle">
                                Past member
                              </Chip>
                            )}
                          </div>
                          <p className="truncate text-label-sm text-on-surface-muted tabular-nums">
                            {`${student.studentCode} · ${student.phone}`}
                          </p>
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </FormSheet>
  );
}
