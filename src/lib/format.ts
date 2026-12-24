const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const WEEKDAY_NAMES_SHORT = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export type WeekdayShort = (typeof WEEKDAY_NAMES_SHORT)[number];

/** Weekdays ordered Monday–Sunday for class day pickers and schedule displays. */
export const WEEKDAYS_MON_FIRST: readonly WeekdayShort[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

export const WEEKDAY_FULL_LABELS: Record<WeekdayShort, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

export const WEEKDAY_SINGLE_LETTERS: Record<WeekdayShort, string> = {
  Mon: "M",
  Tue: "T",
  Wed: "W",
  Thu: "T",
  Fri: "F",
  Sat: "S",
  Sun: "S",
};

function parseTime24(value: string): { hour: number; minute: number } | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
  };
}

/**
 * Formats a 24-hour `HH:mm` time string into 12-hour format (e.g. `16:30` -> `4:30 PM`).
 */
export function formatTime12h(time24: string): string {
  const parsed = parseTime24(time24);
  if (!parsed) return time24;
  const period = parsed.hour >= 12 ? "PM" : "AM";
  const hour12 = parsed.hour % 12 || 12;
  const minutePadded = String(parsed.minute).padStart(2, "0");
  return `${hour12}:${minutePadded} ${period}`;
}

/**
 * Formats a start/end 24-hour time range compactly (e.g. `16:30`, `18:00` -> `4:30–6:00 PM`).
 */
export function formatTimeRange(startTime24: string, endTime24: string): string {
  const start = parseTime24(startTime24);
  const end = parseTime24(endTime24);
  if (!start || !end) return formatTime12h(startTime24);

  const startPeriod = start.hour >= 12 ? "PM" : "AM";
  const endPeriod = end.hour >= 12 ? "PM" : "AM";
  const startHour12 = start.hour % 12 || 12;
  const endHour12 = end.hour % 12 || 12;
  const startMin = String(start.minute).padStart(2, "0");
  const endMin = String(end.minute).padStart(2, "0");

  if (startPeriod === endPeriod) {
    return `${startHour12}:${startMin}–${endHour12}:${endMin} ${endPeriod}`;
  }
  return `${startHour12}:${startMin} ${startPeriod}–${endHour12}:${endMin} ${endPeriod}`;
}

/**
 * Formats a rupee amount with Indian digit grouping (e.g. `32500` -> `₹32,500`).
 */
export function formatINR(amount: number): string {
  const safeAmount = Math.round(Number.isFinite(amount) ? amount : 0);
  if (safeAmount < 0) {
    return `-₹${INR_FORMATTER.format(Math.abs(safeAmount))}`;
  }
  return `₹${INR_FORMATTER.format(safeAmount)}`;
}

/**
 * Formats a rupee amount compactly for narrow 360px KPI tiles (e.g. `32500` -> `₹32.5k`).
 */
export function formatINRCompact(amount: number): string {
  const abs = Math.abs(Math.round(Number.isFinite(amount) ? amount : 0));
  const prefix = amount < 0 ? "-₹" : "₹";

  if (abs >= 100000) {
    const lakhs = abs / 100000;
    const formatted = Number.isInteger(lakhs) ? lakhs.toString() : lakhs.toFixed(1).replace(/\.0$/, "");
    return `${prefix}${formatted}L`;
  }

  if (abs >= 1000) {
    const thousands = abs / 1000;
    const formatted = Number.isInteger(thousands)
      ? thousands.toString()
      : thousands.toFixed(1).replace(/\.0$/, "");
    return `${prefix}${formatted}k`;
  }

  return `${prefix}${INR_FORMATTER.format(abs)}`;
}

function parseIsoDateParts(isoDate: string): {
  year: number;
  month: number;
  day: number;
} {
  const [yearStr = "2026", monthStr = "1", dayStr = "1"] = isoDate
    .slice(0, 10)
    .split("-");
  return {
    year: Number(yearStr),
    month: Number(monthStr),
    day: Number(dayStr),
  };
}

function toUtcDayNumber(isoDate: string): number {
  const { year, month, day } = parseIsoDateParts(isoDate);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

/**
 * Deterministic short date without timezone drift (e.g. `2026-12-18` -> `18 Dec`).
 */
export function formatDateShort(isoDate: string): string {
  const { month, day } = parseIsoDateParts(isoDate);
  return `${day} ${MONTH_NAMES_SHORT[month - 1] ?? ""}`;
}

/**
 * Deterministic full date without timezone drift (e.g. `2026-12-18` -> `18 Dec 2026`).
 */
export function formatDateFull(isoDate: string): string {
  const { year, month, day } = parseIsoDateParts(isoDate);
  return `${day} ${MONTH_NAMES_SHORT[month - 1] ?? ""} ${year}`;
}

/**
 * Returns `Today`, `Yesterday`, or short date relative to a deterministic reference date.
 */
export function formatRelativeDay(isoDate: string, referenceDate: string): string {
  const diffDays = toUtcDayNumber(referenceDate) - toUtcDayNumber(isoDate);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return formatDateShort(isoDate);
}

/**
 * Returns the UTC weekday short label (`Mon`, `Wed`, etc.) for an ISO `YYYY-MM-DD` date.
 */
export function getWeekdayShort(isoDate: string): WeekdayShort {
  const { year, month, day } = parseIsoDateParts(isoDate);
  const utcDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return WEEKDAY_NAMES_SHORT[utcDay] ?? "Mon";
}

/**
 * Extracts up to 2 uppercase initials from a full name.
 */
export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
