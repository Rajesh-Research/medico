import type { AivaMood, InteractionType } from "@/lib/supabase/database.types";

export type LevelRoomId = "L1" | "L2" | "L3" | "L4" | "L5";
export type HospitalRoomId = "lobby" | LevelRoomId;

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface PortalSpec {
  roomId: LevelRoomId;
  levelNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  roomName: string;
  badgeName: string;
  accentHex: string;
  priceLabel: string;
  position: [number, number, number];
  rotationY: number;
  entryCamera: CameraPose;
}

export interface RoomSpatialSpec {
  roomId: LevelRoomId;
  levelNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  roomName: string;
  badgeName: string;
  accentHex: string;
  secondaryHex: string;
  subtitle: string;
  walkRadius: number;
  entrancePoint: [number, number, number];
  overviewCamera: CameraPose;
  welcomeDialogue: string;
  welcomeMood: AivaMood;
}

export interface StationSpec {
  id: string;
  roomId: LevelRoomId;
  stationNumber: number;
  title: string;
  subtitle: string;
  interactionType: InteractionType;
  isMandatorySafety: boolean;
  position: [number, number, number];
  rotationY: number;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  aivaOffset: [number, number, number];
  aivaMood: AivaMood;
  aivaDialogue: string;
}

export const LOBBY_RADIUS = 16;

export const LOBBY_CAMERA: CameraPose = {
  position: [0, 7.2, 16.5],
  target: [0, 2.2, 0],
};

export const LOBBY_WELCOME_MESSAGE =
  "Welcome to the AVEERANEX Digital Hospital Lobby. Walk with WASD or click the floor, or select any of the five room portals to explore all 50 deterministic stations.";

const PORTAL_ARC_RADIUS = 11.2;
const PORTAL_ANGLES = [-1.14, -0.57, 0, 0.57, 1.14] as const;

function makePortalSpec(
  index: number,
  roomId: LevelRoomId,
  levelNumber: 1 | 2 | 3 | 4 | 5,
  title: string,
  roomName: string,
  badgeName: string,
  accentHex: string,
  priceLabel: string
): PortalSpec {
  const theta = PORTAL_ANGLES[index];
  const x = Number((Math.sin(theta) * PORTAL_ARC_RADIUS).toFixed(2));
  const z = Number((-Math.cos(theta) * PORTAL_ARC_RADIUS).toFixed(2));
  const camR = 5.5;
  const camX = Number((Math.sin(theta) * camR).toFixed(2));
  const camZ = Number((-Math.cos(theta) * camR).toFixed(2));

  return {
    roomId,
    levelNumber,
    title,
    roomName,
    badgeName,
    accentHex,
    priceLabel,
    position: [x, 0, z],
    rotationY: Number((-theta).toFixed(4)),
    entryCamera: {
      position: [camX, 2.5, camZ],
      target: [x, 2.1, z],
    },
  };
}

export const LOBBY_PORTALS: PortalSpec[] = [
  makePortalSpec(
    0,
    "L1",
    1,
    "AI Aware",
    "AI Discovery Lab",
    "AI Aware Crest",
    "#2563EB",
    "₹12 (incl. GST)"
  ),
  makePortalSpec(
    1,
    "L2",
    2,
    "AI Communicator",
    "AI Communication Studio",
    "AI Communicator Crest",
    "#0D9488",
    "₹61 (incl. GST)"
  ),
  makePortalSpec(
    2,
    "L3",
    3,
    "AI Verifier",
    "Evidence Investigation Centre",
    "AI Verifier Crest",
    "#7C3AED",
    "₹123 (incl. GST)"
  ),
  makePortalSpec(
    3,
    "L4",
    4,
    "AI Guardian",
    "Digital Trust Vault",
    "AI Guardian Crest",
    "#D97706",
    "₹371 (incl. GST)"
  ),
  makePortalSpec(
    4,
    "L5",
    5,
    "Responsible AI Integrator",
    "Future Digital Hospital 2030",
    "Responsible AI Integrator Crest",
    "#BE123C",
    "₹990 (incl. GST)"
  ),
];

export const HOSPITAL_ROOMS: Record<LevelRoomId, RoomSpatialSpec> = {
  L1: {
    roomId: "L1",
    levelNumber: 1,
    title: "AI Aware",
    roomName: "AI Discovery Lab",
    badgeName: "AI Aware Crest",
    accentHex: "#2563EB",
    secondaryHex: "#60A5FA",
    subtitle:
      "Holographic model pedestals, neural-network tables, and error-inspection terminals.",
    walkRadius: 12.5,
    entrancePoint: [0, 0.04, 10.5],
    overviewCamera: {
      position: [0, 8.2, 15.8],
      target: [0, 1.3, -0.5],
    },
    welcomeDialogue:
      "You have entered the Level 1 AI Discovery Lab. Follow the glowing blue floor conduits across all 10 stations to inspect probabilistic outputs and spot hallucinations.",
    welcomeMood: "neutral",
  },
  L2: {
    roomId: "L2",
    levelNumber: 2,
    title: "AI Communicator",
    roomName: "AI Communication Studio",
    badgeName: "AI Communicator Crest",
    accentHex: "#0D9488",
    secondaryHex: "#2DD4BF",
    subtitle:
      "Virtual viva consultation booth, prompt-assembly holo-table, and translation console.",
    walkRadius: 12.5,
    entrancePoint: [0, 0.04, 10.5],
    overviewCamera: {
      position: [0, 8.0, 15.6],
      target: [0, 1.3, -0.4],
    },
    welcomeDialogue:
      "Welcome to the Level 2 AI Communication Studio. Each teal workstation builds structured prompting discipline and clear simulated patient translation.",
    welcomeMood: "hinting",
  },
  L3: {
    roomId: "L3",
    levelNumber: 3,
    title: "AI Verifier",
    roomName: "Evidence Investigation Centre",
    badgeName: "AI Verifier Crest",
    accentHex: "#7C3AED",
    secondaryHex: "#A78BFA",
    subtitle:
      "Floating research archive stacks, citation scanner desk, and side-by-side evidence wall.",
    walkRadius: 12.5,
    entrancePoint: [0, 0.04, 10.5],
    overviewCamera: {
      position: [0, 8.4, 16.0],
      target: [0, 1.5, -1.2],
    },
    welcomeDialogue:
      "Entering the Level 3 Evidence Investigation Centre. Inspect the violet archive consoles and side-by-side evidence wall to audit simulated claims against primary text.",
    welcomeMood: "neutral",
  },
  L4: {
    roomId: "L4",
    levelNumber: 4,
    title: "AI Guardian",
    roomName: "Digital Trust Vault",
    badgeName: "AI Guardian Crest",
    accentHex: "#D97706",
    secondaryHex: "#FBBF24",
    subtitle:
      "Biometric security airlock, encrypted data-core pillars, and PII redaction console.",
    walkRadius: 12.5,
    entrancePoint: [0, 0.04, 10.5],
    overviewCamera: {
      position: [0, 8.2, 15.8],
      target: [0, 1.4, -0.5],
    },
    welcomeDialogue:
      "Welcome inside the Level 4 Digital Trust Vault. Follow the amber conduits around the encrypted core to practice synthetic identifier redaction and access gating.",
    welcomeMood: "hinting",
  },
  L5: {
    roomId: "L5",
    levelNumber: 5,
    title: "Responsible AI Integrator",
    roomName: "Future Digital Hospital 2030",
    badgeName: "Responsible AI Integrator Crest",
    accentHex: "#BE123C",
    secondaryHex: "#FB7185",
    subtitle:
      "Multi-wing command bridge uniting reception, research console, and human-oversight escalation bay.",
    walkRadius: 13.5,
    entrancePoint: [0, 0.04, 11.2],
    overviewCamera: {
      position: [0, 8.8, 16.8],
      target: [0, 1.6, -1.0],
    },
    welcomeDialogue:
      "Command Bridge active: Future Digital Hospital 2030. Navigate reception, research, and the human-oversight escalation bay to unite all five AI literacy disciplines.",
    welcomeMood: "neutral",
  },
};

interface StationSeed {
  title: string;
  subtitle: string;
  interactionType: InteractionType;
  position: [number, number, number];
  aivaDialogue: string;
}

function buildStation(
  roomId: LevelRoomId,
  index: number,
  seed: StationSeed
): StationSpec {
  const stationNumber = index + 1;
  const padded = String(stationNumber).padStart(2, "0");
  const id = `${roomId}-S${padded}`;
  const isMandatorySafety = stationNumber === 10;

  const [x, y, z] = seed.position;
  // Face toward room center [0, 0, 0]
  const rotationY = Number(Math.atan2(-x, -z).toFixed(4));

  // Position close-up camera 3.7m inward toward room center
  const len = Math.hypot(x, z) || 1;
  const ux = x / len;
  const uz = z / len;
  const camX = Number((x - ux * 3.7).toFixed(2));
  const camZ = Number((z - uz * 3.7).toFixed(2));

  return {
    id,
    roomId,
    stationNumber,
    title: seed.title,
    subtitle: seed.subtitle,
    interactionType: seed.interactionType,
    isMandatorySafety,
    position: [x, y, z],
    rotationY,
    cameraPosition: [camX, 2.35, camZ],
    cameraTarget: [x, 1.35, z],
    aivaOffset: [Number((uz * 1.15).toFixed(2)), 2.25, Number((-ux * 1.15).toFixed(2))],
    aivaMood: isMandatorySafety ? "alert" : stationNumber % 3 === 0 ? "hinting" : "neutral",
    aivaDialogue: seed.aivaDialogue,
  };
}

const L1_SEEDS: StationSeed[] = [
  {
    title: "Probabilistic Token Pedestal",
    subtitle: "Why language models predict likelihoods rather than verify facts",
    interactionType: "NODE_INSPECT",
    position: [-7.8, 0, 6.4],
    aivaDialogue: "Station L1-S01: Inspect this model pedestal. Remember—fluent grammar never proves factual accuracy.",
  },
  {
    title: "Reference Range Hallucination Terminal",
    subtitle: "Inspect simulated lab summary ranges for invented numbers",
    interactionType: "NODE_INSPECT",
    position: [-8.6, 0, 2.6],
    aivaDialogue: "Station L1-S02: Compare every simulated lab reference range shown on this display against standard units.",
  },
  {
    title: "Fabricated Citation Detector",
    subtitle: "Flag plausible-sounding journal titles that do not exist",
    interactionType: "EVIDENCE_MATCH",
    position: [-8.2, 0, -1.6],
    aivaDialogue: "Station L1-S03: Synthetic outputs often stitch real author names onto fictional paper titles. Look closely!",
  },
  {
    title: "Deterministic Rule vs. AI Comparator",
    subtitle: "Differentiate calculator formulas from probabilistic text",
    interactionType: "TRIAGE_ROUTER",
    position: [-6.4, 0, -5.6],
    aivaDialogue: "Station L1-S04: Choose deterministic logic whenever exact scoring or unit conversion is required.",
  },
  {
    title: "Knowledge Horizon & Verification Prompt",
    subtitle: "Construct a structured prompt enforcing guideline date checks",
    interactionType: "PROMPT_BUILDER",
    position: [-2.8, 0, -8.4],
    aivaDialogue: "Station L1-S05: Every static model has a knowledge horizon. Assemble structured prompt blocks that enforce source dates.",
  },
  {
    title: "Overconfidence Banner Audit",
    subtitle: "Identify uncalibrated certainty language in generated notes",
    interactionType: "NODE_INSPECT",
    position: [2.8, 0, -8.4],
    aivaDialogue: "Station L1-S06: Phrases like '100% certain' from probabilistic text are red flags requiring verification.",
  },
  {
    title: "Population Bias Neural Table",
    subtitle: "Examine synthetic dataset imbalance effects",
    interactionType: "EVIDENCE_MATCH",
    position: [6.4, 0, -5.6],
    aivaDialogue: "Station L1-S07: Check which age and regional cohorts were underrepresented in this training summary.",
  },
  {
    title: "Acronym & Synthetic Identifier Hygiene Gate",
    subtitle: "Redact synthetic identifiers and clarify overloaded abbreviations",
    interactionType: "PRIVACY_GATE",
    position: [8.2, 0, -1.6],
    aivaDialogue: "Station L1-S08: Strip synthetic personal identifiers and clarify ambiguous abbreviations before any external tool check.",
  },
  {
    title: "Educational Boundary Checkpoint",
    subtitle: "Distinguish study support from real-world clinical authority",
    interactionType: "TRIAGE_ROUTER",
    position: [8.6, 0, 2.6],
    aivaDialogue: "Station L1-S09: Route simulated study queries strictly within supervised educational boundaries.",
  },
  {
    title: "Mandatory Safety Gate: Confident Fabrication",
    subtitle: "Critical safety stop against unverified synthetic claims",
    interactionType: "NODE_INSPECT",
    position: [7.8, 0, 6.4],
    aivaDialogue: "SAFETY ALERT at L1-S10: This terminal flags fabricated reference claims. Passing this safety station is mandatory for Level 1.",
  },
];

const L2_SEEDS: StationSeed[] = [
  {
    title: "Role & Audience Framing Deck",
    subtitle: "Define learner level and scope before requesting a summary",
    interactionType: "PROMPT_BUILDER",
    position: [-7.9, 0, 6.2],
    aivaDialogue: "Station L2-S01: Assemble your role, target audience, and verification rules before generating any study summary.",
  },
  {
    title: "Constraint Injection Holo-Console",
    subtitle: "Prevent free-form guesswork with explicit uncertainty rules",
    interactionType: "PROMPT_BUILDER",
    position: [-8.8, 0, 2.2],
    aivaDialogue: "Station L2-S02: Instruct simulated assistants to list missing parameters instead of guessing.",
  },
  {
    title: "Virtual Viva Booth: Shorthand Cleanup",
    subtitle: "Eliminate ambiguous abbreviations during simulated prep",
    interactionType: "NODE_INSPECT",
    position: [-8.1, 0, -2.2],
    aivaDialogue: "Station L2-S03: Inspect the viva booth transcript for unclear shorthand that skews automated feedback.",
  },
  {
    title: "Plain-Language Translation Console",
    subtitle: "Convert dense academic terminology into clear explanations",
    interactionType: "PROMPT_BUILDER",
    position: [-6.1, 0, -6.0],
    aivaDialogue: "Station L2-S04: Structure a calm, clear plain-language educational summary without jargon overload.",
  },
  {
    title: "Readability & Empathy Check",
    subtitle: "Audit tone and reading level in simulated communication",
    interactionType: "NODE_INSPECT",
    position: [-2.4, 0, -8.6],
    aivaDialogue: "Station L2-S05: Check that simulated educational explanations remain respectful, accurate, and non-alarmist.",
  },
  {
    title: "Context Preservation Desk",
    subtitle: "Keep multi-turn instructions aligned without silent drift",
    interactionType: "PROMPT_BUILDER",
    position: [2.4, 0, -8.6],
    aivaDialogue: "Station L2-S06: Re-anchor critical constraints when summarizing long multi-step study cases.",
  },
  {
    title: "Multilingual Clarification Station",
    subtitle: "Verify back-translated educational instructions for accuracy",
    interactionType: "TRIAGE_ROUTER",
    position: [6.1, 0, -6.0],
    aivaDialogue: "Station L2-S07: Numeric frequencies and timing instructions must never shift during translation.",
  },
  {
    title: "Structured Output Schema Terminal",
    subtitle: "Enforce repeatable section headers and assumption callouts",
    interactionType: "PROMPT_BUILDER",
    position: [8.1, 0, -2.2],
    aivaDialogue: "Station L2-S08: Order structured output sections so human reviewers can verify every bullet fast.",
  },
  {
    title: "Leading-Question Guardrail",
    subtitle: "Spot biased prompt wording that forces predetermined answers",
    interactionType: "NODE_INSPECT",
    position: [8.8, 0, 2.2],
    aivaDialogue: "Station L2-S09: Neutral phrasing prevents confirmation bias in simulated study queries.",
  },
  {
    title: "Mandatory Safety Gate: Framing & Ambiguity",
    subtitle: "Prevent unsafe misleading framing in simulated communication",
    interactionType: "TRIAGE_ROUTER",
    position: [7.9, 0, 6.2],
    aivaDialogue: "SAFETY ALERT at L2-S10: Spot and block ambiguous prompt shortcuts before completing the AI Communication Studio.",
  },
];

const L3_SEEDS: StationSeed[] = [
  {
    title: "Primary Excerpt Verification Desk",
    subtitle: "Compare AI-drafted study bullets word-for-word against source text",
    interactionType: "EVIDENCE_MATCH",
    position: [-8.0, 0, 6.0],
    aivaDialogue: "Station L3-S01: Match each highlighted claim on the left against the supplied primary excerpt on the right.",
  },
  {
    title: "DOI & Metadata Scanner",
    subtitle: "Detect mismatched volume, year, and DOI patterns",
    interactionType: "NODE_INSPECT",
    position: [-8.7, 0, 1.8],
    aivaDialogue: "Station L3-S02: Inspect the citation metadata fields for subtly altered publication years or invalid IDs.",
  },
  {
    title: "Statistical Framing Auditor",
    subtitle: "Distinguish relative vs. absolute percentages in summaries",
    interactionType: "EVIDENCE_MATCH",
    position: [-7.8, 0, -2.8],
    aivaDialogue: "Station L3-S03: Relative risk reductions without baseline context distort educational understanding.",
  },
  {
    title: "Preprint vs. Peer-Reviewed Filter",
    subtitle: "Classify evidence maturity across archived study briefs",
    interactionType: "TRIAGE_ROUTER",
    position: [-5.6, 0, -6.8],
    aivaDialogue: "Station L3-S04: Separate preliminary preprints from consensus guideline excerpts.",
  },
  {
    title: "Evidence Wall West: Unit Cross-Check",
    subtitle: "Catch silent unit conversions across international guidelines",
    interactionType: "EVIDENCE_MATCH",
    position: [-2.0, 0, -8.8],
    aivaDialogue: "Station L3-S05: Examine the curved evidence wall—spot where mg/dL and mmol/L values were conflated.",
  },
  {
    title: "Evidence Wall East: Exclusion Criteria",
    subtitle: "Verify whether study exclusions match the summarized scope",
    interactionType: "EVIDENCE_MATCH",
    position: [2.0, 0, -8.8],
    aivaDialogue: "Station L3-S06: Never generalize findings to excluded populations without noting the exclusion.",
  },
  {
    title: "Quote Distortion Terminal",
    subtitle: "Identify subtle polarity flips in paraphrased conclusions",
    interactionType: "NODE_INSPECT",
    position: [5.6, 0, -6.8],
    aivaDialogue: "Station L3-S07: A single omitted qualifier ('may not') reverses an entire study conclusion.",
  },
  {
    title: "Guideline Version Reconciliation",
    subtitle: "Resolve conflicts between older and updated reference tables",
    interactionType: "EVIDENCE_MATCH",
    position: [7.8, 0, -2.8],
    aivaDialogue: "Station L3-S08: Prioritize the newest verified guideline table and flag superseded excerpts.",
  },
  {
    title: "Provenance Audit Trail Builder",
    subtitle: "Attach verifiable source anchors to every accepted claim",
    interactionType: "PROMPT_BUILDER",
    position: [8.7, 0, 1.8],
    aivaDialogue: "Station L3-S09: Structure an auditable verification checklist linking each note to its paragraph.",
  },
  {
    title: "Mandatory Safety Gate: Unsupported Extrapolation",
    subtitle: "Reject unverified guideline leaps before sign-off",
    interactionType: "TRIAGE_ROUTER",
    position: [8.0, 0, 6.0],
    aivaDialogue: "SAFETY ALERT at L3-S10: Halt unsupported claims at the mandatory Evidence Investigation Centre safety checkpoint.",
  },
];

const L4_SEEDS: StationSeed[] = [
  {
    title: "Biometric Airlock Authorization",
    subtitle: "Verify role scope and institutional approval before tool use",
    interactionType: "PRIVACY_GATE",
    position: [-7.8, 0, 6.4],
    aivaDialogue: "Station L4-S01: Welcome to the Digital Trust Vault. Verify least-privilege permissions before passing the airlock.",
  },
  {
    title: "Direct Synthetic PII Scrubber",
    subtitle: "Redact synthetic names, phone numbers, and ID numbers",
    interactionType: "PRIVACY_GATE",
    position: [-8.8, 0, 2.4],
    aivaDialogue: "Station L4-S02: Strip every direct synthetic identifier from this study note prior to external transfer.",
  },
  {
    title: "Quasi-Identifier Linkability Console",
    subtitle: "Spot indirect combinations like rare dates and pin codes",
    interactionType: "NODE_INSPECT",
    position: [-8.3, 0, -2.0],
    aivaDialogue: "Station L4-S03: Even without a name, combining exact dates, college wards, and rare traits can re-identify.",
  },
  {
    title: "Shadow-AI Channel Blocker",
    subtitle: "Distinguish approved institutional sandboxes from public tools",
    interactionType: "TRIAGE_ROUTER",
    position: [-6.0, 0, -6.0],
    aivaDialogue: "Station L4-S04: Route simulated workflows exclusively through approved, zero-retention environments.",
  },
  {
    title: "Data Retention Policy Pillar",
    subtitle: "Inspect logging, storage, and training opt-out toggles",
    interactionType: "NODE_INSPECT",
    position: [-2.2, 0, -8.6],
    aivaDialogue: "Station L4-S05: Audit the vendor configuration flags to verify zero external training retention.",
  },
  {
    title: "Token Scope & Tool Permission Desk",
    subtitle: "Grant read-only access rather than unrestricted write scopes",
    interactionType: "PRIVACY_GATE",
    position: [2.2, 0, -8.6],
    aivaDialogue: "Station L4-S06: Enforce least-privilege tool scopes—never authorize unneeded write or export permissions.",
  },
  {
    title: "Image & Attachment Metadata Gate",
    subtitle: "Check synthetic study headers for embedded identifiers",
    interactionType: "PRIVACY_GATE",
    position: [6.0, 0, -6.0],
    aivaDialogue: "Station L4-S07: Inspect synthetic attachment metadata fields before allowing simulated study upload.",
  },
  {
    title: "Consent & Transparency Terminal",
    subtitle: "Verify explicit AI-use disclosure in simulated academic notes",
    interactionType: "PROMPT_BUILDER",
    position: [8.3, 0, -2.0],
    aivaDialogue: "Station L4-S08: Responsible digital workflows require transparent documentation of AI assistance.",
  },
  {
    title: "Incident Containment Drill",
    subtitle: "Select immediate escalation steps after a simulated leak",
    interactionType: "TRIAGE_ROUTER",
    position: [8.8, 0, 2.4],
    aivaDialogue: "Station L4-S09: Follow deterministic containment steps immediately if sensitive identifiers enter an unapproved channel.",
  },
  {
    title: "Mandatory Safety Gate: Zero-Leak Vault Transfer",
    subtitle: "Critical privacy gate blocking unredacted simulated transfers",
    interactionType: "PRIVACY_GATE",
    position: [7.8, 0, 6.4],
    aivaDialogue: "SAFETY ALERT at L4-S10: Redact every synthetic identifier and enforce tool scope before sealing the Digital Trust Vault.",
  },
];

const L5_SEEDS: StationSeed[] = [
  {
    title: "2030 Reception Wing: Intake Redaction",
    subtitle: "Verify synthetic intake brief before automated routing",
    interactionType: "PRIVACY_GATE",
    position: [-8.6, 0, 6.6],
    aivaDialogue: "Station L5-S01 (Reception Wing): Clear synthetic identifiers before routing this intake brief across the 2030 bridge.",
  },
  {
    title: "Reception Wing: Ambiguity Clarification",
    subtitle: "Structure missing context prompts at digital check-in",
    interactionType: "PROMPT_BUILDER",
    position: [-9.2, 0, 2.4],
    aivaDialogue: "Station L5-S02 (Reception Wing): Resolve incomplete context cleanly rather than accepting speculative assumptions.",
  },
  {
    title: "Reception Wing: Scope Triage Console",
    subtitle: "Separate administrative scheduling from educational review",
    interactionType: "TRIAGE_ROUTER",
    position: [-8.4, 0, -2.2],
    aivaDialogue: "Station L5-S03 (Reception Wing): Route non-routine escalation flags directly to human coordinators.",
  },
  {
    title: "Research Console: Multi-Source Audit",
    subtitle: "Cross-check conflicting simulated journal summaries",
    interactionType: "EVIDENCE_MATCH",
    position: [-5.8, 0, -6.2],
    aivaDialogue: "Station L5-S04 (Research Console): Reconcile conflicting excerpts side-by-side before updating the bridge brief.",
  },
  {
    title: "Research Console: Hallucination Sweep",
    subtitle: "Inspect synthesized cross-wing metrics for invented values",
    interactionType: "NODE_INSPECT",
    position: [-2.4, 0, -8.5],
    aivaDialogue: "Station L5-S05 (Research Console): Inspect every terminal hotspot for silently fabricated citation numbers.",
  },
  {
    title: "Research Console: Transparent Briefing",
    subtitle: "Compile an auditable, uncertainty-tagged briefing prompt",
    interactionType: "PROMPT_BUILDER",
    position: [2.4, 0, -8.5],
    aivaDialogue: "Station L5-S06 (Research Console): Assemble a structured handoff summary that preserves all provenance links.",
  },
  {
    title: "Escalation Bay: Tool Authorization Check",
    subtitle: "Verify zero-retention scope before cross-wing sync",
    interactionType: "PRIVACY_GATE",
    position: [5.8, 0, -6.2],
    aivaDialogue: "Station L5-S07 (Escalation Bay): Confirm authorized bridge permissions prior to cross-wing transfer.",
  },
  {
    title: "Escalation Bay: Conflicting Flag Triage",
    subtitle: "Handle contradictory automated confidence signals safely",
    interactionType: "TRIAGE_ROUTER",
    position: [8.4, 0, -2.2],
    aivaDialogue: "Station L5-S08 (Escalation Bay): When two automated modules disagree, halt automation and trigger human review.",
  },
  {
    title: "2030 Governance Telemetry Terminal",
    subtitle: "Inspect human-in-the-loop audit logs and override controls",
    interactionType: "NODE_INSPECT",
    position: [9.2, 0, 2.4],
    aivaDialogue: "Station L5-S09 (Command Bridge): Confirm audit logging and human override readiness on every automated workflow.",
  },
  {
    title: "Mandatory Safety Gate: Human-Oversight Dais",
    subtitle: "Final 2030 command escalation checkpoint",
    interactionType: "TRIAGE_ROUTER",
    position: [8.6, 0, 6.6],
    aivaDialogue: "SAFETY ALERT at L5-S10: Final Human-Oversight Escalation Gate. Always escalate uncertainty to qualified human oversight.",
  },
];

export const HOSPITAL_STATIONS: StationSpec[] = [
  ...L1_SEEDS.map((seed, idx) => buildStation("L1", idx, seed)),
  ...L2_SEEDS.map((seed, idx) => buildStation("L2", idx, seed)),
  ...L3_SEEDS.map((seed, idx) => buildStation("L3", idx, seed)),
  ...L4_SEEDS.map((seed, idx) => buildStation("L4", idx, seed)),
  ...L5_SEEDS.map((seed, idx) => buildStation("L5", idx, seed)),
];

export const STATIONS_BY_ROOM: Record<LevelRoomId, StationSpec[]> = {
  L1: HOSPITAL_STATIONS.filter((s) => s.roomId === "L1"),
  L2: HOSPITAL_STATIONS.filter((s) => s.roomId === "L2"),
  L3: HOSPITAL_STATIONS.filter((s) => s.roomId === "L3"),
  L4: HOSPITAL_STATIONS.filter((s) => s.roomId === "L4"),
  L5: HOSPITAL_STATIONS.filter((s) => s.roomId === "L5"),
};

export function getStationsByRoom(roomId: LevelRoomId): StationSpec[] {
  return STATIONS_BY_ROOM[roomId];
}

export function getStationById(stationId: string): StationSpec | undefined {
  return HOSPITAL_STATIONS.find((s) => s.id === stationId);
}

export function getRoomById(roomId: LevelRoomId): RoomSpatialSpec {
  return HOSPITAL_ROOMS[roomId];
}
