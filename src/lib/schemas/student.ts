import { z } from "zod";
import { normalizeIndianPhone } from "@/lib/schemas/auth";

export { ALLOWED_PHOTO_TYPES, MAX_PHOTO_BYTES } from "@/lib/schemas/auth";

export const STUDENT_NAME_MIN = 2;
export const STUDENT_NAME_MAX = 80;
export const STUDENT_ADDRESS_MAX = 200;

const studentPhoneSchema = z
  .string()
  .trim()
  .min(1, "Enter the student's 10-digit mobile number.")
  .refine((value) => {
    const digits = normalizeIndianPhone(value);
    return /^[6-9]\d{9}$/.test(digits);
  }, "Enter a valid 10-digit Indian mobile number (e.g. +91 98205 66778).");

const optionalEmailSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || z.string().email().safeParse(value).success,
    "Enter a valid email address (e.g. student@example.com)."
  );

export const studentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(STUDENT_NAME_MIN, `Enter a full name (at least ${STUDENT_NAME_MIN} characters).`)
    .max(STUDENT_NAME_MAX, `Name must be ${STUDENT_NAME_MAX} characters or fewer.`),
  phone: studentPhoneSchema,
  email: optionalEmailSchema,
  address: z
    .string()
    .trim()
    .max(STUDENT_ADDRESS_MAX, `Keep the address within ${STUDENT_ADDRESS_MAX} characters.`),
  batchIds: z
    .array(z.string().min(1))
    .min(1, "Assign the student to at least one batch."),
});

export type StudentFormValues = z.input<typeof studentFormSchema>;
export type StudentFormOutput = z.output<typeof studentFormSchema>;

/**
 * Formats a 10-digit Indian mobile number as `+91 98110 23001` when valid;
 * otherwise returns the trimmed input unchanged.
 */
export function formatIndianPhoneDisplay(raw: string): string {
  const digits = normalizeIndianPhone(raw);
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return raw.trim();
}

/**
 * Generates the next sequential student ID code (e.g. `CC-1019`) from existing codes.
 */
export function createNextStudentCode(existingCodes: readonly string[]): string {
  let maxNumber = 1000;
  for (const code of existingCodes) {
    const match = /^CC-(\d+)$/i.exec(code.trim());
    if (match) {
      const value = Number(match[1]);
      if (Number.isFinite(value) && value > maxNumber) {
        maxNumber = value;
      }
    }
  }
  return `CC-${maxNumber + 1}`;
}

/**
 * Generates a unique local preview student record ID (e.g. `stu-19`).
 */
export function createNextStudentId(existingIds: readonly string[]): string {
  let maxNumber = 0;
  const taken = new Set(existingIds);
  for (const id of existingIds) {
    const match = /^stu-(\d+)$/i.exec(id.trim());
    if (match) {
      const value = Number(match[1]);
      if (Number.isFinite(value) && value > maxNumber) {
        maxNumber = value;
      }
    }
  }
  let next = maxNumber + 1;
  while (taken.has(`stu-${String(next).padStart(2, "0")}`)) {
    next += 1;
  }
  return `stu-${String(next).padStart(2, "0")}`;
}

const PASSWORD_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/**
 * Generates a readable temporary sample password using Web Crypto (never Math.random).
 * Shown once on screen in UI preview mode; never persisted in state.
 */
export function generateSamplePassword(): string {
  const bytes = new Uint8Array(8);
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    // Fallback strictly for non-crypto SSR edge environments
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = (i * 37 + 13) % 256;
    }
  }

  let chars = "";
  for (let i = 0; i < bytes.length; i += 1) {
    chars += PASSWORD_ALPHABET[bytes[i] % PASSWORD_ALPHABET.length];
  }
  return `CC-${chars.slice(0, 4)}-${chars.slice(4)}`;
}
