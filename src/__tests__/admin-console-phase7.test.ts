import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST as revokeBadgePost } from "@/app/api/admin/badges/revoke/route";
import { GET as challengeBlueprintGet } from "@/app/api/admin/challenges/[stationId]/route";
import { POST as saveDraftPost } from "@/app/api/admin/challenges/draft/route";
import { POST as workflowPost } from "@/app/api/admin/challenges/workflow/route";
import { POST as courseUnlockPost } from "@/app/api/admin/courses/unlock/route";
import { POST as lockPost } from "@/app/api/admin/lock/route";
import { GET as overviewGet } from "@/app/api/admin/overview/route";
import { POST as passwordPost } from "@/app/api/admin/password/route";
import { PATCH as pricingPatch } from "@/app/api/admin/pricing/route";
import { POST as refundPost } from "@/app/api/admin/refunds/route";
import { POST as userRolePost } from "@/app/api/admin/students/role/route";
import { POST as studentUnlockPost } from "@/app/api/admin/students/unlock/route";
import { POST as unlockPost } from "@/app/api/admin/unlock/route";
import { POST as createCourseOrderPost } from "@/app/api/courses/prompt-engineering/checkout/order/route";
import { POST as verifyCoursePaymentPost } from "@/app/api/courses/prompt-engineering/checkout/verify/route";
import { POST as createOrderPost } from "@/app/api/payments/orders/route";
import { POST as sandboxCompletePost } from "@/app/api/payments/sandbox/complete/route";
import { POST as verifyPaymentPost } from "@/app/api/payments/verify/route";
import { submitChallengeResponseAction } from "@/lib/actions/assessment";
import { setSandboxAdminRoleOverrideForTests } from "@/lib/admin/auth";
import {
  isSuperAdminAllowedEmail,
  resetSandboxAdminSecurityStore,
  setSandboxSuperadminGateLockedForTests,
  verifySuperadminPassword,
} from "@/lib/admin/security";
import { resetSandboxAdminStore } from "@/lib/admin/store";
import {
  getCoursePaymentRepository,
  resetSandboxCoursePaymentStore,
} from "@/lib/courses/payments";
import {
  getCredentialRepository,
  resetSandboxCredentialStore,
} from "@/lib/credentials/store";
import { SANDBOX_RAZORPAY_DEFAULTS } from "@/lib/payments/config";
import { computeRazorpayPaymentSignature } from "@/lib/payments/razorpay";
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

describe("Phase 7 Super Admin Allowlist, Password Gate, Role Controls & Governance", () => {
  beforeEach(() => {
    setSandboxAdminRoleOverrideForTests("super_admin");
    resetSandboxAdminSecurityStore();
    resetSandboxPaymentStore();
    resetSandboxCoursePaymentStore();
    resetSandboxCredentialStore({ empty: false });
    resetSandboxAdminStore();
  });

  afterEach(() => {
    setSandboxAdminRoleOverrideForTests(null);
    resetSandboxAdminSecurityStore();
  });

  it("restricts Super Admin allowlist strictly to the 3 authorized emails", () => {
    expect(isSuperAdminAllowedEmail("kvrkkumar@gmail.com")).toBe(true);
    expect(isSuperAdminAllowedEmail("  INFO@AVEERANEX.COM ")).toBe(true);
    expect(isSuperAdminAllowedEmail("aveeranex@gmail.com")).toBe(true);
    expect(isSuperAdminAllowedEmail("someone@example.com")).toBe(false);
    expect(isSuperAdminAllowedEmail("admin@aveeranex.com")).toBe(false);
    expect(isSuperAdminAllowedEmail("")).toBe(false);
  });

  it("denies /admin APIs to Users and non-superadmin Admin roles (no separate features yet)", async () => {
    for (const deniedRole of [
      "student",
      "content_admin",
      "medical_reviewer",
      "finance_admin",
      "support_admin",
    ] as const) {
      setSandboxAdminRoleOverrideForTests(deniedRole);
      expect((await overviewGet()).status).toBe(403);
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
          await saveDraftPost(
            jsonReq("http://localhost:3000/api/admin/challenges/draft", {
              stationId: "L1-S01",
              title: "Unauthorized Edit",
              scenarioBrief: "Unauthorized draft attempt text.",
              learningObjective: "Should fail with 403.",
            })
          )
        ).status
      ).toBe(403);
      expect(
        (
          await studentUnlockPost(
            jsonReq("http://localhost:3000/api/admin/students/unlock", {
              targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
              levelCode: "L1",
              action: "grant",
              reason: "Unauthorized test",
            })
          )
        ).status
      ).toBe(403);
      expect(
        (
          await courseUnlockPost(
            jsonReq("http://localhost:3000/api/admin/courses/unlock", {
              courseSlug: "prompt-engineering",
              targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
              levelCode: "PE2",
              action: "grant",
              reason: "Unauthorized course unlock test",
            })
          )
        ).status
      ).toBe(403);
      expect(
        (
          await userRolePost(
            jsonReq("http://localhost:3000/api/admin/students/role", {
              targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
              targetRole: "content_admin",
              reason: "Unauthorized role change",
            })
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
    }

    setSandboxAdminRoleOverrideForTests("super_admin");
    expect((await overviewGet()).status).toBe(200);
  });

  it("enforces Super Admin password gate unlock, lock, and password configuration changes", async () => {
    setSandboxAdminRoleOverrideForTests("super_admin");
    expect((await verifySuperadminPassword("test@123")).valid).toBe(true);
    expect((await verifySuperadminPassword("wrong-pass")).valid).toBe(false);

    // Lock console -> protected APIs reject with 403 SUPERADMIN_LOCKED
    expect((await lockPost()).status).toBe(200);
    const lockedOverview = await overviewGet();
    expect(lockedOverview.status).toBe(403);
    const lockedJson = (await lockedOverview.json()) as { error: string };
    expect(lockedJson.error).toBe("SUPERADMIN_LOCKED");

    // Wrong password rejected with 401
    const badUnlock = await unlockPost(
      jsonReq("http://localhost:3000/api/admin/unlock", { password: "nope" })
    );
    expect(badUnlock.status).toBe(401);

    // Correct initial password unlocks
    const okUnlock = await unlockPost(
      jsonReq("http://localhost:3000/api/admin/unlock", { password: "test@123" })
    );
    expect(okUnlock.status).toBe(200);
    expect((await overviewGet()).status).toBe(200);

    // Reject mismatched confirmation password
    const mismatchRes = await passwordPost(
      jsonReq("http://localhost:3000/api/admin/password", {
        currentPassword: "test@123",
        newPassword: "NewStrongPassword#2026",
        confirmNewPassword: "MismatchPassword#2026",
      })
    );
    expect(mismatchRes.status).toBe(400);

    // Update password cleanly
    const updateRes = await passwordPost(
      jsonReq("http://localhost:3000/api/admin/password", {
        currentPassword: "test@123",
        newPassword: "NewStrongPassword#2026",
        confirmNewPassword: "NewStrongPassword#2026",
      })
    );
    expect(updateRes.status).toBe(200);

    // Old password invalidated, new password accepted
    setSandboxSuperadminGateLockedForTests(true);
    expect(
      (
        await unlockPost(
          jsonReq("http://localhost:3000/api/admin/unlock", {
            password: "test@123",
          })
        )
      ).status
    ).toBe(401);
    expect(
      (
        await unlockPost(
          jsonReq("http://localhost:3000/api/admin/unlock", {
            password: "NewStrongPassword#2026",
          })
        )
      ).status
    ).toBe(200);
  });

  it("allows Super Admin to promote/demote Users <-> Admin and blocks self-demotion", async () => {
    setSandboxAdminRoleOverrideForTests("super_admin");

    // Promote user -> Admin
    const promoteRes = await userRolePost(
      jsonReq("http://localhost:3000/api/admin/students/role", {
        targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
        targetRole: "content_admin",
        reason: "Temporary review delegate",
      })
    );
    expect(promoteRes.status).toBe(200);

    const afterPromote = (await (await overviewGet()).json()) as {
      students: Array<{ userId: string; roleSlug: string }>;
      auditLogs: Array<{ action: string }>;
    };
    const userRow = afterPromote.students.find(
      (s) => s.userId === SANDBOX_DEFAULT_ACTOR.userId
    );
    expect(userRow?.roleSlug).toBe("content_admin");
    expect(afterPromote.auditLogs.map((a) => a.action)).toContain(
      "user.role.updated"
    );

    // Demote Admin -> User
    const demoteRes = await userRolePost(
      jsonReq("http://localhost:3000/api/admin/students/role", {
        targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
        targetRole: "student",
        reason: "Returning to standard user role",
      })
    );
    expect(demoteRes.status).toBe(200);

    // Self-demotion blocked
    const selfRes = await userRolePost(
      jsonReq("http://localhost:3000/api/admin/students/role", {
        targetUserId: "sandbox-actor-super_admin",
        targetRole: "student",
        reason: "Attempt self demote",
      })
    );
    expect(selfRes.status).toBe(400);
  });

  it("enforces Draft -> Review -> Approved -> Published -> Archived workflow and blocks banned clinical phrases", async () => {
    setSandboxAdminRoleOverrideForTests("super_admin");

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

    expect(
      (
        await workflowPost(
          jsonReq("http://localhost:3000/api/admin/challenges/workflow", {
            stationId: "L1-S02",
            targetStatus: "review",
            reviewNotes: "Ready for review.",
          })
        )
      ).status
    ).toBe(200);

    expect(
      (
        await workflowPost(
          jsonReq("http://localhost:3000/api/admin/challenges/workflow", {
            stationId: "L1-S02",
            targetStatus: "approved",
            reviewNotes: "Non-clinical AI literacy framing verified.",
          })
        )
      ).status
    ).toBe(200);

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
        reason: "Super Admin verified duplicate request",
      })
    );
    expect(refRes.status).toBe(200);
    expect(
      await payRepo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L4")
    ).toBe(false);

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

  it("allows only Super Admin to inspect full station rubrics and blueprints", async () => {
    setSandboxAdminRoleOverrideForTests("super_admin");
    const okRes = await challengeBlueprintGet(
      new Request("http://localhost:3000/api/admin/challenges/L1-S01"),
      { params: Promise.resolve({ stationId: "L1-S01" }) }
    );
    expect(okRes.status).toBe(200);
    const json = (await okRes.json()) as {
      station: {
        stationId: string;
        rubric: { type: string };
        postSubmissionSummary: string;
      };
    };
    expect(json.station.stationId).toBe("L1-S01");
    expect(json.station.rubric.type).toBeTruthy();
    expect(json.station.postSubmissionSummary.length).toBeGreaterThan(10);

    for (const deniedRole of [
      "student",
      "content_admin",
      "medical_reviewer",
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

  it("allows Super Admin QA live evaluation on locked wings without mutating user unlocks", async () => {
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

  it("surfaces course details, fee breakdowns, grants/revokes PE access for Users and Admins, and processes course refunds", async () => {
    setSandboxAdminRoleOverrideForTests("super_admin");
    const courseRepo = getCoursePaymentRepository();

    // 1. Overview includes 4 course levels (PE1–PE4) with exact GST totals and learner course fields
    const initialSnap = (await (await overviewGet()).json()) as {
      courses: Array<{
        levelCode: string;
        totalAmountPaise: number;
        baseAmountPaise: number;
        gstAmountPaise: number;
      }>;
      coursePackage: {
        code: string;
        sku: string;
        totalAmountPaise: number;
        baseAmountPaise: number;
        gstAmountPaise: number;
        paidOrdersCount: number;
      } | null;
      analytics: {
        courseAggregates: Array<{ levelCode: string }>;
        totalCoursePaidRevenuePaise: number;
      };
      students: Array<{
        userId: string;
        unlockedCourses: string[];
        coursesPaidTotalPaise: number;
      }>;
    };
    expect(initialSnap.courses).toHaveLength(4);
    expect(initialSnap.courses.map((c) => c.totalAmountPaise)).toEqual([
      4900, 9900, 29900, 49900,
    ]);
    expect(initialSnap.coursePackage?.code).toBe("ALL");
    expect(initialSnap.coursePackage?.sku).toBe("PE_COURSE_ALL_PACKAGE");
    expect(initialSnap.coursePackage?.totalAmountPaise).toBe(79900);
    expect(
      (initialSnap.coursePackage?.baseAmountPaise ?? 0) +
        (initialSnap.coursePackage?.gstAmountPaise ?? 0)
    ).toBe(79900);
    for (const c of initialSnap.courses) {
      expect(c.baseAmountPaise + c.gstAmountPaise).toBe(c.totalAmountPaise);
    }
    expect(initialSnap.analytics.courseAggregates).toHaveLength(4);
    expect(initialSnap.students[0]?.unlockedCourses).toEqual([]);

    // 2. Grant PE2 to a User -> immediately visible in repository & snapshot
    const grantPe2Res = await courseUnlockPost(
      jsonReq("http://localhost:3000/api/admin/courses/unlock", {
        courseSlug: "prompt-engineering",
        targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
        levelCode: "PE2",
        action: "grant",
        reason: "Granting PE2 for learner review",
      })
    );
    expect(grantPe2Res.status).toBe(200);
    expect(
      await courseRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual(["PE2"]);

    // 3. Revoke PE2 cleanly
    const revokePe2Res = await courseUnlockPost(
      jsonReq("http://localhost:3000/api/admin/courses/unlock", {
        courseSlug: "prompt-engineering",
        targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
        levelCode: "PE2",
        action: "revoke",
        reason: "Completed temporary PE2 preview",
      })
    );
    expect(revokePe2Res.status).toBe(200);
    expect(
      await courseRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual([]);

    // 4. Promote user -> Admin and verify course grant/revoke still strictly applies to Admins
    expect(
      (
        await userRolePost(
          jsonReq("http://localhost:3000/api/admin/students/role", {
            targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
            targetRole: "content_admin",
            reason: "Promote to Admin for course access test",
          })
        )
      ).status
    ).toBe(200);

    expect(
      (
        await courseUnlockPost(
          jsonReq("http://localhost:3000/api/admin/courses/unlock", {
            courseSlug: "prompt-engineering",
            targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
            levelCode: "ALL",
            action: "grant",
            reason: "Grant all courses to Admin",
          })
        )
      ).status
    ).toBe(200);
    expect(
      await courseRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual(["PE1", "PE2", "PE3", "PE4"]);

    expect(
      (
        await courseUnlockPost(
          jsonReq("http://localhost:3000/api/admin/courses/unlock", {
            courseSlug: "prompt-engineering",
            targetUserId: SANDBOX_DEFAULT_ACTOR.userId,
            levelCode: "ALL",
            action: "revoke",
            reason: "Revoke all courses from Admin",
          })
        )
      ).status
    ).toBe(200);
    expect(
      await courseRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual([]);

    // 5. Paid PE3 order appears in courseTransactions, updates revenue, and refunds cleanly
    const orderRes = await createCourseOrderPost(
      jsonReq(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/order",
        {
          levelCode: "PE3",
          billingName: "Dr. Tapaswi S",
          billingState: "Karnataka",
        }
      )
    );
    expect(orderRes.status).toBe(201);
    const { order } = (await orderRes.json()) as {
      order: { id: string; razorpayOrderId: string; totalAmountPaise: number };
    };
    expect(order.totalAmountPaise).toBe(29900);

    const payId = "pay_admin_course_pe3_001";
    const sig = computeRazorpayPaymentSignature(
      order.razorpayOrderId,
      payId,
      SANDBOX_RAZORPAY_DEFAULTS.keySecret
    );
    const verifyRes = await verifyCoursePaymentPost(
      jsonReq(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/verify",
        {
          orderId: order.id,
          razorpayOrderId: order.razorpayOrderId,
          razorpayPaymentId: payId,
          razorpaySignature: sig,
        }
      )
    );
    expect(verifyRes.status).toBe(200);

    const afterPaySnap = (await (await overviewGet()).json()) as {
      courseTransactions: Array<{ orderId: string; orderStatus: string }>;
      analytics: { totalCoursePaidRevenuePaise: number };
      students: Array<{ userId: string; coursesPaidTotalPaise: number }>;
    };
    expect(
      afterPaySnap.courseTransactions.find((tx) => tx.orderId === order.id)
        ?.orderStatus
    ).toBe("paid");
    expect(afterPaySnap.analytics.totalCoursePaidRevenuePaise).toBe(29900);
    expect(
      afterPaySnap.students.find(
        (s) => s.userId === SANDBOX_DEFAULT_ACTOR.userId
      )?.coursesPaidTotalPaise
    ).toBe(29900);

    const refundRes = await refundPost(
      jsonReq("http://localhost:3000/api/admin/refunds", {
        orderId: order.id,
        orderType: "course",
        reason: "Course refund test by Super Admin",
      })
    );
    expect(refundRes.status).toBe(200);
    expect(await courseRepo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "PE3")).toBe(
      false
    );

    const afterRefundSnap = (await (await overviewGet()).json()) as {
      courseTransactions: Array<{ orderId: string; orderStatus: string }>;
      auditLogs: Array<{ action: string }>;
    };
    expect(
      afterRefundSnap.courseTransactions.find((tx) => tx.orderId === order.id)
        ?.orderStatus
    ).toBe("refunded");
    const actions = afterRefundSnap.auditLogs.map((a) => a.action);
    expect(actions).toContain("course.unlock.grant");
    expect(actions).toContain("course.unlock.revoke");
    expect(actions).toContain("course.finance.refund.processed");

    // 6. Entire Course Package (ALL, ₹799) tracks revenue in coursePackage and refunds all 4 unlocks
    const pkgOrderRes = await createCourseOrderPost(
      jsonReq(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/order",
        {
          levelCode: "ALL",
          billingName: "Dr. Tapaswi S",
          billingState: "Karnataka",
        }
      )
    );
    expect(pkgOrderRes.status).toBe(201);
    const { order: pkgOrder } = (await pkgOrderRes.json()) as {
      order: { id: string; razorpayOrderId: string; totalAmountPaise: number };
    };
    expect(pkgOrder.totalAmountPaise).toBe(79900);

    const pkgPayId = "pay_admin_course_all_799";
    const pkgSig = computeRazorpayPaymentSignature(
      pkgOrder.razorpayOrderId,
      pkgPayId,
      SANDBOX_RAZORPAY_DEFAULTS.keySecret
    );
    expect(
      (
        await verifyCoursePaymentPost(
          jsonReq(
            "http://localhost:3000/api/courses/prompt-engineering/checkout/verify",
            {
              orderId: pkgOrder.id,
              razorpayOrderId: pkgOrder.razorpayOrderId,
              razorpayPaymentId: pkgPayId,
              razorpaySignature: pkgSig,
            }
          )
        )
      ).status
    ).toBe(200);
    expect(
      await courseRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual(["PE1", "PE2", "PE3", "PE4"]);

    const afterPkgSnap = (await (await overviewGet()).json()) as {
      coursePackage: { paidOrdersCount: number; revenueTotalPaise: number };
      courseTransactions: Array<{
        orderId: string;
        levelCode: string;
        orderStatus: string;
      }>;
      analytics: { totalCoursePaidRevenuePaise: number };
    };
    expect(afterPkgSnap.coursePackage.paidOrdersCount).toBe(1);
    expect(afterPkgSnap.coursePackage.revenueTotalPaise).toBe(79900);
    expect(afterPkgSnap.analytics.totalCoursePaidRevenuePaise).toBe(79900);
    expect(
      afterPkgSnap.courseTransactions.find((tx) => tx.orderId === pkgOrder.id)
        ?.levelCode
    ).toBe("ALL");

    expect(
      (
        await refundPost(
          jsonReq("http://localhost:3000/api/admin/refunds", {
            orderId: pkgOrder.id,
            orderType: "course",
            reason: "Refund entire ₹799 package test",
          })
        )
      ).status
    ).toBe(200);
    expect(
      await courseRepo.getUnlockedLevelCodes(SANDBOX_DEFAULT_ACTOR.userId)
    ).toEqual([]);
  });

  it("never imports server-only admin store, auth, or security modules into client components", () => {
    const root = process.cwd();
    const files = [
      ...collectTsFiles(path.join(root, "src", "components")),
      ...collectTsFiles(path.join(root, "src", "app")),
    ];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      if (content.includes('"use client"') || content.includes("'use client'")) {
        for (const forbidden of [
          "@/lib/admin/store",
          "@/lib/admin/auth",
          "@/lib/admin/security",
        ]) {
          expect(
            content,
            `Client file leaked admin server module (${forbidden}): ${filePath}`
          ).not.toContain(forbidden);
        }
      }
    }
  });
});
