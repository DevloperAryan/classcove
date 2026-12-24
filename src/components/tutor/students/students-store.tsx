"use client";

import * as React from "react";
import { normalizeIndianPhone } from "@/lib/schemas/auth";
import {
  createNextStudentCode,
  createNextStudentId,
  formatIndianPhoneDisplay,
  generateSamplePassword,
} from "@/lib/schemas/student";
import {
  COACHING_IDENTITY,
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_BATCHES,
  SAMPLE_FEE_PAYMENTS,
  SAMPLE_FEE_RECORDS,
  SAMPLE_MEMBERSHIPS,
  SAMPLE_STUDENTS,
  SAMPLE_TEST_MARKS,
  SAMPLE_TESTS,
  type AnnouncementRecord,
  type BatchMembership,
  type BatchRecord,
  type CoachingIdentity,
  type FeePaymentRecord,
  type FeeRecord,
  type StudentRecord,
  type TestMarkRecord,
  type TestRecord,
} from "@/lib/sample-data";

export interface StudentWriteInput {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  avatarUrl?: string;
  batchIds: readonly string[];
}

export interface AddStudentResult {
  student: StudentRecord;
  /** Temporary preview password returned once to the caller; never stored in state. */
  generatedPassword: string;
  assignedBatches: readonly BatchRecord[];
}

export interface StudentsDemoContextValue {
  identity: CoachingIdentity;
  batches: readonly BatchRecord[];
  students: readonly StudentRecord[];
  memberships: readonly BatchMembership[];
  tests: readonly TestRecord[];
  testMarks: readonly TestMarkRecord[];
  feeRecords: readonly FeeRecord[];
  feePayments: readonly FeePaymentRecord[];
  announcements: readonly AnnouncementRecord[];
  nextStudentCode: string;
  findStudentByPhone: (
    phone: string,
    excludeStudentId?: string
  ) => StudentRecord | null;
  addStudent: (input: StudentWriteInput) => AddStudentResult;
  updateStudent: (
    studentId: string,
    input: StudentWriteInput
  ) => StudentRecord | null;
}

const StudentsDemoContext = React.createContext<StudentsDemoContextValue | null>(
  null
);

/**
 * In-memory UI-only store shared across `/tutor/students*` routes so adding and
 * editing students stays synchronized during navigation without Supabase.
 */
export function StudentsDemoProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [students, setStudents] = React.useState<readonly StudentRecord[]>(
    SAMPLE_STUDENTS
  );
  const [memberships, setMemberships] = React.useState<
    readonly BatchMembership[]
  >(SAMPLE_MEMBERSHIPS);

  const nextStudentCode = React.useMemo(
    () => createNextStudentCode(students.map((s) => s.studentCode)),
    [students]
  );

  const findStudentByPhone = React.useCallback(
    (phone: string, excludeStudentId?: string): StudentRecord | null => {
      const normalized = normalizeIndianPhone(phone);
      if (normalized.length !== 10) return null;

      return (
        students.find(
          (student) =>
            student.id !== excludeStudentId &&
            normalizeIndianPhone(student.phone) === normalized
        ) ?? null
      );
    },
    [students]
  );

  const addStudent = React.useCallback(
    (input: StudentWriteInput): AddStudentResult => {
      const id = createNextStudentId(students.map((s) => s.id));
      const studentCode = createNextStudentCode(
        students.map((s) => s.studentCode)
      );
      const joinedAt = new Date().toISOString().slice(0, 10);
      const uniqueBatchIds = [...new Set(input.batchIds)];

      const student: StudentRecord = {
        id,
        studentCode,
        name: input.name.trim(),
        phone: formatIndianPhoneDisplay(input.phone),
        email: input.email?.trim() || undefined,
        address: input.address?.trim() || undefined,
        avatarUrl: input.avatarUrl || undefined,
        joinedAt,
      };

      const newMemberships: BatchMembership[] = uniqueBatchIds.map((batchId) => ({
        batchId,
        studentId: id,
        status: "active",
        joinedAt,
      }));

      setStudents((prev) => [student, ...prev]);
      setMemberships((prev) => [...prev, ...newMemberships]);

      const assignedBatches = SAMPLE_BATCHES.filter((batch) =>
        uniqueBatchIds.includes(batch.id)
      );

      // Generated password is returned once and intentionally NOT saved to state.
      return {
        student,
        generatedPassword: generateSamplePassword(),
        assignedBatches,
      };
    },
    [students]
  );

  const updateStudent = React.useCallback(
    (studentId: string, input: StudentWriteInput): StudentRecord | null => {
      let updated: StudentRecord | null = null;
      const today = new Date().toISOString().slice(0, 10);
      const selectedBatchIds = new Set(input.batchIds);

      setStudents((prev) =>
        prev.map((student) => {
          if (student.id !== studentId) return student;
          updated = {
            ...student,
            name: input.name.trim(),
            phone: formatIndianPhoneDisplay(input.phone),
            email: input.email?.trim() || undefined,
            address: input.address?.trim() || undefined,
            avatarUrl: input.avatarUrl || undefined,
          };
          return updated;
        })
      );

      // Preserve removed batches as past memberships instead of deleting history.
      setMemberships((prev) => {
        const next: BatchMembership[] = [];
        const handledBatchIds = new Set<string>();

        for (const membership of prev) {
          if (membership.studentId !== studentId) {
            next.push(membership);
            continue;
          }

          handledBatchIds.add(membership.batchId);
          if (selectedBatchIds.has(membership.batchId)) {
            next.push({
              ...membership,
              status: "active",
              leftAt: undefined,
            });
          } else if (membership.status === "active") {
            next.push({
              ...membership,
              status: "past",
              leftAt: today,
            });
          } else {
            next.push(membership);
          }
        }

        for (const batchId of selectedBatchIds) {
          if (!handledBatchIds.has(batchId)) {
            next.push({
              batchId,
              studentId,
              status: "active",
              joinedAt: today,
            });
          }
        }

        return next;
      });

      return updated;
    },
    []
  );

  const value = React.useMemo<StudentsDemoContextValue>(
    () => ({
      identity: COACHING_IDENTITY,
      batches: SAMPLE_BATCHES,
      students,
      memberships,
      tests: SAMPLE_TESTS,
      testMarks: SAMPLE_TEST_MARKS,
      feeRecords: SAMPLE_FEE_RECORDS,
      feePayments: SAMPLE_FEE_PAYMENTS,
      announcements: SAMPLE_ANNOUNCEMENTS,
      nextStudentCode,
      findStudentByPhone,
      addStudent,
      updateStudent,
    }),
    [
      students,
      memberships,
      nextStudentCode,
      findStudentByPhone,
      addStudent,
      updateStudent,
    ]
  );

  return (
    <StudentsDemoContext.Provider value={value}>
      {children}
    </StudentsDemoContext.Provider>
  );
}

export function useStudentsDemo() {
  const ctx = React.useContext(StudentsDemoContext);
  if (!ctx) {
    throw new Error("useStudentsDemo must be used within StudentsDemoProvider.");
  }
  return ctx;
}
