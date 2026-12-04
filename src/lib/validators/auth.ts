import { z } from "zod";

export const STUDY_YEAR_OPTIONS = [
  "MBBS Year 1",
  "MBBS Year 2",
  "MBBS Year 3 (Part 1)",
  "MBBS Year 3 (Part 2)",
  "CRMI / Internship",
  "BDS / Allied Health Student",
  "Postgraduate Resident",
] as const;

export const CONTACT_CATEGORIES = [
  { value: "general", label: "General Program Inquiry" },
  { value: "technical", label: "Technical & Accessibility Support" },
  { value: "billing", label: "INR Billing & GST Invoice" },
  { value: "refund", label: "Refund Request" },
  { value: "institutional", label: "Medical College Cohort Inquiry" },
  { value: "privacy", label: "Privacy & Data Rights" },
] as const;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your full name (minimum 2 characters).")
      .max(100, "Full name must be 100 characters or fewer."),
    email: z
      .string()
      .trim()
      .email("Enter a valid academic or personal email address."),
    institutionName: z
      .string()
      .trim()
      .min(2, "Enter your medical college or institution name.")
      .max(160, "Institution name must be 160 characters or fewer."),
    studyYear: z.string().trim().min(2, "Select your current stage of study."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must be 72 characters or fewer.")
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).+$/,
        "Password must include at least one letter and one number."
      ),
    confirmPassword: z.string(),
    acceptPolicies: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match.",
        path: ["confirmPassword"],
      });
    }
    if (!data.acceptPolicies) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Please acknowledge the Educational Scope, Terms of Service, and Privacy Policy.",
        path: ["acceptPolicies"],
      });
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

export const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer."),
  institutionName: z
    .string()
    .trim()
    .min(2, "Institution name must be at least 2 characters.")
    .max(160, "Institution name must be 160 characters or fewer."),
  studyYear: z.string().trim().min(2, "Select your current stage of study."),
  city: z.string().trim().max(80, "City must be 80 characters or fewer."),
  state: z.string().trim().max(80, "State must be 80 characters or fewer."),
  graphicsPreference: z.enum(["high_3d", "battery_saver_3d", "accessible_2d"]),
  passportVisibility: z.enum(["private", "unlisted", "public"]),
});

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(100, "Name must be 100 characters or fewer."),
  email: z.string().trim().email("Enter a valid reply email address."),
  institutionName: z
    .string()
    .trim()
    .max(160, "Institution name must be 160 characters or fewer.")
    .optional()
    .default(""),
  category: z.enum([
    "general",
    "technical",
    "billing",
    "refund",
    "institutional",
    "privacy",
  ]),
  subject: z
    .string()
    .trim()
    .min(4, "Subject must be at least 4 characters.")
    .max(160, "Subject must be 160 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(15, "Please describe your inquiry in at least 15 characters.")
    .max(2000, "Message must be 2000 characters or fewer."),
  syntheticConfirmation: z.literal(true, {
    errorMap: () => ({
      message:
        "Confirm that your message contains no real patient records or sensitive health identifiers.",
    }),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
