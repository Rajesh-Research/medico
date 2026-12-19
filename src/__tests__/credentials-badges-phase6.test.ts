import fs from "node:fs";
import path from "node:path";
import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { GET as svgExportGet } from "@/app/api/credentials/[credentialId]/badge.svg/route";
import { GET as pdfExportGet } from "@/app/api/credentials/[credentialId]/certificate/route";
import { BadgeRenderer } from "@/components/badges/BadgeRenderer";
import { WhiteCoatCrest } from "@/components/badges/WhiteCoatCrest";
import { generateQrDataUrl, getVerificationUrl } from "@/lib/badges/qr";
import {
  LEVEL_BADGE_SPECS,
  type LevelBadgeCode,
} from "@/lib/badges/specs";
import {
  buildLevelBadgeSvgString,
  buildWhiteCoatSvgString,
  escapeSvgText,
} from "@/lib/badges/svg-generator";
import {
  getCredentialRepository,
  getSandboxVerificationLogsForTests,
  resetSandboxCredentialStore,
} from "@/lib/credentials/store";
import { SANDBOX_DEFAULT_ACTOR } from "@/lib/payments/store";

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

describe("Phase 6 Parametric SVG Crests, Issuance, Exports & Public Verification", () => {
  beforeEach(() => {
    resetSandboxCredentialStore({ empty: false });
  });

  it("generates parametric SVG shields (400x460) and White Coat crest with XML escaping & brand colors", async () => {
    for (const spec of LEVEL_BADGE_SPECS) {
      const svg = buildLevelBadgeSvgString({
        badgeCode: spec.code as LevelBadgeCode,
        recipientName: 'Priya <script>alert("x")</script>',
        credentialId: `AVNX-TEST-${spec.levelCode}`,
        issuedDate: "02 Dec 2026",
        score: 94,
      });

      expect(svg).toContain('viewBox="0 0 400 460"');
      expect(svg).toContain("#7A1C24");
      expect(svg).toContain(spec.accentHex);
      expect(svg).toContain(spec.title.toUpperCase());
      expect(svg).toContain("AI-READY MEDICO 2030");
      expect(svg).toContain("AI LITERACY · NON-CLINICAL");
      expect(svg).not.toContain("<script>");
      expect(svg).toContain("&lt;script&gt;");
    }

    expect(escapeSvgText(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&apos;");

    const qrUrl = await generateQrDataUrl(
      getVerificationUrl("AVNX-DWC-COAT-2026-DEMO00")
    );
    expect(qrUrl.startsWith("data:image/png;base64,")).toBe(true);

    const coatSvg = buildWhiteCoatSvgString({
      recipientName: "Dr. Tapaswi S",
      institutionName: "Demo Medical College",
      credentialId: "AVNX-DWC-COAT-2026-DEMO00",
      issuedDate: "02 Dec 2026",
      averageScore: 92,
      qrDataUrl: qrUrl,
    });

    expect(coatSvg).toContain('viewBox="0 0 640 760"');
    expect(coatSvg).toContain("AVEERANEX AI-READY MEDICO 2030");
    expect(coatSvg).toContain(
      "Doctors in the Age of AI - AI Awareness and Future Readiness"
    );
    expect(coatSvg).toContain("#2563EB");
    expect(coatSvg).toContain("#0D9488");
    expect(coatSvg).toContain("#7C3AED");
    expect(coatSvg).toContain("#D97706");
    expect(coatSvg).toContain("#BE123C");
    expect(coatSvg).toContain("data:image/png;base64,");
    expect(coatSvg).toContain("NON-CLINICAL EDUCATIONAL AI LITERACY");
  });

  it("issues level badges only when >=80/100 + safety pass and mints Digital White Coat once L1–L5 are earned", async () => {
    resetSandboxCredentialStore({ empty: true });
    const repo = getCredentialRepository();
    const userId = SANDBOX_DEFAULT_ACTOR.userId;

    // Below threshold -> no badge
    const failLowScore = await repo.issueLevelBadgeIfEligible({
      userId,
      levelCode: "L1",
      score: 79,
      safetyPassed: true,
      completedCount: 10,
      recipientName: "Test Learner",
    });
    expect(failLowScore.levelBadge).toBeNull();
    expect(failLowScore.whiteCoat).toBeNull();

    // Missing safety gate -> no badge
    const failSafety = await repo.issueLevelBadgeIfEligible({
      userId,
      levelCode: "L1",
      score: 90,
      safetyPassed: false,
      completedCount: 10,
      recipientName: "Test Learner",
    });
    expect(failSafety.levelBadge).toBeNull();

    // Pass L1..L4 -> 4 badges earned, no White Coat yet
    for (const [lvl, score] of [
      ["L1", 90],
      ["L2", 88],
      ["L3", 86],
      ["L4", 91],
    ] as const) {
      const issued = await repo.issueLevelBadgeIfEligible({
        userId,
        levelCode: lvl,
        score,
        safetyPassed: true,
        completedCount: 10,
        recipientName: "Test Learner",
        institutionName: "Test Medical Institute",
      });
      expect(issued.levelBadge).not.toBeNull();
      expect(issued.levelBadge?.levelCode).toBe(lvl);
      expect(issued.whiteCoat).toBeNull();
    }

    // Pass L5 -> mints L5 badge AND automatically mints Digital White Coat
    const finalIssued = await repo.issueLevelBadgeIfEligible({
      userId,
      levelCode: "L5",
      score: 95,
      safetyPassed: true,
      completedCount: 10,
      recipientName: "Test Learner",
      institutionName: "Test Medical Institute",
    });
    expect(finalIssued.levelBadge?.badgeCode).toBe("BADGE_L5");
    expect(finalIssued.whiteCoat).not.toBeNull();
    expect(finalIssued.whiteCoat?.badgeCode).toBe("DIGITAL_WHITE_COAT");
    expect(finalIssued.whiteCoat?.scoreSnapshot).toBe(90);

    // Idempotency check on repeated call
    const repeatIssued = await repo.issueLevelBadgeIfEligible({
      userId,
      levelCode: "L5",
      score: 95,
      safetyPassed: true,
      completedCount: 10,
      recipientName: "Test Learner",
    });
    expect(repeatIssued.levelBadge?.credentialId).toBe(
      finalIssued.levelBadge?.credentialId
    );
    expect(repeatIssued.whiteCoat?.credentialId).toBe(
      finalIssued.whiteCoat?.credentialId
    );
  });

  it("exports standalone SVG crests and A4 PDF certificates via route handlers while blocking revoked/missing IDs", async () => {
    for (const credId of [
      "AVNX-DWC-L1-2026-DEMO01",
      "AVNX-DWC-COAT-2026-DEMO00",
    ]) {
      const svgRes = await svgExportGet(
        new Request(`http://localhost:3000/api/credentials/${credId}/badge.svg`),
        { params: Promise.resolve({ credentialId: credId }) }
      );
      expect(svgRes.status).toBe(200);
      expect(svgRes.headers.get("Content-Type")).toContain("image/svg+xml");
      const svgText = await svgRes.text();
      expect(svgText).toContain("<svg");
      expect(svgText).toContain(credId);

      const pdfRes = await pdfExportGet(
        new Request(
          `http://localhost:3000/api/credentials/${credId}/certificate`
        ),
        { params: Promise.resolve({ credentialId: credId }) }
      );
      expect(pdfRes.status).toBe(200);
      expect(pdfRes.headers.get("Content-Type")).toBe("application/pdf");
      const pdfBytes = Buffer.from(await pdfRes.arrayBuffer());
      expect(pdfBytes.subarray(0, 5).toString("latin1")).toBe("%PDF-");
      expect(pdfBytes.length).toBeGreaterThan(1500);
    }

    const revokedSvg = await svgExportGet(
      new Request(
        "http://localhost:3000/api/credentials/AVNX-DWC-L1-2026-REVOKED/badge.svg"
      ),
      { params: Promise.resolve({ credentialId: "AVNX-DWC-L1-2026-REVOKED" }) }
    );
    expect(revokedSvg.status).toBe(403);

    const revokedPdf = await pdfExportGet(
      new Request(
        "http://localhost:3000/api/credentials/AVNX-DWC-L1-2026-REVOKED/certificate"
      ),
      { params: Promise.resolve({ credentialId: "AVNX-DWC-L1-2026-REVOKED" }) }
    );
    expect(revokedPdf.status).toBe(403);

    const missingPdf = await pdfExportGet(
      new Request(
        "http://localhost:3000/api/credentials/AVNX-UNKNOWN-999/certificate"
      ),
      { params: Promise.resolve({ credentialId: "AVNX-UNKNOWN-999" }) }
    );
    expect(missingPdf.status).toBe(404);
  });

  it("enforces private-by-default Digital Skills Passport and public /verify states with audit logging", async () => {
    const repo = getCredentialRepository();
    const userId = SANDBOX_DEFAULT_ACTOR.userId;

    // Private by default -> zero PII exposed
    const initialLookup = await repo.getPublicPassportBySlug("dwc-aarav-demo");
    expect(initialLookup).toEqual({
      status: "private",
      slug: "dwc-aarav-demo",
    });

    // Switch to public -> exposes passport crests without email/payment secrets
    await repo.updatePassportVisibility(userId, "public");
    const publicLookup = await repo.getPublicPassportBySlug("dwc-aarav-demo");
    expect(publicLookup.status).toBe("ok");
    if (publicLookup.status === "ok") {
      expect(publicLookup.profile.fullName).toBe(SANDBOX_DEFAULT_ACTOR.fullName);
      expect(publicLookup.credentials).toHaveLength(5);
      expect(publicLookup.whiteCoat?.credentialId).toBe(
        "AVNX-DWC-COAT-2026-DEMO00"
      );
      expect(
        (publicLookup.profile as unknown as Record<string, unknown>).email
      ).toBeUndefined();
    }

    // Re-lock back to private
    await repo.updatePassportVisibility(userId, "private");
    const relocked = await repo.getPublicPassportBySlug("dwc-aarav-demo");
    expect(relocked.status).toBe("private");

    expect(await repo.getPublicPassportBySlug("nonexistent-slug")).toEqual({
      status: "not_found",
      slug: "nonexistent-slug",
    });

    // Public verification outcomes: valid, revoked, not_found
    const validRes = await repo.verifyCredentialPublic(
      "AVNX-DWC-COAT-2026-DEMO00"
    );
    expect(validRes.result).toBe("valid");
    expect(validRes.credential?.badgeCode).toBe("DIGITAL_WHITE_COAT");

    const revokedRes = await repo.verifyCredentialPublic(
      "AVNX-DWC-L1-2026-REVOKED"
    );
    expect(revokedRes.result).toBe("revoked");
    expect(revokedRes.credential?.revocationReason).toBe(
      "Administrative reissue audit test"
    );

    const notFoundRes = await repo.verifyCredentialPublic("AVNX-UNKNOWN-999");
    expect(notFoundRes.result).toBe("not_found");
    expect(notFoundRes.credential).toBeNull();

    const logs = getSandboxVerificationLogsForTests();
    expect(logs.map((l) => l.verificationResult)).toEqual([
      "valid",
      "revoked",
      "not_found",
    ]);
  });

  it("renders BadgeRenderer and WhiteCoatCrest components and keeps server-only PDF/credential internals out of client files", () => {
    const { unmount } = render(
      React.createElement(
        "div",
        null,
        ...LEVEL_BADGE_SPECS.map((spec) =>
          React.createElement(BadgeRenderer, {
            key: spec.code,
            badgeCode: spec.code as LevelBadgeCode,
            recipientName: "Dr. Synthetic Test",
            credentialId: `AVNX-${spec.levelCode}`,
            score: 91,
          })
        ),
        React.createElement(WhiteCoatCrest, {
          recipientName: "Dr. Synthetic Test",
          institutionName: "Demo Medical College",
          credentialId: "AVNX-COAT-TEST",
          issuedDate: "02 Dec 2026",
          averageScore: 91,
        })
      )
    );

    expect(
      screen.getByRole("img", { name: "AI Aware Badge Crest" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Responsible AI Integrator Badge Crest",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: /AVEERANEX AI-Ready Medico 2030 Crest for Dr\. Synthetic Test/i,
      })
    ).toBeInTheDocument();
    unmount();

    const root = process.cwd();
    const clientCandidates = [
      ...collectTsFiles(path.join(root, "src", "components")),
      ...collectTsFiles(path.join(root, "src", "app")),
    ];

    for (const filePath of clientCandidates) {
      const content = fs.readFileSync(filePath, "utf8");
      if (content.includes('"use client"') || content.includes("'use client'")) {
        for (const forbidden of [
          "@/lib/badges/pdf-certificate",
          "@/lib/credentials/store",
        ]) {
          expect(
            content,
            `Client file imported server module (${forbidden}): ${filePath}`
          ).not.toContain(forbidden);
        }
      }
    }
  });
});
