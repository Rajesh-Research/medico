import { NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";

export type BadgeCode =
  | "BADGE_L1"
  | "BADGE_L2"
  | "BADGE_L3"
  | "BADGE_L4"
  | "BADGE_L5"
  | "DIGITAL_WHITE_COAT";

export type LevelBadgeCode = Exclude<BadgeCode, "DIGITAL_WHITE_COAT">;

export interface BadgeCatalogSpec {
  code: BadgeCode;
  levelCode: LevelRoomId | null;
  levelNumber: 1 | 2 | 3 | 4 | 5 | null;
  title: string;
  subtitle: string;
  badgeType: "level_badge" | "digital_white_coat";
  accentHex: string;
  accentDarkHex: string;
  emblemKey:
    | "digital_eye_neural_node"
    | "interlocking_dialogue_waves"
    | "optical_lens_reticle"
    | "hexagonal_privacy_shield"
    | "five_point_clinical_tech_star"
    | "white_coat_orbital_crest";
  emblemName: string;
  assessedOutcomes: string[];
  nonClinicalDisclaimer: string;
}

const STANDARD_CREDENTIAL_DISCLAIMER =
  "This credential verifies AI literacy, critical evaluation, and responsible digital workflow skills in simulated educational scenarios. It is NOT a clinical license, medical qualification, or certification of clinical competence.";

export const BADGE_SPECS: Record<BadgeCode, BadgeCatalogSpec> = {
  BADGE_L1: {
    code: "BADGE_L1",
    levelCode: "L1",
    levelNumber: 1,
    title: "AI Aware",
    subtitle: "AVEERANEX AI-Ready Medico 2030 — Level 1",
    badgeType: "level_badge",
    accentHex: "#2563EB",
    accentDarkHex: "#1E40AF",
    emblemKey: "digital_eye_neural_node",
    emblemName: "Digital Eye + Neural Node",
    assessedOutcomes: [
      "AI Mechanics & Uncertainty",
      "Hallucination Detection",
      "Educational Boundary Awareness",
    ],
    nonClinicalDisclaimer: STANDARD_CREDENTIAL_DISCLAIMER,
  },
  BADGE_L2: {
    code: "BADGE_L2",
    levelCode: "L2",
    levelNumber: 2,
    title: "AI Communicator",
    subtitle: "AVEERANEX AI-Ready Medico 2030 — Level 2",
    badgeType: "level_badge",
    accentHex: "#0D9488",
    accentDarkHex: "#115E59",
    emblemKey: "interlocking_dialogue_waves",
    emblemName: "Interlocking Structured Dialogue Waves",
    assessedOutcomes: [
      "Structured Prompt Architecture",
      "Ambiguity Elimination",
      "Clear Simulated Communication",
    ],
    nonClinicalDisclaimer: STANDARD_CREDENTIAL_DISCLAIMER,
  },
  BADGE_L3: {
    code: "BADGE_L3",
    levelCode: "L3",
    levelNumber: 3,
    title: "AI Verifier",
    subtitle: "AVEERANEX AI-Ready Medico 2030 — Level 3",
    badgeType: "level_badge",
    accentHex: "#7C3AED",
    accentDarkHex: "#5B21B6",
    emblemKey: "optical_lens_reticle",
    emblemName: "Optical Lens + Checkmark Reticle",
    assessedOutcomes: [
      "Primary Source Cross-Checking",
      "Citation & Reference Auditing",
      "Claim Verification",
    ],
    nonClinicalDisclaimer: STANDARD_CREDENTIAL_DISCLAIMER,
  },
  BADGE_L4: {
    code: "BADGE_L4",
    levelCode: "L4",
    levelNumber: 4,
    title: "AI Guardian",
    subtitle: "AVEERANEX AI-Ready Medico 2030 — Level 4",
    badgeType: "level_badge",
    accentHex: "#D97706",
    accentDarkHex: "#92400E",
    emblemKey: "hexagonal_privacy_shield",
    emblemName: "Hexagonal Privacy Shield + Keyhole Core",
    assessedOutcomes: [
      "Synthetic PII Redaction",
      "Tool Permission Verification",
      "Responsible Governance",
    ],
    nonClinicalDisclaimer: STANDARD_CREDENTIAL_DISCLAIMER,
  },
  BADGE_L5: {
    code: "BADGE_L5",
    levelCode: "L5",
    levelNumber: 5,
    title: "Responsible AI Integrator",
    subtitle: "AVEERANEX AI-Ready Medico 2030 — Level 5",
    badgeType: "level_badge",
    accentHex: "#BE123C",
    accentDarkHex: "#881337",
    emblemKey: "five_point_clinical_tech_star",
    emblemName: "5-Point Clinical Tech Star",
    assessedOutcomes: [
      "Multi-Stage Workflow Governance",
      "Human-Oversight Escalation",
      "2030 Digital Readiness",
    ],
    nonClinicalDisclaimer: STANDARD_CREDENTIAL_DISCLAIMER,
  },
  DIGITAL_WHITE_COAT: {
    code: "DIGITAL_WHITE_COAT",
    levelCode: null,
    levelNumber: null,
    title: "AVEERANEX AI-Ready Medico 2030",
    subtitle: "Doctors in the Age of AI - AI Awareness and Future Readiness",
    badgeType: "digital_white_coat",
    accentHex: "#7A1C24",
    accentDarkHex: "#4C0F15",
    emblemKey: "white_coat_orbital_crest",
    emblemName: "Pearl White & Maroon Lapel Crest + 5-Emblem Orbital Ring",
    assessedOutcomes: [
      "L1 AI Aware",
      "L2 AI Communicator",
      "L3 AI Verifier",
      "L4 AI Guardian",
      "L5 Responsible AI Integrator",
    ],
    nonClinicalDisclaimer: NON_CLINICAL_DISCLAIMER,
  },
};

export const LEVEL_BADGE_SPECS: BadgeCatalogSpec[] = [
  BADGE_SPECS.BADGE_L1,
  BADGE_SPECS.BADGE_L2,
  BADGE_SPECS.BADGE_L3,
  BADGE_SPECS.BADGE_L4,
  BADGE_SPECS.BADGE_L5,
];

export const WHITE_COAT_SPEC: BadgeCatalogSpec = BADGE_SPECS.DIGITAL_WHITE_COAT;

export function getBadgeSpecByCode(code: string): BadgeCatalogSpec | undefined {
  return (BADGE_SPECS as Record<string, BadgeCatalogSpec | undefined>)[code];
}

export function getBadgeSpecByLevel(
  levelCode: LevelRoomId
): BadgeCatalogSpec {
  const found = LEVEL_BADGE_SPECS.find((item) => item.levelCode === levelCode);
  return found ?? BADGE_SPECS.BADGE_L1;
}
