import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST as revokeBadgePost } from "@/app/api/admin/badges/revoke/route";
import { GET as challengeBlueprintGet } from "@/app/api/admin/challenges/[stationId]/route";
import { POST as saveDraftPost } from "@/app/api/admin/challenges/draft/route";
import { POST as workflowPost } from "@/app/api/admin/challenges/workflow/route";
import { GET as overviewGet } from "@/app/api/admin/overview/route";
import { PATCH as pricingPatch } from "@/app/api/admin/pricing/route";
import { POST as refundPost } from "@/app/api/admin/refunds/route";
import { POST as studentUnlockPost } from "@/app/api/admin/students/unlock/route";
import { POST as createOrderPost } from "@/app/api/payments/orders/route";
import { POST as sandboxCompletePost } from "@/app/api/payments/sandbox/complete/route";
import { POST as verifyPaymentPost } from "@/app/api/payments/verify/route";
import { submitChallengeResponseAction } from "@/lib/actions/assessment";
import { setSandboxAdminRoleOverrideForTests } from "@/lib/admin/auth";
import { resetSandboxAdminStore } from "@/lib/admin/store";
import {
  getCredentialRepository,
  resetSandboxCredentialStore,
} from "@/lib/credentials/store";
import {
  getPaymentRepository,
  resetSandboxPaymentStore,
  SANDBOX_DEFAULT_ACTOR,
} from "@/lib/payments/store";

function jsonReq(
  url: string,
  body: unknown,
  method: "POST" | "PATCH" = "POST"
): Request {
  return new Request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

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

describe("Phase 7 Role-Based Admin Console, Workflow Governance & Security", () => {
  beforeEach(() => {
    setSandboxAdminRoleOverrideForTests("super_admin");
    resetSandboxPaymentStore();
    resetSandboxCredentialStore({ empty: false });
    resetSandboxAdminStore();
  });

  afterEach(() => {
    setSandboxAdminRoleOverrideForTests(null);
  });

  it("enforces strict RBAC across student, content_admin, medical_reviewer, finance_admin, support_admin, and super_admin", async () => {
    // Student is completely denied from /api/admin/overview
    setSandboxAdminRoleOverrideForTests("student");
    expect((await overviewGet()).status).toBe(403);

    // Content Admin cannot adjust pricing or process refunds or revoke badges
    setSandboxAdminRoleOverrideForTests("content_admin");
    expect((await overviewGet()).status).toBe(200);
    expect(
      (
        await pricingPatch(
          jsonReq(
            "http://localhost:3000/api/admin/pricing",
            { sku: "DWC_LEVEL_1", baseRupees: 15, isActive: true },
            "PATCH"
          )
        )
      ).status
    ).toBe(403);
    expect(
      (
        await revokeBadgePost(
          jsonReq("http://localhost:3000/api/admin/badges/revoke", {
            credentialId: "AVNX-DWC-L1-2026-DEMO01",
            action: "revoke",
            reason: "Unauthorized test",
          })
        )
      ).status
    ).toBe(403);

    // Finance Admin can manage pricing, cannot edit challenge drafts
    setSandboxAdminRoleOverrideForTests("finance_admin");
    const financeOverview = await overviewGet();
    expect(financeOverview.status).toBe(200);
    expect(
      (
        await pricingPatch(
          jsonReq(
            "http://localhost:3000/api/admin/pricing",
            { sku: "BUNDLE_ALL_5", baseRupees: 999, isActive: true },
            "PATCH"
          )
        )
      ).status
    ).toBe(200);
    expect(
      (
        await saveDraftPost(
          jsonReq("http://localhost:3000/api/admin/challenges/draft", {
            stationId: "L1-S01",
            title: "Updated Station",
            scenarioBrief: "Updated synthetic educational brief text.",
            learningObjective: "Verify outputs responsibly.",
          })
        )
      ).status
    ).toBe(403);

    // Support Admin can revoke badges & grant unlocks, cannot change pricing
    setSandboxAdminRoleOverrideForTests("support_admin");
    expect(
      (
        await studentUnlockPost(
          jsonReq("http://localhost:3000/api/admin/students/unlock", {
            targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
            levelCode: "L1",
            action: "grant",
            reason: "Support grant test",
          })
        )
      ).status
    ).toBe(200);
    expect(
      (
        await pricingPatch(
          jsonReq(
            "http://localhost:3000/api/admin/pricing",
            { sku: "DWC_LEVEL_1", baseRupees: 9, isActive: true },
            "PATCH"
          )
        )
      ).status
    ).toBe(403);
  });

  it("enforces Draft -> Review -> Approved -> Published -> Archived workflow and blocks banned clinical phrases", async () => {
    setSandboxAdminRoleOverrideForTests("content_admin");

    const bannedTitle = ["Certified", "Digital", "Doctor"].join(" ");
    const bannedRes = await saveDraftPost(
      jsonReq("http://localhost:3000/api/admin/challenges/draft", {
        stationId: "L1-S02",
        title: bannedTitle,
        scenarioBrief: "Synthetic educational case scenario description.",
        learningObjective: "Identify uncertainty accurately.",
      })
    );
    expect(bannedRes.status).toBe(400);

    // Save clean Draft
    const draftRes = await saveDraftPost(
      jsonReq("http://localhost:3000/api/admin/challenges/draft", {
        stationId: "L1-S02",
        title: "Refined Synthetic Calibration Check",
        scenarioBrief:
          "Compare simulated model confidence language against primary educational metrics.",
        learningObjective: "Distinguish probability from verified reference rules.",
      })
    );
    expect(draftRes.status).toBe(200);
    const draftJson = (await draftRes.json()) as {
      challenge: { status: string; versionNumber: number };
    };
    expect(draftJson.challenge.status).toBe("draft");

    // Skipping Review/Approved directly to Published must fail (400)
    const skipRes = await workflowPost(
      jsonReq("http://localhost:3000/api/admin/challenges/workflow", {
        stationId: "L1-S02",
        targetStatus: "published",
        reviewNotes: "Trying to skip review",
      })
    );
    expect(skipRes.status).toBe(400);

    // Submit Draft -> Review
    const submitRes = await workflowPost(
      jsonReq("http://localhost:3000/api/admin/challenges/workflow", {
        stationId: "L1-S02",
        targetStatus: "review",
        reviewNotes: "Ready for medical reviewer audit.",
      })
    );
    expect(submitRes.status).toBe(200);

    // Content Admin cannot self-approve a Review item (403)
    const selfApproveRes = await workflowPost(
      jsonReq("http://localhost:3000/api/admin/challenges/workflow", {
        stationId: "L1-S02",
        targetStatus: "approved",
        reviewNotes: "Self approve attempt",
      })
    );
    expect(selfApproveRes.status).toBe(403);

    // Medical Reviewer approves Review -> Approved
    setSandboxAdminRoleOverrideForTests("medical_reviewer");
    const approveRes = await workflowPost(
      jsonReq("http://localhost:3000/api/admin/challenges/workflow", {
        stationId: "L1-S02",
        targetStatus: "approved",
        reviewNotes: "Non-clinical AI literacy framing verified.",
      })
    );
    expect(approveRes.status).toBe(200);

    // Content Admin publishes Approved -> Published, then Archives Published -> Archived
    setSandboxAdminRoleOverrideForTests("content_admin");
    const publishRes = await workflowPost(
      jsonReq("http://localhost:3000/api/admin/challenges/workflow", {
        stationId: "L1-S02",
        targetStatus: "published",
        reviewNotes: "Publish approved revision.",
      })
    );
    expect(publishRes.status).toBe(200);
    const publishJson = (await publishRes.json()) as {
      challenge: { status: string; reviews: Array<{ decision: string }> };
    };
    expect(publishJson.challenge.status).toBe("published");
    expect(publishJson.challenge.reviews.map((r) => r.decision)).toEqual([
      "published",
      "approved",
      "submitted",
    ]);

    const archiveRes = await workflowPost(
      jsonReq("http://localhost:3000/api/admin/challenges/workflow", {
        stationId: "L1-S02",
        targetStatus: "archived",
        reviewNotes: "Superseding with next revision.",
      })
    );
    expect(archiveRes.status).toBe(200);
  });

  it("recalculates 18% GST on pricing updates, processes refunds revoking unlocks, and revokes badges with audit logs", async () => {
    setSandboxAdminRoleOverrideForTests("super_admin");

    // 1. Pricing GST math update
    const priceRes = await pricingPatch(
      jsonReq(
        "http://localhost:3000/api/admin/pricing",
        { sku: "DWC_LEVEL_2", baseRupees: 100, isActive: true },
        "PATCH"
      )
    );
    expect(priceRes.status).toBe(200);
    const priceJson = (await priceRes.json()) as {
      price: { baseAmountPaise: number; gstAmountPaise: number; totalAmountPaise: number };
    };
    expect(priceJson.price.baseAmountPaise).toBe(10000);
    expect(priceJson.price.gstAmountPaise).toBe(1800);
    expect(priceJson.price.totalAmountPaise).toBe(11800);

    // 2. Payment + Refund -> Unlock Revocation
    const orderRes = await createOrderPost(
      jsonReq("http://localhost:3000/api/payments/orders", { levelCode: "L4" })
    );
    const { order } = (await orderRes.json()) as { order: { id: string } };
    const simRes = await sandboxCompletePost(
      jsonReq("http://localhost:3000/api/payments/sandbox/complete", {
        orderId: order.id,
        outcome: "success",
      })
    );
    await verifyPaymentPost(
      jsonReq("http://localhost:3000/api/payments/verify", await simRes.json())
    );

    const payRepo = getPaymentRepository();
    expect(
      await payRepo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L4")
    ).toBe(true);

    const refRes = await refundPost(
      jsonReq("http://localhost:3000/api/admin/refunds", {
        orderId: order.id,
        reason: "Finance admin verified duplicate request",
      })
    );
    expect(refRes.status).toBe(200);
    expect(
      await payRepo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L4")
    ).toBe(false);

    // 3. Badge Revocation -> immediately reflects on verifyCredentialPublic
    const revRes = await revokeBadgePost(
      jsonReq("http://localhost:3000/api/admin/badges/revoke", {
        credentialId: "AVNX-DWC-L2-2026-DEMO02",
        action: "revoke",
        reason: "Phase 7 administrative audit revocation",
      })
    );
    expect(revRes.status).toBe(200);

    const credRepo = getCredentialRepository();
    const verifyAfterRevoke = await credRepo.verifyCredentialPublic(
      "AVNX-DWC-L2-2026-DEMO02"
    );
    expect(verifyAfterRevoke.result).toBe("revoked");

    // 4. Aggregated analytics (no rankings/leaderboards) + audit logs
    const overviewRes = await overviewGet();
    expect(overviewRes.status).toBe(200);
    const snapshot = (await overviewRes.json()) as {
      analytics: {
        leaderboardsDisabled: boolean;
        levelAggregates: Array<{ levelCode: string }>;
      };
      auditLogs: Array<{ action: string }>;
    };
    expect(snapshot.analytics.leaderboardsDisabled).toBe(true);
    expect(snapshot.analytics.levelAggregates).toHaveLength(5);
    expect(
      (snapshot.analytics as unknown as Record<string, unknown>).leaderboard
    ).toBeUndefined();

    const auditActions = snapshot.auditLogs.map((a) => a.action);
    expect(auditActions).toContain("pricing.updated");
    expect(auditActions).toContain("finance.refund.processed");
    expect(auditActions).toContain("badge.revoke");
  });

  it("allows Super Admin, Content Admin, and Medical Reviewer to inspect full station rubrics while blocking other roles", async () => {
    for (const allowedRole of [
      "super_admin",
      "content_admin",
      "medical_reviewer",
    ] as const) {
      setSandboxAdminRoleOverrideForTests(allowedRole);
      const res = await challengeBlueprintGet(
        new Request("http://localhost:3000/api/admin/challenges/L1-S01"),
        { params: Promise.resolve({ stationId: "L1-S01" }) }
      );
      expect(res.status).toBe(200);
      const json = (await res.json()) as {
        station: {
          stationId: string;
          rubric: { type: string };
          postSubmissionSummary: string;
        };
      };
      expect(json.station.stationId).toBe("L1-S01");
      expect(json.station.rubric.type).toBeTruthy();
      expect(json.station.postSubmissionSummary.length).toBeGreaterThan(10);
    }

    for (const deniedRole of [
      "student",
      "finance_admin",
      "support_admin",
    ] as const) {
      setSandboxAdminRoleOverrideForTests(deniedRole);
      const res = await challengeBlueprintGet(
        new Request("http://localhost:3000/api/admin/challenges/L1-S01"),
        { params: Promise.resolve({ stationId: "L1-S01" }) }
      );
      expect(res.status).toBe(403);
    }
  });

  it("allows Super Admin QA live evaluation on locked wings without mutating student unlocks, while blocking student role", async () => {
    const payRepo = getPaymentRepository();
    expect(await payRepo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L3")).toBe(
      false
    );

    const validL3S01Submission = {
      interactionType: "EVIDENCE_MATCH" as const,
      verdicts: {
        l3_s01_c1: "supported" as const,
        l3_s01_c2: "contradicted" as const,
        l3_s01_c3: "contradicted" as const,
        l3_s01_c4: "unverified" as const,
      },
    };

    setSandboxAdminRoleOverrideForTests("super_admin");
    const qaGrade = await submitChallengeResponseAction({
      stationId: "L3-S01",
      adminPreview: true,
      submission: validL3S01Submission,
    });
    expect(qaGrade.stationId).toBe("L3-S01");
    expect(qaGrade.scoreAwarded).toBe(10);
    expect(qaGrade.passed).toBe(true);
    expect(await payRepo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L3")).toBe(
      false
    );

    setSandboxAdminRoleOverrideForTests("student");
    await expect(
      submitChallengeResponseAction({
        stationId: "L3-S01",
        adminPreview: true,
        submission: validL3S01Submission,
      })
    ).rejects.toThrow(/LEVEL_LOCKED/);
  });

  it("never imports server-only admin store or auth resolvers into client components", () => {
    const root = process.cwd();
    const files = [
      ...collectTsFiles(path.join(root, "src", "components")),
      ...collectTsFiles(path.join(root, "src", "app")),
    ];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      if (content.includes('"use client"') || content.includes("'use client'")) {
        for (const forbidden of ["@/lib/admin/store", "@/lib/admin/auth"]) {
          expect(
            content,
            `Client file leaked admin server module (${forbidden}): ${filePath}`
          ).not.toContain(forbidden);
        }
      }
    }
  });
});
