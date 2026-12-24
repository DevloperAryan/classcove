import type { PastelTone } from "@/components/card";
import type { FeeStatus } from "@/components/status-pill";
import {
  computeFeeSummary,
  computeTestResults,
  type ComputedFeeSummary,
} from "@/lib/calculations";
import { getInitials } from "@/lib/format";
import { normalizeIndianPhone } from "@/lib/schemas/auth";
import {
  getActiveBatchStudents,
  getBatchTone,
  type AnnouncementRecord,
  type BatchMembership,
  type BatchRecord,
  type FeePaymentRecord,
  type FeeRecord,
  type StudentRecord,
  type TestMarkRecord,
  type TestRecord,
} from "@/lib/sample-data";

export interface StudentBatchMembershipItem {
  batch: BatchRecord;
  membership: BatchMembership;
  tone: PastelTone;
}

export interface StudentFeeRecordDetail {
  record: FeeRecord;
  batchCode: string;
  batchName: string;
  batchTone: PastelTone | "subtle";
  summary: ComputedFeeSummary;
}

export interface StudentPaymentHistoryItem {
  payment: FeePaymentRecord;
  feeTitle: string;
  batchCode: string;
  batchName: string;
}

export interface StudentOverallFeeSummary {
  status: FeeStatus;
  totalAmount: number | null;
  paidTotal: number;
  pendingAmount: number;
  nextDueDate: string | null;
  lastPaymentDate: string | null;
  validPaymentCount: number;
  voidedPaymentCount: number;
  primaryFeeId: string | null;
  records: readonly StudentFeeRecordDetail[];
  payments: readonly StudentPaymentHistoryItem[];
}

export interface StudentDirectoryRow {
  student: StudentRecord;
  initials: string;
  normalizedPhone: string;
  currentBatches: readonly StudentBatchMembershipItem[];
  pastBatchCount: number;
  feeSummary: StudentOverallFeeSummary;
}

export interface StudentTestHistoryItem {
  test: TestRecord;
  batchCode: string;
  batchName: string;
  batchTone: PastelTone | "subtle";
  marksObtained: number | null;
  maxMarks: number;
  percentage: number | null;
  rank: number | null;
  totalRanked: number;
  isAbsent: boolean;
  isPending: boolean;
  remarks?: string;
  href: string;
}

export interface StudentPerformanceStats {
  attemptedCount: number;
  absentCount: number;
  pendingCount: number;
  averagePct: number | null;
  highestPct: number | null;
  lowestPct: number | null;
}

export interface StudentAnnouncementItem {
  announcement: AnnouncementRecord;
  audienceLabel: string;
  audienceTone: PastelTone | "subtle";
}

/**
 * Splits a student's batch memberships into current (active) and past batches
 * with deterministic pastel tones derived from each batch ID.
 */
export function getStudentBatches(
  studentId: string,
  batches: readonly BatchRecord[],
  memberships: readonly BatchMembership[]
): {
  current: StudentBatchMembershipItem[];
  past: StudentBatchMembershipItem[];
} {
  const batchById = new Map(batches.map((b) => [b.id, b]));
  const current: StudentBatchMembershipItem[] = [];
  const past: StudentBatchMembershipItem[] = [];

  for (const membership of memberships) {
    if (membership.studentId !== studentId) continue;
    const batch = batchById.get(membership.batchId);
    if (!batch) continue;

    const item: StudentBatchMembershipItem = {
      batch,
      membership,
      tone: getBatchTone(batch.id),
    };

    if (membership.status === "active") {
      current.push(item);
    } else {
      past.push(item);
    }
  }

  current.sort((a, b) => a.batch.code.localeCompare(b.batch.code));
  past.sort((a, b) =>
    (b.membership.leftAt ?? b.membership.joinedAt).localeCompare(
      a.membership.leftAt ?? a.membership.joinedAt
    )
  );

  return { current, past };
}

/**
 * Aggregates fee records and payment history for one student without hiding voided entries.
 */
export function getStudentOverallFeeSummary(
  studentId: string,
  feeRecords: readonly FeeRecord[],
  feePayments: readonly FeePaymentRecord[],
  batches: readonly BatchRecord[]
): StudentOverallFeeSummary {
  const batchById = new Map(batches.map((b) => [b.id, b]));
  const studentRecords = feeRecords.filter((r) => r.studentId === studentId);

  if (studentRecords.length === 0) {
    return {
      status: "unset",
      totalAmount: null,
      paidTotal: 0,
      pendingAmount: 0,
      nextDueDate: null,
      lastPaymentDate: null,
      validPaymentCount: 0,
      voidedPaymentCount: 0,
      primaryFeeId: null,
      records: [],
      payments: [],
    };
  }

  const recordDetails: StudentFeeRecordDetail[] = studentRecords.map((record) => {
    const batch = batchById.get(record.batchId);
    return {
      record,
      batchCode: batch?.code ?? "",
      batchName: batch?.name ?? "Batch",
      batchTone: batch ? getBatchTone(batch.id) : "subtle",
      summary: computeFeeSummary(record, feePayments),
    };
  });

  const recordById = new Map(recordDetails.map((d) => [d.record.id, d]));

  const payments: StudentPaymentHistoryItem[] = feePayments
    .filter((payment) => recordById.has(payment.feeRecordId))
    .map((payment) => {
      const detail = recordById.get(payment.feeRecordId);
      return {
        payment,
        feeTitle: detail?.record.title ?? "Tuition Fee",
        batchCode: detail?.batchCode ?? "",
        batchName: detail?.batchName ?? "Batch",
      };
    })
    .sort((a, b) => b.payment.paidAt.localeCompare(a.payment.paidAt));

  const validPaymentCount = recordDetails.reduce(
    (sum, item) => sum + item.summary.validPaymentCount,
    0
  );
  const voidedPaymentCount = recordDetails.reduce(
    (sum, item) => sum + item.summary.voidedPaymentCount,
    0
  );
  const paidTotalAll = recordDetails.reduce(
    (sum, item) => sum + item.summary.paidTotal,
    0
  );
  const lastPaymentDate =
    recordDetails
      .map((item) => item.summary.lastPaymentDate)
      .filter((d): d is string => Boolean(d))
      .sort((a, b) => b.localeCompare(a))[0] ?? null;

  const configured = recordDetails.filter(
    (item) => item.summary.totalAmount !== null
  );

  if (configured.length === 0) {
    return {
      status: "unset",
      totalAmount: null,
      paidTotal: paidTotalAll,
      pendingAmount: 0,
      nextDueDate: null,
      lastPaymentDate,
      validPaymentCount,
      voidedPaymentCount,
      primaryFeeId: recordDetails[0]?.record.id ?? null,
      records: recordDetails,
      payments,
    };
  }

  const totalAmount = configured.reduce(
    (sum, item) => sum + (item.summary.totalAmount ?? 0),
    0
  );
  const paidTotal = configured.reduce(
    (sum, item) => sum + item.summary.paidTotal,
    0
  );
  const pendingAmount = configured.reduce(
    (sum, item) => sum + item.summary.pendingAmount,
    0
  );

  const status: FeeStatus =
    pendingAmount === 0
      ? "paid"
      : paidTotal === 0
        ? "unpaid"
        : "partial";

  const unpaidDueDates = configured
    .filter((item) => item.summary.pendingAmount > 0 && item.record.dueDate)
    .map((item) => item.record.dueDate as string)
    .sort((a, b) => a.localeCompare(b));
  const anyDueDates = configured
    .filter((item) => item.record.dueDate)
    .map((item) => item.record.dueDate as string)
    .sort((a, b) => a.localeCompare(b));

  const primaryPendingRecord = configured.find(
    (item) => item.summary.pendingAmount > 0
  );

  return {
    status,
    totalAmount,
    paidTotal,
    pendingAmount,
    nextDueDate: unpaidDueDates[0] ?? anyDueDates[0] ?? null,
    lastPaymentDate,
    validPaymentCount,
    voidedPaymentCount,
    primaryFeeId:
      primaryPendingRecord?.record.id ??
      configured[0]?.record.id ??
      recordDetails[0]?.record.id ??
      null,
    records: recordDetails,
    payments,
  };
}

/**
 * Builds deduplicated directory rows (one row per student ID even across multiple batches).
 */
export function getStudentDirectoryRows(
  students: readonly StudentRecord[],
  batches: readonly BatchRecord[],
  memberships: readonly BatchMembership[],
  feeRecords: readonly FeeRecord[],
  feePayments: readonly FeePaymentRecord[]
): StudentDirectoryRow[] {
  const seen = new Set<string>();
  const rows: StudentDirectoryRow[] = [];

  for (const student of students) {
    if (seen.has(student.id)) continue;
    seen.add(student.id);

    const { current, past } = getStudentBatches(student.id, batches, memberships);
    const feeSummary = getStudentOverallFeeSummary(
      student.id,
      feeRecords,
      feePayments,
      batches
    );

    rows.push({
      student,
      initials: getInitials(student.name),
      normalizedPhone: normalizeIndianPhone(student.phone),
      currentBatches: current,
      pastBatchCount: past.length,
      feeSummary,
    });
  }

  return rows;
}

/**
 * Returns test history and performance stats for a student with competition ranks (1, 2, 2, 4).
 */
export function getStudentTestHistory(
  studentId: string,
  tests: readonly TestRecord[],
  testMarks: readonly TestMarkRecord[],
  batches: readonly BatchRecord[],
  memberships: readonly BatchMembership[],
  students: readonly StudentRecord[]
): {
  rows: StudentTestHistoryItem[];
  stats: StudentPerformanceStats;
} {
  const batchById = new Map(batches.map((b) => [b.id, b]));
  const activeBatchJoinDate = new Map(
    memberships
      .filter((m) => m.studentId === studentId && m.status === "active")
      .map((m) => [m.batchId, m.joinedAt])
  );
  const markedTestIds = new Set(
    testMarks.filter((m) => m.studentId === studentId).map((m) => m.testId)
  );

  // Include graded/marked tests and tests scheduled on or after the student joined the batch.
  const relevantTests = tests
    .filter((test) => {
      if (markedTestIds.has(test.id)) return true;
      const joinedAt = activeBatchJoinDate.get(test.batchId);
      return Boolean(joinedAt && test.date >= joinedAt);
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const rows: StudentTestHistoryItem[] = [];

  for (const test of relevantTests) {
    const batch = batchById.get(test.batchId);
    const activeBatchStudents = getActiveBatchStudents(
      test.batchId,
      memberships,
      students
    );

    // Ensure a student who has marks in a past batch still participates in ranking lookup
    const studentRef = students.find((s) => s.id === studentId);
    const participants =
      studentRef && !activeBatchStudents.some((s) => s.id === studentId)
        ? [...activeBatchStudents, studentRef]
        : activeBatchStudents;

    const results = computeTestResults(test, testMarks, participants);
    const row = results.find((r) => r.studentId === studentId);
    const totalRanked = results.filter((r) => r.rank !== null).length;

    const isAbsent = Boolean(row?.isAbsent);
    const isPending = !isAbsent && (row?.marksObtained ?? null) === null;

    rows.push({
      test,
      batchCode: batch?.code ?? "",
      batchName: batch?.name ?? "Batch",
      batchTone: batch ? getBatchTone(batch.id) : "subtle",
      marksObtained: row?.marksObtained ?? null,
      maxMarks: test.maxMarks,
      percentage: row?.percentage ?? null,
      rank: row?.rank ?? null,
      totalRanked,
      isAbsent,
      isPending,
      remarks: row?.remarks,
      href: `/tutor/tests/${test.id}`,
    });
  }

  const graded = rows.filter(
    (item): item is StudentTestHistoryItem & { percentage: number } =>
      !item.isAbsent && !item.isPending && item.percentage !== null
  );

  const averagePct =
    graded.length > 0
      ? Math.round(
          graded.reduce((sum, item) => sum + item.percentage, 0) / graded.length
        )
      : null;
  const highestPct =
    graded.length > 0
      ? Math.max(...graded.map((item) => item.percentage))
      : null;
  const lowestPct =
    graded.length > 0
      ? Math.min(...graded.map((item) => item.percentage))
      : null;

  return {
    rows,
    stats: {
      attemptedCount: graded.length,
      absentCount: rows.filter((item) => item.isAbsent).length,
      pendingCount: rows.filter((item) => item.isPending).length,
      averagePct,
      highestPct,
      lowestPct,
    },
  };
}

/**
 * Returns announcements visible to a student (`all` or any of their current active batches).
 */
export function getStudentAnnouncements(
  studentId: string,
  announcements: readonly AnnouncementRecord[],
  batches: readonly BatchRecord[],
  memberships: readonly BatchMembership[]
): StudentAnnouncementItem[] {
  const batchById = new Map(batches.map((b) => [b.id, b]));
  const activeBatchIds = new Set(
    memberships
      .filter((m) => m.studentId === studentId && m.status === "active")
      .map((m) => m.batchId)
  );

  return [...announcements]
    .filter((announcement) => {
      if (announcement.audience.type === "all") return true;
      return activeBatchIds.has(announcement.audience.batchId);
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((announcement) => {
      if (announcement.audience.type === "all") {
        return {
          announcement,
          audienceLabel: "All Batches",
          audienceTone: "lavender" as const,
        };
      }
      const batch = batchById.get(announcement.audience.batchId);
      return {
        announcement,
        audienceLabel: batch?.code ?? batch?.name ?? "Batch",
        audienceTone: batch ? getBatchTone(batch.id) : "subtle",
      };
    });
}
