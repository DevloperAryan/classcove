import { z } from "zod";
import { WEEKDAYS_MON_FIRST, type WeekdayShort } from "@/lib/format";

const BATCH_CODE_REGEX = /^[A-Z0-9][A-Z0-9-]{1,19}$/;
const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const MAX_SUBJECTS_PER_BATCH = 6;

const weekdayEnum = z.enum(WEEKDAYS_MON_FIRST as [WeekdayShort, ...WeekdayShort[]]);

/**
 * Splits a comma-separated subjects string into trimmed, deduplicated subject labels.
 */
export function parseSubjectsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }

  return result;
}

/**
 * Normalizes a batch code for display and uniqueness checks.
 */
export function normalizeBatchCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "-");
}

function toMinutes(time24: string): number {
  const [hours, minutes] = time24.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Creates a zod schema validating Create/Edit Batch inputs including case-insensitive code uniqueness.
 */
export function createBatchSchema(existingCodes: readonly string[]) {
  const normalizedExisting = new Set(
    existingCodes.map((code) => normalizeBatchCode(code))
  );

  return z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Enter a batch name (at least 2 characters).")
        .max(80, "Batch name must be 80 characters or fewer."),
      code: z
        .string()
        .trim()
        .min(1, "Enter a unique batch code (e.g. MATH10-A).")
        .transform((value) => normalizeBatchCode(value))
        .refine(
          (value) => BATCH_CODE_REGEX.test(value),
          "Use 2–20 letters, numbers, or hyphens (e.g. MATH10-A)."
        )
        .refine(
          (value) => !normalizedExisting.has(value),
          "That batch code is already used. Choose a unique code."
        ),
      subjectsText: z
        .string()
        .trim()
        .min(1, "Enter at least one subject.")
        .refine((raw) => {
          const parsed = parseSubjectsInput(raw);
          return parsed.length >= 1;
        }, "Enter at least one subject.")
        .refine((raw) => {
          const parsed = parseSubjectsInput(raw);
          return parsed.length <= MAX_SUBJECTS_PER_BATCH;
        }, `Add up to ${MAX_SUBJECTS_PER_BATCH} subjects per batch.`)
        .refine((raw) => {
          const parsed = parseSubjectsInput(raw);
          return parsed.every((subject) => subject.length >= 2 && subject.length <= 40);
        }, "Each subject should be 2–40 characters long."),
      days: z
        .array(weekdayEnum)
        .min(1, "Select at least one class day.")
        .max(7, "Select up to 7 class days."),
      startTime: z
        .string()
        .trim()
        .regex(TIME_24H_REGEX, "Choose a valid start time."),
      endTime: z
        .string()
        .trim()
        .regex(TIME_24H_REGEX, "Choose a valid end time."),
    })
    .refine(
      (data) => {
        if (!TIME_24H_REGEX.test(data.startTime) || !TIME_24H_REGEX.test(data.endTime)) {
          return true;
        }
        return toMinutes(data.endTime) > toMinutes(data.startTime);
      },
      {
        message: "End time must be after start time.",
        path: ["endTime"],
      }
    );
}

export type BatchFormValues = z.input<ReturnType<typeof createBatchSchema>>;
export type BatchFormOutput = z.output<ReturnType<typeof createBatchSchema>>;
