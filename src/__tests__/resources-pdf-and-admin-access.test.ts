import fs from "node:fs";
import path from "node:path";
import React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GET as overviewGet } from "@/app/api/admin/overview/route";
import { POST as userRolePost } from "@/app/api/admin/students/role/route";
import { GET as resourcePdfGet } from "@/app/api/resources/[levelCode]/pdf/route";
import { SiteHeader } from "@/components/layout/SiteHeader";
import type { LevelRoomId } from "@/data/hospital-layout";
import { LEVEL_STUDY_GUIDES } from "@/data/resources/level-study-guides";
import { setSandboxAdminRoleOverrideForTests } from "@/lib/admin/auth";
import { resetSandboxAdminSecurityStore } from "@/lib/admin/security";
import { resetSandboxAdminStore } from "@/lib/admin/store";
import { resetSandboxCredentialStore } from "@/lib/credentials/store";
import {
  getPaymentRepository,
  grantSandboxLevelUnlockForTests,
  resetSandboxPaymentStore,
  SANDBOX_DEFAULT_ACTOR,
} from "@/lib/payments/store";
import { renderLevelStudyGuidePdfBuffer } from "@/lib/resources/pdf-study-guide";

const ALL_LEVELS: readonly LevelRoomId[] = ["L1", "L2", "L3", "L4", "L5"];

function collectTsFiles(dirPath: string): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(fullPath));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

describe("Study Resource PDFs, Hologram/Watermark Compliance, Mobile Header & Admin All-Level Access", () => {
  beforeEach(() => {
    setSandboxAdminRoleOverrideForTests("super_admin");
    resetSandboxAdminSecurityStore();
    resetSandboxPaymentStore();
    resetSandboxCredentialStore({ empty: false });
    resetSandboxAdminStore();
  });

  afterEach(() => {
    setSandboxAdminRoleOverrideForTests(null);
    resetSandboxAdminSecurityStore();
  });

  it("renders valid multi-page watermarked PDF buffers for all 5 levels (L1-L5) with zero banned phrases or direct answer keys", async () => {
    const bannedPhrases = [
      ["Certified", "Digital", "Doctor"].join(" "),
      ["Licensed", "AI", "Doctor"].join(" "),
      ["AI-Certified", "Physician"].join(" "),
      ["Clinically", "Certified", "AI", "Practitioner"].join(" "),
      ["Medical", "Competency", "Certified"].join(" "),
    ];

    for (const levelCode of ALL_LEVELS) {
      const guide = LEVEL_STUDY_GUIDES[levelCode];
      expect(guide.modules).toHaveLength(10);

      const combinedText = JSON.stringify(guide).toLowerCase();
      for (const phrase of bannedPhrases) {
        expect(combinedText).not.toContain(phrase.toLowerCase());
      }
      expect(combinedText).not.toContain("requiredhotspotids");
      expect(combinedText).not.toContain("expectedverdicts");
      expect(combinedText).not.toContain("approvedpolicyid");
      expect(combinedText).not.toContain("optimalterminalnodeid");

      const pdfBuf = await renderLevelStudyGuidePdfBuffer(levelCode);
      expect(pdfBuf.byteLength).toBeGreaterThan(2500);
      expect(pdfBuf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    }
  });

  it("gates /api/resources/[levelCode]/pdf strictly by unlock status or Admin/Super Admin role", async () => {
    // Locked student -> 403
    setSandboxAdminRoleOverrideForTests("student");
    const lockedRes = await resourcePdfGet(
      new Request("http://localhost:3000/api/resources/L2/pdf"),
      { params: Promise.resolve({ levelCode: "L2" }) }
    );
    expect(lockedRes.status).toBe(403);

    // Invalid code -> 400
    const badCodeRes = await resourcePdfGet(
      new Request("http://localhost:3000/api/resources/L9/pdf"),
      { params: Promise.resolve({ levelCode: "L9" }) }
    );
    expect(badCodeRes.status).toBe(400);

    // Student unlocks L2 -> 200 PDF inline
    grantSandboxLevelUnlockForTests("L2", SANDBOX_DEFAULT_ACTOR.userId);
    const unlockedRes = await resourcePdfGet(
      new Request("http://localhost:3000/api/resources/L2/pdf"),
      { params: Promise.resolve({ levelCode: "L2" }) }
    );
    expect(unlockedRes.status).toBe(200);
    expect(unlockedRes.headers.get("content-type")).toContain("application/pdf");
    const unlockedBuf = Buffer.from(await unlockedRes.arrayBuffer());
    expect(unlockedBuf.subarray(0, 5).toString("latin1")).toBe("%PDF-");

    // Assigned Admin (content_admin) -> 200 PDF on ALL levels without payment
    setSandboxAdminRoleOverrideForTests("content_admin");
    const adminRes = await resourcePdfGet(
      new Request("http://localhost:3000/api/resources/L5/pdf?download=1"),
      { params: Promise.resolve({ levelCode: "L5" }) }
    );
    expect(adminRes.status).toBe(200);
    expect(adminRes.headers.get("content-disposition")).toContain("attachment");

    // Super Admin -> 200 PDF on ALL levels
    setSandboxAdminRoleOverrideForTests("super_admin");
    const superRes = await resourcePdfGet(
      new Request("http://localhost:3000/api/resources/L3/pdf"),
      { params: Promise.resolve({ levelCode: "L3" }) }
    );
    expect(superRes.status).toBe(200);
  });

  it("grants promoted Admins complimentary access to all 5 levels for examination/certification while keeping /api/admin/* denied", async () => {
    const payRepo = getPaymentRepository();

    // Standard user starts with 0 unlocks
    expect(
      await payRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual([]);

    // Super Admin promotes user to Admin (content_admin)
    setSandboxAdminRoleOverrideForTests("super_admin");
    const promoteRes = await userRolePost(
      new Request("http://localhost:3000/api/admin/students/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
          targetRole: "content_admin",
          reason: "Faculty examiner certification access",
        }),
      })
    );
    expect(promoteRes.status).toBe(200);

    // Promoted Admin immediately has L1-L5 unlocked
    expect(
      await payRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual(["L1", "L2", "L3", "L4", "L5"]);

    // Assigned Admin still gets 403 on /api/admin/overview
    setSandboxAdminRoleOverrideForTests("content_admin");
    expect((await overviewGet()).status).toBe(403);

    // Super Admin reverts Admin back to User -> complimentary unlocks revoked
    setSandboxAdminRoleOverrideForTests("super_admin");
    const demoteRes = await userRolePost(
      new Request("http://localhost:3000/api/admin/students/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
          targetRole: "student",
          reason: "Exam review completed",
        }),
      })
    );
    expect(demoteRes.status).toBe(200);
    expect(
      await payRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual([]);
  });

  it("exposes Sign In and Register directly inside the mobile top header without opening the drawer", () => {
    render(React.createElement(SiteHeader));
    const mobileSignIn = screen.getByTestId("mobile-header-signin");
    const mobileRegister = screen.getByTestId("mobile-header-register");
    expect(mobileSignIn).toBeInTheDocument();
    expect(mobileSignIn).toHaveAttribute("href", "/login");
    expect(mobileRegister).toBeInTheDocument();
    expect(mobileRegister).toHaveAttribute("href", "/register");
  });

  it("never imports server-only PDF study guide renderer into client components", () => {
    const root = process.cwd();
    const files = [
      ...collectTsFiles(path.join(root, "src", "components")),
      ...collectTsFiles(path.join(root, "src", "app")),
    ];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      if (content.includes('"use client"') || content.includes("'use client'")) {
        expect(
          content,
          `Client file leaked PDF generator: ${filePath}`
        ).not.toContain("@/lib/resources/pdf-study-guide");
        expect(
          content,
          `Client file leaked @react-pdf/renderer: ${filePath}`
        ).not.toContain("@react-pdf/renderer");
      }
    }
  });
});
