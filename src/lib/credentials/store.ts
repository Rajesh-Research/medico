import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { LEVELS_CATALOG } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";
import { getVerificationUrl } from "@/lib/badges/qr";
import {
  BADGE_SPECS,
  getBadgeSpecByCode,
  getBadgeSpecByLevel,
  type BadgeCode,
} from "@/lib/badges/specs";
import {
  getPaymentRepository,
  SANDBOX_DEFAULT_ACTOR,
} from "@/lib/payments/store";
import type {
  CredentialIssuanceRecord,
  LevelProgressSummary,
  PassportProfileRecord,
  PublicPassportLookupResult,
  PublicVerificationResult,
  StudentDashboardSummary,
} from "@/lib/credentials/types";
import type {
  Database,
  Json,
  PassportVisibility,
} from "@/lib/supabase/database.types";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";

export interface IssueBadgeParams {
  userId: string;
  levelCode: LevelRoomId;
  score: number;
  safetyPassed: boolean;
  completedCount: number;
  recipientName: string;
  institutionName?: string;
}

export interface IssueBadgeResult {
  levelBadge: CredentialIssuanceRecord | null;
  whiteCoat: CredentialIssuanceRecord | null;
}

export interface CredentialRepository {
  getPassportProfile(userId: string): Promise<PassportProfileRecord>;
  updatePassportVisibility(
    userId: string,
    visibility: PassportVisibility,
    customSlug?: string
  ): Promise<PassportProfileRecord>;
  getDashboardSummary(userId: string): Promise<StudentDashboardSummary>;
  listUserCredentials(userId: string): Promise<CredentialIssuanceRecord[]>;
  getCredentialById(
    credentialId: string
  ): Promise<CredentialIssuanceRecord | null>;
  issueLevelBadgeIfEligible(params: IssueBadgeParams): Promise<IssueBadgeResult>;
  verifyCredentialPublic(
    credentialId: string
  ): Promise<PublicVerificationResult>;
  getPublicPassportBySlug(slug: string): Promise<PublicPassportLookupResult>;
}

interface SandboxProgressRow {
  userId: string;
  levelCode: LevelRoomId;
  completedChallengesCount: number;
  bestScore: number;
  safetyPassed: boolean;
  status: "locked" | "unlocked" | "in_progress" | "completed";
}

interface SandboxVerificationLog {
  id: string;
  credentialIdQueried: string;
  verificationResult: "valid" | "revoked" | "not_found";
  verifiedAt: string;
}

interface SandboxCredentialDbState {
  profiles: Map<string, PassportProfileRecord>;
  progress: Map<string, SandboxProgressRow>;
  issuances: Map<string, CredentialIssuanceRecord>;
  verifications: SandboxVerificationLog[];
}

declare global {
  var __aveeranexSandboxCredentials: SandboxCredentialDbState | undefined;
}

function makeSandboxCredentialId(badgeCode: BadgeCode): string {
  const year = new Date().getUTCFullYear();
  const token = crypto.randomBytes(3).toString("hex").toUpperCase();
  const tag =
    badgeCode === "DIGITAL_WHITE_COAT"
      ? "COAT"
      : badgeCode.replace("BADGE_", "");
  return `AVNX-DWC-${tag}-${year}-${token}`;
}

function seedSandboxCredentialState(
  state: SandboxCredentialDbState,
  empty: boolean
): void {
  state.profiles.clear();
  state.progress.clear();
  state.issuances.clear();
  state.verifications.length = 0;

  const userId = SANDBOX_DEFAULT_ACTOR.userId;
  state.profiles.set(userId, {
    userId,
    fullName: SANDBOX_DEFAULT_ACTOR.fullName,
    institutionName: SANDBOX_DEFAULT_ACTOR.institutionName,
    studyYear: "MBBS Year 3",
    city: "Bengaluru",
    state: SANDBOX_DEFAULT_ACTOR.state,
    passportVisibility: "private",
    passportSlug: "dwc-aarav-demo",
    isSandbox: true,
  });

  // Separate synthetic revoked test credential for /verify/[credentialId] verification checks
  const revokedId = "AVNX-DWC-L1-2026-REVOKED";
  const l1Spec = BADGE_SPECS.BADGE_L1;
  state.issuances.set(revokedId, {
    id: "cred-revoked-demo-01",
    userId: "sandbox-audit-002",
    badgeId: "badge-l1",
    badgeCode: "BADGE_L1",
    badgeTitle: l1Spec.title,
    badgeSubtitle: l1Spec.subtitle,
    badgeType: l1Spec.badgeType,
    levelCode: "L1",
    accentHex: l1Spec.accentHex,
    emblemKey: l1Spec.emblemKey,
    assessedOutcomes: l1Spec.assessedOutcomes,
    nonClinicalDisclaimer: l1Spec.nonClinicalDisclaimer,
    credentialId: revokedId,
    recipientName: "Rohan Verma (Synthetic Audit Record)",
    institutionName: "Demo Medical College (Synthetic)",
    scoreSnapshot: 85,
    status: "revoked",
    issuedAt: "2026-10-12T08:00:00.000Z",
    revokedAt: "2026-11-18T10:00:00.000Z",
    revocationReason: "Administrative reissue audit test",
    verifyUrl: getVerificationUrl(revokedId),
  });

  if (empty) {
    return;
  }

  const demoScores: Record<LevelRoomId, { score: number; suffix: string }> = {
    L1: { score: 92, suffix: "DEMO01" },
    L2: { score: 88, suffix: "DEMO02" },
    L3: { score: 94, suffix: "DEMO03" },
    L4: { score: 90, suffix: "DEMO04" },
    L5: { score: 96, suffix: "DEMO05" },
  };

  for (const lvl of LEVELS_CATALOG) {
    const row = demoScores[lvl.code];
    state.progress.set(`${userId}:${lvl.code}`, {
      userId,
      levelCode: lvl.code,
      completedChallengesCount: 10,
      bestScore: row.score,
      safetyPassed: true,
      status: "completed",
    });

    const spec = getBadgeSpecByLevel(lvl.code);
    const credId = `AVNX-DWC-${lvl.code}-2026-${row.suffix}`;
    state.issuances.set(credId, {
      id: `issuance-${lvl.code.toLowerCase()}`,
      userId,
      badgeId: `badge-${lvl.code.toLowerCase()}`,
      badgeCode: spec.code,
      badgeTitle: spec.title,
      badgeSubtitle: spec.subtitle,
      badgeType: spec.badgeType,
      levelCode: lvl.code,
      accentHex: spec.accentHex,
      emblemKey: spec.emblemKey,
      assessedOutcomes: spec.assessedOutcomes,
      nonClinicalDisclaimer: spec.nonClinicalDisclaimer,
      credentialId: credId,
      recipientName: SANDBOX_DEFAULT_ACTOR.fullName,
      institutionName: SANDBOX_DEFAULT_ACTOR.institutionName,
      scoreSnapshot: row.score,
      status: "active",
      issuedAt: "2026-11-20T09:30:00.000Z",
      revokedAt: null,
      revocationReason: null,
      verifyUrl: getVerificationUrl(credId),
    });
  }

  const coatSpec = BADGE_SPECS.DIGITAL_WHITE_COAT;
  const coatCredId = "AVNX-DWC-COAT-2026-DEMO00";
  state.issuances.set(coatCredId, {
    id: "issuance-white-coat",
    userId,
    badgeId: "badge-white-coat",
    badgeCode: "DIGITAL_WHITE_COAT",
    badgeTitle: coatSpec.title,
    badgeSubtitle: coatSpec.subtitle,
    badgeType: coatSpec.badgeType,
    levelCode: null,
    accentHex: coatSpec.accentHex,
    emblemKey: coatSpec.emblemKey,
    assessedOutcomes: coatSpec.assessedOutcomes,
    nonClinicalDisclaimer: coatSpec.nonClinicalDisclaimer,
    credentialId: coatCredId,
    recipientName: SANDBOX_DEFAULT_ACTOR.fullName,
    institutionName: SANDBOX_DEFAULT_ACTOR.institutionName,
    scoreSnapshot: 92,
    status: "active",
    issuedAt: "2026-11-24T10:15:00.000Z",
    revokedAt: null,
    revocationReason: null,
    verifyUrl: getVerificationUrl(coatCredId),
  });
}

function getSandboxCredentialState(): SandboxCredentialDbState {
  if (!globalThis.__aveeranexSandboxCredentials) {
    globalThis.__aveeranexSandboxCredentials = {
      profiles: new Map(),
      progress: new Map(),
      issuances: new Map(),
      verifications: [],
    };
    seedSandboxCredentialState(globalThis.__aveeranexSandboxCredentials, false);
  }
  return globalThis.__aveeranexSandboxCredentials;
}

export function resetSandboxCredentialStore(options?: {
  empty?: boolean;
}): void {
  const state = getSandboxCredentialState();
  seedSandboxCredentialState(state, Boolean(options?.empty));
}

export function getSandboxVerificationLogsForTests(): SandboxVerificationLog[] {
  return [...getSandboxCredentialState().verifications];
}

class SandboxCredentialRepository implements CredentialRepository {
  async getPassportProfile(userId: string): Promise<PassportProfileRecord> {
    const state = getSandboxCredentialState();
    const existing = state.profiles.get(userId);
    if (existing) {
      return existing;
    }

    const fallback: PassportProfileRecord = {
      userId,
      fullName: SANDBOX_DEFAULT_ACTOR.fullName,
      institutionName: SANDBOX_DEFAULT_ACTOR.institutionName,
      studyYear: "MBBS Year 3",
      city: "Bengaluru",
      state: SANDBOX_DEFAULT_ACTOR.state,
      passportVisibility: "private",
      passportSlug: `dwc-${userId.replace(/[^a-z0-9]/gi, "").slice(0, 12).toLowerCase()}`,
      isSandbox: true,
    };
    state.profiles.set(userId, fallback);
    return fallback;
  }

  async updatePassportVisibility(
    userId: string,
    visibility: PassportVisibility,
    customSlug?: string
  ): Promise<PassportProfileRecord> {
    const state = getSandboxCredentialState();
    const current = await this.getPassportProfile(userId);
    const nextSlug = (customSlug ?? current.passportSlug).trim().toLowerCase();

    if (!/^[a-z0-9-]{4,40}$/.test(nextSlug)) {
      throw new Error(
        "Passport slug must be 4–40 lowercase letters, numbers, or hyphens."
      );
    }

    for (const [otherUserId, prof] of state.profiles.entries()) {
      if (otherUserId !== userId && prof.passportSlug === nextSlug) {
        throw new Error("That Digital Skills Passport slug is already in use.");
      }
    }

    const updated: PassportProfileRecord = {
      ...current,
      passportVisibility: visibility,
      passportSlug: nextSlug,
    };
    state.profiles.set(userId, updated);
    return updated;
  }

  async listUserCredentials(
    userId: string
  ): Promise<CredentialIssuanceRecord[]> {
    const state = getSandboxCredentialState();
    return Array.from(state.issuances.values()).filter(
      (item) => item.userId === userId
    );
  }

  async getCredentialById(
    credentialId: string
  ): Promise<CredentialIssuanceRecord | null> {
    const state = getSandboxCredentialState();
    return state.issuances.get(credentialId) ?? null;
  }

  async getDashboardSummary(userId: string): Promise<StudentDashboardSummary> {
    const state = getSandboxCredentialState();
    const profile = await this.getPassportProfile(userId);
    const paymentUnlocks =
      await getPaymentRepository().getUnlockedLevelCodes(userId);
    const userCredentials = await this.listUserCredentials(userId);

    const levels: LevelProgressSummary[] = LEVELS_CATALOG.map((lvl) => {
      const prog = state.progress.get(`${userId}:${lvl.code}`);
      const badgeSpec = getBadgeSpecByLevel(lvl.code);
      const earnedBadge =
        userCredentials.find(
          (c) => c.badgeCode === badgeSpec.code && c.status === "active"
        ) ?? null;

      const unlocked =
        paymentUnlocks.includes(lvl.code) ||
        Boolean(prog && prog.status !== "locked") ||
        earnedBadge !== null;

      return {
        levelCode: lvl.code,
        levelNumber: lvl.levelNumber,
        title: lvl.title,
        roomName: lvl.roomName,
        accentHex: lvl.accentHex,
        unlocked,
        completedChallengesCount: prog?.completedChallengesCount ?? 0,
        bestScore: prog?.bestScore ?? 0,
        safetyPassed: prog?.safetyPassed ?? false,
        progressStatus: prog?.status ?? (unlocked ? "unlocked" : "locked"),
        badgeSpec,
        earnedBadge,
      };
    });

    const earnedLevelBadges = levels.filter((l) => l.earnedBadge !== null);
    const whiteCoat =
      userCredentials.find(
        (c) => c.badgeCode === "DIGITAL_WHITE_COAT" && c.status === "active"
      ) ?? null;

    return {
      profile,
      unlockedLevelsCount: levels.filter((l) => l.unlocked).length,
      masteredLevelsCount: levels.filter(
        (l) => l.progressStatus === "completed"
      ).length,
      earnedLevelBadgesCount: earnedLevelBadges.length,
      levels,
      credentials: userCredentials.filter((c) => c.status === "active"),
      whiteCoat,
    };
  }

  async issueLevelBadgeIfEligible(
    params: IssueBadgeParams
  ): Promise<IssueBadgeResult> {
    const state = getSandboxCredentialState();
    const profile = await this.getPassportProfile(params.userId);
    const eligible =
      params.completedCount >= 10 &&
      params.score >= 80 &&
      params.safetyPassed;

    state.progress.set(`${params.userId}:${params.levelCode}`, {
      userId: params.userId,
      levelCode: params.levelCode,
      completedChallengesCount: params.completedCount,
      bestScore: params.score,
      safetyPassed: params.safetyPassed,
      status: eligible ? "completed" : "in_progress",
    });

    if (!eligible) {
      return { levelBadge: null, whiteCoat: null };
    }

    const levelSpec = getBadgeSpecByLevel(params.levelCode);
    const existingLevelBadge = Array.from(state.issuances.values()).find(
      (c) =>
        c.userId === params.userId &&
        c.badgeCode === levelSpec.code &&
        c.status === "active"
    );

    const recipientName = params.recipientName.trim() || profile.fullName;
    const institutionName =
      params.institutionName?.trim() || profile.institutionName;

    let levelBadge: CredentialIssuanceRecord;
    if (existingLevelBadge) {
      levelBadge = existingLevelBadge;
    } else {
      const credId = makeSandboxCredentialId(levelSpec.code);
      levelBadge = {
        id: crypto.randomUUID(),
        userId: params.userId,
        badgeId: `badge-${params.levelCode.toLowerCase()}`,
        badgeCode: levelSpec.code,
        badgeTitle: levelSpec.title,
        badgeSubtitle: levelSpec.subtitle,
        badgeType: levelSpec.badgeType,
        levelCode: params.levelCode,
        accentHex: levelSpec.accentHex,
        emblemKey: levelSpec.emblemKey,
        assessedOutcomes: levelSpec.assessedOutcomes,
        nonClinicalDisclaimer: levelSpec.nonClinicalDisclaimer,
        credentialId: credId,
        recipientName,
        institutionName,
        scoreSnapshot: params.score,
        status: "active",
        issuedAt: new Date().toISOString(),
        revokedAt: null,
        revocationReason: null,
        verifyUrl: getVerificationUrl(credId),
      };
      state.issuances.set(credId, levelBadge);
    }

    // Issue Digital White Coat once all 5 level badges are active
    const userActiveBadges = Array.from(state.issuances.values()).filter(
      (c) =>
        c.userId === params.userId &&
        c.status === "active" &&
        c.badgeType === "level_badge"
    );
    const uniqueEarnedCodes = new Set(userActiveBadges.map((b) => b.badgeCode));

    let whiteCoat: CredentialIssuanceRecord | null = null;
    if (uniqueEarnedCodes.size >= 5) {
      const existingCoat = Array.from(state.issuances.values()).find(
        (c) =>
          c.userId === params.userId &&
          c.badgeCode === "DIGITAL_WHITE_COAT" &&
          c.status === "active"
      );
      if (existingCoat) {
        whiteCoat = existingCoat;
      } else {
        const avgScore = Math.round(
          userActiveBadges.reduce(
            (sum, item) => sum + (item.scoreSnapshot ?? 80),
            0
          ) / userActiveBadges.length
        );
        const coatSpec = BADGE_SPECS.DIGITAL_WHITE_COAT;
        const coatId = makeSandboxCredentialId("DIGITAL_WHITE_COAT");
        whiteCoat = {
          id: crypto.randomUUID(),
          userId: params.userId,
          badgeId: "badge-white-coat",
          badgeCode: coatSpec.code,
          badgeTitle: coatSpec.title,
          badgeSubtitle: coatSpec.subtitle,
          badgeType: coatSpec.badgeType,
          levelCode: null,
          accentHex: coatSpec.accentHex,
          emblemKey: coatSpec.emblemKey,
          assessedOutcomes: coatSpec.assessedOutcomes,
          nonClinicalDisclaimer: coatSpec.nonClinicalDisclaimer,
          credentialId: coatId,
          recipientName,
          institutionName,
          scoreSnapshot: avgScore,
          status: "active",
          issuedAt: new Date().toISOString(),
          revokedAt: null,
          revocationReason: null,
          verifyUrl: getVerificationUrl(coatId),
        };
        state.issuances.set(coatId, whiteCoat);
      }
    }

    return { levelBadge, whiteCoat };
  }

  async verifyCredentialPublic(
    credentialId: string
  ): Promise<PublicVerificationResult> {
    const state = getSandboxCredentialState();
    const cred = state.issuances.get(credentialId) ?? null;
    const now = new Date().toISOString();

    if (!cred) {
      state.verifications.push({
        id: crypto.randomUUID(),
        credentialIdQueried: credentialId,
        verificationResult: "not_found",
        verifiedAt: now,
      });
      return {
        result: "not_found",
        credentialId,
        verifiedAt: now,
        credential: null,
      };
    }

    const resultStatus: "valid" | "revoked" =
      cred.status === "active" ? "valid" : "revoked";
    state.verifications.push({
      id: crypto.randomUUID(),
      credentialIdQueried: credentialId,
      verificationResult: resultStatus,
      verifiedAt: now,
    });

    return {
      result: resultStatus,
      credentialId,
      verifiedAt: now,
      credential: cred,
    };
  }

  async getPublicPassportBySlug(
    slug: string
  ): Promise<PublicPassportLookupResult> {
    const state = getSandboxCredentialState();
    const cleanSlug = slug.trim().toLowerCase();
    const profile = Array.from(state.profiles.values()).find(
      (p) => p.passportSlug === cleanSlug
    );

    if (!profile) {
      return { status: "not_found", slug: cleanSlug };
    }

    if (profile.passportVisibility === "private") {
      return { status: "private", slug: cleanSlug };
    }

    const activeCreds = Array.from(state.issuances.values()).filter(
      (c) => c.userId === profile.userId && c.status === "active"
    );
    const whiteCoat =
      activeCreds.find((c) => c.badgeCode === "DIGITAL_WHITE_COAT") ?? null;

    return {
      status: "ok",
      slug: cleanSlug,
      profile: {
        fullName: profile.fullName,
        institutionName: profile.institutionName,
        studyYear: profile.studyYear,
        city: profile.city,
        state: profile.state,
        passportVisibility: profile.passportVisibility,
        passportSlug: profile.passportSlug,
      },
      credentials: activeCreds.filter((c) => c.badgeType === "level_badge"),
      whiteCoat,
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
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function parseOutcomes(raw: Json, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return fallback;
  const strings = raw.filter((v): v is string => typeof v === "string");
  return strings.length > 0 ? strings : fallback;
}

class SupabaseCredentialRepository implements CredentialRepository {
  constructor(private readonly admin: SupabaseClient<Database>) {}

  async getPassportProfile(userId: string): Promise<PassportProfileRecord> {
    const { data: profile } = await this.admin
      .from("profiles")
      .select(
        "id, full_name, institution_name, study_year, city, state, passport_visibility, passport_slug"
      )
      .eq("id", userId)
      .maybeSingle();

    const defaultSlug = `dwc-${userId.replace(/-/g, "").slice(0, 8)}`;

    return {
      userId,
      fullName: profile?.full_name || "Medical Student Learner",
      institutionName: profile?.institution_name || "",
      studyYear: profile?.study_year || "MBBS Year 1",
      city: profile?.city || "",
      state: profile?.state || "",
      passportVisibility: profile?.passport_visibility ?? "private",
      passportSlug: profile?.passport_slug || defaultSlug,
      isSandbox: false,
    };
  }

  async updatePassportVisibility(
    userId: string,
    visibility: PassportVisibility,
    customSlug?: string
  ): Promise<PassportProfileRecord> {
    const current = await this.getPassportProfile(userId);
    const nextSlug = (customSlug ?? current.passportSlug).trim().toLowerCase();

    if (!/^[a-z0-9-]{4,40}$/.test(nextSlug)) {
      throw new Error(
        "Passport slug must be 4–40 lowercase letters, numbers, or hyphens."
      );
    }

    const { data: duplicate } = await this.admin
      .from("profiles")
      .select("id")
      .eq("passport_slug", nextSlug)
      .neq("id", userId)
      .maybeSingle();

    if (duplicate) {
      throw new Error("That Digital Skills Passport slug is already in use.");
    }

    const { error } = await this.admin
      .from("profiles")
      .update({
        passport_visibility: visibility,
        passport_slug: nextSlug,
      })
      .eq("id", userId);

    if (error) {
      throw new Error(error.message);
    }

    return {
      ...current,
      passportVisibility: visibility,
      passportSlug: nextSlug,
    };
  }

  async listUserCredentials(
    userId: string
  ): Promise<CredentialIssuanceRecord[]> {
    const [{ data: issuanceRows }, { data: badgeRows }, { data: levelRows }] =
      await Promise.all([
        this.admin
          .from("badge_issuances")
          .select("*")
          .eq("user_id", userId)
          .order("issued_at", { ascending: true }),
        this.admin.from("badges").select("*"),
        this.admin.from("levels").select("id, code"),
      ]);

    const levelCodeById = new Map<string, LevelRoomId>();
    for (const lvl of levelRows ?? []) {
      levelCodeById.set(lvl.id, lvl.code);
    }

    const badgeById = new Map(
      (badgeRows ?? []).map((b) => [b.id, b] as const)
    );

    return (issuanceRows ?? []).map((row) => {
      const badge = badgeById.get(row.badge_id);
      const spec = getBadgeSpecByCode(badge?.code ?? "BADGE_L1") ?? BADGE_SPECS.BADGE_L1;
      const levelCode = badge?.level_id
        ? (levelCodeById.get(badge.level_id) ?? spec.levelCode)
        : null;

      return {
        id: row.id,
        userId: row.user_id,
        badgeId: row.badge_id,
        badgeCode: spec.code,
        badgeTitle: badge?.title ?? spec.title,
        badgeSubtitle: badge?.subtitle ?? spec.subtitle,
        badgeType: badge?.badge_type ?? spec.badgeType,
        levelCode,
        accentHex: badge?.accent_hex ?? spec.accentHex,
        emblemKey: badge?.emblem_key ?? spec.emblemKey,
        assessedOutcomes: badge
          ? parseOutcomes(badge.assessed_outcomes, spec.assessedOutcomes)
          : spec.assessedOutcomes,
        nonClinicalDisclaimer:
          badge?.non_clinical_disclaimer ?? spec.nonClinicalDisclaimer,
        credentialId: row.credential_id,
        recipientName: row.recipient_name_snapshot,
        institutionName: row.institution_snapshot,
        scoreSnapshot: row.score_snapshot,
        status: row.status,
        issuedAt: row.issued_at,
        revokedAt: row.revoked_at,
        revocationReason: row.revocation_reason,
        verifyUrl: getVerificationUrl(row.credential_id),
      };
    });
  }

  async getCredentialById(
    credentialId: string
  ): Promise<CredentialIssuanceRecord | null> {
    const { data: row } = await this.admin
      .from("badge_issuances")
      .select("*")
      .eq("credential_id", credentialId)
      .maybeSingle();

    if (!row) return null;

    const { data: badge } = await this.admin
      .from("badges")
      .select("*")
      .eq("id", row.badge_id)
      .maybeSingle();

    const spec =
      getBadgeSpecByCode(badge?.code ?? "BADGE_L1") ?? BADGE_SPECS.BADGE_L1;

    let levelCode: LevelRoomId | null = spec.levelCode;
    if (badge?.level_id) {
      const { data: lvl } = await this.admin
        .from("levels")
        .select("code")
        .eq("id", badge.level_id)
        .maybeSingle();
      if (lvl?.code) levelCode = lvl.code;
    } else if (badge?.badge_type === "digital_white_coat") {
      levelCode = null;
    }

    return {
      id: row.id,
      userId: row.user_id,
      badgeId: row.badge_id,
      badgeCode: spec.code,
      badgeTitle: badge?.title ?? spec.title,
      badgeSubtitle: badge?.subtitle ?? spec.subtitle,
      badgeType: badge?.badge_type ?? spec.badgeType,
      levelCode,
      accentHex: badge?.accent_hex ?? spec.accentHex,
      emblemKey: badge?.emblem_key ?? spec.emblemKey,
      assessedOutcomes: badge
        ? parseOutcomes(badge.assessed_outcomes, spec.assessedOutcomes)
        : spec.assessedOutcomes,
      nonClinicalDisclaimer:
        badge?.non_clinical_disclaimer ?? spec.nonClinicalDisclaimer,
      credentialId: row.credential_id,
      recipientName: row.recipient_name_snapshot,
      institutionName: row.institution_snapshot,
      scoreSnapshot: row.score_snapshot,
      status: row.status,
      issuedAt: row.issued_at,
      revokedAt: row.revoked_at,
      revocationReason: row.revocation_reason,
      verifyUrl: getVerificationUrl(row.credential_id),
    };
  }

  async getDashboardSummary(userId: string): Promise<StudentDashboardSummary> {
    const [profile, unlockedCodes, userCreds, { data: progressRows }, { data: levelRows }] =
      await Promise.all([
        this.getPassportProfile(userId),
        getPaymentRepository().getUnlockedLevelCodes(userId),
        this.listUserCredentials(userId),
        this.admin.from("student_progress").select("*").eq("user_id", userId),
        this.admin.from("levels").select("id, code"),
      ]);

    const levelCodeById = new Map((levelRows ?? []).map((r) => [r.id, r.code]));
    const progressByCode = new Map<
      LevelRoomId,
      Database["public"]["Tables"]["student_progress"]["Row"]
    >();
    for (const p of progressRows ?? []) {
      const code = levelCodeById.get(p.level_id);
      if (code) progressByCode.set(code, p);
    }

    const activeCreds = userCreds.filter((c) => c.status === "active");

    const levels: LevelProgressSummary[] = LEVELS_CATALOG.map((lvl) => {
      const prog = progressByCode.get(lvl.code);
      const badgeSpec = getBadgeSpecByLevel(lvl.code);
      const earnedBadge =
        activeCreds.find((c) => c.badgeCode === badgeSpec.code) ?? null;
      const unlocked =
        unlockedCodes.includes(lvl.code) ||
        Boolean(prog && prog.status !== "locked");

      return {
        levelCode: lvl.code,
        levelNumber: lvl.levelNumber,
        title: lvl.title,
        roomName: lvl.roomName,
        accentHex: lvl.accentHex,
        unlocked,
        completedChallengesCount: prog?.completed_challenges_count ?? 0,
        bestScore: prog?.best_score ?? 0,
        safetyPassed: prog?.safety_challenge_passed ?? false,
        progressStatus: prog?.status ?? (unlocked ? "unlocked" : "locked"),
        badgeSpec,
        earnedBadge,
      };
    });

    const whiteCoat =
      activeCreds.find((c) => c.badgeCode === "DIGITAL_WHITE_COAT") ?? null;

    return {
      profile,
      unlockedLevelsCount: levels.filter((l) => l.unlocked).length,
      masteredLevelsCount: levels.filter(
        (l) => l.progressStatus === "completed"
      ).length,
      earnedLevelBadgesCount: levels.filter((l) => l.earnedBadge !== null)
        .length,
      levels,
      credentials: activeCreds,
      whiteCoat,
    };
  }

  async issueLevelBadgeIfEligible(
    params: IssueBadgeParams
  ): Promise<IssueBadgeResult> {
    if (
      params.completedCount < 10 ||
      params.score < 80 ||
      !params.safetyPassed
    ) {
      return { levelBadge: null, whiteCoat: null };
    }

    const levelSpec = getBadgeSpecByLevel(params.levelCode);
    const { data: badgeRow } = await this.admin
      .from("badges")
      .select("id")
      .eq("code", levelSpec.code)
      .maybeSingle();

    if (!badgeRow) {
      return { levelBadge: null, whiteCoat: null };
    }

    const { data: existingIssuance } = await this.admin
      .from("badge_issuances")
      .select("credential_id, status")
      .eq("user_id", params.userId)
      .eq("badge_id", badgeRow.id)
      .maybeSingle();

    let levelCredentialId = existingIssuance?.credential_id;
    if (!existingIssuance) {
      levelCredentialId = makeSandboxCredentialId(levelSpec.code);
      await this.admin.from("badge_issuances").insert({
        user_id: params.userId,
        badge_id: badgeRow.id,
        credential_id: levelCredentialId,
        recipient_name_snapshot: params.recipientName,
        institution_snapshot: params.institutionName ?? "",
        score_snapshot: params.score,
        status: "active",
        metadata: { level_code: params.levelCode } as unknown as Json,
      });
    }

    const levelBadge = levelCredentialId
      ? await this.getCredentialById(levelCredentialId)
      : null;

    // Check if all 5 active level badges are now held -> auto-issue Digital White Coat
    const allUserCreds = await this.listUserCredentials(params.userId);
    const activeLevelBadges = allUserCreds.filter(
      (c) => c.badgeType === "level_badge" && c.status === "active"
    );

    let whiteCoat: CredentialIssuanceRecord | null = null;
    if (activeLevelBadges.length >= 5) {
      const { data: coatBadgeRow } = await this.admin
        .from("badges")
        .select("id")
        .eq("code", "DIGITAL_WHITE_COAT")
        .maybeSingle();

      if (coatBadgeRow) {
        const { data: existingCoat } = await this.admin
          .from("badge_issuances")
          .select("credential_id")
          .eq("user_id", params.userId)
          .eq("badge_id", coatBadgeRow.id)
          .maybeSingle();

        let coatCredId = existingCoat?.credential_id;
        if (!existingCoat) {
          coatCredId = makeSandboxCredentialId("DIGITAL_WHITE_COAT");
          const avgScore = Math.round(
            activeLevelBadges.reduce(
              (sum, item) => sum + (item.scoreSnapshot ?? 80),
              0
            ) / activeLevelBadges.length
          );
          await this.admin.from("badge_issuances").insert({
            user_id: params.userId,
            badge_id: coatBadgeRow.id,
            credential_id: coatCredId,
            recipient_name_snapshot: params.recipientName,
            institution_snapshot: params.institutionName ?? "",
            score_snapshot: avgScore,
            status: "active",
            metadata: { levels_completed: 5 } as unknown as Json,
          });
        }

        whiteCoat = coatCredId
          ? await this.getCredentialById(coatCredId)
          : null;
      }
    }

    return { levelBadge, whiteCoat };
  }

  async verifyCredentialPublic(
    credentialId: string
  ): Promise<PublicVerificationResult> {
    const now = new Date().toISOString();
    const { data: rpcRows } = await this.admin.rpc("verify_credential", {
      p_credential_id: credentialId,
    });

    const row = rpcRows?.[0];
    if (!row) {
      return {
        result: "not_found",
        credentialId,
        verifiedAt: now,
        credential: null,
      };
    }

    const fullRecord = await this.getCredentialById(credentialId);
    const spec =
      getBadgeSpecByCode(row.badge_code) ?? BADGE_SPECS.DIGITAL_WHITE_COAT;

    const credential: CredentialIssuanceRecord = fullRecord ?? {
      id: credentialId,
      userId: "",
      badgeId: row.badge_code,
      badgeCode: spec.code,
      badgeTitle: row.badge_title,
      badgeSubtitle: spec.subtitle,
      badgeType:
        row.badge_type === "digital_white_coat"
          ? "digital_white_coat"
          : "level_badge",
      levelCode: spec.levelCode,
      accentHex: row.accent_hex,
      emblemKey: spec.emblemKey,
      assessedOutcomes: spec.assessedOutcomes,
      nonClinicalDisclaimer: row.non_clinical_disclaimer,
      credentialId: row.credential_id,
      recipientName: row.recipient_name,
      institutionName: row.institution_name,
      scoreSnapshot: null,
      status: row.status === "active" ? "active" : "revoked",
      issuedAt: row.issued_at,
      revokedAt: row.revoked_at,
      revocationReason: null,
      verifyUrl: getVerificationUrl(row.credential_id),
    };

    return {
      result: row.status === "active" ? "valid" : "revoked",
      credentialId: row.credential_id,
      verifiedAt: now,
      credential,
    };
  }

  async getPublicPassportBySlug(
    slug: string
  ): Promise<PublicPassportLookupResult> {
    const cleanSlug = slug.trim().toLowerCase();
    const { data: profile } = await this.admin
      .from("profiles")
      .select(
        "id, full_name, institution_name, study_year, city, state, passport_visibility, passport_slug"
      )
      .eq("passport_slug", cleanSlug)
      .maybeSingle();

    if (!profile) {
      return { status: "not_found", slug: cleanSlug };
    }

    if (profile.passport_visibility === "private") {
      return { status: "private", slug: cleanSlug };
    }

    const activeCreds = (await this.listUserCredentials(profile.id)).filter(
      (c) => c.status === "active"
    );

    return {
      status: "ok",
      slug: cleanSlug,
      profile: {
        fullName: profile.full_name || "AVEERANEX Learner",
        institutionName: profile.institution_name || "",
        studyYear: profile.study_year || "",
        city: profile.city || "",
        state: profile.state || "",
        passportVisibility: profile.passport_visibility,
        passportSlug: profile.passport_slug ?? cleanSlug,
      },
      credentials: activeCreds.filter((c) => c.badgeType === "level_badge"),
      whiteCoat:
        activeCreds.find((c) => c.badgeCode === "DIGITAL_WHITE_COAT") ?? null,
    };
  }
}

export function getCredentialRepository(): CredentialRepository {
  if (!isSupabaseConfigured()) {
    return new SandboxCredentialRepository();
  }

  const admin = getServiceRoleClient();
  if (!admin) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for credential issuance and public verification."
    );
  }

  return new SupabaseCredentialRepository(admin);
}

export function getSandboxCredentialsSnapshotForAdmin() {
  const state = getSandboxCredentialState();
  return {
    profiles: Array.from(state.profiles.values()),
    progress: Array.from(state.progress.values()),
    issuances: Array.from(state.issuances.values()),
  };
}

export function adminSetSandboxBadgeStatus(params: {
  credentialId: string;
  action: "revoke" | "reinstate";
  reason: string;
}): CredentialIssuanceRecord | null {
  const state = getSandboxCredentialState();
  const existing = state.issuances.get(params.credentialId);
  if (!existing) {
    return null;
  }

  const now = new Date().toISOString();
  const updated: CredentialIssuanceRecord =
    params.action === "revoke"
      ? {
          ...existing,
          status: "revoked",
          revokedAt: now,
          revocationReason: params.reason,
        }
      : {
          ...existing,
          status: "active",
          revokedAt: null,
          revocationReason: null,
        };

  state.issuances.set(params.credentialId, updated);
  return updated;
}
