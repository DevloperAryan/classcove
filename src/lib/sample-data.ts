import type { BatchAvatar } from "@/components/batch-card";
import type { PastelTone } from "@/components/card";
import type { FeeStatus } from "@/components/status-pill";
import {
  computeFeeSummary,
  computeTestSummary,
  type ComputedTestSummary,
} from "@/lib/calculations";
import {
  formatDateShort,
  formatTimeRange,
  getInitials,
  getWeekdayShort,
  WEEKDAYS_MON_FIRST,
  type WeekdayShort,
} from "@/lib/format";

/** Deterministic reference date (Wednesday) so SSR/CSR relative labels never drift. */
export const SAMPLE_TODAY = "2026-12-23";

export interface CoachingIdentity {
  workspaceId: string;
  coachingName: string;
  tutorName: string;
  tutorFirstName: string;
  phone: string;
  email: string;
  description: string;
  avatarUrl: string;
}

export interface BatchRecord {
  id: string;
  code: string;
  name: string;
  subjects: readonly string[];
  days: readonly WeekdayShort[];
  startTime: string;
  endTime: string;
  timing: string;
  tone: PastelTone;
  isActive: boolean;
  illustration?: {
    src: string;
    alt: string;
  };
}

const BATCH_TONES: readonly PastelTone[] = [
  "lavender",
  "mint",
  "mustard",
  "peach",
];

const SEEDED_BATCH_TONES: Record<string, PastelTone> = {
  "batch-math10a": "lavender",
  "batch-phy12b": "mint",
  "batch-sci10a": "mustard",
  "batch-chem11a": "peach",
  "batch-math12a": "lavender",
  "batch-bio11a": "mint",
};

/**
 * Returns a deterministic pastel card tone derived purely from a batch ID so
 * the same batch renders with the same color across every screen.
 */
export function getBatchTone(batchId: string): PastelTone {
  const preset = SEEDED_BATCH_TONES[batchId];
  if (preset) return preset;

  let hash = 2166136261;
  for (let i = 0; i < batchId.length; i += 1) {
    hash ^= batchId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  return BATCH_TONES[(hash >>> 0) % BATCH_TONES.length];
}

/**
 * Builds a stable batch ID slug from a normalized batch code (e.g. `MATH10-B` -> `batch-math10-b`).
 */
export function createBatchIdFromCode(
  code: string,
  existingIds: readonly string[] = []
): string {
  const slug =
    code
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "new";
  const baseId = `batch-${slug}`;
  if (existingIds.length === 0) return baseId;

  const taken = new Set(existingIds);
  if (!taken.has(baseId)) return baseId;

  let suffix = 2;
  while (taken.has(`${baseId}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseId}-${suffix}`;
}

/**
 * Orders class days monotonically from Monday through Sunday.
 */
export function sortWeekdays(days: readonly WeekdayShort[]): WeekdayShort[] {
  const selected = new Set(days);
  return WEEKDAYS_MON_FIRST.filter((day) => selected.has(day));
}

export interface StudentRecord {
  id: string;
  studentCode: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  avatarUrl?: string;
  joinedAt: string;
}

export interface BatchMembership {
  batchId: string;
  studentId: string;
  status: "active" | "past";
  joinedAt: string;
  leftAt?: string;
}

export interface TestRecord {
  id: string;
  name: string;
  shortTitle: string;
  subject: string;
  batchId: string;
  maxMarks: number;
  date: string;
  topic?: string;
  tone: PastelTone;
}

export interface TestMarkRecord {
  testId: string;
  studentId: string;
  marksObtained: number | null;
  isAbsent: boolean;
  remarks?: string;
}

export type PaymentMode = "Cash" | "UPI" | "Bank Transfer" | "Cheque";

export interface FeeRecord {
  id: string;
  studentId: string;
  batchId: string;
  title: string;
  totalAmount: number | null;
  dueDate: string | null;
}

export interface FeePaymentRecord {
  id: string;
  feeRecordId: string;
  amount: number;
  paidAt: string;
  mode?: PaymentMode;
  note?: string;
  voidedAt?: string;
  voidReason?: string;
}

export type AnnouncementAudience =
  | { type: "all" }
  | { type: "batch"; batchId: string };

export interface AnnouncementRecord {
  id: string;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  publishedAt: string;
  authorName: string;
}

export const COACHING_IDENTITY: CoachingIdentity = {
  workspaceId: "ws-bright-academy",
  coachingName: "Bright Academy",
  tutorName: "Rajesh Kulkarni",
  tutorFirstName: "Rajesh",
  phone: "+91 98201 44510",
  email: "rajesh@brightacademy.in",
  description:
    "Focused Mathematics, Science, and Physics coaching for Classes 10 to 12.",
  avatarUrl: "/images/tutor-avatar.png",
};

export const SAMPLE_BATCHES: readonly BatchRecord[] = [
  {
    id: "batch-math10a",
    code: "MATH10-A",
    name: "Class 10 Mathematics",
    subjects: ["Mathematics"],
    days: ["Mon", "Wed", "Fri"],
    startTime: "16:30",
    endTime: "18:00",
    timing: formatTimeRange("16:30", "18:00"),
    tone: getBatchTone("batch-math10a"),
    isActive: true,
    illustration: {
      src: "/images/batch-math-illustration.png",
      alt: "Student solving algebra and geometry problems at a desk",
    },
  },
  {
    id: "batch-phy12b",
    code: "PHY12-B",
    name: "Class 12 Physics",
    subjects: ["Physics"],
    days: ["Tue", "Thu", "Sat"],
    startTime: "18:00",
    endTime: "19:30",
    timing: formatTimeRange("18:00", "19:30"),
    tone: getBatchTone("batch-phy12b"),
    isActive: true,
    illustration: {
      src: "/images/batch-physics-illustration.png",
      alt: "Student reading physics with atom, wave, and prism diagrams",
    },
  },
  {
    id: "batch-sci10a",
    code: "SCI10-A",
    name: "Class 10 Science",
    subjects: ["Physics", "Chemistry", "Biology"],
    days: ["Mon", "Wed", "Thu"],
    startTime: "15:15",
    endTime: "16:30",
    timing: formatTimeRange("15:15", "16:30"),
    tone: getBatchTone("batch-sci10a"),
    isActive: true,
  },
  {
    id: "batch-chem11a",
    code: "CHEM11-A",
    name: "Class 11 Chemistry",
    subjects: ["Chemistry"],
    days: ["Tue", "Fri"],
    startTime: "17:30",
    endTime: "19:00",
    timing: formatTimeRange("17:30", "19:00"),
    tone: getBatchTone("batch-chem11a"),
    isActive: true,
  },
  {
    id: "batch-math12a",
    code: "MATH12-A",
    name: "Class 12 Mathematics",
    subjects: ["Mathematics"],
    days: ["Mon", "Wed", "Fri"],
    startTime: "18:00",
    endTime: "19:30",
    timing: formatTimeRange("18:00", "19:30"),
    tone: getBatchTone("batch-math12a"),
    isActive: true,
  },
  {
    id: "batch-bio11a",
    code: "BIO11-A",
    name: "Class 11 Biology",
    subjects: ["Biology"],
    days: ["Wed", "Fri", "Sat"],
    startTime: "16:00",
    endTime: "17:15",
    timing: formatTimeRange("16:00", "17:15"),
    tone: getBatchTone("batch-bio11a"),
    isActive: true,
  },
];

export const SAMPLE_STUDENTS: readonly StudentRecord[] = [
  {
    id: "stu-01",
    studentCode: "CC-1001",
    name: "Priya Singh",
    phone: "+91 98110 23001",
    email: "priya.singh@example.in",
    address: "Kothrud, Pune",
    avatarUrl: "/images/student-priya.png",
    joinedAt: "2026-07-04",
  },
  {
    id: "stu-02",
    studentCode: "CC-1002",
    name: "Aman Verma",
    phone: "+91 98110 23002",
    email: "aman.verma@example.in",
    address: "Baner, Pune",
    avatarUrl: "/images/student-aman.png",
    joinedAt: "2026-07-08",
  },
  {
    id: "stu-03",
    studentCode: "CC-1003",
    name: "Sneha Patel",
    phone: "+91 98110 23003",
    address: "Aundh, Pune",
    joinedAt: "2026-08-12",
  },
  {
    id: "stu-04",
    studentCode: "CC-1004",
    name: "Karan Malhotra",
    phone: "+91 98110 23004",
    joinedAt: "2026-09-02",
  },
  {
    id: "stu-05",
    studentCode: "CC-1005",
    name: "Neha Kulkarni",
    phone: "+91 98110 23005",
    joinedAt: "2026-12-03",
  },
  {
    id: "stu-06",
    studentCode: "CC-1006",
    name: "Divya Menon",
    phone: "+91 98110 23006",
    joinedAt: "2026-10-14",
  },
  {
    id: "stu-07",
    studentCode: "CC-1007",
    name: "Rahul Sharma",
    phone: "+91 98110 23007",
    email: "rahul.sharma@example.in",
    address: "Wakad, Pune",
    avatarUrl: "/images/student-rahul.png",
    joinedAt: "2026-06-20",
  },
  {
    id: "stu-08",
    studentCode: "CC-1008",
    name: "Rohan Gupta",
    phone: "+91 98110 23008",
    avatarUrl: "/images/student-rohan.png",
    joinedAt: "2026-07-15",
  },
  {
    id: "stu-09",
    studentCode: "CC-1009",
    name: "Kavya Iyer",
    phone: "+91 98110 23009",
    joinedAt: "2026-08-03",
  },
  {
    id: "stu-10",
    studentCode: "CC-1010",
    name: "Arjun Nair",
    phone: "+91 98110 23010",
    joinedAt: "2026-08-22",
  },
  {
    id: "stu-11",
    studentCode: "CC-1011",
    name: "Meera Reddy",
    phone: "+91 98110 23011",
    joinedAt: "2026-12-06",
  },
  {
    id: "stu-12",
    studentCode: "CC-1012",
    name: "Aditya Tiwari",
    phone: "+91 98110 23012",
    joinedAt: "2026-09-18",
  },
  {
    id: "stu-13",
    studentCode: "CC-1013",
    name: "Vikram Joshi",
    phone: "+91 98110 23013",
    joinedAt: "2026-07-21",
  },
  {
    id: "stu-14",
    studentCode: "CC-1014",
    name: "Ananya Desai",
    phone: "+91 98110 23014",
    joinedAt: "2026-08-09",
  },
  {
    id: "stu-15",
    studentCode: "CC-1015",
    name: "Siddharth Rao",
    phone: "+91 98110 23015",
    joinedAt: "2026-09-11",
  },
  {
    id: "stu-16",
    studentCode: "CC-1016",
    name: "Pooja Bansal",
    phone: "+91 98110 23016",
    joinedAt: "2026-10-01",
  },
  {
    id: "stu-17",
    studentCode: "CC-1017",
    name: "Harsh Choudhary",
    phone: "+91 98110 23017",
    joinedAt: "2026-11-04",
  },
  {
    id: "stu-18",
    studentCode: "CC-1018",
    name: "Ishita Sen",
    phone: "+91 98110 23018",
    joinedAt: "2026-12-10",
  },
];

export const SAMPLE_MEMBERSHIPS: readonly BatchMembership[] = [
  // MATH10-A (5 active)
  { batchId: "batch-math10a", studentId: "stu-01", status: "active", joinedAt: "2026-07-04" },
  { batchId: "batch-math10a", studentId: "stu-02", status: "active", joinedAt: "2026-07-08" },
  { batchId: "batch-math10a", studentId: "stu-03", status: "active", joinedAt: "2026-08-12" },
  { batchId: "batch-math10a", studentId: "stu-04", status: "active", joinedAt: "2026-09-02" },
  { batchId: "batch-math10a", studentId: "stu-05", status: "active", joinedAt: "2026-12-03" },
  // PHY12-B (5 active, 1 past)
  { batchId: "batch-phy12b", studentId: "stu-07", status: "active", joinedAt: "2026-06-20" },
  { batchId: "batch-phy12b", studentId: "stu-08", status: "active", joinedAt: "2026-07-15" },
  { batchId: "batch-phy12b", studentId: "stu-09", status: "active", joinedAt: "2026-08-03" },
  { batchId: "batch-phy12b", studentId: "stu-10", status: "active", joinedAt: "2026-08-22" },
  { batchId: "batch-phy12b", studentId: "stu-11", status: "active", joinedAt: "2026-12-06" },
  { batchId: "batch-phy12b", studentId: "stu-12", status: "past", joinedAt: "2026-09-18", leftAt: "2026-11-28" },
  // SCI10-A (5 active)
  { batchId: "batch-sci10a", studentId: "stu-01", status: "active", joinedAt: "2026-07-04" },
  { batchId: "batch-sci10a", studentId: "stu-02", status: "active", joinedAt: "2026-07-08" },
  { batchId: "batch-sci10a", studentId: "stu-03", status: "active", joinedAt: "2026-08-12" },
  { batchId: "batch-sci10a", studentId: "stu-04", status: "active", joinedAt: "2026-09-02" },
  { batchId: "batch-sci10a", studentId: "stu-06", status: "active", joinedAt: "2026-10-14" },
  // CHEM11-A (4 active)
  { batchId: "batch-chem11a", studentId: "stu-13", status: "active", joinedAt: "2026-07-21" },
  { batchId: "batch-chem11a", studentId: "stu-14", status: "active", joinedAt: "2026-08-09" },
  { batchId: "batch-chem11a", studentId: "stu-15", status: "active", joinedAt: "2026-09-11" },
  { batchId: "batch-chem11a", studentId: "stu-16", status: "active", joinedAt: "2026-10-01" },
  // MATH12-A (4 active)
  { batchId: "batch-math12a", studentId: "stu-07", status: "active", joinedAt: "2026-06-20" },
  { batchId: "batch-math12a", studentId: "stu-08", status: "active", joinedAt: "2026-07-15" },
  { batchId: "batch-math12a", studentId: "stu-09", status: "active", joinedAt: "2026-08-03" },
  { batchId: "batch-math12a", studentId: "stu-12", status: "active", joinedAt: "2026-09-18" },
  // BIO11-A (3 active)
  { batchId: "batch-bio11a", studentId: "stu-13", status: "active", joinedAt: "2026-07-21" },
  { batchId: "batch-bio11a", studentId: "stu-17", status: "active", joinedAt: "2026-11-04" },
  { batchId: "batch-bio11a", studentId: "stu-18", status: "active", joinedAt: "2026-12-10" },
];

export const SAMPLE_TESTS: readonly TestRecord[] = [
  {
    id: "test-quad-eq",
    name: "Quadratic Equations Unit Test",
    shortTitle: "Quadratic Eq.",
    subject: "Mathematics",
    batchId: "batch-math10a",
    maxMarks: 50,
    date: "2026-12-18",
    topic: "Discriminant, roots, and word problems",
    tone: "mint",
  },
  {
    id: "test-electro",
    name: "Electrostatics Weekly Quiz",
    shortTitle: "Electrostatics",
    subject: "Physics",
    batchId: "batch-phy12b",
    maxMarks: 40,
    date: "2026-12-16",
    topic: "Gauss's law and electric potential",
    tone: "mustard",
  },
  {
    id: "test-light",
    name: "Light & Reflection Test",
    shortTitle: "Light & Refl.",
    subject: "Science",
    batchId: "batch-sci10a",
    maxMarks: 50,
    date: "2026-12-14",
    topic: "Mirror formula and ray diagrams",
    tone: "lavender",
  },
  {
    id: "test-bonding",
    name: "Chemical Bonding Quiz",
    shortTitle: "Chem. Bonding",
    subject: "Chemistry",
    batchId: "batch-chem11a",
    maxMarks: 30,
    date: "2026-12-26",
    topic: "VSEPR theory and hybridization",
    tone: "peach",
  },
];

export const SAMPLE_TEST_MARKS: readonly TestMarkRecord[] = [
  // Quadratic Equations Unit Test (5/5 graded; tie at Rank 2 -> 1, 2, 2, 4, 5)
  { testId: "test-quad-eq", studentId: "stu-01", marksObtained: 46, isAbsent: false, remarks: "Clean step-wise solutions" },
  { testId: "test-quad-eq", studentId: "stu-02", marksObtained: 42, isAbsent: false },
  { testId: "test-quad-eq", studentId: "stu-03", marksObtained: 42, isAbsent: false, remarks: "Check sign in Q4" },
  { testId: "test-quad-eq", studentId: "stu-04", marksObtained: 36, isAbsent: false },
  { testId: "test-quad-eq", studentId: "stu-05", marksObtained: 34, isAbsent: false, remarks: "Good first attempt" },
  // Electrostatics Weekly Quiz (5/5 graded)
  { testId: "test-electro", studentId: "stu-07", marksObtained: 36, isAbsent: false },
  { testId: "test-electro", studentId: "stu-08", marksObtained: 32, isAbsent: false },
  { testId: "test-electro", studentId: "stu-09", marksObtained: 30, isAbsent: false },
  { testId: "test-electro", studentId: "stu-10", marksObtained: 26, isAbsent: false },
  { testId: "test-electro", studentId: "stu-11", marksObtained: 24, isAbsent: false },
  // Light & Reflection Test (3 graded, 1 absent, 1 pending)
  { testId: "test-light", studentId: "stu-01", marksObtained: 44, isAbsent: false },
  { testId: "test-light", studentId: "stu-03", marksObtained: 39, isAbsent: false },
  { testId: "test-light", studentId: "stu-06", marksObtained: 31, isAbsent: false },
  { testId: "test-light", studentId: "stu-04", marksObtained: null, isAbsent: true, remarks: "Medical leave" },
  { testId: "test-light", studentId: "stu-02", marksObtained: null, isAbsent: false },
];

export const SAMPLE_FEE_RECORDS: readonly FeeRecord[] = [
  // Pending balances total: 6000 + 3500 + 3000 + 7500 + 4000 + 4500 + 4000 = ₹32,500
  { id: "fee-01", studentId: "stu-07", batchId: "batch-phy12b", title: "December 2026 Tuition", totalAmount: 6000, dueDate: "2026-12-15" },
  { id: "fee-02", studentId: "stu-02", batchId: "batch-math10a", title: "December 2026 Tuition", totalAmount: 6000, dueDate: "2026-12-18" },
  { id: "fee-03", studentId: "stu-01", batchId: "batch-math10a", title: "December 2026 Tuition", totalAmount: 6000, dueDate: "2026-12-20" },
  { id: "fee-04", studentId: "stu-08", batchId: "batch-math12a", title: "December 2026 Tuition", totalAmount: 7500, dueDate: "2026-12-21" },
  { id: "fee-05", studentId: "stu-13", batchId: "batch-chem11a", title: "December 2026 Tuition", totalAmount: 5500, dueDate: "2026-12-22" },
  { id: "fee-06", studentId: "stu-04", batchId: "batch-sci10a", title: "December 2026 Tuition", totalAmount: 4500, dueDate: "2026-12-24" },
  { id: "fee-07", studentId: "stu-17", batchId: "batch-bio11a", title: "December 2026 Tuition", totalAmount: 5000, dueDate: "2026-12-28" },
  // Paid
  { id: "fee-08", studentId: "stu-03", batchId: "batch-math10a", title: "December 2026 Tuition", totalAmount: 6000, dueDate: "2026-12-15" },
  { id: "fee-09", studentId: "stu-09", batchId: "batch-phy12b", title: "December 2026 Tuition", totalAmount: 6000, dueDate: "2026-12-15" },
  { id: "fee-10", studentId: "stu-10", batchId: "batch-phy12b", title: "December 2026 Tuition", totalAmount: 6000, dueDate: "2026-12-15" },
  { id: "fee-11", studentId: "stu-14", batchId: "batch-chem11a", title: "December 2026 Tuition", totalAmount: 5500, dueDate: "2026-12-15" },
  { id: "fee-12", studentId: "stu-15", batchId: "batch-chem11a", title: "December 2026 Tuition", totalAmount: 5500, dueDate: "2026-12-15" },
  { id: "fee-13", studentId: "stu-16", batchId: "batch-chem11a", title: "December 2026 Tuition", totalAmount: 5500, dueDate: "2026-12-15" },
  { id: "fee-14", studentId: "stu-06", batchId: "batch-sci10a", title: "December 2026 Tuition", totalAmount: 4500, dueDate: "2026-12-15" },
  { id: "fee-15", studentId: "stu-12", batchId: "batch-math12a", title: "December 2026 Tuition", totalAmount: 7500, dueDate: "2026-12-15" },
  // Not Set (newly joined in December)
  { id: "fee-16", studentId: "stu-05", batchId: "batch-math10a", title: "December 2026 Tuition", totalAmount: null, dueDate: null },
  { id: "fee-17", studentId: "stu-11", batchId: "batch-phy12b", title: "December 2026 Tuition", totalAmount: null, dueDate: null },
  { id: "fee-18", studentId: "stu-18", batchId: "batch-bio11a", title: "December 2026 Tuition", totalAmount: null, dueDate: null },
];

export const SAMPLE_FEE_PAYMENTS: readonly FeePaymentRecord[] = [
  // Partial payments
  { id: "pay-01", feeRecordId: "fee-02", amount: 2500, paidAt: "2026-12-08", mode: "UPI", note: "First instalment" },
  { id: "pay-02", feeRecordId: "fee-03", amount: 3000, paidAt: "2026-12-10", mode: "Cash", note: "Paid after class" },
  { id: "pay-03", feeRecordId: "fee-05", amount: 1500, paidAt: "2026-12-11", mode: "UPI" },
  { id: "pay-04", feeRecordId: "fee-07", amount: 1000, paidAt: "2026-12-14", mode: "Cash", note: "Part payment" },
  // Full payments (including one voided duplicate entry kept for audit history)
  {
    id: "pay-05",
    feeRecordId: "fee-08",
    amount: 2000,
    paidAt: "2026-12-05",
    mode: "Cash",
    note: "Entered twice by mistake",
    voidedAt: "2026-12-06",
    voidReason: "Duplicate cash entry corrected",
  },
  { id: "pay-06", feeRecordId: "fee-08", amount: 6000, paidAt: "2026-12-07", mode: "UPI", note: "Full December fee" },
  { id: "pay-07", feeRecordId: "fee-09", amount: 6000, paidAt: "2026-12-09", mode: "Bank Transfer" },
  { id: "pay-08", feeRecordId: "fee-10", amount: 6000, paidAt: "2026-12-11", mode: "UPI" },
  { id: "pay-09", feeRecordId: "fee-11", amount: 5500, paidAt: "2026-12-10", mode: "Cash" },
  { id: "pay-10", feeRecordId: "fee-12", amount: 5500, paidAt: "2026-12-12", mode: "UPI" },
  { id: "pay-11", feeRecordId: "fee-13", amount: 5500, paidAt: "2026-12-13", mode: "Cheque" },
  { id: "pay-12", feeRecordId: "fee-14", amount: 4500, paidAt: "2026-12-12", mode: "Cash" },
  { id: "pay-13", feeRecordId: "fee-15", amount: 7500, paidAt: "2026-12-14", mode: "UPI" },
];

export const SAMPLE_ANNOUNCEMENTS: readonly AnnouncementRecord[] = [
  {
    id: "ann-01",
    title: "Sunday Doubt Clearing Session",
    message:
      "Extra revision from 10:00 AM to 12:00 PM for board exam preparation. Bring your marked test questions.",
    audience: { type: "all" },
    publishedAt: "2026-12-23",
    authorName: COACHING_IDENTITY.tutorName,
  },
  {
    id: "ann-02",
    title: "Electrostatics Quiz Marks Published",
    message:
      "Marks and batch ranks for the Electrostatics Weekly Quiz are now ready. Review your paper in Thursday's class.",
    audience: { type: "batch", batchId: "batch-phy12b" },
    publishedAt: "2026-12-21",
    authorName: COACHING_IDENTITY.tutorName,
  },
  {
    id: "ann-03",
    title: "Winter Break Timing Update",
    message:
      "Evening batches will follow the regular schedule through 24 December and resume on 28 December.",
    audience: { type: "all" },
    publishedAt: "2026-12-19",
    authorName: COACHING_IDENTITY.tutorName,
  },
  {
    id: "ann-04",
    title: "Quadratic Equations Extra Class",
    message:
      "A 45-minute word-problems recap is scheduled right after Friday's regular batch.",
    audience: { type: "batch", batchId: "batch-math10a" },
    publishedAt: "2026-12-17",
    authorName: COACHING_IDENTITY.tutorName,
  },
];

export interface DashboardBatchItem {
  id: string;
  code: string;
  name: string;
  schedule: string;
  studentCount: number;
  tone: PastelTone;
  avatars: readonly BatchAvatar[];
  footerNote: string;
  href: string;
  illustration?: {
    src: string;
    alt: string;
  };
}

export interface DashboardTestItem {
  id: string;
  name: string;
  shortTitle: string;
  subject: string;
  batchId: string;
  batchName: string;
  batchCode: string;
  date: string;
  maxMarks: number;
  tone: PastelTone;
  summary: ComputedTestSummary;
  href: string;
}

export interface DashboardPendingFeeItem {
  feeId: string;
  studentId: string;
  studentName: string;
  studentInitials: string;
  studentAvatarUrl?: string;
  batchCode: string;
  batchName: string;
  pendingAmount: number;
  dueDate: string | null;
  status: FeeStatus;
  href: string;
}

export interface DashboardAnnouncementItem {
  id: string;
  title: string;
  message: string;
  audienceLabel: string;
  audienceTone: PastelTone | "subtle";
  publishedAt: string;
}

export interface TutorDashboardData {
  identity: CoachingIdentity;
  referenceDate: string;
  stats: {
    totalBatches: number;
    classesToday: number;
    totalStudents: number;
    newStudentsThisMonth: number;
    totalPendingFees: number;
    pendingStudentsCount: number;
  };
  batches: readonly DashboardBatchItem[];
  recentTests: readonly DashboardTestItem[];
  pendingFees: readonly DashboardPendingFeeItem[];
  announcements: readonly DashboardAnnouncementItem[];
}

export function formatBatchSchedule(batch: BatchRecord): string {
  const timeRange = formatTimeRange(batch.startTime, batch.endTime);
  return `${batch.days.join(", ")} · ${timeRange || batch.timing}`;
}

export interface SubjectFilterItem {
  subject: string;
  count: number;
  tone: PastelTone;
}

const FILTER_CHIP_TONES: readonly PastelTone[] = [
  "lavender",
  "mustard",
  "mint",
  "peach",
];

/**
 * Computes subject counts across active batches for the My Batches filter chip bar.
 */
export function getSubjectFilterCounts(
  batches: readonly BatchRecord[]
): SubjectFilterItem[] {
  const counts = new Map<string, number>();

  for (const batch of batches) {
    const seenInBatch = new Set<string>();
    for (const subject of batch.subjects) {
      const trimmed = subject.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (seenInBatch.has(key)) continue;
      seenInBatch.add(key);
      counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([subject, count], index) => ({
      subject,
      count,
      tone: FILTER_CHIP_TONES[index % FILTER_CHIP_TONES.length],
    }));
}

/**
 * Returns the fee status and pending balance for a student within a specific batch.
 * Defaults to `"unset"` when no fee record is configured for that batch yet.
 */
export function getBatchFeeStatus(
  studentId: string,
  batchId: string,
  feeRecords: readonly FeeRecord[] = SAMPLE_FEE_RECORDS,
  payments: readonly FeePaymentRecord[] = SAMPLE_FEE_PAYMENTS
): { feeId: string | null; status: FeeStatus; pendingAmount: number } {
  const record = feeRecords.find(
    (item) => item.studentId === studentId && item.batchId === batchId
  );
  if (!record) {
    return { feeId: null, status: "unset", pendingAmount: 0 };
  }
  const summary = computeFeeSummary(record, payments);
  return {
    feeId: record.id,
    status: summary.status,
    pendingAmount: summary.pendingAmount,
  };
}

export function getActiveBatchStudents(
  batchId: string,
  memberships: readonly BatchMembership[] = SAMPLE_MEMBERSHIPS,
  students: readonly StudentRecord[] = SAMPLE_STUDENTS
): StudentRecord[] {
  const activeIds = new Set(
    memberships
      .filter((m) => m.batchId === batchId && m.status === "active")
      .map((m) => m.studentId)
  );
  return students.filter((student) => activeIds.has(student.id));
}

export function getTutorDashboardData(): TutorDashboardData {
  const batchById = new Map(SAMPLE_BATCHES.map((batch) => [batch.id, batch]));
  const studentById = new Map(SAMPLE_STUDENTS.map((student) => [student.id, student]));
  const todayWeekday = getWeekdayShort(SAMPLE_TODAY);
  const currentMonthPrefix = SAMPLE_TODAY.slice(0, 7);

  const activeBatches = SAMPLE_BATCHES.filter((batch) => batch.isActive);
  const classesToday = activeBatches.filter((batch) =>
    batch.days.includes(todayWeekday)
  ).length;
  const newStudentsThisMonth = SAMPLE_STUDENTS.filter((student) =>
    student.joinedAt.startsWith(currentMonthPrefix)
  ).length;

  // Derived test summaries
  const testItems: DashboardTestItem[] = SAMPLE_TESTS.map((test) => {
    const batch = batchById.get(test.batchId);
    const batchStudents = getActiveBatchStudents(test.batchId);
    const summary = computeTestSummary(test, SAMPLE_TEST_MARKS, batchStudents);

    return {
      id: test.id,
      name: test.name,
      shortTitle: test.shortTitle,
      subject: test.subject,
      batchId: test.batchId,
      batchName: batch?.name ?? "Batch",
      batchCode: batch?.code ?? "",
      date: test.date,
      maxMarks: test.maxMarks,
      tone: test.tone,
      summary,
      href: `/tutor/tests/${test.id}`,
    };
  }).sort((a, b) => b.date.localeCompare(a.date));

  // Featured batches with derived student counts, avatars, and avg score / next test note
  const batchItems: DashboardBatchItem[] = activeBatches.map((batch) => {
    const batchStudents = getActiveBatchStudents(batch.id);
    const avatars: BatchAvatar[] = batchStudents.slice(0, 3).map((student) => ({
      name: student.name,
      initials: getInitials(student.name),
      src: student.avatarUrl,
    }));

    const gradedBatchTest = testItems.find(
      (test) => test.batchId === batch.id && test.summary.classAveragePct !== null
    );
    const upcomingBatchTest = testItems
      .filter((test) => test.batchId === batch.id && test.date >= SAMPLE_TODAY)
      .sort((a, b) => a.date.localeCompare(b.date))[0];

    const footerNote = gradedBatchTest
      ? `Avg score: ${gradedBatchTest.summary.classAveragePct}%`
      : upcomingBatchTest
        ? `Next test: ${formatDateShort(upcomingBatchTest.date)}`
        : batch.subjects.join(" · ");

    return {
      id: batch.id,
      code: batch.code,
      name: batch.name,
      schedule: formatBatchSchedule(batch),
      studentCount: batchStudents.length,
      tone: batch.tone,
      avatars,
      footerNote,
      href: `/tutor/batches/${batch.id}`,
      illustration: batch.illustration,
    };
  });

  // Derived offline fee balances across every record
  const pendingFeeItems: DashboardPendingFeeItem[] = SAMPLE_FEE_RECORDS.map(
    (record) => {
      const summary = computeFeeSummary(record, SAMPLE_FEE_PAYMENTS);
      const student = studentById.get(record.studentId);
      const batch = batchById.get(record.batchId);

      return {
        feeId: record.id,
        studentId: record.studentId,
        studentName: student?.name ?? "Student",
        studentInitials: getInitials(student?.name ?? "Student"),
        studentAvatarUrl: student?.avatarUrl,
        batchCode: batch?.code ?? "",
        batchName: batch?.name ?? "Batch",
        pendingAmount: summary.pendingAmount,
        dueDate: record.dueDate,
        status: summary.status,
        href: `/tutor/fees/${record.id}`,
      };
    }
  )
    .filter((item) => item.pendingAmount > 0)
    .sort((a, b) => {
      if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      return b.pendingAmount - a.pendingAmount;
    });

  const totalPendingFees = pendingFeeItems.reduce(
    (sum, item) => sum + item.pendingAmount,
    0
  );
  const pendingStudentsCount = new Set(
    pendingFeeItems.map((item) => item.studentId)
  ).size;

  const announcementItems: DashboardAnnouncementItem[] = [...SAMPLE_ANNOUNCEMENTS]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((announcement) => {
      if (announcement.audience.type === "all") {
        return {
          id: announcement.id,
          title: announcement.title,
          message: announcement.message,
          audienceLabel: "All Batches",
          audienceTone: "lavender" as const,
          publishedAt: announcement.publishedAt,
        };
      }
      const batch = batchById.get(announcement.audience.batchId);
      return {
        id: announcement.id,
        title: announcement.title,
        message: announcement.message,
        audienceLabel: batch?.name ?? "Batch",
        audienceTone: batch?.tone ?? "subtle",
        publishedAt: announcement.publishedAt,
      };
    });

  return {
    identity: COACHING_IDENTITY,
    referenceDate: SAMPLE_TODAY,
    stats: {
      totalBatches: activeBatches.length,
      classesToday,
      totalStudents: SAMPLE_STUDENTS.length,
      newStudentsThisMonth,
      totalPendingFees,
      pendingStudentsCount,
    },
    batches: batchItems,
    recentTests: testItems,
    pendingFees: pendingFeeItems,
    announcements: announcementItems,
  };
}
