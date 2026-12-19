import { z } from "zod";

export interface StudyYearGroup {
  label: string;
  options: readonly string[];
}

export const STUDY_YEAR_GROUPS: readonly StudyYearGroup[] = [
  {
    label: "MBBS (Year 3 Onwards)",
    options: [
      "MBBS Year 3",
      "MBBS Year 4",
      "MBBS Year 5",
      "CRMI / Internship",
    ],
  },
  {
    label: "Postgraduate (PG)",
    options: [
      "MD / MS Resident (Year 1)",
      "MD / MS Resident (Year 2)",
      "MD / MS Resident (Year 3)",
      "DNB Resident",
      "PG Medical Diploma",
      "DM / MCh Super-Specialty Fellow",
      "MDS Postgraduate",
      "Other Postgraduate (PG) Medical",
    ],
  },
  {
    label: "Other Medical & Health",
    options: [
      "BDS / Allied Health Learner",
      "Junior / Senior Resident",
      "Medical Faculty / Clinician",
    ],
  },
] as const;

export const STUDY_YEAR_OPTIONS: readonly string[] =
  STUDY_YEAR_GROUPS.flatMap((group) => group.options);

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
    phone: z
      .string()
      .trim()
      .min(7, "Enter a valid contact number.")
      .max(20, "Contact number must be 20 characters or fewer.")
      .regex(/^[+\d\s()-]{7,20}$/, "Enter a valid contact number."),
    institutionName: z
      .string()
      .trim()
      .min(2, "Enter your medical college or institution name.")
      .max(160, "Institution name must be 160 characters or fewer."),
    studyYear: z
      .string()
      .trim()
      .min(2, "Select your current stage of study.")
      .refine(
        (val) => STUDY_YEAR_OPTIONS.includes(val),
        "Registration is open from MBBS Year 3 onwards and Postgraduate (PG) levels."
      ),
    address: z
      .string()
      .trim()
      .min(5, "Enter your street or residential address.")
      .max(250, "Address must be 250 characters or fewer."),
    city: z
      .string()
      .trim()
      .min(2, "Enter your city.")
      .max(80, "City must be 80 characters or fewer."),
    state: z
      .string()
      .trim()
      .min(2, "Enter your state or UT.")
      .max(80, "State must be 80 characters or fewer."),
    country: z
      .string()
      .trim()
      .min(2, "Enter your country.")
      .max(80, "Country must be 80 characters or fewer."),
    pinCode: z
      .string()
      .trim()
      .min(4, "Enter a valid pin or postal code.")
      .max(12, "Pin code must be 12 characters or fewer.")
      .regex(/^[A-Za-z0-9\s-]{4,12}$/, "Enter a valid pin or postal code."),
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

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter the email address for your account."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must be 72 characters or fewer.")
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).+$/,
        "Password must include at least one letter and one number."
      ),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match.",
        path: ["confirmPassword"],
      });
    }
  });

export const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .max(20, "Contact number must be 20 characters or fewer.")
    .refine(
      (val) => val === "" || /^[+\d\s()-]{7,20}$/.test(val),
      "Enter a valid contact number."
    )
    .optional()
    .default(""),
  institutionName: z
    .string()
    .trim()
    .min(2, "Institution name must be at least 2 characters.")
    .max(160, "Institution name must be 160 characters or fewer."),
  studyYear: z.string().trim().min(2, "Select your current stage of study."),
  address: z
    .string()
    .trim()
    .max(250, "Address must be 250 characters or fewer.")
    .optional()
    .default(""),
  city: z.string().trim().max(80, "City must be 80 characters or fewer."),
  state: z.string().trim().max(80, "State must be 80 characters or fewer."),
  country: z
    .string()
    .trim()
    .max(80, "Country must be 80 characters or fewer.")
    .optional()
    .default("India"),
  pinCode: z
    .string()
    .trim()
    .max(12, "Pin code must be 12 characters or fewer.")
    .refine(
      (val) => val === "" || /^[A-Za-z0-9\s-]{4,12}$/.test(val),
      "Enter a valid pin or postal code."
    )
    .optional()
    .default(""),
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
