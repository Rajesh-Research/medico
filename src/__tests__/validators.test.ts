import { describe, expect, it } from "vitest";
import {
  contactSchema,
  forgotPasswordSchema,
  loginSchema,
  profileUpdateSchema,
  registerSchema,
  resetPasswordSchema,
  STUDY_YEAR_OPTIONS,
} from "@/lib/validators/auth";

describe("Auth & Support Form Zod Validators", () => {
  it("validates a complete student registration payload", () => {
    const result = registerSchema.safeParse({
      fullName: "Ananya Sharma",
      email: "ananya@example.edu",
      phone: "+91 98765 43210",
      institutionName: "St. John's Medical College",
      studyYear: "MBBS Year 3",
      address: "12 Residency Road, Ashok Nagar",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      pinCode: "560025",
      password: "Password123",
      confirmPassword: "Password123",
      acceptPolicies: true,
    });
    expect(result.success).toBe(true);
  });

  it("restricts MBBS study options to Year 3 onwards and includes Postgraduate (PG) options", () => {
    expect(STUDY_YEAR_OPTIONS).not.toContain("MBBS Year 1");
    expect(STUDY_YEAR_OPTIONS).not.toContain("MBBS Year 2");
    expect(STUDY_YEAR_OPTIONS).toContain("MBBS Year 3");
    expect(STUDY_YEAR_OPTIONS).toContain("MBBS Year 4");
    expect(STUDY_YEAR_OPTIONS).toContain("MBBS Year 5");
    expect(STUDY_YEAR_OPTIONS).toContain("CRMI / Internship");
    expect(STUDY_YEAR_OPTIONS).toContain("MD / MS Resident (Year 1)");
    expect(STUDY_YEAR_OPTIONS).toContain("DM / MCh Super-Specialty Fellow");

    const basePayload = {
      fullName: "Ananya Sharma",
      email: "ananya@example.edu",
      phone: "+91 98765 43210",
      institutionName: "GMC",
      address: "45 Medical Enclave",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      pinCode: "600003",
      password: "Password123",
      confirmPassword: "Password123",
      acceptPolicies: true,
    };

    expect(
      registerSchema.safeParse({ ...basePayload, studyYear: "MBBS Year 1" })
        .success
    ).toBe(false);
    expect(
      registerSchema.safeParse({ ...basePayload, studyYear: "MBBS Year 2" })
        .success
    ).toBe(false);
  });

  it("rejects mismatched registration passwords and missing policy acceptance", () => {
    const result = registerSchema.safeParse({
      fullName: "Ananya Sharma",
      email: "ananya@example.edu",
      phone: "+91 98765 43210",
      institutionName: "GMC",
      studyYear: "MBBS Year 3",
      address: "45 Medical Enclave",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      pinCode: "600003",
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

  it("rejects missing address, invalid contact number, and invalid pin code on registration", () => {
    const result = registerSchema.safeParse({
      fullName: "Ananya Sharma",
      email: "ananya@example.edu",
      phone: "abc",
      institutionName: "GMC",
      studyYear: "MD / MS Resident (Year 1)",
      address: "123",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      pinCode: "@@",
      password: "Password123",
      confirmPassword: "Password123",
      acceptPolicies: true,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      expect(errors.phone).toBeDefined();
      expect(errors.address).toBeDefined();
      expect(errors.pinCode).toBeDefined();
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

  it("validates forgotPasswordSchema and resetPasswordSchema", () => {
    expect(
      forgotPasswordSchema.safeParse({ email: "medico@example.edu" }).success
    ).toBe(true);
    expect(
      forgotPasswordSchema.safeParse({ email: "invalid-email" }).success
    ).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        password: "Password123",
        confirmPassword: "Password123",
      }).success
    ).toBe(true);
    expect(
      resetPasswordSchema.safeParse({
        password: "short",
        confirmPassword: "short",
      }).success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        password: "Password123",
        confirmPassword: "Mismatch123",
      }).success
    ).toBe(false);
  });
});
