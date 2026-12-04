import { describe, expect, it } from "vitest";
import {
  contactSchema,
  loginSchema,
  profileUpdateSchema,
  registerSchema,
} from "@/lib/validators/auth";

describe("Auth & Support Form Zod Validators", () => {
  it("validates a complete student registration payload", () => {
    const result = registerSchema.safeParse({
      fullName: "Ananya Sharma",
      email: "ananya@example.edu",
      institutionName: "St. John's Medical College",
      studyYear: "MBBS Year 2",
      password: "Password123",
      confirmPassword: "Password123",
      acceptPolicies: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects mismatched registration passwords and missing policy acceptance", () => {
    const result = registerSchema.safeParse({
      fullName: "Ananya Sharma",
      email: "ananya@example.edu",
      institutionName: "GMC",
      studyYear: "MBBS Year 1",
      password: "Password123",
      confirmPassword: "Different123",
      acceptPolicies: false,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      expect(errors.confirmPassword).toBeDefined();
      expect(errors.acceptPolicies).toBeDefined();
    }
  });

  it("validates login credentials and rejects blank passwords", () => {
    expect(
      loginSchema.safeParse({
        email: "student@example.edu",
        password: "Secret123",
      }).success
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        email: "not-an-email",
        password: "",
      }).success
    ).toBe(false);
  });

  it("validates profile update schema with graphics and passport enums", () => {
    expect(
      profileUpdateSchema.safeParse({
        fullName: "Rohan Verma",
        institutionName: "AIIMS",
        studyYear: "CRMI / Internship",
        city: "New Delhi",
        state: "Delhi",
        graphicsPreference: "accessible_2d",
        passportVisibility: "private",
      }).success
    ).toBe(true);
  });

  it("requires synthetic data confirmation on contact form submissions", () => {
    const invalid = contactSchema.safeParse({
      fullName: "Priya Nair",
      email: "priya@example.edu",
      institutionName: "",
      category: "billing",
      subject: "GST receipt question",
      message: "Can I download my itemized GST invoice for Level 2?",
      syntheticConfirmation: false,
    });
    expect(invalid.success).toBe(false);

    const valid = contactSchema.safeParse({
      fullName: "Priya Nair",
      email: "priya@example.edu",
      institutionName: "",
      category: "billing",
      subject: "GST receipt question",
      message: "Can I download my itemized GST invoice for Level 2?",
      syntheticConfirmation: true,
    });
    expect(valid.success).toBe(true);
  });
});
