import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const EXPECTED_TABLES = [
  "roles",
  "profiles",
  "levels",
  "level_prices",
  "challenges",
  "challenge_versions",
  "story_nodes",
  "story_edges",
  "answer_rubrics",
  "assessment_attempts",
  "assessment_responses",
  "student_progress",
  "orders",
  "level_unlocks",
  "payments",
  "refunds",
  "badges",
  "badge_issuances",
  "credential_verifications",
  "content_reviews",
  "audit_logs",
  "support_requests",
] as const;

describe("Supabase Schema, RLS & Seed Verification", () => {
  const root = process.cwd();
  const schemaSql = fs.readFileSync(
    path.join(root, "supabase", "migrations", "20260101000001_initial_schema.sql"),
    "utf8"
  );
  const rlsSql = fs.readFileSync(
    path.join(root, "supabase", "migrations", "20260101000002_rls_policies.sql"),
    "utf8"
  );
  const seedSql = fs.readFileSync(
    path.join(root, "supabase", "seed.sql"),
    "utf8"
  );

  it("creates all 22 normalized PostgreSQL tables and enables RLS on every table", () => {
    expect(EXPECTED_TABLES).toHaveLength(22);

    for (const table of EXPECTED_TABLES) {
      expect(schemaSql).toMatch(
        new RegExp(`CREATE TABLE public\\.${table}\\b`, "i")
      );
      expect(rlsSql).toMatch(
        new RegExp(`ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY;`, "i")
      );
    }
  });

  it("defaults student passport_visibility to private and registers auth user trigger", () => {
    expect(schemaSql).toContain("passport_visibility text NOT NULL DEFAULT 'private'");
    expect(schemaSql).toContain("CREATE TRIGGER on_auth_user_created");
    expect(schemaSql).toContain("CREATE TRIGGER trg_profiles_prevent_role_escalation");
  });

  it("strictly restricts answer_rubrics to content/reviewer/super_admin roles", () => {
    const rubricPoliciesSection = rlsSql.slice(
      rlsSql.indexOf("-- 9. answer_rubrics"),
      rlsSql.indexOf("-- 10. assessment_attempts")
    );
    expect(rubricPoliciesSection).toContain("ON public.answer_rubrics");
    expect(rubricPoliciesSection).not.toContain("TO anon");
    expect(rubricPoliciesSection).not.toContain("'student'");
    expect(rubricPoliciesSection).toContain("super_admin");
    expect(rubricPoliciesSection).toContain("content_admin");
    expect(rubricPoliciesSection).toContain("medical_reviewer");
  });

  it("seeds 6 roles, 5 levels, 5 active prices + inactive bundle, and 6 badges", () => {
    for (const role of [
      "student",
      "super_admin",
      "content_admin",
      "medical_reviewer",
      "finance_admin",
      "support_admin",
    ]) {
      expect(seedSql).toContain(`'${role}'`);
    }

    for (const code of ["L1", "L2", "L3", "L4", "L5"]) {
      expect(seedSql).toContain(`'${code}'`);
    }

    expect(seedSql).toContain("'DWC_LEVEL_1', 'INR', 1017, 1800, 183, 1200, false, true");
    expect(seedSql).toContain("'DWC_LEVEL_5', 'INR', 83898, 1800, 15102, 99000, false, true");
    expect(seedSql).toContain("'BUNDLE_ALL_5', 'INR', 99900, 1800, 17982, 117882, true, false");

    const revisedPricingSql = fs.readFileSync(
      path.join(
        root,
        "supabase",
        "migrations",
        "20260101000005_revised_pricing_plus_5pct.sql"
      ),
      "utf8"
    );
    expect(revisedPricingSql).toContain("155500");

    const grantsSql = fs.readFileSync(
      path.join(
        root,
        "supabase",
        "migrations",
        "20260101000006_table_grants.sql"
      ),
      "utf8"
    );
    expect(grantsSql).toContain("TO service_role");
    expect(grantsSql).toContain("public.profiles");
    expect(grantsSql).toContain("TO authenticated");
    expect(grantsSql).not.toMatch(/GRANT\s+[^;]*public\.profiles[^;]*TO\s+anon/i);
    expect(grantsSql).not.toMatch(/GRANT\s+[^;]*public\.answer_rubrics[^;]*TO\s+anon/i);

    for (const badgeCode of [
      "BADGE_L1",
      "BADGE_L2",
      "BADGE_L3",
      "BADGE_L4",
      "BADGE_L5",
      "DIGITAL_WHITE_COAT",
    ]) {
      expect(seedSql).toContain(`'${badgeCode}'`);
    }
  });

  it("extends profiles with address, country, and pin_code columns and updates handle_new_user", () => {
    const contactMigrationSql = fs.readFileSync(
      path.join(
        root,
        "supabase",
        "migrations",
        "20260101000003_profile_contact_address.sql"
      ),
      "utf8"
    );

    expect(contactMigrationSql).toContain("ADD COLUMN IF NOT EXISTS address");
    expect(contactMigrationSql).toContain("ADD COLUMN IF NOT EXISTS country");
    expect(contactMigrationSql).toContain("ADD COLUMN IF NOT EXISTS pin_code");
    expect(contactMigrationSql).toContain("CREATE OR REPLACE FUNCTION public.handle_new_user()");
  });
});
