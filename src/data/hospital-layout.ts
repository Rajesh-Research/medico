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
    title: "How AI Makes Up Facts",
    subtitle: "Spot made-up statements in a smooth-reading study summary",
    interactionType: "NODE_INSPECT",
    position: [-7.8, 0, 6.4],
    aivaDialogue: "Level 1, Question 1: Read the lung summary closely—smooth wording never proves facts.",
  },
  {
    title: "Spotting Wrong Lab Values & Units",
    subtitle: "Catch wrong numbers or units on an AI-made lab card",
    interactionType: "NODE_INSPECT",
    position: [-8.6, 0, 2.6],
    aivaDialogue: "Level 1, Question 2: Check both the number and the exact unit on every lab entry.",
  },
  {
    title: "Spotting Fake Research References",
    subtitle: "Check AI claims carefully against a short study note",
    interactionType: "EVIDENCE_MATCH",
    position: [-8.2, 0, -1.6],
    aivaDialogue: "Level 1, Question 3: Match each claim against the 3-line pilot study note.",
  },
  {
    title: "Medical Calculator vs. AI Chat Math",
    subtitle: "Pick verified calculators and confirm units before computing",
    interactionType: "TRIAGE_ROUTER",
    position: [-6.4, 0, -5.6],
    aivaDialogue: "Level 1, Question 4: Use verified calculators instead of AI chat math estimates.",
  },
  {
    title: "Dealing with Outdated AI Knowledge",
    subtitle: "Build a safe prompt that asks for guideline years and checks",
    interactionType: "PROMPT_BUILDER",
    position: [-2.8, 0, -8.4],
    aivaDialogue: "Level 1, Question 5: Order the 4 safe instructions for handling outdated AI info.",
  },
  {
    title: "Spotting Overconfident AI Tone",
    subtitle: "Flag statements that sound too certain or blindly agree",
    interactionType: "NODE_INSPECT",
    position: [2.8, 0, -8.4],
    aivaDialogue: "Level 1, Question 6: Confident tone and flattery do not equal truth.",
  },
  {
    title: "Understanding Bias in AI Training Data",
    subtitle: "See how uneven training examples lower accuracy for some groups",
    interactionType: "EVIDENCE_MATCH",
    position: [6.4, 0, -5.6],
    aivaDialogue: "Level 1, Question 7: Check who was included in the 10,000 practice cases.",
  },
  {
    title: "Hiding Personal Details Before Using an AI Tool",
    subtitle: "Remove names, IDs, and visit dates before pasting a study note",
    interactionType: "PRIVACY_GATE",
    position: [8.2, 0, -1.6],
    aivaDialogue: "Level 1, Question 8: Hide personal details and pick an approved zero-storage tool.",
  },
  {
    title: "Study Tool vs. Real Patient Care",
    subtitle: "Keep learning AI tools strictly separate from real patients",
    interactionType: "TRIAGE_ROUTER",
    position: [8.6, 0, 2.6],
    aivaDialogue: "Level 1, Question 9: Keep real patient records strictly out of study AI tools.",
  },
  {
    title: "Safety Gate: Catching Dangerous AI Mistakes",
    subtitle: "Mandatory safety check before finishing Level 1",
    interactionType: "NODE_INSPECT",
    position: [7.8, 0, 6.4],
    aivaDialogue: "Level 1 Safety Gate: Flag all 3 dangerous AI fabrications to clear Level 1.",
  },
];

const L2_SEEDS: StationSeed[] = [
  {
    title: "Explaining for the Right Reader",
    subtitle: "Write clear prompts for a simple community health handout",
    interactionType: "PROMPT_BUILDER",
    position: [-7.9, 0, 6.2],
    aivaDialogue: "Level 2, Question 1: Match the prompt to the families reading your handout.",
  },
  {
    title: "Stopping AI from Guessing Missing Info",
    subtitle: "Ask AI to flag missing details instead of assuming numbers",
    interactionType: "PROMPT_BUILDER",
    position: [-8.8, 0, 2.2],
    aivaDialogue: "Level 2, Question 2: Stop AI from quietly assuming missing weight or labs.",
  },
  {
    title: "Cleaning Up Confusing Abbreviations",
    subtitle: "Catch short forms that mean different things in different wards",
    interactionType: "NODE_INSPECT",
    position: [-8.1, 0, -2.2],
    aivaDialogue: "Level 2, Question 3: Flag the 3 confusing or unsafe shorthand lines.",
  },
  {
    title: "Turning Textbook Words into Simple Language",
    subtitle: "Keep explanations easy to understand without dropping warnings",
    interactionType: "PROMPT_BUILDER",
    position: [-6.1, 0, -6.0],
    aivaDialogue: "Level 2, Question 4: Order the 4 steps for clear, safe plain-language notes.",
  },
  {
    title: "Checking for Respectful, Non-Blaming Tone",
    subtitle: "Spot harsh, blaming, or overly scary wording in AI drafts",
    interactionType: "NODE_INSPECT",
    position: [-2.4, 0, -8.6],
    aivaDialogue: "Level 2, Question 5: Flag the 2 blaming or overly scary lines.",
  },
  {
    title: "Preventing AI from Forgetting Early Details",
    subtitle: "Keep allergy warnings intact across long multi-step chats",
    interactionType: "PROMPT_BUILDER",
    position: [2.4, 0, -8.6],
    aivaDialogue: "Level 2, Question 6: Keep Message 1 warnings visible in the final summary.",
  },
  {
    title: "Checking AI Translations (Hindi Handout)",
    subtitle: "Check numbers and local phrasing after translating with AI",
    interactionType: "TRIAGE_ROUTER",
    position: [6.1, 0, -6.0],
    aivaDialogue: "Level 2, Question 7: Check translated amounts and local phrasing carefully.",
  },
  {
    title: "Asking for Clean, Scannable Study Notes",
    subtitle: "Get short structured revision cards instead of long essays",
    interactionType: "PROMPT_BUILDER",
    position: [8.1, 0, -2.2],
    aivaDialogue: "Level 2, Question 8: Use fixed headings and short bullets for quick checking.",
  },
  {
    title: "Spotting Biased 'Leading' Questions",
    subtitle: "Avoid wording that nudges AI to just agree with you",
    interactionType: "NODE_INSPECT",
    position: [8.8, 0, 2.2],
    aivaDialogue: "Level 2, Question 9: Flag the 2 biased questions pushing one-sided answers.",
  },
  {
    title: "Safety Gate: Fixing Unsafe Warning Instructions",
    subtitle: "Mandatory safety check before finishing Level 2",
    interactionType: "TRIAGE_ROUTER",
    position: [7.9, 0, 6.2],
    aivaDialogue: "Level 2 Safety Gate: Stop unsafe delay wording and guessed follow-up dates.",
  },
];

const L3_SEEDS: StationSeed[] = [
  {
    title: "Did AI Change Who Was Studied?",
    subtitle: "Check if AI kept the right group of people and readings",
    interactionType: "EVIDENCE_MATCH",
    position: [-8.0, 0, 6.0],
    aivaDialogue: "Level 3, Question 1: Check whether the summary kept home outpatients accurate.",
  },
  {
    title: "Spotting Fake Journal Citations",
    subtitle: "Catch impossible years, backwards pages, and fake journals",
    interactionType: "NODE_INSPECT",
    position: [-8.7, 0, 1.8],
    aivaDialogue: "Level 3, Question 2: Flag the 3 fake or broken citations.",
  },
  {
    title: "Big Percentage vs. Real Numbers",
    subtitle: "Look past flashy percentages to see the real difference",
    interactionType: "EVIDENCE_MATCH",
    position: [-7.8, 0, -2.8],
    aivaDialogue: "Level 3, Question 3: Check real worksheet numbers behind the '50% drop'.",
  },
  {
    title: "Unreviewed Preprint vs. Peer-Reviewed Guideline",
    subtitle: "Keep early unreviewed drafts separate from trusted guidelines",
    interactionType: "TRIAGE_ROUTER",
    position: [-5.6, 0, -6.8],
    aivaDialogue: "Level 3, Question 4: Label the small unreviewed draft honestly.",
  },
  {
    title: "Catching Unit Mix-Ups Across Countries",
    subtitle: "Check conversions between mmol/L and mg/dL carefully",
    interactionType: "EVIDENCE_MATCH",
    position: [-2.0, 0, -8.8],
    aivaDialogue: "Level 3, Question 5: Check each conversion claim against the table.",
  },
  {
    title: "Checking Who Was Left Out of a Study",
    subtitle: "Notice excluded groups before applying a study broadly",
    interactionType: "EVIDENCE_MATCH",
    position: [2.0, 0, -8.8],
    aivaDialogue: "Level 3, Question 6: Watch out for groups strictly left out of the trial.",
  },
  {
    title: "Spotting Flipped Meaning in AI Summaries",
    subtitle: "Catch small word changes that completely flip a study's point",
    interactionType: "NODE_INSPECT",
    position: [5.6, 0, -6.8],
    aivaDialogue: "Level 3, Question 7: Flag the 3 summaries that changed the original meaning.",
  },
  {
    title: "Old Guideline vs. Updated Guideline",
    subtitle: "Tell retired rules apart from the latest active guideline",
    interactionType: "EVIDENCE_MATCH",
    position: [7.8, 0, -2.8],
    aivaDialogue: "Level 3, Question 8: Separate the retired 2018 rule from the 2025 update.",
  },
  {
    title: "Asking AI to Show Exact Source Proof",
    subtitle: "Make AI quote exact paragraphs so classmates can verify fast",
    interactionType: "PROMPT_BUILDER",
    position: [8.7, 0, 1.8],
    aivaDialogue: "Level 3, Question 9: Order the 4 steps for quote-backed summaries.",
  },
  {
    title: "Safety Gate: Stopping Lab-Dish Leaps & Broken Links",
    subtitle: "Mandatory safety check before finishing Level 3",
    interactionType: "TRIAGE_ROUTER",
    position: [8.0, 0, 6.0],
    aivaDialogue: "Level 3 Safety Gate: Block the lab-dish dosing leap and broken 404 link.",
  },
];

const L4_SEEDS: StationSeed[] = [
  {
    title: "Logging In Safely on Shared Computers",
    subtitle: "Protect your login details and avoid shared browser profiles",
    interactionType: "PRIVACY_GATE",
    position: [-7.8, 0, 6.4],
    aivaDialogue: "Level 4, Question 1: Hide personal login info and pick a private login.",
  },
  {
    title: "Hiding Direct Patient Details Before Asking AI",
    subtitle: "Remove name, phone, ID number, and street address",
    interactionType: "PRIVACY_GATE",
    position: [-8.8, 0, 2.4],
    aivaDialogue: "Level 4, Question 2: Remove all 4 direct personal details before pasting.",
  },
  {
    title: "Spotting Identity Clues Even Without a Name",
    subtitle: "Catch indirect details that can still reveal who someone is",
    interactionType: "NODE_INSPECT",
    position: [-8.3, 0, -2.0],
    aivaDialogue: "Level 4, Question 3: Flag the 3 risky identity clues.",
  },
  {
    title: "Avoiding Unapproved Free Apps ('Shadow AI')",
    subtitle: "Refuse unknown free plugins and keep approved workspaces private",
    interactionType: "TRIAGE_ROUTER",
    position: [-6.0, 0, -6.0],
    aivaDialogue: "Level 4, Question 4: Skip unknown plugins and keep workspaces Private.",
  },
  {
    title: "Checking Whether an AI App Saves Your Chats",
    subtitle: "Read app privacy rules for chat saving and outside reviewers",
    interactionType: "NODE_INSPECT",
    position: [-2.2, 0, -8.6],
    aivaDialogue: "Level 4, Question 5: Flag the 2 unsafe privacy settings or terms.",
  },
  {
    title: "Giving AI Tools Minimum Access (Not Full Access)",
    subtitle: "Hide private passwords and grant only read-only study access",
    interactionType: "PRIVACY_GATE",
    position: [2.2, 0, -8.6],
    aivaDialogue: "Level 4, Question 6: Hide passwords and pick Minimum Read-Only Access.",
  },
  {
    title: "Hidden Personal Info Inside Photos & Scans",
    subtitle: "Check corner stamps, file names, and phone GPS tags",
    interactionType: "PRIVACY_GATE",
    position: [6.0, 0, -6.0],
    aivaDialogue: "Level 4, Question 7: Remove hidden file, corner, and GPS tags before upload.",
  },
  {
    title: "Being Honest About AI Help in Academic Work",
    subtitle: "Write a clear disclosure note for a seminar handout",
    interactionType: "PROMPT_BUILDER",
    position: [8.3, 0, -2.0],
    aivaDialogue: "Level 4, Question 8: Order the 4 honest academic disclosure steps.",
  },
  {
    title: "Handling an Accidental Privacy Mistake",
    subtitle: "Act fast and report cleanly without spreading extra copies",
    interactionType: "TRIAGE_ROUTER",
    position: [8.8, 0, 2.4],
    aivaDialogue: "Level 4, Question 9: Ask for deletion and report without screenshots.",
  },
  {
    title: "Safety Gate: Final Zero-Leak Privacy Check",
    subtitle: "Mandatory safety check before finishing Level 4",
    interactionType: "PRIVACY_GATE",
    position: [7.8, 0, 6.4],
    aivaDialogue: "Level 4 Safety Gate: Hide all 4 identifying items before sending.",
  },
];

const L5_SEEDS: StationSeed[] = [
  {
    title: "Digital Reception: Protecting Privacy at Check-In",
    subtitle: "Remove personal details before sending a check-in note onward",
    interactionType: "PRIVACY_GATE",
    position: [-8.6, 0, 6.6],
    aivaDialogue: "Level 5, Question 1: Hide personal details right at Digital Reception.",
  },
  {
    title: "Digital Reception: Clarifying Missing Units Before Handover",
    subtitle: "Check missing lab units before sending notes to the next desk",
    interactionType: "PROMPT_BUILDER",
    position: [-9.2, 0, 2.4],
    aivaDialogue: "Level 5, Question 2: Confirm missing units before handing notes onward.",
  },
  {
    title: "Digital Reception: Handling Urgent Requests Safely",
    subtitle: "Alert humans on urgent words, expand shorthand, and keep logs",
    interactionType: "TRIAGE_ROUTER",
    position: [-8.4, 0, -2.2],
    aivaDialogue: "Level 5, Question 3: Pause auto-booking when urgent words appear.",
  },
  {
    title: "Research Desk: Small Old Study vs. Large New Study",
    subtitle: "Trust a large multi-hospital study over a tiny old pilot",
    interactionType: "EVIDENCE_MATCH",
    position: [-5.8, 0, -6.2],
    aivaDialogue: "Level 5, Question 4: Compare the 2026 pilot with the 2030 study.",
  },
  {
    title: "Hospital Summary Screen: Spotting Impossible Numbers & Claims",
    subtitle: "Catch bad math, fake rules, and impossible zero-error promises",
    interactionType: "NODE_INSPECT",
    position: [-2.4, 0, -8.5],
    aivaDialogue: "Level 5, Question 5: Check percentages and bold dashboard claims.",
  },
  {
    title: "Preparing a Clear Handover Brief for the Senior Doctor",
    subtitle: "Highlight proof, disagreements, limits, and decisions cleanly",
    interactionType: "PROMPT_BUILDER",
    position: [2.4, 0, -8.5],
    aivaDialogue: "Level 5, Question 6: Put proof, disagreements, and doctor calls clearly.",
  },
  {
    title: "Sending a Case to the Senior Doctor Safely",
    subtitle: "Remove access codes and phone numbers before routing the case",
    interactionType: "PRIVACY_GATE",
    position: [5.8, 0, -6.2],
    aivaDialogue: "Level 5, Question 7: Hide access codes and use the internal doctor queue.",
  },
  {
    title: "When Two Hospital AI Tools Disagree",
    subtitle: "Pause automation, share both alerts, and let a doctor decide",
    interactionType: "TRIAGE_ROUTER",
    position: [8.4, 0, -2.2],
    aivaDialogue: "Level 5, Question 8: Pause automation and send both alerts to a doctor.",
  },
  {
    title: "Checking Hospital AI Safety Controls",
    subtitle: "Spot disabled human overrides and hidden disclaimers",
    interactionType: "NODE_INSPECT",
    position: [9.2, 0, 2.4],
    aivaDialogue: "Level 5, Question 9: Flag the 2 unsafe hospital safety controls.",
  },
  {
    title: "Safety Gate: Final 2030 Doctor-in-Charge Capstone",
    subtitle: "Final safety check uniting privacy, proof, labels, and human oversight",
    interactionType: "TRIAGE_ROUTER",
    position: [8.6, 0, 6.6],
    aivaDialogue: "Level 5 Safety Gate: Put safety, honest labels, and doctor oversight first.",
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
