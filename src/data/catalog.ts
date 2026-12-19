import type { InteractionType } from "@/lib/supabase/database.types";

export const COMPANY_INFO = {
  legalName: "AVEERANEX (OPC) PRIVATE LIMITED",
  productName: "AVEERANEX AI-READY MEDICO 2030",
  supportEmail: "support@aveeranex.com",
  privacyEmail: "privacy@aveeranex.com",
  country: "India",
  currency: "INR",
  taglines: {
    campaign: "WHY SHOULD TECHIES HAVE ALL THE FUN?",
    primary: "AI-Ready Medico 2030",
    caption: "Doctors in the Age of AI - AI Awareness and Future Readiness",
    supporting:
      "Five Levels. Five AI Skills Badges. One Digital Learning Journey.",
    futureReadiness:
      "Preparing Medicos for the Digital Healthcare World of 2030.",
  },
} as const;

export const NON_CLINICAL_DISCLAIMER =
  "Educational AI Literacy & Responsible Digital Workflow Program Only: AVEERANEX AI-Ready Medico 2030 assesses AI literacy, critical evaluation, privacy discipline, and simulated workflow judgment. It does NOT assess or certify clinical competence, medical diagnosis, treatment skills, or physician licensure.";

export const SYNTHETIC_DATA_NOTICE =
  "Synthetic Data Only: All hospital rooms, virtual briefings, lab summaries, and identifiers across AVEERANEX AI-Ready Medico 2030 use 100% synthetic educational scenarios. Never enter or upload real patient records or personal health identifiers.";

export interface PriceBreakdown {
  baseRupees: number;
  gstRatePercent: number;
  gstRupees: number;
  totalRupees: number;
  basePaise: number;
  gstPaise: number;
  totalPaise: number;
  formattedBase: string;
  formattedGst: string;
  formattedTotal: string;
}

export function formatInrFromPaise(paise: number): string {
  const rupees = paise / 100;
  const hasFraction = paise % 100 !== 0;
  return `₹${rupees.toLocaleString("en-IN", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function buildPriceBreakdownFromPaise(
  basePaise: number,
  gstPaise: number,
  totalPaise: number
): PriceBreakdown {
  return {
    baseRupees: basePaise / 100,
    gstRatePercent: 18,
    gstRupees: gstPaise / 100,
    totalRupees: totalPaise / 100,
    basePaise,
    gstPaise,
    totalPaise,
    formattedBase: formatInrFromPaise(basePaise),
    formattedGst: formatInrFromPaise(gstPaise),
    formattedTotal: formatInrFromPaise(totalPaise),
  };
}

export function calculatePriceBreakdownFromTotal(
  totalRupees: number
): PriceBreakdown {
  const totalPaise = Math.round(totalRupees * 100);
  const basePaise = Math.round(totalPaise / 1.18);
  const gstPaise = totalPaise - basePaise;
  return buildPriceBreakdownFromPaise(basePaise, gstPaise, totalPaise);
}

export function calculatePriceBreakdown(baseRupees: number): PriceBreakdown {
  const basePaise = Math.round(baseRupees * 100);
  const gstPaise = Math.round(basePaise * 0.18);
  const totalPaise = basePaise + gstPaise;
  return buildPriceBreakdownFromPaise(basePaise, gstPaise, totalPaise);
}

export interface LevelCatalogItem {
  levelNumber: 1 | 2 | 3 | 4 | 5;
  code: "L1" | "L2" | "L3" | "L4" | "L5";
  slug: string;
  title: string;
  badgeName: string;
  roomName: string;
  accentHex: string;
  softSurfaceClass: string;
  textAccentClass: string;
  borderAccentClass: string;
  description: string;
  emblemName: string;
  emblemDescription: string;
  challengeCount: number;
  passScore: number;
  maxScore: number;
  keyStations: string[];
  learningOutcomes: string[];
  interactionTypes: InteractionType[];
  price: PriceBreakdown;
}

export const LEVELS_CATALOG: LevelCatalogItem[] = [
  {
    levelNumber: 1,
    code: "L1",
    slug: "level-1-ai-aware",
    title: "AI Aware",
    badgeName: "AI Aware Crest",
    roomName: "AI Discovery Lab",
    accentHex: "#2563EB",
    softSurfaceClass: "bg-blue-50",
    textAccentClass: "text-blue-700",
    borderAccentClass: "border-blue-200",
    description:
      "Learn how AI tools generate text, why confident-sounding mistakes happen, and how to spot errors before using study notes.",
    emblemName: "Digital Eye & Neural Node",
    emblemDescription:
      "An optical iris framing three connected verification nodes.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Holographic Model Pedestal: Rule-based facts vs. AI predictions",
      "Error-Inspection Terminal: Spotting fake lab ranges and units",
      "Neural-Network Table: Seeing bias and gaps in training data",
      "Safety Check: Catching confident but wrong AI answers",
    ],
    learningOutcomes: [
      "Tell the difference between verified facts and AI predictions",
      "Spot fake references, altered lab values, and false certainty",
      "Keep human judgment first in simulated study tasks",
    ],
    interactionTypes: ["NODE_INSPECT", "EVIDENCE_MATCH", "TRIAGE_ROUTER"],
    price: calculatePriceBreakdownFromTotal(12),
  },
  {
    levelNumber: 2,
    code: "L2",
    slug: "level-2-ai-communicator",
    title: "AI Communicator",
    badgeName: "AI Communicator Crest",
    roomName: "AI Communication Studio",
    accentHex: "#0D9488",
    softSurfaceClass: "bg-teal-50",
    textAccentClass: "text-teal-700",
    borderAccentClass: "border-teal-200",
    description:
      "Write clear, structured prompts, remove confusing shortcuts, and turn complex jargon into simple, safe explanations.",
    emblemName: "Interlocking Dialogue Waves",
    emblemDescription:
      "Two balanced waves showing clear intent, context, and understanding.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Prompt Holo-Table: Setting clear roles, context, and rules",
      "Viva Consultation Booth: Fixing vague or rushed questions",
      "Translation Console: Writing plain-language study summaries",
      "Safety Check: Avoiding leading or misleading framing",
    ],
    learningOutcomes: [
      "Build clear prompts with defined boundaries and accuracy checks",
      "Catch vague requests that make AI tools guess or miss context",
      "Turn dense medical jargon into clear, safe summaries",
    ],
    interactionTypes: ["PROMPT_BUILDER", "NODE_INSPECT", "TRIAGE_ROUTER"],
    price: calculatePriceBreakdownFromTotal(61),
  },
  {
    levelNumber: 3,
    code: "L3",
    slug: "level-3-ai-verifier",
    title: "AI Verifier",
    badgeName: "AI Verifier Crest",
    roomName: "Evidence Investigation Centre",
    accentHex: "#7C3AED",
    softSurfaceClass: "bg-violet-50",
    textAccentClass: "text-violet-700",
    borderAccentClass: "border-violet-200",
    description:
      "Check AI summaries side by side against trusted sources. Verify citations, numbers, and study details line by line.",
    emblemName: "Optical Lens & Checkmark",
    emblemDescription:
      "A clear verification lens placing an audit checkmark over source text.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Citation Scanner Desk: Spotting plausible but fake papers",
      "Side-by-Side Evidence Wall: Checking claims against excerpts",
      "Archive Terminal: Verifying doses, units, and statistics",
      "Safety Check: Rejecting unsupported guideline leaps",
    ],
    learningOutcomes: [
      "Compare every AI claim directly with trusted source material",
      "Catch misquotes, selective numbers, and made-up DOIs",
      "Keep a clear check trail before accepting study notes",
    ],
    interactionTypes: ["EVIDENCE_MATCH", "NODE_INSPECT", "TRIAGE_ROUTER"],
    price: calculatePriceBreakdownFromTotal(123),
  },
  {
    levelNumber: 4,
    code: "L4",
    slug: "level-4-ai-guardian",
    title: "AI Guardian",
    badgeName: "AI Guardian Crest",
    roomName: "Digital Trust Vault",
    accentHex: "#D97706",
    softSurfaceClass: "bg-amber-50",
    textAccentClass: "text-amber-700",
    borderAccentClass: "border-amber-200",
    description:
      "Protect privacy inside the Digital Trust Vault. Remove synthetic personal details and block unapproved tools before sharing.",
    emblemName: "Privacy Shield & Keyhole Core",
    emblemDescription:
      "A six-sided security shield protecting a locked governance core.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Security Airlock: Granting only needed tool permissions",
      "Redaction Console: Removing names, IDs, and private dates",
      "Encrypted Core Pillar: Choosing approved vs. unsafe AI tools",
      "Safety Check: Stopping unauthorized personal data exports",
    ],
    learningOutcomes: [
      "Spot direct and indirect personal details in sample notes",
      "Remove sensitive identifiers before using outside AI tools",
      "Review data privacy rules, retention limits, and tool approvals",
    ],
    interactionTypes: ["PRIVACY_GATE", "NODE_INSPECT", "TRIAGE_ROUTER"],
    price: calculatePriceBreakdownFromTotal(371),
  },
  {
    levelNumber: 5,
    code: "L5",
    slug: "level-5-responsible-ai-integrator",
    title: "Responsible AI Integrator",
    badgeName: "Responsible AI Integrator Crest",
    roomName: "Future Digital Hospital 2030",
    accentHex: "#BE123C",
    softSurfaceClass: "bg-rose-50",
    textAccentClass: "text-rose-700",
    borderAccentClass: "border-rose-200",
    description:
      "Lead multi-room workflows across the 2030 hospital bridge. Combine awareness, prompting, fact-checking, privacy, and human oversight.",
    emblemName: "Five-Point Clinical Tech Star",
    emblemDescription:
      "A five-point star uniting all five AI skills in maroon and pearl white.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Reception Wing: Safe intake screening and data cleanup",
      "Research Console: Resolving mixed evidence across sources",
      "Command Bridge: Handling conflicting automated alerts",
      "Safety Check: Knowing when to pass control to human review",
    ],
    learningOutcomes: [
      "Manage connected digital workflows across hospital teams",
      "Escalate conflicts, uncertainty, and safety risks to human oversight",
      "Earn all five badges to unlock your AVEERANEX AI-Ready Medico 2030 crest",
    ],
    interactionTypes: [
      "TRIAGE_ROUTER",
      "PRIVACY_GATE",
      "EVIDENCE_MATCH",
      "PROMPT_BUILDER",
      "NODE_INSPECT",
    ],
    price: calculatePriceBreakdownFromTotal(990),
  },
];

export const FULL_PACKAGE_CATALOG = {
  code: "ALL" as const,
  sku: "DWC_PACKAGE_ALL_5",
  title: "AI-Ready Medico 2030 - 5 Levels",
  roomName: "All 5 Hospital Rooms (50 Stations)",
  accentHex: "#86C232",
  price: calculatePriceBreakdownFromTotal(1555),
} as const;

export const INTERACTION_DISPLAY_LABELS: Record<InteractionType, string> = {
  NODE_INSPECT: "Error Check",
  PROMPT_BUILDER: "Prompt Builder",
  TRIAGE_ROUTER: "Case Triage",
  EVIDENCE_MATCH: "Fact Check",
  PRIVACY_GATE: "Privacy Gate",
};

export interface InteractionEngineMeta {
  type: InteractionType;
  title: string;
  stationMechanism: string;
  summary: string;
  exampleSkill: string;
}

export const INTERACTION_ENGINES: InteractionEngineMeta[] = [
  {
    type: "NODE_INSPECT",
    title: "Error Check Terminal",
    stationMechanism: "Error Check",
    summary:
      "Inspect interactive 3D or 2D terminals to flag AI mistakes, wrong units, and misleading alerts.",
    exampleSkill: "Catching fake lab reference ranges before using a summary.",
  },
  {
    type: "PROMPT_BUILDER",
    title: "Structured Prompt Builder",
    stationMechanism: "Prompt Builder",
    summary:
      "Arrange clear role, rule, and context blocks and score them against fixed grading rules.",
    exampleSkill: "Writing a clear, privacy-safe academic brief.",
  },
  {
    type: "TRIAGE_ROUTER",
    title: "Case Triage Router",
    stationMechanism: "Case Triage",
    summary:
      "Work through step-by-step branches where unsafe choices trigger clear feedback from AIVA.",
    exampleSkill: "Passing conflicting automated alerts to human faculty review.",
  },
  {
    type: "EVIDENCE_MATCH",
    title: "Fact Check Wall",
    stationMechanism: "Fact Check",
    summary:
      "Compare AI statements side by side with trusted excerpts to mark supported or false claims.",
    exampleSkill: "Verifying cited statistics and study guidelines word for word.",
  },
  {
    type: "PRIVACY_GATE",
    title: "Privacy Redaction Gate",
    stationMechanism: "Privacy Gate",
    summary:
      "Remove synthetic names and IDs and check tool permissions before any simulated transfer.",
    exampleSkill: "Stopping personal details from entering outside AI tools.",
  },
];

export interface FaqCategory {
  id: string;
  title: string;
  items: { question: string; answer: string }[];
}

export const FAQ_GROUPS: FaqCategory[] = [
  {
    id: "program",
    title: "Program & Educational Scope",
    items: [
      {
        question: "What is AVEERANEX AI-Ready Medico 2030?",
        answer:
          "It is a five-level learning program by AVEERANEX (OPC) PRIVATE LIMITED — Doctors in the Age of AI - AI Awareness and Future Readiness — teaching medicos AI literacy, fact-checking, and responsible digital habits.",
      },
      {
        question: "Does finishing all five levels grant a medical license?",
        answer:
          "No. The program checks AI literacy, privacy habits, and simulated workflow judgment only. It never tests or certifies medical competence, diagnosis, or physician licensing.",
      },
      {
        question: "Are there college leaderboards or public rankings?",
        answer:
          "Never. All progress stays private and individual, with no public scoreboards or cohort rankings.",
      },
    ],
  },
  {
    id: "aiva",
    title: "Guided AIVA & 3D Hospital",
    items: [
      {
        question: "Does AIVA use Gemini, OpenAI, or any generative LLM at runtime?",
        answer:
          "No. Zero runtime LLMs are used anywhere in the platform. AIVA runs strictly on pre-authored, reviewer-approved scenarios and fixed grading rules.",
      },
      {
        question: "What if my device cannot run full 3D graphics?",
        answer:
          "Every room and challenge works in three views: High 3D, Battery Saver 3D, and 2D Accessible View, all with the same scoring and keyboard support.",
      },
    ],
  },
  {
    id: "pricing",
    title: "Pricing, INR & 18% GST",
    items: [
      {
        question: "How does level pricing work?",
        answer:
          "Unlock each level once in INR—or unlock the complete AI-Ready Medico 2030 5-level package in a single one-time payment—with no subscriptions: Level 1 is ₹12, Level 2 is ₹61, Level 3 is ₹123, Level 4 is ₹371, and Level 5 is ₹990 (inclusive of 18% itemized GST shown before payment).",
      },
      {
        question: "Can I unlock all 5 levels in a single payment?",
        answer:
          "Yes. You can unlock levels individually or unlock the entire AI-Ready Medico 2030 - 5 Levels package in one single payment of ₹1,555 (incl. 18% GST) with no subscriptions.",
      },
    ],
  },
  {
    id: "badges",
    title: "Badges, AI-Ready Medico 2030 & Verification",
    items: [
      {
        question: "How do I earn each badge and the AI-Ready Medico 2030 crest?",
        answer:
          "Each level has 10 stations worth 10 points each (100 points total). Score at least 80 out of 100 and pass the safety check to earn that level badge. Earn all five badges to unlock your AVEERANEX AI-Ready Medico 2030 crest.",
      },
      {
        question: "Who can view my Digital Skills Passport?",
        answer:
          "Your Digital Skills Passport is private by default. You control visibility in your Dashboard and can share QR verification links whenever you choose.",
      },
    ],
  },
];
