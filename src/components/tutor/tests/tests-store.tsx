"use client";

import * as React from "react";
import {
  COACHING_IDENTITY,
  SAMPLE_BATCHES,
  SAMPLE_MEMBERSHIPS,
  SAMPLE_STUDENTS,
  SAMPLE_TEST_MARKS,
  SAMPLE_TESTS,
  getBatchTone,
  type BatchMembership,
  type BatchRecord,
  type CoachingIdentity,
  type StudentRecord,
  type TestMarkRecord,
  type TestRecord,
} from "@/lib/sample-data";
import { createNextTestId, createShortTestTitle } from "@/lib/schemas/test";

export interface CreateTestInput {
  name: string;
  subject: string;
  batchId: string;
  maxMarks: number;
  date: string;
  topic?: string;
}

export interface SaveTestMarkEntry {
  studentId: string;
  marksObtained: number | null;
  isAbsent: boolean;
  remarks?: string;
}

export interface TestsDemoContextValue {
  identity: CoachingIdentity;
  batches: readonly BatchRecord[];
  memberships: readonly BatchMembership[];
  students: readonly StudentRecord[];
  tests: readonly TestRecord[];
  testMarks: readonly TestMarkRecord[];
  createTest: (input: CreateTestInput) => TestRecord;
  saveTestMarks: (
    testId: string,
    entries: readonly SaveTestMarkEntry[]
  ) => void;
}

const TestsDemoContext = React.createContext<TestsDemoContextValue | null>(
  null
);

/**
 * In-memory UI-only store shared across `/tutor/tests*` routes so creating
 * tests and saving marks stay synchronized during navigation without Supabase.
 */
export function TestsDemoProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tests, setTests] = React.useState<readonly TestRecord[]>(SAMPLE_TESTS);
  const [testMarks, setTestMarks] =
    React.useState<readonly TestMarkRecord[]>(SAMPLE_TEST_MARKS);

  const createTest = React.useCallback(
    (input: CreateTestInput): TestRecord => {
      const id = createNextTestId(
        input.name,
        tests.map((test) => test.id)
      );
      const nextTest: TestRecord = {
        id,
        name: input.name.trim(),
        shortTitle: createShortTestTitle(input.name),
        subject: input.subject.trim(),
        batchId: input.batchId,
        maxMarks: input.maxMarks,
        date: input.date,
        topic: input.topic?.trim() || undefined,
        tone: getBatchTone(input.batchId),
      };
      setTests((prev) => [nextTest, ...prev]);
      return nextTest;
    },
    [tests]
  );

  const saveTestMarks = React.useCallback(
    (testId: string, entries: readonly SaveTestMarkEntry[]) => {
      const updatedStudentIds = new Set(entries.map((entry) => entry.studentId));

      setTestMarks((prev) => {
        const untouched = prev.filter(
          (mark) =>
            mark.testId !== testId || !updatedStudentIds.has(mark.studentId)
        );

        const nextForTest: TestMarkRecord[] = [];
        for (const entry of entries) {
          const cleanRemarks = entry.remarks?.trim() || undefined;
          if (entry.isAbsent) {
            nextForTest.push({
              testId,
              studentId: entry.studentId,
              marksObtained: null,
              isAbsent: true,
              remarks: cleanRemarks,
            });
          } else if (entry.marksObtained !== null || cleanRemarks) {
            nextForTest.push({
              testId,
              studentId: entry.studentId,
              marksObtained: entry.marksObtained,
              isAbsent: false,
              remarks: cleanRemarks,
            });
          }
        }

        return [...untouched, ...nextForTest];
      });
    },
    []
  );

  const value = React.useMemo<TestsDemoContextValue>(
    () => ({
      identity: COACHING_IDENTITY,
      batches: SAMPLE_BATCHES,
      memberships: SAMPLE_MEMBERSHIPS,
      students: SAMPLE_STUDENTS,
      tests,
      testMarks,
      createTest,
      saveTestMarks,
    }),
    [tests, testMarks, createTest, saveTestMarks]
  );

  return (
    <TestsDemoContext.Provider value={value}>
      {children}
    </TestsDemoContext.Provider>
  );
}

export function useTestsDemo() {
  const ctx = React.useContext(TestsDemoContext);
  if (!ctx) {
    throw new Error("useTestsDemo must be used within TestsDemoProvider.");
  }
  return ctx;
}
