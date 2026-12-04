import type { LevelRoomId } from "@/data/hospital-layout";
import type { BadgeCatalogSpec, BadgeCode } from "@/lib/badges/specs";
import type { PassportVisibility } from "@/lib/supabase/database.types";

export interface CredentialIssuanceRecord {
  id: string;
  userId: string;
  badgeId: string;
  badgeCode: BadgeCode;
  badgeTitle: string;
  badgeSubtitle: string;
  badgeType: "level_badge" | "digital_white_coat";
  levelCode: LevelRoomId | null;
  accentHex: string;
  emblemKey: string;
  assessedOutcomes: string[];
  nonClinicalDisclaimer: string;
  credentialId: string;
  recipientName: string;
  institutionName: string;
  scoreSnapshot: number | null;
  status: "active" | "revoked";
  issuedAt: string;
  revokedAt: string | null;
  revocationReason: string | null;
  verifyUrl: string;
}

export interface LevelProgressSummary {
  levelCode: LevelRoomId;
  levelNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  roomName: string;
  accentHex: string;
  unlocked: boolean;
  completedChallengesCount: number;
  bestScore: number;
  safetyPassed: boolean;
  progressStatus: "locked" | "unlocked" | "in_progress" | "completed";
  badgeSpec: BadgeCatalogSpec;
  earnedBadge: CredentialIssuanceRecord | null;
}

export interface PassportProfileRecord {
  userId: string;
  fullName: string;
  institutionName: string;
  studyYear: string;
  city: string;
  state: string;
  passportVisibility: PassportVisibility;
  passportSlug: string;
  isSandbox: boolean;
}

export interface StudentDashboardSummary {
  profile: PassportProfileRecord;
  unlockedLevelsCount: number;
  masteredLevelsCount: number;
  earnedLevelBadgesCount: number;
  levels: LevelProgressSummary[];
  credentials: CredentialIssuanceRecord[];
  whiteCoat: CredentialIssuanceRecord | null;
}

export interface PublicVerificationResult {
  result: "valid" | "revoked" | "not_found";
  credentialId: string;
  verifiedAt: string;
  credential: CredentialIssuanceRecord | null;
}

export type PublicPassportLookupResult =
  | {
      status: "not_found";
      slug: string;
    }
  | {
      status: "private";
      slug: string;
    }
  | {
      status: "ok";
      slug: string;
      profile: {
        fullName: string;
        institutionName: string;
        studyYear: string;
        city: string;
        state: string;
        passportVisibility: PassportVisibility;
        passportSlug: string;
      };
      credentials: CredentialIssuanceRecord[];
      whiteCoat: CredentialIssuanceRecord | null;
    };
