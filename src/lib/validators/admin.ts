import { z } from "zod";

export const adminUnlockLevelSchema = z.enum([
  "ALL",
  "L1",
  "L2",
  "L3",
  "L4",
  "L5",
]);

export const adminCourseUnlockLevelSchema = z.enum([
  "ALL",
  "PE1",
  "PE2",
  "PE3",
  "PE4",
]);

const BANNED_CLINICAL_PHRASES: readonly string[] = [
  ["Certified", "Digital", "Doctor"].join(" "),
  ["Licensed", "AI", "Doctor"].join(" "),
  ["AI-Certified", "Physician"].join(" "),
  ["Clinically", "Certified", "AI", "Practitioner"].join(" "),
  ["Medical", "Competency", "Certified"].join(" "),
];

export function containsBannedClinicalPhrase(text: string): string | null {
  const normalized = text.toLowerCase();
  for (const phrase of BANNED_CLINICAL_PHRASES) {
    if (normalized.includes(phrase.toLowerCase())) {
      return phrase;
    }
  }
  return null;
}

export const adminStudentUnlockSchema = z.object({
  targetUserId: z.string().trim().min(1, "Learner user ID is required."),
  levelCode: adminUnlockLevelSchema,
  action: z.enum(["grant", "revoke"]),
  reason: z
    .string()
    .trim()
    .min(4, "Provide an administrative reason (minimum 4 characters).")
    .max(240),
});

export const adminCourseUnlockSchema = z.object({
  courseSlug: z
    .enum(["prompt-engineering"])
    .default("prompt-engineering"),
  targetUserId: z.string().trim().min(1, "Learner user ID is required."),
  levelCode: adminCourseUnlockLevelSchema,
  action: z.enum(["grant", "revoke"]),
  reason: z
    .string()
    .trim()
    .min(4, "Provide an administrative reason (minimum 4 characters).")
    .max(240),
});

export const adminPricingUpdateSchema = z.object({
  sku: z.string().trim().min(3).max(40),
  baseRupees: z
    .number()
    .min(1, "Minimum price is ₹1.")
    .max(50000, "Maximum level price is ₹50,000.")
    .refine(
      (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6,
      "Base INR price may have at most 2 decimal places."
    ),
  isActive: z.boolean(),
});

export const adminChallengeDraftSchema = z.object({
  stationId: z
    .string()
    .trim()
    .regex(/^L[1-5]-S(0[1-9]|10)$/, "Invalid station ID format."),
  title: z.string().trim().min(4).max(120),
  scenarioBrief: z.string().trim().min(15).max(1200),
  learningObjective: z.string().trim().min(8).max(400),
});

export const adminChallengeWorkflowSchema = z.object({
  stationId: z
    .string()
    .trim()
    .regex(/^L[1-5]-S(0[1-9]|10)$/, "Invalid station ID format."),
  targetStatus: z.enum([
    "draft",
    "review",
    "approved",
    "published",
    "archived",
  ]),
  reviewNotes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default(""),
});

export const adminRefundSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  orderType: z.enum(["level", "course"]).optional().default("level"),
  reason: z
    .string()
    .trim()
    .min(5, "Refund reason must be at least 5 characters.")
    .max(300),
});

export const adminBadgeRevocationSchema = z.object({
  credentialId: z.string().trim().min(4, "Credential ID is required."),
  action: z.enum(["revoke", "reinstate"]),
  reason: z
    .string()
    .trim()
    .min(4, "Audit reason must be at least 4 characters.")
    .max(300),
});

export const sandboxAdminRoleSchema = z.object({
  role: z.enum([
    "student",
    "super_admin",
    "content_admin",
    "medical_reviewer",
    "finance_admin",
    "support_admin",
  ]),
});

export const adminUserRoleUpdateSchema = z.object({
  targetUserId: z.string().trim().min(1, "User ID is required."),
  targetRole: z.enum(["student", "content_admin"]),
  reason: z
    .string()
    .trim()
    .min(4, "Provide a brief reason (minimum 4 characters).")
    .max(240),
});

export const superadminUnlockSchema = z.object({
  password: z
    .string()
    .min(1, "Enter the Super Admin password.")
    .max(128),
});

export const superadminPasswordUpdateSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current Super Admin password is required.")
      .max(128),
    newPassword: z
      .string()
      .min(8, "New Super Admin password must be at least 8 characters.")
      .max(128),
    confirmNewPassword: z
      .string()
      .min(1, "Please confirm the new Super Admin password.")
      .max(128),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "New password and confirmation do not match.",
    path: ["confirmNewPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must differ from the current password.",
    path: ["newPassword"],
  });
