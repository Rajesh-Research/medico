import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { LEVELS_CATALOG } from "@/data/catalog";
import {
  PROMPT_COURSE_ALL_PACKAGE,
  PROMPT_COURSE_LEVELS,
  PROMPT_COURSE_META,
  type PromptCourseCheckoutCode,
  type PromptCourseLevelCode,
} from "@/data/courses/prompt-engineering";
import type { LevelRoomId } from "@/data/hospital-layout";
import { ALL_SERVER_CHALLENGES } from "@/data/kb/registry";
import {
  AdminForbiddenError,
  AdminValidationError,
} from "@/lib/admin/auth";
import {
  canTransitionChallengeStatus,
  hasAdminPermission,
  isAssignedAdminRole,
  isSuperAdminRole,
} from "@/lib/admin/rbac";
import { isSuperAdminAllowedEmail } from "@/lib/admin/security";
import type {
  AdminActor,
  AdminAggregatedAnalytics,
  AdminAuditLogRow,
  AdminBadgeIssuanceRow,
  AdminChallengeWorkflowItem,
  AdminConsoleSnapshot,
  AdminCourseLevelSummary,
  AdminCoursePackageSummary,
  AdminCourseTransactionRow,
  AdminLevelAggregate,
  AdminPriceRow,
  AdminStudentRow,
  AdminTransactionRow,
} from "@/lib/admin/types";
import {
  adminProcessSandboxCourseRefund,
  adminSetSandboxCourseUnlock,
  ALL_PROMPT_COURSE_LEVEL_CODES,
  CoursePaymentValidationError,
  getSandboxCourseSnapshotForAdmin,
} from "@/lib/courses/payments";
import type { CheckoutLevelCode } from "@/lib/payments/types";
import {
  adminSetSandboxBadgeStatus,
  getSandboxCredentialsSnapshotForAdmin,
} from "@/lib/credentials/store";
import {
  adminProcessSandboxRefund,
  adminSetSandboxLevelUnlock,
  adminSyncSandboxAdminRoleUnlocks,
  getSandboxPaymentSnapshotForAdmin,
  PaymentValidationError,
} from "@/lib/payments/store";
import type {
  ChallengeStatus,
  Database,
  Json,
  RoleSlug,
} from "@/lib/supabase/database.types";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import { containsBannedClinicalPhrase } from "@/lib/validators/admin";

const ALL_LEVEL_CODES: readonly LevelRoomId[] = ["L1", "L2", "L3", "L4", "L5"];

interface CourseSummaryUnlockInput {
  levelCode: PromptCourseLevelCode;
  unlockSource: "free" | "payment" | "admin_grant" | "scholarship";
  revokedAt: string | null;
}

interface CourseSummaryOrderInput {
  levelCode: PromptCourseCheckoutCode;
  status: string;
  totalAmountPaise: number;
}

function buildCoursePackageSummary(
  orders: readonly CourseSummaryOrderInput[]
): AdminCoursePackageSummary {
  const paidOrders = orders.filter(
    (o) => o.levelCode === "ALL" && o.status === "paid"
  );
  return {
    courseSlug: PROMPT_COURSE_META.slug,
    courseTitle: PROMPT_COURSE_META.title,
    code: "ALL",
    sku: PROMPT_COURSE_ALL_PACKAGE.sku,
    title: PROMPT_COURSE_ALL_PACKAGE.title,
    priceRupees: PROMPT_COURSE_ALL_PACKAGE.priceRupees,
    individualSumRupees: PROMPT_COURSE_ALL_PACKAGE.individualSumRupees,
    savingsRupees: PROMPT_COURSE_ALL_PACKAGE.savingsRupees,
    baseAmountPaise: PROMPT_COURSE_ALL_PACKAGE.price.basePaise,
    gstAmountPaise: PROMPT_COURSE_ALL_PACKAGE.price.gstPaise,
    totalAmountPaise: PROMPT_COURSE_ALL_PACKAGE.price.totalPaise,
    paidOrdersCount: paidOrders.length,
    revenueTotalPaise: paidOrders.reduce(
      (sum, o) => sum + o.totalAmountPaise,
      0
    ),
  };
}

function buildCourseSummaries(
  unlocks: readonly CourseSummaryUnlockInput[],
  orders: readonly CourseSummaryOrderInput[]
): AdminCourseLevelSummary[] {
  return PROMPT_COURSE_LEVELS.map((lvl) => {
    const activeUnlocks = unlocks.filter(
      (u) => u.levelCode === lvl.code && u.revokedAt === null
    );
    const adminGrantedCount = activeUnlocks.filter(
      (u) => u.unlockSource === "admin_grant" || u.unlockSource === "scholarship"
    ).length;
    const paidUnlocksCount = activeUnlocks.filter(
      (u) => u.unlockSource === "payment"
    ).length;
    const paidOrders = orders.filter(
      (o) => o.levelCode === lvl.code && o.status === "paid"
    );

    return {
      courseSlug: PROMPT_COURSE_META.slug,
      courseTitle: PROMPT_COURSE_META.title,
      levelCode: lvl.code,
      levelNumber: lvl.levelNumber,
      slug: lvl.slug,
      title: lvl.title,
      shortTitle: lvl.shortTitle,
      checkoutTitle: lvl.checkoutTitle,
      audience: lvl.audience,
      sku: lvl.sku,
      priceLabel: lvl.priceLabel,
      freeModuleNumbers: [...lvl.freeModuleNumbers],
      paidModuleNumbers: [...lvl.paidModuleNumbers],
      moduleNumbers: [...lvl.moduleNumbers],
      caseCount: lvl.caseCount,
      labCount: lvl.labCount,
      hasStatsAndGraphs: Boolean(lvl.hasThesisToolkit),
      baseAmountPaise: lvl.price?.basePaise ?? 0,
      gstAmountPaise: lvl.price?.gstPaise ?? 0,
      totalAmountPaise: lvl.price?.totalPaise ?? 0,
      unlockedStudentsCount: activeUnlocks.length,
      adminGrantedCount,
      paidUnlocksCount,
      paidOrdersCount: paidOrders.length,
      revenueTotalPaise: paidOrders.reduce(
        (sum, o) => sum + o.totalAmountPaise,
        0
      ),
    };
  });
}

export interface AdminRepository {
  getConsoleSnapshot(actor: AdminActor): Promise<AdminConsoleSnapshot>;
  grantOrRevokeStudentUnlock(params: {
    actor: AdminActor;
    targetUserId: string;
    levelCode: LevelRoomId | "ALL";
    action: "grant" | "revoke";
    reason: string;
  }): Promise<void>;
  grantOrRevokeCourseUnlock(params: {
    actor: AdminActor;
    courseSlug: "prompt-engineering";
    targetUserId: string;
    levelCode: PromptCourseLevelCode | "ALL";
    action: "grant" | "revoke";
    reason: string;
  }): Promise<void>;
  updateUserRole(params: {
    actor: AdminActor;
    targetUserId: string;
    targetRole: "student" | "content_admin";
    reason: string;
  }): Promise<{ targetUserId: string; roleSlug: RoleSlug }>;
  updateLevelPrice(params: {
    actor: AdminActor;
    sku: string;
    baseRupees: number;
    isActive: boolean;
  }): Promise<AdminPriceRow>;
  saveChallengeDraft(params: {
    actor: AdminActor;
    stationId: string;
    title: string;
    scenarioBrief: string;
    learningObjective: string;
  }): Promise<AdminChallengeWorkflowItem>;
  transitionChallengeWorkflow(params: {
    actor: AdminActor;
    stationId: string;
    targetStatus: ChallengeStatus;
    reviewNotes: string;
  }): Promise<AdminChallengeWorkflowItem>;
  processAdminRefund(params: {
    actor: AdminActor;
    orderId: string;
    orderType?: "level" | "course";
    reason: string;
  }): Promise<void>;
  revokeOrReinstateBadge(params: {
    actor: AdminActor;
    credentialId: string;
    action: "revoke" | "reinstate";
    reason: string;
  }): Promise<AdminBadgeIssuanceRow>;
}

interface SandboxAdminDbState {
  prices: Map<string, AdminPriceRow>;
  challenges: Map<string, AdminChallengeWorkflowItem>;
  userRoles: Map<string, RoleSlug>;
  auditLogs: AdminAuditLogRow[];
}

declare global {
  var __aveeranexSandboxAdmin: SandboxAdminDbState | undefined;
}

const VALID_STRUCTURAL_TRANSITIONS = new Set([
  "draft->review",
  "review->approved",
  "review->draft",
  "approved->published",
  "published->archived",
  "archived->draft",
]);

function seedSandboxAdminState(state: SandboxAdminDbState): void {
  state.prices.clear();
  state.challenges.clear();
  state.userRoles.clear();
  state.auditLogs.length = 0;

  for (const lvl of LEVELS_CATALOG) {
    const sku = `DWC_LEVEL_${lvl.levelNumber}`;
    state.prices.set(sku, {
      sku,
      levelCode: lvl.code,
      label: `${lvl.code}: ${lvl.title}`,
      baseRupees: lvl.price.baseRupees,
      baseAmountPaise: lvl.price.basePaise,
      gstAmountPaise: lvl.price.gstPaise,
      totalAmountPaise: lvl.price.totalPaise,
      isBundle: false,
      isActive: true,
    });
  }

  state.prices.set("BUNDLE_ALL_5", {
    sku: "BUNDLE_ALL_5",
    levelCode: null,
    label: "All-Level Promotional Bundle (Admin Toggle Only)",
    baseRupees: 999,
    baseAmountPaise: 99900,
    gstAmountPaise: 17982,
    totalAmountPaise: 117882,
    isBundle: true,
    isActive: false,
  });

  const now = new Date().toISOString();
  for (const ch of ALL_SERVER_CHALLENGES) {
    state.challenges.set(ch.stationId, {
      stationId: ch.stationId,
      levelCode: ch.levelCode,
      challengeNumber: ch.challengeNumber,
      title: ch.title,
      interactionType: ch.interactionType,
      isMandatorySafety: ch.isMandatorySafety,
      status: "published",
      versionNumber: 1,
      scenarioBrief: ch.aivaIntroDialogue[0]
        ? `${ch.subtitle} — ${ch.aivaIntroDialogue[0]}`
        : ch.subtitle,
      learningObjective: ch.learningObjective,
      updatedAt: now,
      reviews: [],
    });
  }
}

function getSandboxAdminState(): SandboxAdminDbState {
  if (!globalThis.__aveeranexSandboxAdmin) {
    globalThis.__aveeranexSandboxAdmin = {
      prices: new Map(),
      challenges: new Map(),
      userRoles: new Map(),
      auditLogs: [],
    };
    seedSandboxAdminState(globalThis.__aveeranexSandboxAdmin);
  }
  return globalThis.__aveeranexSandboxAdmin;
}

export function resetSandboxAdminStore(): void {
  const state = getSandboxAdminState();
  seedSandboxAdminState(state);
}

export function recordSandboxAdminAudit(params: {
  actor: AdminActor;
  action: string;
  entityType: string;
  entityId: string;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
}): void {
  appendSandboxAudit(
    params.actor,
    params.action,
    params.entityType,
    params.entityId,
    params.beforeState ?? null,
    params.afterState ?? null
  );
}

function appendSandboxAudit(
  actor: AdminActor,
  action: string,
  entityType: string,
  entityId: string,
  beforeState: Record<string, unknown> | null,
  afterState: Record<string, unknown> | null
): void {
  getSandboxAdminState().auditLogs.unshift({
    id: crypto.randomUUID(),
    actorId: actor.userId,
    actorRole: actor.role,
    action,
    entityType,
    entityId,
    beforeState,
    afterState,
    createdAt: new Date().toISOString(),
  });
}

class SandboxAdminRepository implements AdminRepository {
  async getConsoleSnapshot(actor: AdminActor): Promise<AdminConsoleSnapshot> {
    if (!hasAdminPermission(actor.role, "view_console")) {
      throw new AdminForbiddenError("view_console", actor.role);
    }

    const adminState = getSandboxAdminState();
    const paySnap = getSandboxPaymentSnapshotForAdmin();
    const credSnap = getSandboxCredentialsSnapshotForAdmin();
    const courseSnap = getSandboxCourseSnapshotForAdmin();

    const canViewCourseSummary =
      hasAdminPermission(actor.role, "view_analytics") ||
      hasAdminPermission(actor.role, "manage_students") ||
      hasAdminPermission(actor.role, "manage_pricing");

    const courses: AdminCourseLevelSummary[] = canViewCourseSummary
      ? buildCourseSummaries(courseSnap.unlocks, courseSnap.orders)
      : [];
    const coursePackage: AdminCoursePackageSummary | null = canViewCourseSummary
      ? buildCoursePackageSummary(courseSnap.orders)
      : null;

    // Build student list without exposing any ranking/leaderboard score sorting
    const students: AdminStudentRow[] = hasAdminPermission(
      actor.role,
      "manage_students"
    )
      ? credSnap.profiles.map((prof) => {
          const email = "learner.demo@aveeranex.com";
          const roleSlug = adminState.userRoles.get(prof.userId) ?? "student";
          const hasAllLevelComplimentary =
            isSuperAdminRole(roleSlug) ||
            isAssignedAdminRole(roleSlug) ||
            isSuperAdminAllowedEmail(email);
          const unlocked: LevelRoomId[] = hasAllLevelComplimentary
            ? [...ALL_LEVEL_CODES]
            : paySnap.unlocks
                .filter((u) => u.userId === prof.userId && u.revokedAt === null)
                .map((u) => u.levelCode)
                .sort();
          const hasAllCourseComplimentary =
            isSuperAdminRole(roleSlug) || isSuperAdminAllowedEmail(email);
          const activeUserCourseUnlocks = courseSnap.unlocks.filter(
            (u) =>
              u.userId === prof.userId &&
              u.courseSlug === PROMPT_COURSE_META.slug &&
              u.revokedAt === null
          );
          const courseUnlockSources: AdminStudentRow["courseUnlockSources"] = {};
          let unlockedCourses: PromptCourseLevelCode[];
          if (hasAllCourseComplimentary) {
            unlockedCourses = [...ALL_PROMPT_COURSE_LEVEL_CODES];
            for (const code of ALL_PROMPT_COURSE_LEVEL_CODES) {
              courseUnlockSources[code] = "super_admin";
            }
          } else {
            const codeSet = new Set<PromptCourseLevelCode>();
            for (const u of activeUserCourseUnlocks) {
              codeSet.add(u.levelCode);
              courseUnlockSources[u.levelCode] = u.unlockSource;
            }
            unlockedCourses = ALL_PROMPT_COURSE_LEVEL_CODES.filter((c) =>
              codeSet.has(c)
            );
          }

          const userPaidLevelOrders = paySnap.orders.filter(
            (o) => o.userId === prof.userId && o.status === "paid"
          );
          const userPaidCourseOrders = courseSnap.orders.filter(
            (o) => o.userId === prof.userId && o.status === "paid"
          );
          const masteredCount = credSnap.progress.filter(
            (p) => p.userId === prof.userId && p.status === "completed"
          ).length;

          return {
            userId: prof.userId,
            email,
            fullName: prof.fullName,
            phone: "+91 98765 43210",
            address: "12 Medical Enclave, Indiranagar",
            city: prof.city || "Bengaluru",
            state: prof.state || "Karnataka",
            country: "India",
            pinCode: "560038",
            institutionName: prof.institutionName,
            studyYear: prof.studyYear,
            roleSlug,
            unlockedLevels: unlocked,
            unlockedCourses,
            courseUnlockSources,
            levelsPaidTotalPaise: userPaidLevelOrders.reduce(
              (sum, o) => sum + o.totalAmountPaise,
              0
            ),
            coursesPaidTotalPaise: userPaidCourseOrders.reduce(
              (sum, o) => sum + o.totalAmountPaise,
              0
            ),
            paidCourseOrdersCount: userPaidCourseOrders.length,
            masteredLevelsCount: masteredCount,
            passportVisibility: prof.passportVisibility,
            createdAt: "2026-11-01T08:00:00.000Z",
          };
        })
      : [];

    const prices: AdminPriceRow[] = hasAdminPermission(
      actor.role,
      "manage_pricing"
    )
      ? Array.from(adminState.prices.values())
      : [];

    const canAccessContent =
      hasAdminPermission(actor.role, "edit_content_draft") ||
      hasAdminPermission(actor.role, "review_content") ||
      hasAdminPermission(actor.role, "publish_content");

    const challenges: AdminChallengeWorkflowItem[] = canAccessContent
      ? Array.from(adminState.challenges.values()).sort((a, b) =>
          a.stationId.localeCompare(b.stationId)
        )
      : [];

    const transactions: AdminTransactionRow[] = hasAdminPermission(
      actor.role,
      "manage_transactions_refunds"
    )
      ? paySnap.orders
          .map((o) => {
            const pay = paySnap.payments.find((p) => p.orderId === o.id) ?? null;
            const ref = paySnap.refunds.find((r) => r.orderId === o.id) ?? null;
            return {
              orderId: o.id,
              userId: o.userId,
              buyerName: o.notes.buyer_name ?? "Sandbox Learner",
              buyerEmail: o.notes.buyer_email ?? "",
              levelCode: o.levelCode,
              receiptNumber: o.receiptNumber,
              razorpayOrderId: o.razorpayOrderId,
              razorpayPaymentId: pay?.razorpayPaymentId ?? null,
              method: pay?.method ?? null,
              baseAmountPaise: o.baseAmountPaise,
              gstAmountPaise: o.gstAmountPaise,
              totalAmountPaise: o.totalAmountPaise,
              orderStatus: o.status,
              paymentStatus: pay?.status ?? null,
              refundReason: ref?.reason ?? null,
              createdAt: o.createdAt,
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : [];

    const courseTransactions: AdminCourseTransactionRow[] = hasAdminPermission(
      actor.role,
      "manage_transactions_refunds"
    )
      ? courseSnap.orders
          .map((o) => {
            const pay =
              courseSnap.payments.find((p) => p.orderId === o.id) ?? null;
            return {
              orderId: o.id,
              userId: o.userId,
              courseSlug: o.courseSlug,
              courseTitle: PROMPT_COURSE_META.title,
              levelCode: o.levelCode,
              levelTitle: o.levelTitle,
              sku: o.sku,
              buyerName: o.notes.buyer_name ?? "Sandbox Learner",
              buyerEmail: o.notes.buyer_email ?? "",
              receiptNumber: o.receiptNumber,
              razorpayOrderId: o.razorpayOrderId,
              razorpayPaymentId: pay?.razorpayPaymentId ?? null,
              method: pay?.method ?? null,
              baseAmountPaise: o.baseAmountPaise,
              gstAmountPaise: o.gstAmountPaise,
              totalAmountPaise: o.totalAmountPaise,
              orderStatus: o.status,
              paymentStatus: pay?.status ?? null,
              createdAt: o.createdAt,
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : [];

    const badges: AdminBadgeIssuanceRow[] = hasAdminPermission(
      actor.role,
      "revoke_badges"
    )
      ? credSnap.issuances.map((b) => ({
          credentialId: b.credentialId,
          userId: b.userId,
          recipientName: b.recipientName,
          institutionName: b.institutionName,
          badgeCode: b.badgeCode,
          badgeTitle: b.badgeTitle,
          levelCode: b.levelCode,
          scoreSnapshot: b.scoreSnapshot,
          status: b.status,
          issuedAt: b.issuedAt,
          revokedAt: b.revokedAt,
          revocationReason: b.revocationReason,
        }))
      : [];

    let analytics: AdminAggregatedAnalytics | null = null;
    if (hasAdminPermission(actor.role, "view_analytics")) {
      const levelAggregates: AdminLevelAggregate[] = LEVELS_CATALOG.map(
        (lvl) => {
          const unlocks = paySnap.unlocks.filter(
            (u) => u.levelCode === lvl.code && u.revokedAt === null
          ).length;
          const progRows = credSnap.progress.filter(
            (p) => p.levelCode === lvl.code
          );
          const completedRows = progRows.filter((p) => p.status === "completed");
          const avgScore =
            progRows.length > 0
              ? Math.round(
                  progRows.reduce((s, p) => s + p.bestScore, 0) / progRows.length
                )
              : null;
          const safetyPassCount = progRows.filter((p) => p.safetyPassed).length;
          const paidOrders = paySnap.orders.filter(
            (o) => o.levelCode === lvl.code && o.status === "paid"
          );
          const priceRow = adminState.prices.get(
            `DWC_LEVEL_${lvl.levelNumber}`
          );

          return {
            levelCode: lvl.code,
            title: lvl.title,
            baseAmountPaise: priceRow?.baseAmountPaise ?? lvl.price.basePaise,
            gstAmountPaise: priceRow?.gstAmountPaise ?? lvl.price.gstPaise,
            totalAmountPaise: priceRow?.totalAmountPaise ?? lvl.price.totalPaise,
            unlockedStudentsCount: unlocks,
            completedStudentsCount: completedRows.length,
            averageBestScore: avgScore,
            safetyPassCount,
            paidOrdersCount: paidOrders.length,
            revenueTotalPaise: paidOrders.reduce(
              (s, o) => s + o.totalAmountPaise,
              0
            ),
          };
        }
      );

      const totalPaidRevenuePaise = paySnap.orders
        .filter((o) => o.status === "paid")
        .reduce((s, o) => s + o.totalAmountPaise, 0);
      const totalCoursePaidOrders = courseSnap.orders.filter(
        (o) => o.status === "paid"
      ).length;
      const totalCoursePaidRevenuePaise = courseSnap.orders
        .filter((o) => o.status === "paid")
        .reduce((s, o) => s + o.totalAmountPaise, 0);

      analytics = {
        totalStudents: credSnap.profiles.length,
        totalActiveUnlocks: paySnap.unlocks.filter((u) => u.revokedAt === null)
          .length,
        totalPaidRevenuePaise,
        totalCourseActiveUnlocks: courseSnap.unlocks.filter(
          (u) => u.revokedAt === null
        ).length,
        totalCoursePaidOrders,
        totalCoursePaidRevenuePaise,
        totalCombinedPaidRevenuePaise:
          totalPaidRevenuePaise + totalCoursePaidRevenuePaise,
        totalBadgesIssued: credSnap.issuances.filter(
          (i) => i.status === "active" && i.badgeType === "level_badge"
        ).length,
        totalWhiteCoatsIssued: credSnap.issuances.filter(
          (i) => i.status === "active" && i.badgeType === "digital_white_coat"
        ).length,
        revokedBadgesCount: credSnap.issuances.filter(
          (i) => i.status === "revoked"
        ).length,
        levelAggregates,
        courseAggregates: courses,
        coursePackage,
        leaderboardsDisabled: true,
      };
    }

    const combinedAudits: AdminAuditLogRow[] = hasAdminPermission(
      actor.role,
      "view_audit_logs"
    )
      ? [
          ...adminState.auditLogs,
          ...paySnap.auditLogs.map((a) => ({
            id: a.id,
            actorId: a.actorId,
            actorRole: a.actorRole,
            action: a.action,
            entityType: a.entityType,
            entityId: a.entityId,
            beforeState: a.beforeState ?? null,
            afterState: a.afterState ?? null,
            createdAt: a.createdAt,
          })),
          ...courseSnap.auditLogs.map((a) => ({
            id: a.id,
            actorId: null,
            actorRole: "system",
            action: a.action,
            entityType: a.entityType,
            entityId: a.entityId,
            beforeState: null,
            afterState: a.afterState ?? null,
            createdAt: a.createdAt,
          })),
        ].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : [];

    return {
      actor,
      analytics,
      students,
      courses,
      coursePackage,
      prices,
      challenges,
      transactions,
      courseTransactions,
      badges,
      auditLogs: combinedAudits,
    };
  }

  async grantOrRevokeStudentUnlock(params: {
    actor: AdminActor;
    targetUserId: string;
    levelCode: LevelRoomId | "ALL";
    action: "grant" | "revoke";
    reason: string;
  }): Promise<void> {
    if (!hasAdminPermission(params.actor.role, "manage_students")) {
      throw new AdminForbiddenError("manage_students", params.actor.role);
    }

    const targetLevels: readonly LevelRoomId[] =
      params.levelCode === "ALL" ? ALL_LEVEL_CODES : [params.levelCode];
    let updatedCount = 0;

    for (const levelCode of targetLevels) {
      const updated = adminSetSandboxLevelUnlock({
        targetUserId: params.targetUserId,
        levelCode,
        action: params.action,
        preserveActivePayment:
          params.levelCode === "ALL" && params.action === "grant",
      });
      if (updated) {
        updatedCount += 1;
      }
    }

    if (params.action === "revoke" && updatedCount === 0) {
      throw new AdminValidationError(
        `No active unlock found for ${params.targetUserId} on ${params.levelCode}.`
      );
    }

    appendSandboxAudit(
      params.actor,
      `student.unlock.${params.action}`,
      "level_unlock",
      `${params.targetUserId}:${params.levelCode}`,
      null,
      {
        levelCode: params.levelCode,
        levels: targetLevels,
        reason: params.reason,
        action: params.action,
      }
    );
  }

  async grantOrRevokeCourseUnlock(params: {
    actor: AdminActor;
    courseSlug: "prompt-engineering";
    targetUserId: string;
    levelCode: PromptCourseLevelCode | "ALL";
    action: "grant" | "revoke";
    reason: string;
  }): Promise<void> {
    if (!hasAdminPermission(params.actor.role, "manage_students")) {
      throw new AdminForbiddenError("manage_students", params.actor.role);
    }

    const credSnap = getSandboxCredentialsSnapshotForAdmin();
    const targetProfile = credSnap.profiles.find(
      (p) => p.userId === params.targetUserId
    );
    if (!targetProfile) {
      throw new AdminValidationError(
        `User "${params.targetUserId}" not found.`
      );
    }

    const targetLevels: readonly PromptCourseLevelCode[] =
      params.levelCode === "ALL"
        ? ALL_PROMPT_COURSE_LEVEL_CODES
        : [params.levelCode];
    let updatedCount = 0;

    for (const levelCode of targetLevels) {
      const updated = adminSetSandboxCourseUnlock({
        targetUserId: params.targetUserId,
        courseSlug: params.courseSlug,
        levelCode,
        action: params.action,
        preserveActivePayment:
          params.levelCode === "ALL" && params.action === "grant",
      });
      if (updated) {
        updatedCount += 1;
      }
    }

    if (params.action === "revoke" && updatedCount === 0) {
      throw new AdminValidationError(
        `No active course unlock found for ${params.targetUserId} on ${params.levelCode}.`
      );
    }

    appendSandboxAudit(
      params.actor,
      `course.unlock.${params.action}`,
      "course_unlock",
      `${params.targetUserId}:${params.courseSlug}:${params.levelCode}`,
      null,
      {
        courseSlug: params.courseSlug,
        levelCode: params.levelCode,
        levels: targetLevels,
        reason: params.reason,
        action: params.action,
      }
    );
  }

  async updateUserRole(params: {
    actor: AdminActor;
    targetUserId: string;
    targetRole: "student" | "content_admin";
    reason: string;
  }): Promise<{ targetUserId: string; roleSlug: RoleSlug }> {
    if (!hasAdminPermission(params.actor.role, "manage_roles")) {
      throw new AdminForbiddenError("manage_roles", params.actor.role);
    }

    if (params.targetUserId === params.actor.userId) {
      throw new AdminValidationError(
        "Super Admin cannot change their own active account role."
      );
    }

    const credSnap = getSandboxCredentialsSnapshotForAdmin();
    const targetProfile = credSnap.profiles.find(
      (p) => p.userId === params.targetUserId
    );
    if (!targetProfile) {
      throw new AdminValidationError(
        `User "${params.targetUserId}" not found.`
      );
    }

    const targetEmail = "learner.demo@aveeranex.com";
    if (isSuperAdminAllowedEmail(targetEmail)) {
      throw new AdminValidationError(
        "Primary allowlisted Super Admin accounts cannot be reassigned."
      );
    }

    const adminState = getSandboxAdminState();
    const previousRole = adminState.userRoles.get(params.targetUserId) ?? "student";
    adminState.userRoles.set(params.targetUserId, params.targetRole);
    adminSyncSandboxAdminRoleUnlocks({
      targetUserId: params.targetUserId,
      grantAll: params.targetRole === "content_admin",
    });

    appendSandboxAudit(
      params.actor,
      "user.role.updated",
      "profile",
      params.targetUserId,
      { roleSlug: previousRole },
      {
        email: targetEmail,
        fromRole: previousRole,
        toRole: params.targetRole,
        allLevelsSynced: params.targetRole === "content_admin",
        reason: params.reason,
      }
    );

    return {
      targetUserId: params.targetUserId,
      roleSlug: params.targetRole,
    };
  }

  async updateLevelPrice(params: {
    actor: AdminActor;
    sku: string;
    baseRupees: number;
    isActive: boolean;
  }): Promise<AdminPriceRow> {
    if (!hasAdminPermission(params.actor.role, "manage_pricing")) {
      throw new AdminForbiddenError("manage_pricing", params.actor.role);
    }

    const adminState = getSandboxAdminState();
    const existing = adminState.prices.get(params.sku);
    if (!existing) {
      throw new AdminValidationError(`SKU "${params.sku}" not found.`);
    }

    const baseAmountPaise = Math.round(params.baseRupees * 100);
    const gstAmountPaise = Math.round(baseAmountPaise * 0.18);
    const totalAmountPaise = baseAmountPaise + gstAmountPaise;

    const updated: AdminPriceRow = {
      ...existing,
      baseRupees: params.baseRupees,
      baseAmountPaise,
      gstAmountPaise,
      totalAmountPaise,
      isActive: params.isActive,
    };

    adminState.prices.set(params.sku, updated);
    appendSandboxAudit(
      params.actor,
      "pricing.updated",
      "level_price",
      params.sku,
      {
        baseRupees: existing.baseRupees,
        totalAmountPaise: existing.totalAmountPaise,
        isActive: existing.isActive,
      },
      {
        baseRupees: updated.baseRupees,
        gstAmountPaise: updated.gstAmountPaise,
        totalAmountPaise: updated.totalAmountPaise,
        isActive: updated.isActive,
      }
    );

    return updated;
  }

  async saveChallengeDraft(params: {
    actor: AdminActor;
    stationId: string;
    title: string;
    scenarioBrief: string;
    learningObjective: string;
  }): Promise<AdminChallengeWorkflowItem> {
    if (!hasAdminPermission(params.actor.role, "edit_content_draft")) {
      throw new AdminForbiddenError("edit_content_draft", params.actor.role);
    }

    const banned = containsBannedClinicalPhrase(
      `${params.title} ${params.scenarioBrief} ${params.learningObjective}`
    );
    if (banned) {
      throw new AdminValidationError(
        `Compliance violation: banned clinical claim phrase ("${banned}") cannot be saved.`
      );
    }

    const adminState = getSandboxAdminState();
    const existing = adminState.challenges.get(params.stationId);
    if (!existing) {
      throw new AdminValidationError(`Station "${params.stationId}" not found.`);
    }

    const nextVersion =
      existing.status === "draft" ? existing.versionNumber : existing.versionNumber + 1;

    const updated: AdminChallengeWorkflowItem = {
      ...existing,
      title: params.title,
      scenarioBrief: params.scenarioBrief,
      learningObjective: params.learningObjective,
      status: "draft",
      versionNumber: nextVersion,
      updatedAt: new Date().toISOString(),
    };

    adminState.challenges.set(params.stationId, updated);
    appendSandboxAudit(
      params.actor,
      "challenge.draft.saved",
      "challenge_version",
      params.stationId,
      { title: existing.title, status: existing.status, versionNumber: existing.versionNumber },
      { title: updated.title, status: updated.status, versionNumber: updated.versionNumber }
    );

    return updated;
  }

  async transitionChallengeWorkflow(params: {
    actor: AdminActor;
    stationId: string;
    targetStatus: ChallengeStatus;
    reviewNotes: string;
  }): Promise<AdminChallengeWorkflowItem> {
    const adminState = getSandboxAdminState();
    const existing = adminState.challenges.get(params.stationId);
    if (!existing) {
      throw new AdminValidationError(`Station "${params.stationId}" not found.`);
    }

    const edgeKey = `${existing.status}->${params.targetStatus}`;
    const check = canTransitionChallengeStatus(
      params.actor.role,
      existing.status,
      params.targetStatus
    );

    if (!check.allowed || !check.decision) {
      if (!VALID_STRUCTURAL_TRANSITIONS.has(edgeKey)) {
        throw new AdminValidationError(
          check.reason ?? "Invalid workflow state transition."
        );
      }
      throw new AdminForbiddenError("review_content", params.actor.role);
    }

    const now = new Date().toISOString();
    const reviewEntry = {
      id: crypto.randomUUID(),
      reviewerId: params.actor.userId,
      reviewerName: params.actor.fullName,
      fromStatus: existing.status,
      toStatus: params.targetStatus,
      decision: check.decision,
      reviewNotes: params.reviewNotes || `Transitioned ${edgeKey}.`,
      createdAt: now,
    };

    const updated: AdminChallengeWorkflowItem = {
      ...existing,
      status: params.targetStatus,
      updatedAt: now,
      reviews: [reviewEntry, ...existing.reviews],
    };

    adminState.challenges.set(params.stationId, updated);
    appendSandboxAudit(
      params.actor,
      `challenge.workflow.${check.decision}`,
      "challenge_version",
      params.stationId,
      { status: existing.status },
      { status: updated.status, decision: check.decision, reviewNotes: reviewEntry.reviewNotes }
    );

    return updated;
  }

  async processAdminRefund(params: {
    actor: AdminActor;
    orderId: string;
    orderType?: "level" | "course";
    reason: string;
  }): Promise<void> {
    if (!hasAdminPermission(params.actor.role, "manage_transactions_refunds")) {
      throw new AdminForbiddenError(
        "manage_transactions_refunds",
        params.actor.role
      );
    }

    if (params.orderType === "course") {
      try {
        const res = adminProcessSandboxCourseRefund({
          orderId: params.orderId,
          reason: params.reason,
        });

        appendSandboxAudit(
          params.actor,
          "course.finance.refund.processed",
          "course_order",
          params.orderId,
          { status: "paid" },
          {
            status: "refunded",
            courseSlug: res.order.courseSlug,
            levelCode: res.order.levelCode,
            reason: params.reason,
          }
        );
      } catch (err) {
        if (err instanceof CoursePaymentValidationError) {
          throw new AdminValidationError(err.message);
        }
        throw err;
      }
      return;
    }

    try {
      const res = adminProcessSandboxRefund({
        orderId: params.orderId,
        reason: params.reason,
      });

      appendSandboxAudit(
        params.actor,
        "finance.refund.processed",
        "order",
        params.orderId,
        { status: "paid" },
        {
          status: "refunded",
          razorpayRefundId: res.refund.razorpayRefundId,
          levelCode: res.order.levelCode,
          reason: params.reason,
        }
      );
    } catch (err) {
      if (err instanceof PaymentValidationError) {
        throw new AdminValidationError(err.message);
      }
      throw err;
    }
  }

  async revokeOrReinstateBadge(params: {
    actor: AdminActor;
    credentialId: string;
    action: "revoke" | "reinstate";
    reason: string;
  }): Promise<AdminBadgeIssuanceRow> {
    if (!hasAdminPermission(params.actor.role, "revoke_badges")) {
      throw new AdminForbiddenError("revoke_badges", params.actor.role);
    }

    const updated = adminSetSandboxBadgeStatus({
      credentialId: params.credentialId,
      action: params.action,
      reason: params.reason,
    });

    if (!updated) {
      throw new AdminValidationError(
        `Credential "${params.credentialId}" not found.`
      );
    }

    appendSandboxAudit(
      params.actor,
      `badge.${params.action}`,
      "badge_issuance",
      params.credentialId,
      null,
      { status: updated.status, reason: params.reason }
    );

    return {
      credentialId: updated.credentialId,
      userId: updated.userId,
      recipientName: updated.recipientName,
      institutionName: updated.institutionName,
      badgeCode: updated.badgeCode,
      badgeTitle: updated.badgeTitle,
      levelCode: updated.levelCode,
      scoreSnapshot: updated.scoreSnapshot,
      status: updated.status,
      issuedAt: updated.issuedAt,
      revokedAt: updated.revokedAt,
      revocationReason: updated.revocationReason,
    };
  }
}

function getServiceRoleClient(): SupabaseClient<Database> | null {
  const env = getSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!env || !serviceKey || serviceKey === "your-supabase-service-role-key") {
    return null;
  }
  return createClient<Database>(env.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

class SupabaseAdminRepository implements AdminRepository {
  constructor(private readonly admin: SupabaseClient<Database>) {}

  private async logAudit(
    actor: AdminActor,
    action: string,
    entityType: string,
    entityId: string,
    beforeState: Record<string, unknown> | null,
    afterState: Record<string, unknown> | null
  ) {
    await this.admin.from("audit_logs").insert({
      actor_id: actor.userId,
      actor_role: actor.role,
      action,
      entity_type: entityType,
      entity_id: entityId,
      before_state: beforeState as unknown as Json | null,
      after_state: afterState as unknown as Json | null,
    });
  }

  async getConsoleSnapshot(actor: AdminActor): Promise<AdminConsoleSnapshot> {
    if (!hasAdminPermission(actor.role, "view_console")) {
      throw new AdminForbiddenError("view_console", actor.role);
    }

    const [
      { data: levels },
      { data: roles },
      { data: profiles },
      { data: unlocks },
      { data: progressRows },
      { data: priceRows },
      { data: challengeRows },
      { data: versionRows },
      { data: reviewRows },
      { data: orderRows },
      { data: paymentRows },
      { data: refundRows },
      { data: badgeRows },
      { data: issuanceRows },
      { data: auditRows },
      { data: courseOrderRows },
      { data: coursePaymentRows },
      { data: courseUnlockRows },
    ] = await Promise.all([
      this.admin.from("levels").select("*").order("level_number", { ascending: true }),
      this.admin.from("roles").select("id, slug"),
      this.admin.from("profiles").select("*").order("created_at", { ascending: false }),
      this.admin.from("level_unlocks").select("*"),
      this.admin.from("student_progress").select("*"),
      this.admin.from("level_prices").select("*"),
      this.admin.from("challenges").select("*").order("station_code", { ascending: true }),
      this.admin.from("challenge_versions").select("*").order("version_number", { ascending: false }),
      this.admin.from("content_reviews").select("*").order("created_at", { ascending: false }),
      this.admin.from("orders").select("*").order("created_at", { ascending: false }),
      this.admin.from("payments").select("*"),
      this.admin.from("refunds").select("*"),
      this.admin.from("badges").select("*"),
      this.admin.from("badge_issuances").select("*").order("issued_at", { ascending: false }),
      this.admin.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(80),
      this.admin.from("course_orders").select("*").order("created_at", { ascending: false }),
      this.admin.from("course_payments").select("*"),
      this.admin.from("course_unlocks").select("*"),
    ]);

    const levelById = new Map((levels ?? []).map((l) => [l.id, l] as const));
    const roleSlugById = new Map((roles ?? []).map((r) => [r.id, r.slug] as const));
    const profileById = new Map((profiles ?? []).map((p) => [p.id, p] as const));
    const badgeById = new Map((badgeRows ?? []).map((b) => [b.id, b] as const));
    const courseLevelMetaByCode = new Map(
      PROMPT_COURSE_LEVELS.map((l) => [l.code, l] as const)
    );

    const canViewCourseSummary =
      hasAdminPermission(actor.role, "view_analytics") ||
      hasAdminPermission(actor.role, "manage_students") ||
      hasAdminPermission(actor.role, "manage_pricing");

    const courses: AdminCourseLevelSummary[] = canViewCourseSummary
      ? buildCourseSummaries(
          (courseUnlockRows ?? []).map((u) => ({
            levelCode: u.level_code,
            unlockSource: u.unlock_source,
            revokedAt: u.revoked_at,
          })),
          (courseOrderRows ?? []).map((o) => ({
            levelCode: o.level_code,
            status: o.status,
            totalAmountPaise: o.total_amount_paise,
          }))
        )
      : [];
    const coursePackage: AdminCoursePackageSummary | null = canViewCourseSummary
      ? buildCoursePackageSummary(
          (courseOrderRows ?? []).map((o) => ({
            levelCode: o.level_code,
            status: o.status,
            totalAmountPaise: o.total_amount_paise,
          }))
        )
      : null;

    const students: AdminStudentRow[] = hasAdminPermission(
      actor.role,
      "manage_students"
    )
      ? (profiles ?? []).map((p) => {
          const roleSlug = roleSlugById.get(p.role_id) ?? "student";
          const hasAllLevelComplimentary =
            isSuperAdminRole(roleSlug) ||
            isAssignedAdminRole(roleSlug) ||
            isSuperAdminAllowedEmail(p.email);
          const userUnlocks: LevelRoomId[] = hasAllLevelComplimentary
            ? [...ALL_LEVEL_CODES]
            : (unlocks ?? [])
                .filter((u) => u.user_id === p.id && u.revoked_at === null)
                .map((u) => levelById.get(u.level_id)?.code)
                .filter((c): c is LevelRoomId => Boolean(c))
                .sort();
          const hasAllCourseComplimentary =
            isSuperAdminRole(roleSlug) || isSuperAdminAllowedEmail(p.email);
          const courseUnlockSources: AdminStudentRow["courseUnlockSources"] = {};
          let unlockedCourses: PromptCourseLevelCode[];
          if (hasAllCourseComplimentary) {
            unlockedCourses = [...ALL_PROMPT_COURSE_LEVEL_CODES];
            for (const code of ALL_PROMPT_COURSE_LEVEL_CODES) {
              courseUnlockSources[code] = "super_admin";
            }
          } else {
            const activeRows = (courseUnlockRows ?? []).filter(
              (u) =>
                u.user_id === p.id &&
                u.course_slug === PROMPT_COURSE_META.slug &&
                u.revoked_at === null
            );
            const codeSet = new Set<PromptCourseLevelCode>();
            for (const u of activeRows) {
              codeSet.add(u.level_code);
              courseUnlockSources[u.level_code] = u.unlock_source;
            }
            unlockedCourses = ALL_PROMPT_COURSE_LEVEL_CODES.filter((c) =>
              codeSet.has(c)
            );
          }

          const paidLevelOrders = (orderRows ?? []).filter(
            (o) => o.user_id === p.id && o.status === "paid"
          );
          const paidCourseOrders = (courseOrderRows ?? []).filter(
            (o) => o.user_id === p.id && o.status === "paid"
          );
          const masteredCount = (progressRows ?? []).filter(
            (pr) => pr.user_id === p.id && pr.status === "completed"
          ).length;

          return {
            userId: p.id,
            email: p.email,
            fullName: p.full_name || "Medical Learner",
            phone: p.phone || "",
            address: p.address || "",
            city: p.city || "",
            state: p.state || "",
            country: p.country || "India",
            pinCode: p.pin_code || "",
            institutionName: p.institution_name || "",
            studyYear: p.study_year || "",
            roleSlug,
            unlockedLevels: userUnlocks,
            unlockedCourses,
            courseUnlockSources,
            levelsPaidTotalPaise: paidLevelOrders.reduce(
              (sum, o) => sum + o.total_amount_paise,
              0
            ),
            coursesPaidTotalPaise: paidCourseOrders.reduce(
              (sum, o) => sum + o.total_amount_paise,
              0
            ),
            paidCourseOrdersCount: paidCourseOrders.length,
            masteredLevelsCount: masteredCount,
            passportVisibility: p.passport_visibility,
            createdAt: p.created_at,
          };
        })
      : [];

    const prices: AdminPriceRow[] = hasAdminPermission(
      actor.role,
      "manage_pricing"
    )
      ? (priceRows ?? []).map((pr) => {
          const lvl = pr.level_id ? levelById.get(pr.level_id) : null;
          return {
            sku: pr.sku,
            levelCode: lvl?.code ?? null,
            label: lvl
              ? `${lvl.code}: ${lvl.title}`
              : "All-Level Promotional Bundle (Admin Toggle Only)",
            baseRupees: Math.round(pr.base_amount_paise / 100),
            baseAmountPaise: pr.base_amount_paise,
            gstAmountPaise: pr.gst_amount_paise,
            totalAmountPaise: pr.total_amount_paise,
            isBundle: pr.is_bundle,
            isActive: pr.is_active,
          };
        })
      : [];

    const canAccessContent =
      hasAdminPermission(actor.role, "edit_content_draft") ||
      hasAdminPermission(actor.role, "review_content") ||
      hasAdminPermission(actor.role, "publish_content");

    const challenges: AdminChallengeWorkflowItem[] = canAccessContent
      ? (challengeRows ?? []).map((ch) => {
          const lvl = levelById.get(ch.level_id);
          const latestVersion =
            (versionRows ?? []).find((v) => v.id === ch.active_version_id) ??
            (versionRows ?? []).find((v) => v.challenge_id === ch.id);
          const matchingReviews = latestVersion
            ? (reviewRows ?? [])
                .filter((r) => r.challenge_version_id === latestVersion.id)
                .map((r) => ({
                  id: r.id,
                  reviewerId: r.reviewer_id,
                  reviewerName:
                    profileById.get(r.reviewer_id)?.full_name || "Reviewer",
                  fromStatus: r.from_status,
                  toStatus: r.to_status,
                  decision: r.decision,
                  reviewNotes: r.review_notes,
                  createdAt: r.created_at,
                }))
            : [];

          return {
            stationId: ch.station_code,
            levelCode: lvl?.code ?? "L1",
            challengeNumber: ch.challenge_number,
            title: latestVersion?.title ?? ch.station_code,
            interactionType: ch.interaction_type,
            isMandatorySafety: ch.is_mandatory_safety,
            status: latestVersion?.status ?? "published",
            versionNumber: latestVersion?.version_number ?? 1,
            scenarioBrief: latestVersion?.scenario_brief ?? "",
            learningObjective: latestVersion?.learning_objective ?? "",
            updatedAt: latestVersion?.updated_at ?? ch.updated_at,
            reviews: matchingReviews,
          };
        })
      : [];

    const transactions: AdminTransactionRow[] = hasAdminPermission(
      actor.role,
      "manage_transactions_refunds"
    )
      ? (orderRows ?? []).map((o) => {
          const prof = profileById.get(o.user_id);
          const lvl = o.level_id ? levelById.get(o.level_id) : null;
          const notes =
            o.notes && typeof o.notes === "object" && !Array.isArray(o.notes)
              ? (o.notes as Record<string, unknown>)
              : {};
          const resolvedLevelCode: CheckoutLevelCode =
            notes.level_code === "ALL" ? "ALL" : (lvl?.code ?? "L1");
          const pay = (paymentRows ?? []).find((p) => p.order_id === o.id) ?? null;
          const ref = (refundRows ?? []).find((r) => r.order_id === o.id) ?? null;
          return {
            orderId: o.id,
            userId: o.user_id,
            buyerName: prof?.full_name || "Learner",
            buyerEmail: prof?.email || "",
            levelCode: resolvedLevelCode,
            receiptNumber: o.receipt_number,
            razorpayOrderId: o.razorpay_order_id,
            razorpayPaymentId: pay?.razorpay_payment_id ?? null,
            method: pay?.method ?? null,
            baseAmountPaise: o.base_amount_paise,
            gstAmountPaise: o.gst_amount_paise,
            totalAmountPaise: o.total_amount_paise,
            orderStatus: o.status,
            paymentStatus: pay?.status ?? null,
            refundReason: ref?.reason ?? null,
            createdAt: o.created_at,
          };
        })
      : [];

    const courseTransactions: AdminCourseTransactionRow[] = hasAdminPermission(
      actor.role,
      "manage_transactions_refunds"
    )
      ? (courseOrderRows ?? []).map((o) => {
          const prof = profileById.get(o.user_id);
          const notes =
            o.notes && typeof o.notes === "object" && !Array.isArray(o.notes)
              ? (o.notes as Record<string, unknown>)
              : {};
          const pay =
            (coursePaymentRows ?? []).find((p) => p.order_id === o.id) ?? null;
          const lvlMeta =
            o.level_code === "ALL"
              ? undefined
              : courseLevelMetaByCode.get(o.level_code);
          return {
            orderId: o.id,
            userId: o.user_id,
            courseSlug: o.course_slug,
            courseTitle: PROMPT_COURSE_META.title,
            levelCode: o.level_code,
            levelTitle:
              typeof notes.level_title === "string"
                ? notes.level_title
                : o.level_code === "ALL"
                  ? PROMPT_COURSE_ALL_PACKAGE.title
                  : lvlMeta?.title ?? o.level_code,
            sku: o.sku,
            buyerName:
              prof?.full_name ||
              (typeof notes.buyer_name === "string"
                ? notes.buyer_name
                : "Learner"),
            buyerEmail:
              prof?.email ||
              (typeof notes.buyer_email === "string" ? notes.buyer_email : ""),
            receiptNumber: o.receipt_number,
            razorpayOrderId: o.razorpay_order_id,
            razorpayPaymentId: pay?.razorpay_payment_id ?? null,
            method: pay?.method ?? null,
            baseAmountPaise: o.base_amount_paise,
            gstAmountPaise: o.gst_amount_paise,
            totalAmountPaise: o.total_amount_paise,
            orderStatus: o.status,
            paymentStatus: pay?.status ?? null,
            createdAt: o.created_at,
          };
        })
      : [];

    const badges: AdminBadgeIssuanceRow[] = hasAdminPermission(
      actor.role,
      "revoke_badges"
    )
      ? (issuanceRows ?? []).map((i) => {
          const badge = badgeById.get(i.badge_id);
          const lvl = badge?.level_id ? levelById.get(badge.level_id) : null;
          return {
            credentialId: i.credential_id,
            userId: i.user_id,
            recipientName: i.recipient_name_snapshot,
            institutionName: i.institution_snapshot,
            badgeCode: (badge?.code ?? "BADGE_L1") as AdminBadgeIssuanceRow["badgeCode"],
            badgeTitle: badge?.title ?? "Badge",
            levelCode: lvl?.code ?? null,
            scoreSnapshot: i.score_snapshot,
            status: i.status,
            issuedAt: i.issued_at,
            revokedAt: i.revoked_at,
            revocationReason: i.revocation_reason,
          };
        })
      : [];

    let analytics: AdminAggregatedAnalytics | null = null;
    if (hasAdminPermission(actor.role, "view_analytics")) {
      const catalogByCode = new Map(
        LEVELS_CATALOG.map((l) => [l.code, l] as const)
      );
      const levelAggregates: AdminLevelAggregate[] = (levels ?? []).map(
        (lvl) => {
          const lvlUnlocks = (unlocks ?? []).filter(
            (u) => u.level_id === lvl.id && u.revoked_at === null
          ).length;
          const lvlProgress = (progressRows ?? []).filter(
            (p) => p.level_id === lvl.id
          );
          const completed = lvlProgress.filter((p) => p.status === "completed");
          const avgScore =
            lvlProgress.length > 0
              ? Math.round(
                  lvlProgress.reduce((s, p) => s + p.best_score, 0) /
                    lvlProgress.length
                )
              : null;
          const safetyCount = lvlProgress.filter(
            (p) => p.safety_challenge_passed
          ).length;
          const paid = (orderRows ?? []).filter(
            (o) => o.level_id === lvl.id && o.status === "paid"
          );
          const activePriceRow = (priceRows ?? []).find(
            (pr) => pr.level_id === lvl.id && !pr.is_bundle && pr.is_active
          );
          const fallbackPrice = catalogByCode.get(lvl.code)?.price;

          return {
            levelCode: lvl.code,
            title: lvl.title,
            baseAmountPaise:
              activePriceRow?.base_amount_paise ?? fallbackPrice?.basePaise ?? 0,
            gstAmountPaise:
              activePriceRow?.gst_amount_paise ?? fallbackPrice?.gstPaise ?? 0,
            totalAmountPaise:
              activePriceRow?.total_amount_paise ??
              fallbackPrice?.totalPaise ??
              0,
            unlockedStudentsCount: lvlUnlocks,
            completedStudentsCount: completed.length,
            averageBestScore: avgScore,
            safetyPassCount: safetyCount,
            paidOrdersCount: paid.length,
            revenueTotalPaise: paid.reduce(
              (s, o) => s + o.total_amount_paise,
              0
            ),
          };
        }
      );

      const totalPaidRevenuePaise = (orderRows ?? [])
        .filter((o) => o.status === "paid")
        .reduce((s, o) => s + o.total_amount_paise, 0);
      const totalCoursePaidOrders = (courseOrderRows ?? []).filter(
        (o) => o.status === "paid"
      ).length;
      const totalCoursePaidRevenuePaise = (courseOrderRows ?? [])
        .filter((o) => o.status === "paid")
        .reduce((s, o) => s + o.total_amount_paise, 0);

      analytics = {
        totalStudents: (profiles ?? []).length,
        totalActiveUnlocks: (unlocks ?? []).filter((u) => u.revoked_at === null)
          .length,
        totalPaidRevenuePaise,
        totalCourseActiveUnlocks: (courseUnlockRows ?? []).filter(
          (u) => u.revoked_at === null
        ).length,
        totalCoursePaidOrders,
        totalCoursePaidRevenuePaise,
        totalCombinedPaidRevenuePaise:
          totalPaidRevenuePaise + totalCoursePaidRevenuePaise,
        totalBadgesIssued: (issuanceRows ?? []).filter(
          (i) =>
            i.status === "active" &&
            badgeById.get(i.badge_id)?.badge_type === "level_badge"
        ).length,
        totalWhiteCoatsIssued: (issuanceRows ?? []).filter(
          (i) =>
            i.status === "active" &&
            badgeById.get(i.badge_id)?.badge_type === "digital_white_coat"
        ).length,
        revokedBadgesCount: (issuanceRows ?? []).filter(
          (i) => i.status === "revoked"
        ).length,
        levelAggregates,
        courseAggregates: courses,
        coursePackage,
        leaderboardsDisabled: true,
      };
    }

    const auditLogs: AdminAuditLogRow[] = hasAdminPermission(
      actor.role,
      "view_audit_logs"
    )
      ? (auditRows ?? []).map((a) => ({
          id: a.id,
          actorId: a.actor_id,
          actorRole: a.actor_role,
          action: a.action,
          entityType: a.entity_type,
          entityId: a.entity_id,
          beforeState:
            a.before_state && typeof a.before_state === "object"
              ? (a.before_state as Record<string, unknown>)
              : null,
          afterState:
            a.after_state && typeof a.after_state === "object"
              ? (a.after_state as Record<string, unknown>)
              : null,
          createdAt: a.created_at,
        }))
      : [];

    return {
      actor,
      analytics,
      students,
      courses,
      coursePackage,
      prices,
      challenges,
      transactions,
      courseTransactions,
      badges,
      auditLogs,
    };
  }

  async grantOrRevokeCourseUnlock(params: {
    actor: AdminActor;
    courseSlug: "prompt-engineering";
    targetUserId: string;
    levelCode: PromptCourseLevelCode | "ALL";
    action: "grant" | "revoke";
    reason: string;
  }): Promise<void> {
    if (!hasAdminPermission(params.actor.role, "manage_students")) {
      throw new AdminForbiddenError("manage_students", params.actor.role);
    }

    const { data: targetProfile } = await this.admin
      .from("profiles")
      .select("id, email")
      .eq("id", params.targetUserId)
      .maybeSingle();

    if (!targetProfile) {
      throw new AdminValidationError(
        `User "${params.targetUserId}" not found.`
      );
    }

    if (
      params.action === "revoke" &&
      isSuperAdminAllowedEmail(targetProfile.email)
    ) {
      throw new AdminValidationError(
        "Super Admin allowlisted accounts retain full course access."
      );
    }

    const now = new Date().toISOString();
    const targetLevels: readonly PromptCourseLevelCode[] =
      params.levelCode === "ALL"
        ? ALL_PROMPT_COURSE_LEVEL_CODES
        : [params.levelCode];

    if (params.action === "grant") {
      const { data: existingUnlocks } = await this.admin
        .from("course_unlocks")
        .select("level_code, unlock_source, revoked_at")
        .eq("user_id", params.targetUserId)
        .eq("course_slug", params.courseSlug);

      const activePaymentCodes = new Set(
        (existingUnlocks ?? [])
          .filter((u) => u.revoked_at === null && u.unlock_source === "payment")
          .map((u) => u.level_code)
      );

      const rowsToUpsert = targetLevels
        .filter(
          (code) =>
            !(params.levelCode === "ALL" && activePaymentCodes.has(code))
        )
        .map((code) => ({
          user_id: params.targetUserId,
          course_slug: params.courseSlug,
          level_code: code,
          unlock_source: "admin_grant" as const,
          order_id: null,
          unlocked_at: now,
          revoked_at: null,
        }));

      if (rowsToUpsert.length > 0) {
        const { error } = await this.admin
          .from("course_unlocks")
          .upsert(rowsToUpsert, {
            onConflict: "user_id,course_slug,level_code",
          });
        if (error) {
          throw new AdminValidationError(
            `Failed to grant course access: ${error.message}`
          );
        }
      }
    } else {
      let query = this.admin
        .from("course_unlocks")
        .update({ revoked_at: now })
        .eq("user_id", params.targetUserId)
        .eq("course_slug", params.courseSlug)
        .is("revoked_at", null);

      if (params.levelCode !== "ALL") {
        query = query.eq("level_code", params.levelCode);
      }

      const { data: revokedRows, error } = await query.select("id");
      if (error) {
        throw new AdminValidationError(
          `Failed to revoke course access: ${error.message}`
        );
      }
      if (!revokedRows || revokedRows.length === 0) {
        throw new AdminValidationError(
          `No active course unlock found for ${targetProfile.email} on ${params.levelCode}.`
        );
      }
    }

    await this.logAudit(
      params.actor,
      `course.unlock.${params.action}`,
      "course_unlock",
      `${params.targetUserId}:${params.courseSlug}:${params.levelCode}`,
      null,
      {
        courseSlug: params.courseSlug,
        levelCode: params.levelCode,
        levels: targetLevels,
        email: targetProfile.email,
        reason: params.reason,
        action: params.action,
      }
    );
  }

  async grantOrRevokeStudentUnlock(params: {
    actor: AdminActor;
    targetUserId: string;
    levelCode: LevelRoomId | "ALL";
    action: "grant" | "revoke";
    reason: string;
  }): Promise<void> {
    if (!hasAdminPermission(params.actor.role, "manage_students")) {
      throw new AdminForbiddenError("manage_students", params.actor.role);
    }

    const now = new Date().toISOString();

    if (params.levelCode === "ALL") {
      const { data: allLevels } = await this.admin
        .from("levels")
        .select("id, code");

      if (!allLevels || allLevels.length === 0) {
        throw new AdminValidationError("No curriculum levels found.");
      }

      if (params.action === "grant") {
        const { data: existingUnlocks } = await this.admin
          .from("level_unlocks")
          .select("level_id, revoked_at")
          .eq("user_id", params.targetUserId);

        const activeLevelIds = new Set(
          (existingUnlocks ?? [])
            .filter((u) => u.revoked_at === null)
            .map((u) => u.level_id)
        );

        const rowsToUpsert = allLevels
          .filter((lvl) => !activeLevelIds.has(lvl.id))
          .map((lvl) => ({
            user_id: params.targetUserId,
            level_id: lvl.id,
            unlock_source: "admin_grant" as const,
            unlocked_by: params.actor.userId,
            unlocked_at: now,
            revoked_at: null,
          }));

        if (rowsToUpsert.length > 0) {
          const { error } = await this.admin
            .from("level_unlocks")
            .upsert(rowsToUpsert, { onConflict: "user_id,level_id" });
          if (error) {
            throw new AdminValidationError(
              `Failed to grant all levels: ${error.message}`
            );
          }
        }
      } else {
        const { error } = await this.admin
          .from("level_unlocks")
          .update({ revoked_at: now })
          .eq("user_id", params.targetUserId)
          .is("revoked_at", null);
        if (error) {
          throw new AdminValidationError(
            `Failed to revoke levels: ${error.message}`
          );
        }
      }

      await this.logAudit(
        params.actor,
        `student.unlock.${params.action}`,
        "level_unlock",
        `${params.targetUserId}:ALL`,
        null,
        {
          levelCode: "ALL",
          levels: ALL_LEVEL_CODES,
          reason: params.reason,
        }
      );
      return;
    }

    const { data: lvl } = await this.admin
      .from("levels")
      .select("id")
      .eq("code", params.levelCode)
      .maybeSingle();

    if (!lvl) {
      throw new AdminValidationError(`Level ${params.levelCode} not found.`);
    }

    if (params.action === "grant") {
      await this.admin.from("level_unlocks").upsert(
        {
          user_id: params.targetUserId,
          level_id: lvl.id,
          unlock_source: "admin_grant",
          unlocked_by: params.actor.userId,
          unlocked_at: now,
          revoked_at: null,
        },
        { onConflict: "user_id,level_id" }
      );
    } else {
      await this.admin
        .from("level_unlocks")
        .update({ revoked_at: now })
        .eq("user_id", params.targetUserId)
        .eq("level_id", lvl.id);
    }

    await this.logAudit(
      params.actor,
      `student.unlock.${params.action}`,
      "level_unlock",
      `${params.targetUserId}:${params.levelCode}`,
      null,
      { levelCode: params.levelCode, reason: params.reason }
    );
  }

  async updateUserRole(params: {
    actor: AdminActor;
    targetUserId: string;
    targetRole: "student" | "content_admin";
    reason: string;
  }): Promise<{ targetUserId: string; roleSlug: RoleSlug }> {
    if (!hasAdminPermission(params.actor.role, "manage_roles")) {
      throw new AdminForbiddenError("manage_roles", params.actor.role);
    }

    if (params.targetUserId === params.actor.userId) {
      throw new AdminValidationError(
        "Super Admin cannot change their own active account role."
      );
    }

    const { data: targetProfile } = await this.admin
      .from("profiles")
      .select("id, email, role_id")
      .eq("id", params.targetUserId)
      .maybeSingle();

    if (!targetProfile) {
      throw new AdminValidationError(
        `User "${params.targetUserId}" not found.`
      );
    }

    if (isSuperAdminAllowedEmail(targetProfile.email)) {
      throw new AdminValidationError(
        "Primary allowlisted Super Admin accounts cannot be reassigned."
      );
    }

    const { data: previousRoleRow } = await this.admin
      .from("roles")
      .select("slug")
      .eq("id", targetProfile.role_id)
      .maybeSingle();

    const { data: nextRoleRow } = await this.admin
      .from("roles")
      .select("id, slug")
      .eq("slug", params.targetRole)
      .maybeSingle();

    if (!nextRoleRow) {
      throw new AdminValidationError(`Role "${params.targetRole}" not found.`);
    }

    const { error } = await this.admin
      .from("profiles")
      .update({ role_id: nextRoleRow.id })
      .eq("id", targetProfile.id);

    if (error) {
      throw new AdminValidationError(`Failed to update role: ${error.message}`);
    }

    const now = new Date().toISOString();
    if (params.targetRole === "content_admin") {
      const [{ data: allLevels }, { data: existingUnlocks }] = await Promise.all([
        this.admin.from("levels").select("id"),
        this.admin
          .from("level_unlocks")
          .select("level_id, revoked_at")
          .eq("user_id", targetProfile.id),
      ]);

      const activeLevelIds = new Set(
        (existingUnlocks ?? [])
          .filter((u) => u.revoked_at === null)
          .map((u) => u.level_id)
      );

      const rowsToUpsert = (allLevels ?? [])
        .filter((lvl) => !activeLevelIds.has(lvl.id))
        .map((lvl) => ({
          user_id: targetProfile.id,
          level_id: lvl.id,
          unlock_source: "admin_grant" as const,
          unlocked_by: params.actor.userId,
          unlocked_at: now,
          revoked_at: null,
        }));

      if (rowsToUpsert.length > 0) {
        await this.admin
          .from("level_unlocks")
          .upsert(rowsToUpsert, { onConflict: "user_id,level_id" });
      }
    } else {
      await this.admin
        .from("level_unlocks")
        .update({ revoked_at: now })
        .eq("user_id", targetProfile.id)
        .eq("unlock_source", "admin_grant")
        .is("revoked_at", null);
    }

    await this.logAudit(
      params.actor,
      "user.role.updated",
      "profile",
      targetProfile.id,
      { roleSlug: previousRoleRow?.slug ?? "student" },
      {
        email: targetProfile.email,
        fromRole: previousRoleRow?.slug ?? "student",
        toRole: params.targetRole,
        allLevelsSynced: params.targetRole === "content_admin",
        reason: params.reason,
      }
    );

    return {
      targetUserId: targetProfile.id,
      roleSlug: params.targetRole,
    };
  }

  async updateLevelPrice(params: {
    actor: AdminActor;
    sku: string;
    baseRupees: number;
    isActive: boolean;
  }): Promise<AdminPriceRow> {
    if (!hasAdminPermission(params.actor.role, "manage_pricing")) {
      throw new AdminForbiddenError("manage_pricing", params.actor.role);
    }

    const { data: existing } = await this.admin
      .from("level_prices")
      .select("*")
      .eq("sku", params.sku)
      .maybeSingle();

    if (!existing) {
      throw new AdminValidationError(`SKU "${params.sku}" not found.`);
    }

    const baseAmountPaise = Math.round(params.baseRupees * 100);
    const gstAmountPaise = Math.round(baseAmountPaise * 0.18);
    const totalAmountPaise = baseAmountPaise + gstAmountPaise;

    await this.admin
      .from("level_prices")
      .update({
        base_amount_paise: baseAmountPaise,
        gst_amount_paise: gstAmountPaise,
        total_amount_paise: totalAmountPaise,
        is_active: params.isActive,
      })
      .eq("id", existing.id);

    await this.logAudit(
      params.actor,
      "pricing.updated",
      "level_price",
      params.sku,
      {
        baseAmountPaise: existing.base_amount_paise,
        isActive: existing.is_active,
      },
      {
        baseAmountPaise,
        gstAmountPaise,
        totalAmountPaise,
        isActive: params.isActive,
      }
    );

    let levelCode: LevelRoomId | null = null;
    let label = "All-Level Promotional Bundle (Admin Toggle Only)";
    if (existing.level_id) {
      const { data: lvl } = await this.admin
        .from("levels")
        .select("code, title")
        .eq("id", existing.level_id)
        .maybeSingle();
      if (lvl) {
        levelCode = lvl.code;
        label = `${lvl.code}: ${lvl.title}`;
      }
    }

    return {
      sku: params.sku,
      levelCode,
      label,
      baseRupees: params.baseRupees,
      baseAmountPaise,
      gstAmountPaise,
      totalAmountPaise,
      isBundle: existing.is_bundle,
      isActive: params.isActive,
    };
  }

  async saveChallengeDraft(params: {
    actor: AdminActor;
    stationId: string;
    title: string;
    scenarioBrief: string;
    learningObjective: string;
  }): Promise<AdminChallengeWorkflowItem> {
    if (!hasAdminPermission(params.actor.role, "edit_content_draft")) {
      throw new AdminForbiddenError("edit_content_draft", params.actor.role);
    }

    const banned = containsBannedClinicalPhrase(
      `${params.title} ${params.scenarioBrief} ${params.learningObjective}`
    );
    if (banned) {
      throw new AdminValidationError(
        `Compliance violation: banned clinical claim phrase ("${banned}") cannot be saved.`
      );
    }

    const { data: ch } = await this.admin
      .from("challenges")
      .select("*")
      .eq("station_code", params.stationId)
      .maybeSingle();

    if (!ch) {
      throw new AdminValidationError(`Station "${params.stationId}" not found.`);
    }

    const { data: latestVersions } = await this.admin
      .from("challenge_versions")
      .select("*")
      .eq("challenge_id", ch.id)
      .order("version_number", { ascending: false })
      .limit(1);

    const latest = latestVersions?.[0];
    let savedVersionId = latest?.id;
    let savedVersionNumber = latest?.version_number ?? 1;

    if (!latest || latest.status !== "draft") {
      savedVersionNumber = (latest?.version_number ?? 0) + 1;
      const { data: created } = await this.admin
        .from("challenge_versions")
        .insert({
          challenge_id: ch.id,
          version_number: savedVersionNumber,
          status: "draft",
          title: params.title,
          scenario_brief: params.scenarioBrief,
          learning_objective: params.learningObjective,
          aiva_intro_dialogue: latest?.aiva_intro_dialogue ?? [],
          station_payload: latest?.station_payload ?? {},
          created_by: params.actor.userId,
        })
        .select("*")
        .single();
      savedVersionId = created?.id;
    } else {
      await this.admin
        .from("challenge_versions")
        .update({
          title: params.title,
          scenario_brief: params.scenarioBrief,
          learning_objective: params.learningObjective,
        })
        .eq("id", latest.id);
    }

    await this.logAudit(
      params.actor,
      "challenge.draft.saved",
      "challenge_version",
      params.stationId,
      { status: latest?.status ?? "none", versionNumber: latest?.version_number ?? 0 },
      { status: "draft", versionNumber: savedVersionNumber, title: params.title }
    );

    const snapshot = await this.getConsoleSnapshot(params.actor);
    const updatedItem = snapshot.challenges.find(
      (c) => c.stationId === params.stationId
    );
    if (!updatedItem) {
      throw new Error(`Unable to reload station ${savedVersionId ?? params.stationId}.`);
    }
    return updatedItem;
  }

  async transitionChallengeWorkflow(params: {
    actor: AdminActor;
    stationId: string;
    targetStatus: ChallengeStatus;
    reviewNotes: string;
  }): Promise<AdminChallengeWorkflowItem> {
    const { data: ch } = await this.admin
      .from("challenges")
      .select("*")
      .eq("station_code", params.stationId)
      .maybeSingle();

    if (!ch) {
      throw new AdminValidationError(`Station "${params.stationId}" not found.`);
    }

    const { data: latestVersions } = await this.admin
      .from("challenge_versions")
      .select("*")
      .eq("challenge_id", ch.id)
      .order("version_number", { ascending: false })
      .limit(1);

    const latest = latestVersions?.[0];
    if (!latest) {
      throw new AdminValidationError("No challenge version found.");
    }

    const edgeKey = `${latest.status}->${params.targetStatus}`;
    const check = canTransitionChallengeStatus(
      params.actor.role,
      latest.status,
      params.targetStatus
    );

    if (!check.allowed || !check.decision) {
      if (!VALID_STRUCTURAL_TRANSITIONS.has(edgeKey)) {
        throw new AdminValidationError(
          check.reason ?? "Invalid workflow state transition."
        );
      }
      throw new AdminForbiddenError("review_content", params.actor.role);
    }

    const now = new Date().toISOString();
    await this.admin
      .from("challenge_versions")
      .update({
        status: params.targetStatus,
        published_at:
          params.targetStatus === "published" ? now : latest.published_at,
      })
      .eq("id", latest.id);

    if (params.targetStatus === "published") {
      await this.admin
        .from("challenges")
        .update({ active_version_id: latest.id })
        .eq("id", ch.id);
    }

    await this.admin.from("content_reviews").insert({
      challenge_version_id: latest.id,
      reviewer_id: params.actor.userId,
      from_status: latest.status,
      to_status: params.targetStatus,
      decision: check.decision,
      review_notes: params.reviewNotes || `Transitioned ${edgeKey}.`,
    });

    await this.logAudit(
      params.actor,
      `challenge.workflow.${check.decision}`,
      "challenge_version",
      params.stationId,
      { status: latest.status },
      { status: params.targetStatus, decision: check.decision }
    );

    const snapshot = await this.getConsoleSnapshot(params.actor);
    return snapshot.challenges.find((c) => c.stationId === params.stationId)!;
  }

  async processAdminRefund(params: {
    actor: AdminActor;
    orderId: string;
    orderType?: "level" | "course";
    reason: string;
  }): Promise<void> {
    if (!hasAdminPermission(params.actor.role, "manage_transactions_refunds")) {
      throw new AdminForbiddenError(
        "manage_transactions_refunds",
        params.actor.role
      );
    }

    if (params.orderType === "course") {
      const { data: order } = await this.admin
        .from("course_orders")
        .select("*")
        .eq("id", params.orderId)
        .maybeSingle();

      if (!order) {
        throw new AdminValidationError("Course order not found.");
      }
      if (order.status !== "paid") {
        throw new AdminValidationError(
          "Only paid course orders can be refunded."
        );
      }

      const now = new Date().toISOString();
      await this.admin
        .from("course_payments")
        .update({ status: "refunded" })
        .eq("order_id", order.id);

      await this.admin
        .from("course_orders")
        .update({ status: "refunded" })
        .eq("id", order.id);

      if (order.level_code === "ALL") {
        await this.admin
          .from("course_unlocks")
          .update({ revoked_at: now })
          .eq("user_id", order.user_id)
          .eq("order_id", order.id);
      } else {
        await this.admin
          .from("course_unlocks")
          .update({ revoked_at: now })
          .eq("user_id", order.user_id)
          .eq("course_slug", order.course_slug)
          .eq("level_code", order.level_code);
      }

      await this.logAudit(
        params.actor,
        "course.finance.refund.processed",
        "course_order",
        order.id,
        { status: "paid" },
        {
          status: "refunded",
          courseSlug: order.course_slug,
          levelCode: order.level_code,
          reason: params.reason,
        }
      );
      return;
    }

    const { data: order } = await this.admin
      .from("orders")
      .select("*")
      .eq("id", params.orderId)
      .maybeSingle();

    if (!order) {
      throw new AdminValidationError("Order not found.");
    }
    if (order.status !== "paid") {
      throw new AdminValidationError("Only paid orders can be refunded.");
    }

    const { data: payment } = await this.admin
      .from("payments")
      .select("*")
      .eq("order_id", order.id)
      .maybeSingle();

    const now = new Date().toISOString();
    if (payment) {
      await this.admin
        .from("payments")
        .update({ status: "refunded" })
        .eq("id", payment.id);

      await this.admin.from("refunds").insert({
        payment_id: payment.id,
        order_id: order.id,
        user_id: order.user_id,
        razorpay_refund_id: `rfnd_admin_${crypto.randomBytes(5).toString("hex")}`,
        amount_paise: order.total_amount_paise,
        reason: params.reason,
        status: "processed",
        processed_by: params.actor.userId,
        processed_at: now,
      });
    }

    await this.admin
      .from("orders")
      .update({ status: "refunded" })
      .eq("id", order.id);

    if (order.level_id) {
      await this.admin
        .from("level_unlocks")
        .update({ revoked_at: now })
        .eq("user_id", order.user_id)
        .eq("level_id", order.level_id);
    } else {
      await this.admin
        .from("level_unlocks")
        .update({ revoked_at: now })
        .eq("user_id", order.user_id)
        .eq("order_id", order.id);
    }

    await this.logAudit(
      params.actor,
      "finance.refund.processed",
      "order",
      order.id,
      { status: "paid" },
      { status: "refunded", reason: params.reason }
    );
  }

  async revokeOrReinstateBadge(params: {
    actor: AdminActor;
    credentialId: string;
    action: "revoke" | "reinstate";
    reason: string;
  }): Promise<AdminBadgeIssuanceRow> {
    if (!hasAdminPermission(params.actor.role, "revoke_badges")) {
      throw new AdminForbiddenError("revoke_badges", params.actor.role);
    }

    const { data: existing } = await this.admin
      .from("badge_issuances")
      .select("*")
      .eq("credential_id", params.credentialId)
      .maybeSingle();

    if (!existing) {
      throw new AdminValidationError(
        `Credential "${params.credentialId}" not found.`
      );
    }

    const now = new Date().toISOString();
    if (params.action === "revoke") {
      await this.admin
        .from("badge_issuances")
        .update({
          status: "revoked",
          revoked_at: now,
          revoked_by: params.actor.userId,
          revocation_reason: params.reason,
        })
        .eq("id", existing.id);
    } else {
      await this.admin
        .from("badge_issuances")
        .update({
          status: "active",
          revoked_at: null,
          revoked_by: null,
          revocation_reason: null,
        })
        .eq("id", existing.id);
    }

    await this.logAudit(
      params.actor,
      `badge.${params.action}`,
      "badge_issuance",
      params.credentialId,
      { status: existing.status },
      {
        status: params.action === "revoke" ? "revoked" : "active",
        reason: params.reason,
      }
    );

    const snapshot = await this.getConsoleSnapshot(params.actor);
    return snapshot.badges.find(
      (b) => b.credentialId === params.credentialId
    )!;
  }
}

export function getAdminRepository(): AdminRepository {
  if (!isSupabaseConfigured()) {
    return new SandboxAdminRepository();
  }

  const admin = getServiceRoleClient();
  if (!admin) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for role-based /admin operations."
    );
  }

  return new SupabaseAdminRepository(admin);
}
