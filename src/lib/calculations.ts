import type { FeeStatus } from "@/components/status-pill";

export interface CalculableTest {
  id: string;
  maxMarks: number;
}

export interface CalculableTestMark {
  testId: string;
  studentId: string;
  marksObtained: number | null;
  isAbsent: boolean;
  remarks?: string;
}

export interface CalculableStudentRef {
  id: string;
  name: string;
}

export interface ComputedTestResultRow {
  studentId: string;
  studentName: string;
  marksObtained: number | null;
  isAbsent: boolean;
  percentage: number | null;
  /** Competition rank within the batch using ties as 1, 2, 2, 4. Null when absent or ungraded. */
  rank: number | null;
  remarks?: string;
}

export interface ComputedTestSummary {
  totalStudents: number;
  gradedCount: number;
  absentCount: number;
  pendingCount: number;
  classAveragePct: number | null;
  highestPct: number | null;
  lowestPct: number | null;
  topScorer: {
    studentId: string;
    studentName: string;
    marksObtained: number;
    percentage: number;
  } | null;
  statusLabel: "Graded" | "In Progress" | "Upcoming";
}

export interface CalculableFeeRecord {
  id: string;
  totalAmount: number | null;
  dueDate: string | null;
}

export interface CalculableFeePayment {
  id: string;
  feeRecordId: string;
  amount: number;
  paidAt: string;
  voidedAt?: string;
}

export interface ComputedFeeSummary {
  totalAmount: number | null;
  paidTotal: number;
  pendingAmount: number;
  lastPaymentDate: string | null;
  validPaymentCount: number;
  voidedPaymentCount: number;
  status: FeeStatus;
}

/**
 * Calculates rounded percentage (0–100) from obtained and maximum marks.
 */
export function computePercentage(
  marksObtained: number,
  maxMarks: number
): number {
  if (maxMarks <= 0) return 0;
  return Math.round((marksObtained / maxMarks) * 100);
}

/**
 * Computes per-student test results with competition ranking (1, 2, 2, 4) within a batch.
 */
export function computeTestResults(
  test: CalculableTest,
  marks: readonly CalculableTestMark[],
  batchStudents: readonly CalculableStudentRef[]
): ComputedTestResultRow[] {
  const markByStudent = new Map<string, CalculableTestMark>();
  for (const mark of marks) {
    if (mark.testId === test.id) {
      markByStudent.set(mark.studentId, mark);
    }
  }

  const rows: ComputedTestResultRow[] = batchStudents.map((student) => {
    const mark = markByStudent.get(student.id);
    if (!mark) {
      return {
        studentId: student.id,
        studentName: student.name,
        marksObtained: null,
        isAbsent: false,
        percentage: null,
        rank: null,
      };
    }

    if (mark.isAbsent || mark.marksObtained === null) {
      return {
        studentId: student.id,
        studentName: student.name,
        marksObtained: null,
        isAbsent: mark.isAbsent,
        percentage: null,
        rank: null,
        remarks: mark.remarks,
      };
    }

    return {
      studentId: student.id,
      studentName: student.name,
      marksObtained: mark.marksObtained,
      isAbsent: false,
      percentage: computePercentage(mark.marksObtained, test.maxMarks),
      rank: null,
      remarks: mark.remarks,
    };
  });

  // Sort present, graded rows descending to assign competition ranks (1, 2, 2, 4)
  const gradedRows = rows
    .filter((row): row is ComputedTestResultRow & { marksObtained: number } =>
      !row.isAbsent && row.marksObtained !== null
    )
    .sort((a, b) => b.marksObtained - a.marksObtained);

  let previousMarks: number | null = null;
  let currentRank = 0;

  gradedRows.forEach((row, index) => {
    if (previousMarks === null || row.marksObtained < previousMarks) {
      currentRank = index + 1;
      previousMarks = row.marksObtained;
    }
    row.rank = currentRank;
  });

  return rows;
}

/**
 * Computes summary metrics for a test from its marks and enrolled batch students.
 */
export function computeTestSummary(
  test: CalculableTest,
  marks: readonly CalculableTestMark[],
  batchStudents: readonly CalculableStudentRef[]
): ComputedTestSummary {
  const results = computeTestResults(test, marks, batchStudents);
  const presentGraded = results.filter(
    (row): row is ComputedTestResultRow & { marksObtained: number; percentage: number } =>
      !row.isAbsent && row.marksObtained !== null && row.percentage !== null
  );
  const absentCount = results.filter((row) => row.isAbsent).length;
  const gradedCount = presentGraded.length + absentCount;
  const totalStudents = batchStudents.length;
  const pendingCount = Math.max(0, totalStudents - gradedCount);

  if (presentGraded.length === 0) {
    return {
      totalStudents,
      gradedCount,
      absentCount,
      pendingCount,
      classAveragePct: null,
      highestPct: null,
      lowestPct: null,
      topScorer: null,
      statusLabel: gradedCount === 0 ? "Upcoming" : gradedCount < totalStudents ? "In Progress" : "Graded",
    };
  }

  const totalObtained = presentGraded.reduce((sum, row) => sum + row.marksObtained, 0);
  const classAveragePct =
    test.maxMarks > 0
      ? Math.round((totalObtained / (presentGraded.length * test.maxMarks)) * 100)
      : 0;

  const sorted = [...presentGraded].sort(
    (a, b) => b.marksObtained - a.marksObtained || a.studentName.localeCompare(b.studentName)
  );
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];

  return {
    totalStudents,
    gradedCount,
    absentCount,
    pendingCount,
    classAveragePct,
    highestPct: top.percentage,
    lowestPct: bottom.percentage,
    topScorer: {
      studentId: top.studentId,
      studentName: top.studentName,
      marksObtained: top.marksObtained,
      percentage: top.percentage,
    },
    statusLabel:
      totalStudents > 0 && gradedCount >= totalStudents
        ? "Graded"
        : gradedCount > 0
          ? "In Progress"
          : "Upcoming",
  };
}

/**
 * Computes offline ledger totals and fee status, excluding voided payments (never deleted).
 */
export function computeFeeSummary(
  record: CalculableFeeRecord,
  payments: readonly CalculableFeePayment[]
): ComputedFeeSummary {
  const recordPayments = payments.filter((payment) => payment.feeRecordId === record.id);
  const validPayments = recordPayments.filter((payment) => !payment.voidedAt);
  const voidedPaymentCount = recordPayments.length - validPayments.length;

  const paidTotal = validPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const lastPaymentDate =
    validPayments.length > 0
      ? [...validPayments]
          .sort((a, b) => b.paidAt.localeCompare(a.paidAt))[0]
          .paidAt
      : null;

  if (record.totalAmount === null) {
    return {
      totalAmount: null,
      paidTotal,
      pendingAmount: 0,
      lastPaymentDate,
      validPaymentCount: validPayments.length,
      voidedPaymentCount,
      status: "unset",
    };
  }

  const pendingAmount = Math.max(0, record.totalAmount - paidTotal);
  const status: FeeStatus =
    pendingAmount === 0
      ? "paid"
      : paidTotal === 0
        ? "unpaid"
        : "partial";

  return {
    totalAmount: record.totalAmount,
    paidTotal,
    pendingAmount,
    lastPaymentDate,
    validPaymentCount: validPayments.length,
    voidedPaymentCount,
    status,
  };
}

export interface ComputedFeesTrackerTotals {
  totalDue: number;
  collected: number;
  pending: number;
  collectionPct: number;
  configuredCount: number;
  pendingStudentsCount: number;
  overdueCount: number;
  statusCounts: {
    all: number;
    paid: number;
    partial: number;
    unpaid: number;
    unset: number;
  };
}

/**
 * Returns clamped 0–100 integer payment progress percentage for a fee record.
 */
export function computeFeeProgressPct(
  paidTotal: number,
  totalAmount: number | null
): number {
  if (totalAmount === null || totalAmount <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((paidTotal / totalAmount) * 100)));
}

/**
 * Aggregates Fees Tracker KPI totals, status counts, and overdue count from
 * the shared `computeFeeSummary` helper so Dashboard, Student Profiles, and
 * Fees Tracker stay in exact agreement.
 */
export function computeFeesTrackerTotals(
  records: readonly (CalculableFeeRecord & { studentId?: string })[],
  payments: readonly CalculableFeePayment[],
  referenceDate?: string
): ComputedFeesTrackerTotals {
  let totalDue = 0;
  let collected = 0;
  let pending = 0;
  let configuredCount = 0;
  let overdueCount = 0;

  const statusCounts = {
    all: records.length,
    paid: 0,
    partial: 0,
    unpaid: 0,
    unset: 0,
  };
  const pendingStudentIds = new Set<string>();

  for (const record of records) {
    const summary = computeFeeSummary(record, payments);
    statusCounts[summary.status] += 1;

    if (summary.totalAmount !== null) {
      configuredCount += 1;
      totalDue += summary.totalAmount;
      collected += summary.paidTotal;
      pending += summary.pendingAmount;

      if (summary.pendingAmount > 0) {
        pendingStudentIds.add(record.studentId ?? record.id);
        if (referenceDate && record.dueDate && record.dueDate < referenceDate) {
          overdueCount += 1;
        }
      }
    }
  }

  return {
    totalDue,
    collected,
    pending,
    collectionPct:
      totalDue > 0 ? Math.min(100, Math.round((collected / totalDue) * 100)) : 0,
    configuredCount,
    pendingStudentsCount: pendingStudentIds.size,
    overdueCount,
    statusCounts,
  };
}
