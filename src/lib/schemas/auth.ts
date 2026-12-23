import { z } from "zod";

/**
 * Strips formatting characters and leading Indian country/trunk codes (+91, 91, 0)
 * when checking for a 10-digit Indian mobile number.
 */
export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

const indianMobileSchema = z
  .string()
  .trim()
  .min(1, "Enter your 10-digit mobile number.")
  .refine((value) => {
    const digits = normalizeIndianPhone(value);
    return /^[6-9]\d{9}$/.test(digits);
  }, "Enter a valid 10-digit Indian mobile number (e.g. +91 98204 51230).");

const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .email("Enter a valid email address (e.g. name@example.com).");

export const tutorSignInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
  rememberMe: z.boolean(),
});

export type TutorSignInValues = z.infer<typeof tutorSignInSchema>;

export const tutorRegisterSchema = z
  .object({
    email: emailSchema,
    password: z
      .string()
      .min(8, "Use at least 8 characters for your password.")
      .max(72, "Password must be 72 characters or fewer."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type TutorRegisterValues = z.infer<typeof tutorRegisterSchema>;

export const tutorForgotPasswordSchema = z.object({
  email: emailSchema,
});

export type TutorForgotPasswordValues = z.infer<
  typeof tutorForgotPasswordSchema
>;

export const tutorSetupSchema = z.object({
  coachingName: z
    .string()
    .trim()
    .min(2, "Enter a coaching name (at least 2 characters).")
    .max(80, "Coaching name must be 80 characters or fewer."),
  tutorName: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters).")
    .max(80, "Tutor name must be 80 characters or fewer."),
  contactNumber: indianMobileSchema,
  shortDescription: z
    .string()
    .trim()
    .max(160, "Keep the description within 160 characters."),
});

export type TutorSetupValues = z.infer<typeof tutorSetupSchema>;

export const studentLoginSchema = z.object({
  phone: indianMobileSchema,
  password: z.string().min(1, "Enter the password shared by your tutor."),
});

export type StudentLoginValues = z.infer<typeof studentLoginSchema>;

export const ALLOWED_PHOTO_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const SHORT_DESCRIPTION_MAX = 160;
