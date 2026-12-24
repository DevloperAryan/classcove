"use client";

import * as React from "react";
import { formatTimeRange, type WeekdayShort } from "@/lib/format";
import {
  COACHING_IDENTITY,
  SAMPLE_BATCHES,
  SAMPLE_FEE_PAYMENTS,
  SAMPLE_FEE_RECORDS,
  SAMPLE_MEMBERSHIPS,
  SAMPLE_STUDENTS,
  SAMPLE_TEST_MARKS,
  SAMPLE_TESTS,
  createBatchIdFromCode,
  getBatchTone,
  sortWeekdays,
  type BatchMembership,
  type BatchRecord,
  type CoachingIdentity,
  type FeePaymentRecord,
  type FeeRecord,
  type StudentRecord,
  type TestMarkRecord,
  type TestRecord,
} from "@/lib/sample-data";

export interface BatchWriteInput {
  name: string;
  code: string;
  subjects: readonly string[];
  days: readonly WeekdayShort[];
  startTime: string;
  endTime: string;
}

export interface BatchesDemoContextValue {
  identity: CoachingIdentity;
  batches: readonly BatchRecord[];
  memberships: readonly BatchMembership[];
  students: readonly StudentRecord[];
  tests: readonly TestRecord[];
  testMarks: readonly TestMarkRecord[];
  feeRecords: readonly FeeRecord[];
  feePayments: readonly FeePaymentRecord[];
  createBatch: (input: BatchWriteInput) => BatchRecord;
  updateBatch: (batchId: string, input: BatchWriteInput) => BatchRecord | null;
  addStudentsToBatch: (batchId: string, studentIds: readonly string[]) => number;
  removeStudentFromBatch: (batchId: string, studentId: string) => StudentRecord | null;
}

const BatchesDemoContext = React.createContext<BatchesDemoContextValue | null>(
  null
);

/**
 * In-memory UI-only store shared across `/tutor/batches*` routes so create, edit,
 * and roster actions stay in sync without Supabase.
 */
export function BatchesDemoProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [batches, setBatches] = React.useState<readonly BatchRecord[]>(
    SAMPLE_BATCHES
  );
  const [memberships, setMemberships] = React.useState<
    readonly BatchMembership[]
  >(SAMPLE_MEMBERSHIPS);

  const createBatch = React.useCallback(
    (input: BatchWriteInput): BatchRecord => {
      const id = createBatchIdFromCode(
        input.code,
        batches.map((b) => b.id)
      );
      const sortedDays = sortWeekdays(input.days);
      const nextBatch: BatchRecord = {
        id,
        code: input.code,
        name: input.name,
        subjects: [...input.subjects],
        days: sortedDays,
        startTime: input.startTime,
        endTime: input.endTime,
        timing: formatTimeRange(input.startTime, input.endTime),
        tone: getBatchTone(id),
        isActive: true,
      };
      setBatches((prev) => [nextBatch, ...prev]);
      return nextBatch;
    },
    [batches]
  );

  const updateBatch = React.useCallback(
    (batchId: string, input: BatchWriteInput): BatchRecord | null => {
      let updated: BatchRecord | null = null;
      const sortedDays = sortWeekdays(input.days);

      setBatches((prev) =>
        prev.map((batch) => {
          if (batch.id !== batchId) return batch;
          updated = {
            ...batch,
            code: input.code,
            name: input.name,
            subjects: [...input.subjects],
            days: sortedDays,
            startTime: input.startTime,
            endTime: input.endTime,
            timing: formatTimeRange(input.startTime, input.endTime),
            tone: getBatchTone(batch.id),
          };
          return updated;
        })
      );

      return updated;
    },
    []
  );

  const addStudentsToBatch = React.useCallback(
    (batchId: string, studentIds: readonly string[]): number => {
      if (studentIds.length === 0) return 0;
      const toAdd = new Set(studentIds);
      let addedCount = 0;

      setMemberships((prev) => {
        const next = [...prev];
        const joinedAt = new Date().toISOString().slice(0, 10);

        for (const studentId of toAdd) {
          const existingIndex = next.findIndex(
            (m) => m.batchId === batchId && m.studentId === studentId
          );

          if (existingIndex >= 0) {
            if (next[existingIndex].status !== "active") {
              next[existingIndex] = {
                batchId,
                studentId,
                status: "active",
                joinedAt,
              };
              addedCount += 1;
            }
          } else {
            next.push({
              batchId,
              studentId,
              status: "active",
              joinedAt,
            });
            addedCount += 1;
          }
        }

        return next;
      });

      return addedCount;
    },
    []
  );

  const removeStudentFromBatch = React.useCallback(
    (batchId: string, studentId: string): StudentRecord | null => {
      const student = SAMPLE_STUDENTS.find((s) => s.id === studentId) ?? null;
      const leftAt = new Date().toISOString().slice(0, 10);

      setMemberships((prev) =>
        prev.map((m) =>
          m.batchId === batchId && m.studentId === studentId && m.status === "active"
            ? { ...m, status: "past", leftAt }
            : m
        )
      );

      return student;
    },
    []
  );

  const value = React.useMemo<BatchesDemoContextValue>(
    () => ({
      identity: COACHING_IDENTITY,
      batches,
      memberships,
      students: SAMPLE_STUDENTS,
      tests: SAMPLE_TESTS,
      testMarks: SAMPLE_TEST_MARKS,
      feeRecords: SAMPLE_FEE_RECORDS,
      feePayments: SAMPLE_FEE_PAYMENTS,
      createBatch,
      updateBatch,
      addStudentsToBatch,
      removeStudentFromBatch,
    }),
    [
      batches,
      memberships,
      createBatch,
      updateBatch,
      addStudentsToBatch,
      removeStudentFromBatch,
    ]
  );

  return (
    <BatchesDemoContext.Provider value={value}>
      {children}
    </BatchesDemoContext.Provider>
  );
}

export function useBatchesDemo() {
  const ctx = React.useContext(BatchesDemoContext);
  if (!ctx) {
    throw new Error("useBatchesDemo must be used within BatchesDemoProvider.");
  }
  return ctx;
}
