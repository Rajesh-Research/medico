import type { InteractionType } from "@/lib/supabase/database.types";

export const COMPANY_INFO = {
  legalName: "AVEERANEX (OPC) PRIVATE LIMITED",
  productName: "AVEERANEX DIGITAL WHITE COAT",
  supportEmail: "support@aveeranex.com",
  privacyEmail: "privacy@aveeranex.com",
  country: "India",
  currency: "INR",
  taglines: {
    campaign: "WHY SHOULD TECHIES HAVE ALL THE FUN?",
    primary: "Unlock Your Digital White Coat.",
    supporting:
      "Five Levels. Five AI Skills Badges. One Digital Learning Journey.",
    futureReadiness:
      "Preparing Medical Students for the Digital Healthcare World of 2040.",
  },
} as const;

export const NON_CLINICAL_DISCLAIMER =
  "Educational AI Literacy & Responsible Digital Workflow Program Only: AVEERANEX Digital White Coat assesses AI literacy, critical evaluation, privacy discipline, and simulated workflow judgment. It does NOT assess or certify clinical competence, medical diagnosis, treatment skills, or physician licensure.";

export const SYNTHETIC_DATA_NOTICE =
  "Synthetic Data Only: All hospital rooms, virtual briefings, lab summaries, and identifiers across AVEERANEX Digital White Coat use 100% synthetic educational scenarios. Never enter or upload real patient records or personal health identifiers.";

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

export function calculatePriceBreakdown(baseRupees: number): PriceBreakdown {
  const basePaise = Math.round(baseRupees * 100);
  const gstPaise = Math.round(basePaise * 0.18);
  const totalPaise = basePaise + gstPaise;

  return {
    baseRupees,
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
      "Build foundational clarity inside the AI Discovery Lab. Examine holographic neural-network tables, recognize why probabilistic models hallucinate confidently, and inspect terminal outputs before accepting simulated insights.",
    emblemName: "Digital Eye + Neural Node",
    emblemDescription:
      "Geometric optical iris enclosing a linked three-node deterministic verification triad.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Holographic Model Pedestal — Deterministic vs. Probabilistic Outputs",
      "Error-Inspection Terminal — Reference Range & Unit Hallucinations",
      "Neural-Network Table — Training Bias & Out-of-Distribution Signals",
      "Mandatory Safety Gate — Confident Fabrication Red Flag",
    ],
    learningOutcomes: [
      "Distinguish probabilistic text synthesis from deterministic reference lookups",
      "Detect fabricated citations, normal-range distortions, and false certainty",
      "Establish human-first boundaries in simulated healthcare study workflows",
    ],
    interactionTypes: ["NODE_INSPECT", "EVIDENCE_MATCH", "TRIAGE_ROUTER"],
    price: calculatePriceBreakdown(9),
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
      "Step into the AI Communication Studio to assemble structured, unambiguous prompts at the holo-table, clarify simulated viva briefs, and translate dense jargon into safe, plain-language communication.",
    emblemName: "Interlocking Structured Dialogue Waves",
    emblemDescription:
      "Symmetric dual acoustic arcs symbolizing clear intent, context framing, and comprehension.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Prompt-Assembly Holo-Table — Role, Context & Explicit Constraints",
      "Virtual Viva Consultation Booth — Eliminating Ambiguous Shorthand",
      "Translation Console — Plain-Language Educational Summaries",
      "Mandatory Safety Gate — Preventing Leading or Misleading Framing",
    ],
    learningOutcomes: [
      "Compose structured prompts with clear roles, boundaries, and verification checks",
      "Spot underspecified requests that invite unsafe assumptions",
      "Refine simulated summaries for clarity, empathy, and factual caution",
    ],
    interactionTypes: ["PROMPT_BUILDER", "NODE_INSPECT", "TRIAGE_ROUTER"],
    price: calculatePriceBreakdown(49),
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
      "Investigate floating research archive stacks and the side-by-side evidence wall. Audit simulated claims line by line against supplied primary excerpts, guideline tables, and citation metadata.",
    emblemName: "Optical Lens + Checkmark Reticle",
    emblemDescription:
      "Precision verification reticle framing a crisp audit mark over source evidence.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Citation Scanner Desk — Detecting Plausible-Looking Fake References",
      "Side-by-Side Evidence Wall — Claim vs. Primary Excerpt Verification",
      "Archive Stack Terminal — Numerical Dosage & Unit Cross-Audits",
      "Mandatory Safety Gate — Rejecting Unverified Guideline Extrapolations",
    ],
    learningOutcomes: [
      "Cross-check every AI-assisted claim against supplied reference excerpts",
      "Identify subtle misquotes, cherry-picked statistics, and fabricated DOIs",
      "Document reproducible verification trails before accepting study briefs",
    ],
    interactionTypes: ["EVIDENCE_MATCH", "NODE_INSPECT", "TRIAGE_ROUTER"],
    price: calculatePriceBreakdown(99),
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
      "Operate inside the biometric security airlock and encrypted data-core pillars of the Digital Trust Vault. Redact synthetic identifiers and enforce tool-authorization boundaries before simulated transfers.",
    emblemName: "Hexagonal Privacy Shield + Keyhole Core",
    emblemDescription:
      "Six-sided protective vault geometry centered on a locked governance core.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Biometric Security Airlock — Least-Privilege Access Verification",
      "PII Redaction Console — Stripping Synthetic Names, IDs & Dates",
      "Encrypted Data-Core Pillar — Approved vs. Shadow-AI Tool Channels",
      "Mandatory Safety Gate — Halting Unauthorized Identifier Export",
    ],
    learningOutcomes: [
      "Identify direct and indirect synthetic identifiers across study text",
      "Apply strict privacy-gate redaction prior to external tool interaction",
      "Evaluate vendor scope, retention policies, and institutional governance",
    ],
    interactionTypes: ["PRIVACY_GATE", "NODE_INSPECT", "TRIAGE_ROUTER"],
    price: calculatePriceBreakdown(299),
  },
  {
    levelNumber: 5,
    code: "L5",
    slug: "level-5-responsible-ai-integrator",
    title: "Responsible AI Integrator",
    badgeName: "Responsible AI Integrator Crest",
    roomName: "Future Digital Hospital 2040",
    accentHex: "#BE123C",
    softSurfaceClass: "bg-rose-50",
    textAccentClass: "text-rose-700",
    borderAccentClass: "border-rose-200",
    description:
      "Command the multi-wing Future Digital Hospital 2040 bridge uniting reception, research console, and the human-oversight escalation bay. Integrate awareness, prompting, verification, and privacy into responsible digital judgment.",
    emblemName: "5-Point Clinical Tech Star",
    emblemDescription:
      "Five-vertex directional star uniting all five digital literacy disciplines in maroon and pearl.",
    challengeCount: 10,
    passScore: 80,
    maxScore: 100,
    keyStations: [
      "Reception Wing — Synthetic Intake Triage & Redaction Routing",
      "Research Console — Multi-Source Evidence Reconciliation",
      "Command Bridge — Conflicting Automated Signal Governance",
      "Mandatory Safety Gate — Immediate Human-Oversight Escalation",
    ],
    learningOutcomes: [
      "Coordinate end-to-end digital workflows across interconnected hospital wings",
      "Escalate uncertainty, tool conflicts, and safety triggers to human oversight",
      "Complete the five-level journey to unlock the AVEERANEX Digital White Coat",
    ],
    interactionTypes: [
      "TRIAGE_ROUTER",
      "PRIVACY_GATE",
      "EVIDENCE_MATCH",
      "PROMPT_BUILDER",
      "NODE_INSPECT",
    ],
    price: calculatePriceBreakdown(799),
  },
];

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
    title: "Node Inspection Terminal",
    stationMechanism: "NODE_INSPECT",
    summary:
      "Click interactive hotspots on simulated 3D/2D hospital terminals to flag hallucinations, unit mismatches, and misleading confidence banners.",
    exampleSkill: "Spotting fabricated lab reference ranges before relying on a summary.",
  },
  {
    type: "PROMPT_BUILDER",
    title: "Structured Prompt Assembler",
    stationMechanism: "PROMPT_BUILDER",
    summary:
      "Arrange and validate modular prompt blocks—role, constraints, audience, and safety checks—against deterministic rubric criteria.",
    exampleSkill: "Building an unambiguous, privacy-safe academic brief.",
  },
  {
    type: "TRIAGE_ROUTER",
    title: "Deterministic Triage Router",
    stationMechanism: "TRIAGE_ROUTER",
    summary:
      "Navigate multi-step branching scenarios driven by pre-authored story nodes where unsafe shortcuts trigger AIVA remediation alerts.",
    exampleSkill: "Escalating conflicting automated flags to human faculty oversight.",
  },
  {
    type: "EVIDENCE_MATCH",
    title: "Side-by-Side Evidence Matcher",
    stationMechanism: "EVIDENCE_MATCH",
    summary:
      "Compare highlighted AI claims directly against supplied primary excerpts to classify supported, distorted, or unverified statements.",
    exampleSkill: "Auditing cited statistics and guidelines word-for-word.",
  },
  {
    type: "PRIVACY_GATE",
    title: "Synthetic Privacy Redaction Gate",
    stationMechanism: "PRIVACY_GATE",
    summary:
      "Redact every synthetic personal identifier and verify least-privilege tool authorization prior to simulated data transfer.",
    exampleSkill: "Blocking accidental identifier leakage in external AI tools.",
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
        question: "What is AVEERANEX Digital White Coat?",
        answer:
          "AVEERANEX Digital White Coat is a five-level interactive digital learning journey created by AVEERANEX (OPC) PRIVATE LIMITED to prepare medical students for the digital healthcare world of 2040 through AI literacy, critical verification, and responsible workflow judgment.",
      },
      {
        question: "Does completing all five levels grant a clinical license or medical credential?",
        answer:
          "No. AVEERANEX Digital White Coat exclusively assesses AI literacy, digital responsibility, critical evaluation, and simulated workflow readiness. It never assesses or certifies clinical competence, medical diagnosis, treatment authority, or physician licensing.",
      },
      {
        question: "Are there college leaderboards or public student rankings?",
        answer:
          "Never. Progression is strictly individual and private by default so every student learns responsibly at their own pace without public scoreboards or inter-college rankings.",
      },
    ],
  },
  {
    id: "aiva",
    title: "Deterministic AIVA & 3D Hospital",
    items: [
      {
        question: "Does AIVA use Gemini, OpenAI, or any generative LLM at runtime?",
        answer:
          "No. Zero runtime LLMs are used anywhere in student scenarios or AIVA. AIVA is a deterministic state-machine co-intern powered exclusively by pre-authored, reviewer-approved knowledge-base nodes, branching edges, and server-side grading rubrics.",
      },
      {
        question: "What if my laptop or mobile phone cannot run high-detail 3D scenes?",
        answer:
          "Every room and all 50 challenges support three modes—High 3D, Battery Saver 3D, and full 2D Accessible View—delivering identical keyboard accessibility, screen-reader clarity, and server-side scoring parity.",
      },
    ],
  },
  {
    id: "pricing",
    title: "Pricing, INR & 18% GST",
    items: [
      {
        question: "Why is pricing structured per level instead of a subscription?",
        answer:
          "Medical students pay once per unlocked level in INR with zero recurring subscriptions: Level 1 is ₹9, Level 2 is ₹49, Level 3 is ₹99, Level 4 is ₹299, and Level 5 is ₹799, plus 18% itemized GST calculated transparently before payment.",
      },
      {
        question: "Is there an active all-level bundle discount?",
        answer:
          "No. By default, levels are unlocked individually at their transparent per-level base prices. Promotional bundles remain inactive unless explicitly enabled by an authorized administrator.",
      },
    ],
  },
  {
    id: "badges",
    title: "Badges, Digital White Coat & Verification",
    items: [
      {
        question: "How do I earn each badge and the final Digital White Coat?",
        answer:
          "Each level contains 10 deterministic stations (10 points each, 100 points total). Achieving at least 80/100 and passing the level's mandatory safety challenge earns that level's badge. Earning all five badges unlocks your AVEERANEX Digital White Coat.",
      },
      {
        question: "Who can view my Digital Skills Passport?",
        answer:
          "Your Digital Skills Passport is private by default. You control visibility in your account profile and can share individual QR-backed credential verification links when you choose.",
      },
    ],
  },
];
