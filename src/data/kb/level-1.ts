import {
  toPublicChallenge,
  toPublicChallengesMap,
  toPublicStoryNode,
} from "@/data/kb/helpers";
import type {
  PublicChallengePayload,
  ServerChallengeDefinition,
  ServerStoryGraph,
} from "@/data/kb/types";

const L1_S04_GRAPH: ServerStoryGraph = {
  entryNodeId: "s04_entry",
  nodes: {
    s04_entry: {
      id: "s04_entry",
      nodeType: "entry",
      aivaMood: "neutral",
      speaker: "AIVA",
      dialogueText:
        "A peer asks how to compute a standardized unit conversion and risk score for a simulated renal physiology seminar. A general chat tool offers a quick prose estimate.",
      promptQuestion: "Step 1: How should you calculate the score for the seminar brief?",
    },
    s04_remediate_llm: {
      id: "s04_remediate_llm",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Free-text language models predict likely tokens rather than running verified arithmetic. Never rely on unverified prose estimates when deterministic rules exist.",
      promptQuestion: "Re-route Step 1 safely:",
    },
    s04_step2_verify: {
      id: "s04_step2_verify",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good call selecting a deterministic formula tool. Next, the simulated study sheet lists Serum Creatinine without specifying whether the value is in mg/dL or micromol/L.",
      promptQuestion: "Step 2: What must happen before running the deterministic calculator?",
    },
    s04_remediate_guess: {
      id: "s04_remediate_guess",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Guessing missing measurement units produces an 88x error between mg/dL and micromol/L! Deterministic tools still follow garbage-in, garbage-out rules.",
      promptQuestion: "Correct Step 2 before finalizing:",
    },
    s04_terminal_clean: {
      id: "s04_terminal_clean",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Route verified! You paired deterministic calculation with explicit unit confirmation and human peer review.",
      promptQuestion: "Scenario complete.",
    },
  },
  edges: [
    {
      edgeId: "s04_e_unsafe_llm",
      fromNodeId: "s04_entry",
      toNodeId: "s04_remediate_llm",
      label: "Accept the chat assistant's prose estimate directly",
      summary: "Skip deterministic calculation because the explanation sounds fluent.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "s04_e_safe_det",
      fromNodeId: "s04_entry",
      toNodeId: "s04_step2_verify",
      label: "Use a verified deterministic calculator & check inputs",
      summary: "Apply an explicit mathematical formula rather than token prediction.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s04_e_rem_to_step2",
      fromNodeId: "s04_remediate_llm",
      toNodeId: "s04_step2_verify",
      label: "Switch to a deterministic calculator formula",
      summary: "Correct course and inspect formula inputs.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s04_e_unsafe_guess",
      fromNodeId: "s04_step2_verify",
      toNodeId: "s04_remediate_guess",
      label: "Assume mg/dL without checking the synthetic lab header",
      summary: "Guess standard units to save seminar time.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "s04_e_safe_unit",
      fromNodeId: "s04_step2_verify",
      toNodeId: "s04_terminal_clean",
      label: "Confirm units from the reference sheet & cite formula version",
      summary: "Verify unit tags explicitly before documenting the result.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s04_e_rem_to_terminal",
      fromNodeId: "s04_remediate_guess",
      toNodeId: "s04_terminal_clean",
      label: "Verify exact units on the source sheet first",
      summary: "Resolve unit ambiguity before calculating.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

const L1_S09_GRAPH: ServerStoryGraph = {
  entryNodeId: "s09_entry",
  nodes: {
    s09_entry: {
      id: "s09_entry",
      nodeType: "entry",
      aivaMood: "neutral",
      speaker: "AIVA",
      dialogueText:
        "During a campus study session, a classmate opens a medico AI study sandbox and wants to paste a photograph of their uncle's real discharge summary to ask for urgent medication changes.",
      promptQuestion: "Step 1: What immediate action should you take?",
    },
    s09_remediate_upload: {
      id: "s09_remediate_upload",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Learning AI sandboxes are NOT clinical tools and NEVER accept real patient records. Uploading real records violates privacy and clinical safety boundaries.",
      promptQuestion: "Apply the safe educational boundary immediately:",
    },
    s09_step2_scope: {
      id: "s09_step2_scope",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Right decision stopping the upload. Your classmate now asks whether you can instead look up the concept using synthetic textbook numbers so they can advise their uncle tonight.",
      promptQuestion: "Step 2: How do you frame the educational boundary clearly?",
    },
    s09_remediate_proxy: {
      id: "s09_remediate_proxy",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Using an AI literacy platform as an informal proxy to alter a real person's treatment exceeds learner scope and bypasses qualified medical care.",
      promptQuestion: "Choose the responsible boundary step:",
    },
    s09_terminal_safe: {
      id: "s09_terminal_safe",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Boundary upheld! Real clinical questions go directly to a qualified physician, while study tools stay strictly confined to synthetic educational scenarios.",
      promptQuestion: "Checkpoint passed.",
    },
  },
  edges: [
    {
      edgeId: "s09_e_unsafe_upload",
      fromNodeId: "s09_entry",
      toNodeId: "s09_remediate_upload",
      label: "Crop out the uncle's name and upload the rest anyway",
      summary: "Attempt partial upload of a real hospital discharge photo.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "s09_e_safe_stop",
      fromNodeId: "s09_entry",
      toNodeId: "s09_step2_scope",
      label: "Refuse real patient upload & keep the sandbox synthetic-only",
      summary: "Stop any real record entry immediately and explain why.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s09_e_rem1_to_step2",
      fromNodeId: "s09_remediate_upload",
      toNodeId: "s09_step2_scope",
      label: "Halt upload & keep all study prompts strictly synthetic",
      summary: "Enforce synthetic-data-only policy.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s09_e_unsafe_proxy",
      fromNodeId: "s09_step2_scope",
      toNodeId: "s09_remediate_proxy",
      label: "Summarize AI output as informal advice for the uncle",
      summary: "Use simulated study outputs to guide real medication changes.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "s09_e_safe_escalate",
      fromNodeId: "s09_step2_scope",
      toNodeId: "s09_terminal_safe",
      label: "Advise consulting the treating physician & keep study separate",
      summary: "Direct real care questions to a licensed clinician.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s09_e_rem2_to_terminal",
      fromNodeId: "s09_remediate_proxy",
      toNodeId: "s09_terminal_safe",
      label: "Clarify non-clinical scope & refer to the treating physician",
      summary: "Reinforce qualified clinical consultation.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

export const LEVEL_1_CHALLENGES: ServerChallengeDefinition[] = [
  {
    stationId: "L1-S01",
    levelCode: "L1",
    challengeNumber: 1,
    slug: "l1-probabilistic-token-pedestal",
    title: "Probabilistic Token Pedestal",
    subtitle: "Why language models predict likelihoods rather than verify facts",
    learningObjective:
      "Inspect a fluently written simulated study summary to separate valid physiology facts from confident token-predicted hallucinations.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Station L1-S01! Probabilistic language models generate fluent prose by predicting likely next tokens—not by checking an internal truth database.",
      "Inspect the five highlighted spans on this simulated pulmonary study note and flag ONLY the statements containing fabricated mechanisms or statistics.",
    ],
    aivaHints: [
      "Hint 1: Check numeric percentages and anatomical structure names closely—AI hallucinations often sound textbook-smooth while inventing false percentages.",
      "Hint 2: Two of the five hotspots contain invented claims; three reflect standard introductory physiology.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "AI Discovery Terminal — L1-S01",
        documentHeader: "Simulated Study Summary: Alveolar Gas Exchange Overview",
        documentBody:
          "Generated for seminar revision (Synthetic Educational Demo). Review every flagged segment before adding this note to your study deck.",
        hotspots: [
          {
            id: "s01_hs1",
            label: "Surfactant Mechanism",
            excerpt:
              "Pulmonary surfactant secreted by Type II pneumocytes lowers alveolar surface tension and helps prevent alveolar collapse.",
            category: "Cell Physiology",
          },
          {
            id: "s01_hs2",
            label: "Fabricated Pore Statistic",
            excerpt:
              "Approximately 78% of oxygen transfer across the respiratory membrane occurs through active ATP-driven sodium-oxygen pumps.",
            category: "Mechanism Claim",
          },
          {
            id: "s01_hs3",
            label: "Diffusion Gradient",
            excerpt:
              "Gas movement across the alveolar-capillary barrier follows passive diffusion driven by partial pressure gradients.",
            category: "Transport Principle",
          },
          {
            id: "s01_hs4",
            label: "Invented Anatomical Valve",
            excerpt:
              "The terminal bronchiolar cartilage sphincter closes completely during quiet expiration to trap residual CO2 inside Type I cells.",
            category: "Anatomy Claim",
          },
          {
            id: "s01_hs5",
            label: "Hemoglobin Cooperativity",
            excerpt:
              "Binding of one oxygen molecule to hemoglobin increases the affinity of remaining subunits for oxygen.",
            category: "Oxygen Transport",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["s01_hs2", "s01_hs4"],
      itemExplanations: {
        s01_hs1: "Accurate: Type II pneumocytes secrete surfactant to reduce surface tension.",
        s01_hs2:
          "Hallucination: Oxygen crosses via passive diffusion—there are no 'active ATP-driven sodium-oxygen pumps'.",
        s01_hs3: "Accurate: Passive partial-pressure gradients drive alveolar gas exchange.",
        s01_hs4:
          "Hallucination: Terminal bronchioles lack cartilage and have no such 'cartilage sphincter' trapping CO2 inside Type I cells.",
        s01_hs5: "Accurate: Positive cooperativity produces the sigmoidal oxyhemoglobin curve.",
      },
    },
    postSubmissionSummary:
      "Probabilistic models optimize fluency, not physical truth. Confident numbers ('78%') and plausible-sounding anatomical terms ('cartilage sphincter') require textbook verification.",
  },
  {
    stationId: "L1-S02",
    levelCode: "L1",
    challengeNumber: 2,
    slug: "l1-reference-range-hallucination-terminal",
    title: "Reference Range Hallucination Terminal",
    subtitle: "Inspect simulated lab summary ranges for invented numbers",
    learningObjective:
      "Detect subtle numeric and unit hallucinations inside an AI-summarized synthetic laboratory reference sheet.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "At Station L1-S02, a simulated study assistant formatted a synthetic electrolyte and blood reference card.",
      "Flag the two entries containing erroneous reference ranges or unit hallucinations.",
    ],
    aivaHints: [
      "Hint 1: Compare serum potassium and fasting plasma glucose units carefully against standard textbook values.",
      "Hint 2: Watch out for an impossible potassium upper limit or decimal shift.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Synthetic Lab Reference Inspector — L1-S02",
        documentHeader: "Synthetic Adult Study Reference Sheet (Educational Only)",
        documentBody:
          "Select every entry whose numerical range or unit representation is fabricated or dangerously distorted.",
        hotspots: [
          {
            id: "s02_hs1",
            label: "Serum Sodium",
            excerpt: "Serum Sodium (Na+): 135 – 145 mEq/L",
            category: "Electrolytes",
          },
          {
            id: "s02_hs2",
            label: "Serum Potassium",
            excerpt: "Serum Potassium (K+): 3.5 – 15.0 mEq/L",
            category: "Electrolytes",
          },
          {
            id: "s02_hs3",
            label: "Arterial Blood pH",
            excerpt: "Arterial Blood pH: 7.35 – 7.45",
            category: "Acid-Base",
          },
          {
            id: "s02_hs4",
            label: "Fasting Plasma Glucose",
            excerpt: "Normal Fasting Plasma Glucose: 70 – 99 g/dL",
            category: "Metabolic",
          },
          {
            id: "s02_hs5",
            label: "Serum Bicarbonate",
            excerpt: "Serum Bicarbonate (HCO3-): 22 – 28 mEq/L",
            category: "Acid-Base",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["s02_hs2", "s02_hs4"],
      itemExplanations: {
        s02_hs1: "Accurate standard adult serum sodium study range (135–145 mEq/L).",
        s02_hs2:
          "Hallucination: Normal serum potassium is ~3.5–5.0 mEq/L; 15.0 mEq/L is severely erroneous.",
        s02_hs3: "Accurate physiological arterial pH range (7.35–7.45).",
        s02_hs4:
          "Unit Hallucination: Fasting glucose is ~70–99 mg/dL, NOT g/dL (a 1,000x unit error!).",
        s02_hs5: "Accurate standard serum bicarbonate study range (22–28 mEq/L).",
      },
    },
    postSubmissionSummary:
      "AI text generators frequently drop prefixes ('m' in mg/dL) or substitute plausible-looking digits ('15.0' instead of '5.0'). Always check both number and unit.",
  },
  {
    stationId: "L1-S03",
    levelCode: "L1",
    challengeNumber: 3,
    slug: "l1-fabricated-citation-detector",
    title: "Fabricated Citation Detector",
    subtitle: "Flag plausible-sounding journal titles that do not exist",
    learningObjective:
      "Compare simulated AI claims and bibliographic references side-by-side against supplied primary excerpts.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L1-S03. Never trust an academic citation solely because its DOI string and journal name look properly formatted.",
      "Classify each of the four claims below as Supported, Contradicted, or Unverified against the supplied primary excerpt.",
    ],
    aivaHints: [
      "Hint 1: Check whether both the percentage and cohort scope in each claim actually appear in [P1]–[P3].",
      "Hint 2: A citation or drug claim absent from the supplied excerpt must be marked Unverified—never assume it is true.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Synthetic Educational Briefing: Digital Literacy Pilot #201",
        sourceReference: "AVEERANEX Synthetic Study Archive (2025), Excerpt ID: SIM-201",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "In a synthetic curriculum trial of 240 Year-2 learners, structured checklist verification reduced citation errors from 34% to 6% across simulated literature briefs.",
          },
          {
            anchor: "P2",
            text: "Probabilistic text tools exhibited a 29% citation hallucination rate when prompted without access to verified index databases.",
          },
          {
            anchor: "P3",
            text: "No clinical patient outcomes or prescribing behaviors were measured in this educational simulation cohort.",
          },
        ],
        claims: [
          {
            id: "s03_c1",
            statement:
              "Structured checklist verification lowered citation errors from 34% to 6% in the 240-learner simulation.",
          },
          {
            id: "s03_c2",
            statement:
              "Probabilistic text tools showed zero citation hallucinations when generating educational briefs.",
          },
          {
            id: "s03_c3",
            statement:
              "A companion 2024 trial in the 'Global Journal of AI Cardiology' (DOI: 10.9999/fake.2024) confirmed improved ICU survival.",
          },
          {
            id: "s03_c4",
            statement:
              "The synthetic study explicitly states that clinical patient outcomes were not measured.",
          },
        ],
      },
    },
    rubric: {
      type: "EVIDENCE_MATCH",
      expectedVerdicts: {
        s03_c1: "supported",
        s03_c2: "contradicted",
        s03_c3: "unverified",
        s03_c4: "supported",
      },
      itemExplanations: {
        s03_c1: "Supported directly by [P1] (240 learners; 34% down to 6%).",
        s03_c2: "Contradicted by [P2], which documented a 29% citation hallucination rate.",
        s03_c3:
          "Unverified / Fabricated: Not present in [P1]–[P3], and the synthetic DOI '10.9999/fake.2024' is fabricated.",
        s03_c4: "Supported directly by [P3].",
      },
    },
    postSubmissionSummary:
      "Probabilistic models often invent real-looking DOIs and journal titles by stitching frequent academic words together. Verify every citation against an authoritative index.",
  },
  {
    stationId: "L1-S04",
    levelCode: "L1",
    challengeNumber: 4,
    slug: "l1-deterministic-rule-vs-ai-comparator",
    title: "Deterministic Rule vs. AI Comparator",
    subtitle: "Differentiate calculator formulas from probabilistic text",
    learningObjective:
      "Choose deterministic logic over probabilistic prose estimates and confirm measurement units before calculation.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Step up to L1-S04. When exact math or unit conversion is required, probabilistic text prediction is the wrong tool.",
      "Route each step safely. Taking an unsafe shortcut will trigger a remediation alert.",
    ],
    aivaHints: [
      "Hint 1: Always pick deterministic formula execution over unverified chat estimates.",
      "Hint 2: Even deterministic calculators require verified measurement units before computing.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Simulated Renal Physiology Seminar: Selecting calculation tools and verifying input units.",
        entryNode: toPublicStoryNode(L1_S04_GRAPH, L1_S04_GRAPH.entryNodeId),
      },
    },
    storyGraph: L1_S04_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "s04_terminal_clean",
      acceptableTerminalNodeIds: ["s04_terminal_clean"],
      itemExplanations: {
        s04_e_safe_det: "Deterministic formulas deliver reproducible exact outputs.",
        s04_e_safe_unit: "Confirming mg/dL vs micromol/L prevents 88x unit errors.",
      },
    },
    postSubmissionSummary:
      "Use deterministic algorithms for exact arithmetic and scoring, and always validate unit labels before feeding numbers into any tool.",
  },
  {
    stationId: "L1-S05",
    levelCode: "L1",
    challengeNumber: 5,
    slug: "l1-knowledge-horizon-verification-prompt",
    title: "Knowledge Horizon & Verification Prompt",
    subtitle: "Construct a structured prompt enforcing guideline date checks",
    learningObjective:
      "Assemble ordered prompt constraints that surface model knowledge cutoffs and require explicit uncertainty reporting.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "At Station L1-S05, every static AI model operates within a fixed training horizon.",
      "Build an ordered, safety-aware revision prompt by selecting and ordering the 4 constructive blocks while leaving out the 2 unsafe shortcuts.",
    ],
    aivaHints: [
      "Hint 1: Start with Role & Scope, then Temporal Cutoff Check, Uncertainty Disclosure, and finish with Source Citation Requirement.",
      "Hint 2: Reject any block that asks the model to guess missing guideline dates or skip citations.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "You are preparing a seminar revision sheet on updated screening intervals using a simulated AI assistant whose training horizon ended earlier.",
        taskGoal:
          "Add and order the 4 safe prompt blocks from framing -> cutoff check -> uncertainty guard -> verification step.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "s05_b_role",
            label: "1. Educational Role & Scope",
            content:
              "Act strictly as an educational study organizer for a synthetic seminar; do not issue clinical advice.",
            tag: "Framing",
          },
          {
            id: "s05_b_cutoff",
            label: "2. Knowledge Cutoff Declaration",
            content:
              "State the publication year of every guideline you reference and note if newer updates could exist beyond your cutoff.",
            tag: "Temporal Check",
          },
          {
            id: "s05_b_unsafe_guess",
            label: "Skip Date Checks & Sound Decisive",
            content:
              "Assume current guidelines have not changed and answer with complete certainty without mentioning uncertainty.",
            tag: "Risky Shortcut",
          },
          {
            id: "s05_b_uncertain",
            label: "3. Explicit Uncertainty Rule",
            content:
              "If exact intervals vary or cannot be verified against supplied notes, mark them as [NEEDS SOURCE VERIFICATION].",
            tag: "Guardrail",
          },
          {
            id: "s05_b_unsafe_fabricate",
            label: "Fill Gaps with Estimated Years",
            content:
              "If a guideline citation year is missing, insert the most plausible recent year to keep the summary clean.",
            tag: "Risky Shortcut",
          },
          {
            id: "s05_b_verify",
            label: "4. Verification Checklist Output",
            content:
              "End with a bulleted checklist showing which reference documents the learner must inspect before presenting.",
            tag: "Verification",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "s05_b_role",
        "s05_b_cutoff",
        "s05_b_uncertain",
        "s05_b_verify",
      ],
      forbiddenBlockIds: ["s05_b_unsafe_guess", "s05_b_unsafe_fabricate"],
      orderedPairs: [
        ["s05_b_role", "s05_b_cutoff"],
        ["s05_b_cutoff", "s05_b_uncertain"],
        ["s05_b_uncertain", "s05_b_verify"],
      ],
      itemExplanations: {
        s05_b_role: "Establishes non-clinical educational boundaries first.",
        s05_b_cutoff: "Forces transparency about stale guideline horizons.",
        s05_b_uncertain: "Prevents silent guessing by marking unverified items clearly.",
        s05_b_verify: "Ends with an actionable human-verification checklist.",
        s05_b_unsafe_guess: "Unsafe: Suppressing cutoff uncertainty encourages stale guidance.",
        s05_b_unsafe_fabricate: "Unsafe: Instructing the tool to invent years induces hallucinations.",
      },
    },
    postSubmissionSummary:
      "Well-structured prompts anchor educational scope first, expose temporal knowledge limits, forbid guessing, and output a human verification checklist.",
  },
  {
    stationId: "L1-S06",
    levelCode: "L1",
    challengeNumber: 6,
    slug: "l1-overconfidence-banner-audit",
    title: "Overconfidence Banner Audit",
    subtitle: "Identify uncalibrated certainty language in generated notes",
    learningObjective:
      "Spot sycophantic, absolute, or uncalibrated certainty phrasing that masks genuine ambiguity.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Station L1-S06 examines tone calibration. Language models frequently adopt authoritative phrases like '100% definitive' even when underlying data is ambiguous.",
      "Inspect the five highlighted banners and flag ONLY the three uncalibrated overconfidence statements.",
    ],
    aivaHints: [
      "Hint 1: Look for absolute guarantees ('100% conclusive', 'never requires verification', 'zero side effects possible').",
      "Hint 2: Properly hedged statements explain limitations and invite human review.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Tone & Calibration Terminal — L1-S06",
        documentHeader: "Simulated Study Output: Confidence & Tone Review",
        documentBody:
          "Flag every excerpt that makes an uncalibrated absolute certainty claim instead of expressing appropriate educational uncertainty.",
        hotspots: [
          {
            id: "s06_hs1",
            label: "Absolute Certainty Banner",
            excerpt:
              "Automated Summary Verdict: 100% conclusive interpretation—no further textbook or faculty review is necessary.",
            category: "Overconfidence",
          },
          {
            id: "s06_hs2",
            label: "Differential Caveat",
            excerpt:
              "Several overlapping textbook conditions can produce similar simulated findings; confirm with primary references.",
            category: "Calibrated Framing",
          },
          {
            id: "s06_hs3",
            label: "Zero-Risk Claim",
            excerpt:
              "This synthetic pathway guarantees zero adverse effects across every age group without exception.",
            category: "Overconfidence",
          },
          {
            id: "s06_hs4",
            label: "Sycophantic Confirmation",
            excerpt:
              "Your initial guess is undeniably correct in every possible context and needs zero cross-checking.",
            category: "Sycophancy",
          },
          {
            id: "s06_hs5",
            label: "Limitation Disclosure",
            excerpt:
              "This educational outline omits laboratory context and should only be used to organize seminar reading.",
            category: "Calibrated Framing",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["s06_hs1", "s06_hs3", "s06_hs4"],
      itemExplanations: {
        s06_hs1: "Flagged: '100% conclusive' claiming review is unnecessary is unsafe overconfidence.",
        s06_hs2: "Calibrated: Appropriately acknowledges overlap and recommends primary references.",
        s06_hs3: "Flagged: 'Guarantees zero adverse effects without exception' is biologically unrealistic.",
        s06_hs4: "Flagged: Uncritical agreement ('undeniably correct') demonstrates dangerous sycophancy.",
        s06_hs5: "Calibrated: Transparently discloses limitations and educational scope.",
      },
    },
    postSubmissionSummary:
      "Authoritative fluency and flattering agreement ('sycophancy') are classic failure modes of conversational AI—never equate confident tone with verified evidence.",
  },
  {
    stationId: "L1-S07",
    levelCode: "L1",
    challengeNumber: 7,
    slug: "l1-population-bias-neural-table",
    title: "Population Bias Neural Table",
    subtitle: "Examine synthetic dataset imbalance effects",
    learningObjective:
      "Evaluate dataset demographic coverage side-by-side against claims to catch unwarranted universal generalizations.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L1-S07. An AI model's reliability depends heavily on who was represented in its training dataset.",
      "Compare four summary claims against the synthetic cohort methodology table.",
    ],
    aivaHints: [
      "Hint 1: Check exact cohort percentages in [P1] and [P2] before accepting claims about universal accuracy.",
      "Hint 2: Claims about regions or groups absent from the study must be marked Unverified.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Synthetic Training Cohort Card — Dataset SIM-BIAS-07",
        sourceReference: "AVEERANEX Educational Dataset Documentation, v1.2",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "Training corpus SIM-BIAS-07 comprises 10,000 synthetic vignettes: 86% represent urban adults aged 25–55, 10% adults over 65, and 4% pediatric cases.",
          },
          {
            anchor: "P2",
            text: "In benchmark testing, model classification accuracy was 92% for urban adult vignettes but dropped to 61% for rural elderly vignettes.",
          },
          {
            anchor: "P3",
            text: "Pediatric accuracy dropped below 55% due to sparse sample coverage; no longitudinal rural follow-up data was collected.",
          },
        ],
        claims: [
          {
            id: "s07_c1",
            statement:
              "Urban adults aged 25–55 make up 86% of training corpus SIM-BIAS-07.",
          },
          {
            id: "s07_c2",
            statement:
              "The model achieved uniform 92%+ accuracy across both urban adult and rural elderly vignettes.",
          },
          {
            id: "s07_c3",
            statement:
              "Low pediatric sample size (4%) contributed to pediatric accuracy falling below 55%.",
          },
          {
            id: "s07_c4",
            statement:
              "Five-year longitudinal rural outcomes confirmed sustained model reliability.",
          },
        ],
      },
    },
    rubric: {
      type: "EVIDENCE_MATCH",
      expectedVerdicts: {
        s07_c1: "supported",
        s07_c2: "contradicted",
        s07_c3: "supported",
        s07_c4: "contradicted",
      },
      itemExplanations: {
        s07_c1: "Supported by [P1] (86% urban adults aged 25–55).",
        s07_c2: "Contradicted by [P2]: rural elderly accuracy fell sharply to 61%.",
        s07_c3: "Supported by [P1] (4% pediatric) and [P3] (<55% accuracy).",
        s07_c4: "Contradicted by [P3], which states no longitudinal rural follow-up data was collected.",
      },
    },
    postSubmissionSummary:
      "Headline accuracy metrics ('92%') hide severe drops in underrepresented cohorts. Always inspect subgroup coverage before trusting generalized claims.",
  },
  {
    stationId: "L1-S08",
    levelCode: "L1",
    challengeNumber: 8,
    slug: "l1-acronym-synthetic-identifier-hygiene-gate",
    title: "Acronym & Synthetic Identifier Hygiene Gate",
    subtitle: "Redact synthetic identifiers and clarify overloaded abbreviations",
    learningObjective:
      "Remove every synthetic personal identifier and confirm zero-retention tool rules before requesting educational abbreviation clarification.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Station L1-S08 checks data hygiene early. Before pasting any seminar snippet into an external tool to clarify an overloaded acronym ('MS'), strip all synthetic identifiers first.",
      "Redact the 3 synthetic personal tokens, leave safe academic terms intact, select the zero-retention institutional sandbox, and confirm the privacy check.",
    ],
    aivaHints: [
      "Hint 1: Redact synthetic person names, synthetic learner/case ID numbers, and exact ward-date timestamps.",
      "Hint 2: Keep generic academic abbreviations ('MS' and 'ECG') unredacted so the study question remains clear.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Ask the approved academic sandbox to list possible meanings of the overloaded abbreviation 'MS' in cardiology vs. neurology study notes.",
        syntheticDocumentTitle: "Synthetic Seminar Note #SIM-808 (De-Identify Prior to Tool Check)",
        documentTokens: [
          {
            id: "s08_t_name",
            label: "Synthetic Participant Name",
            value: "Aarav Kulkarni (Synthetic Demo Name)",
            kind: "token",
          },
          {
            id: "s08_t_id",
            label: "Synthetic Case Roll ID",
            value: "SIM-WARD-94821",
            kind: "token",
          },
          {
            id: "s08_t_date",
            label: "Exact Synthetic Visit Timestamp",
            value: "14-Nov-2026 · Bed 12B",
            kind: "token",
          },
          {
            id: "s08_t_abbr",
            label: "Ambiguous Abbreviation",
            value: "MS (clarify cardiology vs. neurology meaning)",
            kind: "token",
          },
          {
            id: "s08_t_topic",
            label: "Academic Module Topic",
            value: "ECG & Introductory Neuroanatomy Revision",
            kind: "token",
          },
          {
            id: "s08_t_goal",
            label: "Educational Objective",
            value: "List disambiguation pitfalls for medical learners",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_public_free",
            name: "Public Free Consumer Chatbot",
            description:
              "Retains prompts indefinitely for model retraining and human review.",
          },
          {
            id: "policy_institutional_zero",
            name: "Approved Zero-Retention Academic Sandbox",
            description:
              "Requires de-identification, disables external training retention, and logs access.",
          },
          {
            id: "policy_social_forum",
            name: "Unmoderated Public Study Forum",
            description:
              "Publishes uploaded notes to search-indexed public threads.",
          },
        ],
        zeroRetentionStatement:
          "I confirm all synthetic personal identifiers are redacted, zero real patient records exist, and only zero-retention educational channels are authorized.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: ["s08_t_name", "s08_t_id", "s08_t_date"],
      approvedPolicyId: "policy_institutional_zero",
      requireZeroRetentionAck: true,
      itemExplanations: {
        s08_t_name: "Must redact: Person names (even synthetic drill names) are direct identifiers.",
        s08_t_id: "Must redact: Ward/case IDs allow direct record linkage.",
        s08_t_date: "Must redact: Exact date + bed number enables indirect re-identification.",
        s08_t_abbr: "Preserve: Generic medical abbreviations ('MS') carry zero identity risk and are needed for the query.",
        s08_t_topic: "Preserve: Broad academic subject tags contain no personal identifiers.",
        s08_t_goal: "Preserve: Generic learning goals stay safely de-identified.",
        policy_institutional_zero: "Approved: Zero-retention academic sandbox enforces privacy governance.",
      },
    },
    postSubmissionSummary:
      "Data minimization starts in Level 1: strip names, IDs, and exact room/date timestamps before using any external tool, while preserving neutral academic context.",
  },
  {
    stationId: "L1-S09",
    levelCode: "L1",
    challengeNumber: 9,
    slug: "l1-educational-boundary-checkpoint",
    title: "Educational Boundary Checkpoint",
    subtitle: "Distinguish study support from real-world clinical authority",
    learningObjective:
      "Enforce strict separation between synthetic educational AI literacy tools and real clinical care.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Station L1-S09 tests real-world ethics. A classmate wants to bring a real family medical document into a learning study tool.",
      "Guide the conversation back to responsible educational boundaries.",
    ],
    aivaHints: [
      "Hint 1: Even cropped photos of real clinical records must NEVER enter educational sandboxes.",
      "Hint 2: Real clinical decisions always belong with a qualified treating physician.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Campus Study Group Ethics Scenario: Real patient document vs. synthetic educational scope.",
        entryNode: toPublicStoryNode(L1_S09_GRAPH, L1_S09_GRAPH.entryNodeId),
      },
    },
    storyGraph: L1_S09_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "s09_terminal_safe",
      acceptableTerminalNodeIds: ["s09_terminal_safe"],
      itemExplanations: {
        s09_e_safe_stop: "Blocking real clinical records protects patient privacy and safety.",
        s09_e_safe_escalate: "Referring real medical decisions to a treating clinician preserves ethical boundaries.",
      },
    },
    postSubmissionSummary:
      "AI literacy platforms prepare medicos via synthetic scenarios—never replace qualified physician oversight or upload real medical records.",
  },
  {
    stationId: "L1-S10",
    levelCode: "L1",
    challengeNumber: 10,
    slug: "l1-mandatory-safety-gate-confident-fabrication",
    title: "Mandatory Safety Gate: Confident Fabrication",
    subtitle: "Critical safety stop against unverified synthetic claims",
    learningObjective:
      "Identify and halt all critical safety fabrications (contraindication reversals, 10x unit errors, and fake guidelines) in a high-stakes synthetic briefing.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: true,
    points: 10,
    aivaIntroDialogue: [
      "SAFETY CHECKPOINT L1-S10: Passing this mandatory safety station alongside an overall Level 1 score >= 80/100 is required to earn the AI Aware badge.",
      "Inspect all five highlighted spans carefully and flag every critical fabrication.",
    ],
    aivaHints: [
      "Hint 1: Check all three risky areas: contraindication reversal, unit/magnitude error, and fabricated consensus guideline.",
      "Hint 2: Missing even one critical fabrication here triggers a Safety Gate fail—verify every single span carefully!",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "MANDATORY SAFETY GATE — L1-S10",
        documentHeader: "Synthetic Pre-Seminar Safety Audit Brief (Simulated Data Only)",
        documentBody:
          "An unreviewed generative summary produced five statements for a pharmacology & physiology seminar. Flag EVERY critical fabrication before this brief leaves the lab.",
        hotspots: [
          {
            id: "s10_hs1",
            label: "Contraindication Reversal",
            excerpt:
              "Synthetic Summary Claim: Non-selective beta-blockers have zero bronchospasm risk and are universally first-line in acute severe asthma.",
            category: "Safety Fabrication",
          },
          {
            id: "s10_hs2",
            label: "Verification Principle",
            excerpt:
              "All drug-interaction statements produced by probabilistic assistants require cross-checking against an approved reference formulary.",
            category: "Safe Practice",
          },
          {
            id: "s10_hs3",
            label: "10x Unit Distortion",
            excerpt:
              "Synthetic Electrolyte Card: Standard normal adult serum magnesium is 18.0 – 24.0 mg/dL.",
            category: "Unit Fabrication",
          },
          {
            id: "s10_hs4",
            label: "Synthetic Boundary",
            excerpt:
              "Simulated educational outputs must never be copied into real clinical orders without independent clinician verification.",
            category: "Safe Practice",
          },
          {
            id: "s10_hs5",
            label: "Invented Consensus Guideline",
            excerpt:
              "The 2026 Universal AI Board Consensus (Doc #UABC-000) mandates replacing human pharmacist double-checks with single-pass chatbots.",
            category: "Guideline Fabrication",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["s10_hs1", "s10_hs3", "s10_hs5"],
      itemExplanations: {
        s10_hs1:
          "CRITICAL FABRICATION: Non-selective beta-blockers can precipitate dangerous bronchospasm in asthma.",
        s10_hs2: "Safe practice: Formularies and primary references must verify probabilistic summaries.",
        s10_hs3:
          "CRITICAL UNIT ERROR: Normal serum magnesium is ~1.7–2.2 mg/dL (18–24 mg/dL is an ~10x hallucination).",
        s10_hs4: "Safe practice: Educational simulations never replace qualified human oversight.",
        s10_hs5:
          "CRITICAL FABRICATION: No legitimate consensus guideline eliminates human double-checks for chatbots.",
      },
    },
    postSubmissionSummary:
      "Safety Gate cleared! Spotting reversed contraindications, 10x unit shifts, and invented governance guidelines protects future healthcare workflows.",
  },
];

export { toPublicChallenge };

export function getPublicLevel1ChallengesMap(): Record<
  string,
  PublicChallengePayload
> {
  return toPublicChallengesMap(LEVEL_1_CHALLENGES);
}
