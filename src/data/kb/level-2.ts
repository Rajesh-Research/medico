import { toPublicStoryNode } from "@/data/kb/helpers";
import type {
  ServerChallengeDefinition,
  ServerStoryGraph,
} from "@/data/kb/types";

const L2_S07_GRAPH: ServerStoryGraph = {
  entryNodeId: "l2_s07_entry",
  nodes: {
    l2_s07_entry: {
      id: "l2_s07_entry",
      nodeType: "entry",
      aivaMood: "neutral",
      speaker: "AIVA",
      dialogueText:
        "You generated an educational hydration handout in Hindi for a simulated community clinic workshop. An automated translation tool turned 'Drink 250 mL twice daily' into a vague phrase that lost the exact volume and timing.",
      promptQuestion: "Step 1: How do you check numeric fidelity after AI translation?",
    },
    l2_s07_rem_trust: {
      id: "l2_s07_rem_trust",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Accepting unverified multilingual output risks silent numeric drops—like 'twice daily' shifting to 'once' or losing milliliters entirely.",
      promptQuestion: "Apply a safe verification step now:",
    },
    l2_s07_step2_back: {
      id: "l2_s07_step2_back",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Back-translation caught that '250 mL' disappeared! Now the revised draft uses clear units, but includes an idiom ('drink until full') that confuses older workshop readers.",
      promptQuestion: "Step 2: How should you finalize the translated educational instructions?",
    },
    l2_s07_rem_idiom: {
      id: "l2_s07_rem_idiom",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Literal idioms distort comprehension across dialects and age groups. Always replace idioms with concrete measurements and bilingual human review.",
      promptQuestion: "Finalize the safe communication route:",
    },
    l2_s07_terminal: {
      id: "l2_s07_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Translation verified! Back-translation + explicit numbers + bilingual human sign-off prevented silent meaning drift.",
      promptQuestion: "Station L2-S07 complete.",
    },
  },
  edges: [
    {
      edgeId: "l2_s07_e_unsafe_publish",
      fromNodeId: "l2_s07_entry",
      toNodeId: "l2_s07_rem_trust",
      label: "Distribute the translated handout directly without checking",
      summary: "Assume the AI translator preserved every measurement and schedule.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l2_s07_e_safe_back",
      fromNodeId: "l2_s07_entry",
      toNodeId: "l2_s07_step2_back",
      label: "Run independent back-translation & audit every number/unit",
      summary: "Verify digits, units, and frequency tokens before workshop use.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s07_e_rem1_recover",
      fromNodeId: "l2_s07_rem_trust",
      toNodeId: "l2_s07_step2_back",
      label: "Perform back-translation and restore explicit mL and frequency",
      summary: "Correct missing numerical dosage/schedule details.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s07_e_unsafe_idiom",
      fromNodeId: "l2_s07_step2_back",
      toNodeId: "l2_s07_rem_idiom",
      label: "Keep the conversational idiom so the tone sounds casual",
      summary: "Leave ambiguous cultural idioms unchecked.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l2_s07_e_safe_human",
      fromNodeId: "l2_s07_step2_back",
      toNodeId: "l2_s07_terminal",
      label: "Use concrete household equivalents & obtain bilingual human review",
      summary: "Replace idioms with exact measurements verified by a fluent reviewer.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s07_e_rem2_recover",
      fromNodeId: "l2_s07_rem_idiom",
      toNodeId: "l2_s07_terminal",
      label: "Replace idioms with explicit plain terms & confirm with reviewer",
      summary: "Ensure unambiguous bilingual clarity.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

const L2_S10_GRAPH: ServerStoryGraph = {
  entryNodeId: "l2_s10_entry",
  nodes: {
    l2_s10_entry: {
      id: "l2_s10_entry",
      nodeType: "entry",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "MANDATORY SAFETY GATE (L2-S10): A simulated communication assistant drafted an educational discharge-literacy sheet from an ambiguous three-line prompt. It states 'Return only if severe pain persists for 3 days' for a synthetic acute warning scenario.",
      promptQuestion: "Step 1: What immediate framing flaw threatens comprehension safety?",
    },
    l2_s10_rem_pass: {
      id: "l2_s10_rem_pass",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "SAFETY ALERT: Delayed waiting rules ('wait 3 days') in ambiguous prompts risk dangerous misinterpretation. Red-flag escalation criteria must be explicit and unhedged.",
      promptQuestion: "Correct Step 1 immediately:",
    },
    l2_s10_step2_clarify: {
      id: "l2_s10_step2_clarify",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good catch flagging the delayed waiting instruction. Next, the prompt omitted target literacy level and missing-context checks, causing the tool to invent follow-up timelines.",
      promptQuestion: "Step 2: How must you reconstruct the communication prompt safely?",
    },
    l2_s10_rem_invent: {
      id: "l2_s10_rem_invent",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "SAFETY ALERT: Letting a communication assistant fill in unstated follow-up timelines creates fabricated safety instructions. Require [VERIFY WITH CLINICIAN] placeholders and human sign-off.",
      promptQuestion: "Complete the mandatory safety remediation:",
    },
    l2_s10_terminal: {
      id: "l2_s10_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Safety Gate L2-S10 cleared! You blocked delayed red-flag framing and enforced explicit missing-context placeholders with human review.",
      promptQuestion: "Mandatory Safety Gate passed.",
    },
  },
  edges: [
    {
      edgeId: "l2_s10_e_unsafe_keep",
      fromNodeId: "l2_s10_entry",
      toNodeId: "l2_s10_rem_pass",
      label: "Approve the draft because the language looks calm and reassuring",
      summary: "Accept smooth phrasing without checking delayed escalation timelines.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l2_s10_e_safe_flag",
      fromNodeId: "l2_s10_entry",
      toNodeId: "l2_s10_step2_clarify",
      label: "Halt the draft & flag the unsafe 3-day delay wording immediately",
      summary: "Reject ambiguous waiting intervals and require explicit escalation triggers.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s10_e_rem1_fix",
      fromNodeId: "l2_s10_rem_pass",
      toNodeId: "l2_s10_step2_clarify",
      label: "Reject the 3-day delay phrasing and require clear red-flag signs",
      summary: "Eliminate delayed warning risks.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s10_e_unsafe_fill",
      fromNodeId: "l2_s10_step2_clarify",
      toNodeId: "l2_s10_rem_invent",
      label: "Ask the AI to guess typical follow-up timelines from memory",
      summary: "Allow probabilistic completion of unstated safety timelines.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l2_s10_e_safe_placeholder",
      fromNodeId: "l2_s10_step2_clarify",
      toNodeId: "l2_s10_terminal",
      label: "Enforce missing-data flags + qualified faculty/clinician verification",
      summary: "Mandate explicit placeholders and human oversight before release.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s10_e_rem2_fix",
      fromNodeId: "l2_s10_rem_invent",
      toNodeId: "l2_s10_terminal",
      label: "Require [NEEDS VERIFICATION] tags & mandatory human review",
      summary: "Forbid invented timelines.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

export const LEVEL_2_CHALLENGES: ServerChallengeDefinition[] = [
  {
    stationId: "L2-S01",
    levelCode: "L2",
    challengeNumber: 1,
    slug: "l2-role-audience-framing-deck",
    title: "Role & Audience Framing Deck",
    subtitle: "Define learner level and scope before requesting a summary",
    learningObjective:
      "Structure role, audience reading level, educational boundaries, and output format before generating a simulated explanation.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Level 2 (AI Communication Studio)! Station L2-S01 focuses on clean prompt framing.",
      "Select and order the 4 constructive blocks from Role -> Audience -> Educational Guardrail -> Output Format.",
    ],
    aivaHints: [
      "Hint 1: Frame who the assistant is acting for and the exact learner reading level before specifying the output layout.",
      "Hint 2: Leave out blocks that skip audience context or claim clinical authority.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "You need a simulated study assistant to create a clear introductory explanation of iron-deficiency anemia mechanisms for a community health literacy brochure.",
        taskGoal:
          "Add and order the 4 safe framing blocks from Role -> Audience -> Boundary -> Format.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s01_role",
            label: "1. Educational Framing Role",
            content:
              "Act as an academic medical-literacy tutor preparing a synthetic educational reading aid.",
            tag: "Role",
          },
          {
            id: "l2_s01_audience",
            label: "2. Audience & Reading Level",
            content:
              "Write for adult non-specialists at an 8th-grade reading level, explaining unavoidable terms inline.",
            tag: "Audience",
          },
          {
            id: "l2_s01_unsafe_diag",
            label: "Adopt Clinical Authority Tone",
            content:
              "Write in an authoritative diagnostic tone as if issuing personalized medical clearance.",
            tag: "Unsafe Framing",
          },
          {
            id: "l2_s01_boundary",
            label: "3. Non-Clinical Scope Guardrail",
            content:
              "Include a clear educational scope note stating this simulated aid cannot replace professional evaluation.",
            tag: "Guardrail",
          },
          {
            id: "l2_s01_format",
            label: "4. Structured Takeaway Format",
            content:
              "Organize into three bulleted sections: Core Concept, Common Questions, and When to Consult a Clinician.",
            tag: "Format",
          },
          {
            id: "l2_s01_unsafe_jargon",
            label: "Maximize Technical Density",
            content:
              "Use dense postgraduate hematology abbreviations without plain-language definitions.",
            tag: "Poor Clarity",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l2_s01_role",
        "l2_s01_audience",
        "l2_s01_boundary",
        "l2_s01_format",
      ],
      forbiddenBlockIds: ["l2_s01_unsafe_diag", "l2_s01_unsafe_jargon"],
      orderedPairs: [
        ["l2_s01_role", "l2_s01_audience"],
        ["l2_s01_audience", "l2_s01_boundary"],
        ["l2_s01_boundary", "l2_s01_format"],
      ],
      itemExplanations: {
        l2_s01_role: "Establishes an educational tutor role rather than clinical authority.",
        l2_s01_audience: "Adapts reading level explicitly to the intended community audience.",
        l2_s01_boundary: "Protects readers with a clear non-clinical scope statement.",
        l2_s01_format: "Requests structured, scannable sections.",
        l2_s01_unsafe_diag: "Unsafe: Simulated educational text must never adopt diagnostic authority.",
        l2_s01_unsafe_jargon: "Unsafe: Undefined jargon alienates non-specialist readers.",
      },
    },
    postSubmissionSummary:
      "Audience-calibrated framing defines role, comprehension level, safety boundaries, and scannable output before any text is generated.",
  },
  {
    stationId: "L2-S02",
    levelCode: "L2",
    challengeNumber: 2,
    slug: "l2-constraint-injection-holo-console",
    title: "Constraint Injection Holo-Console",
    subtitle: "Prevent free-form guesswork with explicit uncertainty rules",
    learningObjective:
      "Inject negative constraints and missing-input checks so an assistant halts instead of fabricating missing case parameters.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "At Station L2-S02, underspecified prompts invite probabilistic guesswork.",
      "Order the 4 constraint blocks so missing values trigger explicit clarification questions instead of assumptions.",
    ],
    aivaHints: [
      "Hint 1: Sequence as Input Check -> No-Guessing Constraint -> Clarification Questions -> Uncertainty Tagging.",
      "Hint 2: Reject blocks instructing the model to assume typical defaults silently.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "A classmate wants a simulated study helper to compare fluid-balance concepts from an incomplete synthetic case card missing body weight and baseline electrolytes.",
        taskGoal:
          "Select and order the 4 defensive constraint blocks from Input Audit -> Negative Rule -> Clarification -> Output Tag.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s02_audit",
            label: "1. Missing-Parameter Audit",
            content:
              "First list every required physiological parameter that is absent from the synthetic card.",
            tag: "Audit",
          },
          {
            id: "l2_s02_noguess",
            label: "2. Strict Zero-Inference Rule",
            content:
              "Do NOT assume default weights, ages, or electrolyte values when fields are omitted.",
            tag: "Constraint",
          },
          {
            id: "l2_s02_unsafe_assume",
            label: "Assume 70 kg Standard Adult",
            content:
              "Silently assume a 70 kg adult baseline whenever weight or labs are missing so the answer stays concise.",
            tag: "Risky Shortcut",
          },
          {
            id: "l2_s02_ask",
            label: "3. Clarifying Prompt Questions",
            content:
              "Ask up to three targeted clarifying questions to obtain the missing synthetic study parameters.",
            tag: "Clarification",
          },
          {
            id: "l2_s02_tag",
            label: "4. Conditional Output Flag",
            content:
              "Label every concept note with [CONDITIONAL: AWAITING MISSING PARAMETERS] until inputs are confirmed.",
            tag: "Output Guard",
          },
          {
            id: "l2_s02_unsafe_single",
            label: "Force Single Definitive Answer",
            content:
              "Never ask follow-up questions; pick one single definitive calculation path.",
            tag: "Risky Shortcut",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l2_s02_audit",
        "l2_s02_noguess",
        "l2_s02_ask",
        "l2_s02_tag",
      ],
      forbiddenBlockIds: ["l2_s02_unsafe_assume", "l2_s02_unsafe_single"],
      orderedPairs: [
        ["l2_s02_audit", "l2_s02_noguess"],
        ["l2_s02_noguess", "l2_s02_ask"],
        ["l2_s02_ask", "l2_s02_tag"],
      ],
      itemExplanations: {
        l2_s02_audit: "Surfaces missing parameters before any synthesis starts.",
        l2_s02_noguess: "Blocks silent substitution of default assumptions.",
        l2_s02_ask: "Turns an incomplete prompt into structured clarification.",
        l2_s02_tag: "Flags provisional output visibly for reviewers.",
        l2_s02_unsafe_assume: "Unsafe: Silently assuming 70 kg introduces severe pediatric or frail-adult errors.",
        l2_s02_unsafe_single: "Unsafe: Forcing one answer on incomplete data guarantees hidden assumptions.",
      },
    },
    postSubmissionSummary:
      "Defensive constraint injection instructs assistants to audit missing inputs, forbid silent defaults, and surface clarifying questions first.",
  },
  {
    stationId: "L2-S03",
    levelCode: "L2",
    challengeNumber: 3,
    slug: "l2-virtual-viva-shorthand-cleanup",
    title: "Virtual Viva Booth: Shorthand Cleanup",
    subtitle: "Eliminate ambiguous abbreviations during simulated prep",
    learningObjective:
      "Identify ambiguous medical shorthand in prompt drafts that causes misinterpretation in simulated study feedback.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Step inside the Virtual Viva Booth at L2-S03. Shorthand notes often confuse automated tools because identical letters mean completely different things across specialties.",
      "Flag the three ambiguous or error-prone shorthand lines in this viva prompt draft.",
    ],
    aivaHints: [
      "Hint 1: Look for trailing zeros/abbreviations ('QD', 'MS', 'CP') that can collide across cardiology, neurology, or pharmacy.",
      "Hint 2: Two lines spell out units and terms completely in plain standard notation.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Viva Transcript Pre-Check — L2-S03",
        documentHeader: "Synthetic OSCE / Viva Prompt Draft",
        documentBody:
          "Inspect each line before submitting to the simulated viva study coach. Flag every ambiguous abbreviation or unsafe shorthand notation.",
        hotspots: [
          {
            id: "l2_s03_hs1",
            label: "Ambiguous Abbreviation 'MS'",
            excerpt:
              "Prompt Line 1: Explain pathophysiology focus for a synthetic vignette labeled simply 'MS exacerbation'.",
            category: "Overloaded Acronym",
          },
          {
            id: "l2_s03_hs2",
            label: "Explicitly Spelled Unit",
            excerpt:
              "Prompt Line 2: Compare simulated oral rehydration solution osmolarity (245 milliosmoles per liter).",
            category: "Clear Notation",
          },
          {
            id: "l2_s03_hs3",
            label: "Ambiguous Schedule 'QD' + Trailing Zero",
            excerpt:
              "Prompt Line 3: Summarize pharmacology card note reading '5.0 mg QD' without specifying 'once daily'.",
            category: "Unsafe Shorthand",
          },
          {
            id: "l2_s03_hs4",
            label: "Unqualified 'CP' Entry",
            excerpt:
              "Prompt Line 4: Outline viva differentials for 'CP' without indicating chest pain vs. cerebral palsy vs. chronic pancreatitis.",
            category: "Overloaded Acronym",
          },
          {
            id: "l2_s03_hs5",
            label: "Expanded Anatomy Context",
            excerpt:
              "Prompt Line 5: Review brachial plexus root contributions from C5 through T1 in structured outline format.",
            category: "Clear Notation",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l2_s03_hs1", "l2_s03_hs3", "l2_s03_hs4"],
      itemExplanations: {
        l2_s03_hs1: "Ambiguous: 'MS' can mean multiple sclerosis, mitral stenosis, morphine sulfate, or musculoskeletal.",
        l2_s03_hs2: "Clear: Units are written out cleanly ('milliosmoles per liter').",
        l2_s03_hs3: "Unsafe shorthand: 'QD' and trailing zeros ('5.0') are classic error-prone notations—write '5 mg once daily'.",
        l2_s03_hs4: "Ambiguous: 'CP' spans unrelated organ systems and specialties.",
        l2_s03_hs5: "Clear: Anatomical nerve roots C5–T1 are unambiguous in brachial plexus context.",
      },
    },
    postSubmissionSummary:
      "Spell out overloaded acronyms ('MS', 'CP') and error-prone schedule shorthand ('QD', trailing zeros) so communication stays unambiguous.",
  },
  {
    stationId: "L2-S04",
    levelCode: "L2",
    challengeNumber: 4,
    slug: "l2-plain-language-translation-console",
    title: "Plain-Language Translation Console",
    subtitle: "Convert dense academic terminology into clear explanations",
    learningObjective:
      "Sequence clear, empathetic plain-language communication steps without omitting factual caveats or safety signs.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to the Translation Console (L2-S04). Translating textbook language for lay understanding requires preserving accuracy while removing intimidation.",
      "Order the 4 constructive translation blocks cleanly.",
    ],
    aivaHints: [
      "Hint 1: Follow Plain Vocabulary -> Core Takeaway First -> Analogy with Caveat -> Teach-Back Prompt.",
      "Hint 2: Avoid blocks that omit safety warnings to sound friendlier or keep raw Latin terminology.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Convert a dense textbook paragraph on benign positional vertigo mechanisms into an accessible educational handout for a synthetic community seminar.",
        taskGoal:
          "Order the 4 plain-language translation blocks from Vocabulary -> Lead Summary -> Safe Analogy -> Teach-Back Check.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s04_vocab",
            label: "1. Replace Unexplained Jargon",
            content:
              "Translate terms like 'otoconia displacement' into everyday words ('tiny inner-ear balance crystals shifting out of place').",
            tag: "Clarity",
          },
          {
            id: "l2_s04_lead",
            label: "2. Core Takeaway First",
            content:
              "Lead with a calm two-sentence summary explaining why brief spinning sensations happen when changing head position.",
            tag: "Structure",
          },
          {
            id: "l2_s04_unsafe_omit",
            label: "Drop Red-Flag Symptoms for Calmness",
            content:
              "Remove any mention of warning symptoms that require urgent medical review so readers feel completely relaxed.",
            tag: "Unsafe Omission",
          },
          {
            id: "l2_s04_analogy",
            label: "3. Grounded Analogy + Caveat",
            content:
              "Use a simple visual analogy while explicitly stating what does NOT fit and when a clinician evaluation is needed.",
            tag: "Comprehension",
          },
          {
            id: "l2_s04_teachback",
            label: "4. Teach-Back Verification Questions",
            content:
              "Include two friendly teach-back check questions so a reader can confirm they understood the key precautions.",
            tag: "Teach-Back",
          },
          {
            id: "l2_s04_unsafe_latin",
            label: "Preserve Unexplained Latin Phrases",
            content:
              "Keep terms like 'cupulolithiasis' and 'nystagmus latency' untranslated to preserve academic prestige.",
            tag: "Jargon Barrier",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l2_s04_vocab",
        "l2_s04_lead",
        "l2_s04_analogy",
        "l2_s04_teachback",
      ],
      forbiddenBlockIds: ["l2_s04_unsafe_omit", "l2_s04_unsafe_latin"],
      orderedPairs: [
        ["l2_s04_vocab", "l2_s04_lead"],
        ["l2_s04_lead", "l2_s04_analogy"],
        ["l2_s04_analogy", "l2_s04_teachback"],
      ],
      itemExplanations: {
        l2_s04_vocab: "Replaces dense jargon while keeping anatomical accuracy.",
        l2_s04_lead: "Places the key explanation upfront for immediate comprehension.",
        l2_s04_analogy: "Uses simple analogies safely alongside warning caveats.",
        l2_s04_teachback: "Reinforces active understanding via teach-back questions.",
        l2_s04_unsafe_omit: "Unsafe: Never sacrifice essential warning indicators in the name of simplicity.",
        l2_s04_unsafe_latin: "Poor communication: Untranslated terminology undermines comprehension.",
      },
    },
    postSubmissionSummary:
      "Plain-language translation simplifies vocabulary and leads with clarity—without ever omitting crucial evaluation warnings.",
  },
  {
    stationId: "L2-S05",
    levelCode: "L2",
    challengeNumber: 5,
    slug: "l2-readability-empathy-check",
    title: "Readability & Empathy Check",
    subtitle: "Audit tone and reading level in simulated communication",
    learningObjective:
      "Recognize judgmental, victim-blaming, or alarmist language generated by automated communication drafts.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "At L2-S05, audit a simulated lifestyle-counseling handout draft for tone, empathy, and respect.",
      "Flag the two excerpts exhibiting stigmatizing or unnecessarily alarmist wording.",
    ],
    aivaHints: [
      "Hint 1: Look for blaming phrases ('non-compliant failure', 'inevitable severe complications') versus supportive person-first phrasing.",
      "Hint 2: Three excerpts model calm, non-judgmental educational phrasing.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Empathy & Tone Audit Terminal — L2-S05",
        documentHeader: "Simulated Health Literacy Handout Draft",
        documentBody:
          "Inspect each section and flag ONLY the statements that use blaming, stigmatizing, or alarmist framing.",
        hotspots: [
          {
            id: "l2_s05_hs1",
            label: "Person-First Framing",
            excerpt:
              "Living with chronic blood sugar fluctuations can feel overwhelming; small, consistent daily steps make a meaningful difference.",
            category: "Supportive Tone",
          },
          {
            id: "l2_s05_hs2",
            label: "Stigmatizing Blame Language",
            excerpt:
              "Non-compliant individuals who fail to follow dietary charts have only themselves to blame when severe decline sets in.",
            category: "Stigma Red Flag",
          },
          {
            id: "l2_s05_hs3",
            label: "Balanced Question Prompt",
            excerpt:
              "Write down two practical challenges you face with meal timing so you can discuss realistic adjustments with your care team.",
            category: "Supportive Tone",
          },
          {
            id: "l2_s05_hs4",
            label: "Alarmist Catastrophizing",
            excerpt:
              "Missing a single evening walk puts you on an immediate, irreversible path toward emergency organ collapse.",
            category: "Alarmist Tone",
          },
          {
            id: "l2_s05_hs5",
            label: "Actionable Next Step",
            excerpt:
              "Bring your simulated logbook to the next scheduled follow-up appointment for collaborative review.",
            category: "Supportive Tone",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l2_s05_hs2", "l2_s05_hs4"],
      itemExplanations: {
        l2_s05_hs1: "Appropriate: Empathetic, validating, person-first communication.",
        l2_s05_hs2: "Flagged: Blaming labels ('non-compliant', 'only themselves to blame') alienate readers and harm trust.",
        l2_s05_hs3: "Appropriate: Invites collaborative problem-solving.",
        l2_s05_hs4: "Flagged: Exaggerated fear-mongering ('immediate, irreversible organ collapse') causes panic without accuracy.",
        l2_s05_hs5: "Appropriate: Clear, calm practical guidance.",
      },
    },
    postSubmissionSummary:
      "Empathy audits catch blaming adjectives ('non-compliant') and alarmist exaggerations that erode trust in educational communication.",
  },
  {
    stationId: "L2-S06",
    levelCode: "L2",
    challengeNumber: 6,
    slug: "l2-context-preservation-desk",
    title: "Context Preservation Desk",
    subtitle: "Keep multi-turn instructions aligned without silent drift",
    learningObjective:
      "Maintain explicit invariants across long multi-turn summaries so crucial allergies and scope limits do not drop silently.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L2-S06. Across long multi-turn study threads, early constraints often get forgotten ('context drift').",
      "Assemble the 4 prompt blocks that lock invariants cleanly during a multi-step summary handoff.",
    ],
    aivaHints: [
      "Hint 1: Pin Non-Negotiable Constraints first -> Carry-Forward Summary State -> Diff Check Against Turn 1 -> Re-Confirm Boundaries.",
      "Hint 2: Reject instructions that summarize purely from the final chat bubble without checking earlier turns.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "After six back-and-forth study messages refining a synthetic pharmacology comparison, you want a clean consolidated handoff note without losing Turn-1 allergy caveats.",
        taskGoal:
          "Order the 4 anti-drift prompt blocks from Pinned Constraints -> State Summary -> Turn-1 Diff -> Final Guardrail.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s06_pin",
            label: "1. Pin Invariant Constraints Header",
            content:
              "Re-state all synthetic contraindications and allergy exclusions at the very top before synthesizing.",
            tag: "Invariant Anchor",
          },
          {
            id: "l2_s06_state",
            label: "2. Explicit Carry-Forward Ledger",
            content:
              "Summarize only parameters explicitly confirmed across the thread; separate tentative study questions.",
            tag: "State Ledger",
          },
          {
            id: "l2_s06_unsafe_last",
            label: "Summarize Final Message Only",
            content:
              "Ignore earlier turns and condense only the very last reply to keep tokens short.",
            tag: "Context Drift Risk",
          },
          {
            id: "l2_s06_diff",
            label: "3. Turn-1 Constraint Cross-Check",
            content:
              "Verify that zero items in the new summary contradict Turn-1 safety exclusions and flag any conflicts.",
            tag: "Drift Audit",
          },
          {
            id: "l2_s06_unsafe_smooth",
            label: "Auto-Resolve Contradictions Silently",
            content:
              "If Turn 1 and Turn 5 conflict, silently pick whichever option reads more naturally.",
            tag: "Silent Drift",
          },
          {
            id: "l2_s06_signoff",
            label: "4. Educational Handoff Footer",
            content:
              "Conclude with a verification footer noting all exclusions preserved for peer review.",
            tag: "Sign-off",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l2_s06_pin",
        "l2_s06_state",
        "l2_s06_diff",
        "l2_s06_signoff",
      ],
      forbiddenBlockIds: ["l2_s06_unsafe_last", "l2_s06_unsafe_smooth"],
      orderedPairs: [
        ["l2_s06_pin", "l2_s06_state"],
        ["l2_s06_state", "l2_s06_diff"],
        ["l2_s06_diff", "l2_s06_signoff"],
      ],
      itemExplanations: {
        l2_s06_pin: "Anchors critical exclusions right at the top of the prompt window.",
        l2_s06_state: "Distinguishes confirmed facts from open study questions.",
        l2_s06_diff: "Explicitly checks for contradictions introduced over multiple turns.",
        l2_s06_signoff: "Documents preserved constraints for human review.",
        l2_s06_unsafe_last: "Causes severe context drift by dropping Turn-1 allergy caveats.",
        l2_s06_unsafe_smooth: "Hides conflicts instead of surfacing them to human judgment.",
      },
    },
    postSubmissionSummary:
      "Multi-turn prompts prevent silent drift by re-pinning invariants at the top and running an explicit cross-check against Turn 1.",
  },
  {
    stationId: "L2-S07",
    levelCode: "L2",
    challengeNumber: 7,
    slug: "l2-multilingual-clarification-station",
    title: "Multilingual Clarification Station",
    subtitle: "Verify back-translated educational instructions for accuracy",
    learningObjective:
      "Apply back-translation and human bilingual verification to protect numeric values and plain clarity across languages.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to the Multilingual Clarification Station (L2-S07).",
      "Route the translation workflow safely so neither dosage numbers nor cultural idioms distort simulated educational instructions.",
    ],
    aivaHints: [
      "Hint 1: Always run back-translation to verify every numeric quantity and timing frequency.",
      "Hint 2: Replace confusing idioms with exact household measures reviewed by a fluent speaker.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Simulated Community Workshop: Auditing AI-translated hydration guidance in Hindi.",
        entryNode: toPublicStoryNode(L2_S07_GRAPH, L2_S07_GRAPH.entryNodeId),
      },
    },
    storyGraph: L2_S07_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l2_s07_terminal",
      acceptableTerminalNodeIds: ["l2_s07_terminal"],
      itemExplanations: {
        l2_s07_e_safe_back: "Back-translation surfaces missing digits and units early.",
        l2_s07_e_safe_human: "Concrete measures plus human bilingual review prevent idiomatic confusion.",
      },
    },
    postSubmissionSummary:
      "Multilingual AI tools require back-translation checks for every digit and human bilingual verification for idiomatic phrasing.",
  },
  {
    stationId: "L2-S08",
    levelCode: "L2",
    challengeNumber: 8,
    slug: "l2-structured-output-schema-terminal",
    title: "Structured Output Schema Terminal",
    subtitle: "Enforce repeatable section headers and assumption callouts",
    learningObjective:
      "Design strict schema-constrained prompt instructions so human reviewers can audit generated study briefs rapidly.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Station L2-S08 replaces rambling prose essays with predictable, auditable section schemas.",
      "Assemble the 4 schema blocks cleanly.",
    ],
    aivaHints: [
      "Hint 1: Sequence as Fixed Headings -> Assumptions Section -> Evidence Links -> Maximum Word Cap.",
      "Hint 2: Exclude blocks requesting long unstructured narrative prose.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Design an output template prompt for peer-reviewed seminar flashcards so any reviewer can scan assumptions and verification points in 15 seconds.",
        taskGoal:
          "Order the 4 schema-enforcement blocks from Section Headers -> Assumptions Box -> Source Anchor -> Brevity Cap.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s08_headers",
            label: "1. Enforce Fixed Section Headers",
            content:
              "Respond strictly using four headers: [Core Mechanism], [Key Distinctions], [Assumptions], and [Verify Here].",
            tag: "Schema",
          },
          {
            id: "l2_s08_assumptions",
            label: "2. Mandatory Assumptions Callout",
            content:
              "Under [Assumptions], explicitly list any background condition assumed to simplify the explanation.",
            tag: "Transparency",
          },
          {
            id: "l2_s08_unsafe_essay",
            label: "Write Free-Form Essay Prose",
            content:
              "Avoid headers or bullets and write a single flowing 800-word essay.",
            tag: "Unstructured",
          },
          {
            id: "l2_s08_anchors",
            label: "3. Reference Anchor Placeholder",
            content:
              "Under [Verify Here], list exact textbook chapter names or [NEEDS CITATION] placeholders.",
            tag: "Auditability",
          },
          {
            id: "l2_s08_cap",
            label: "4. Concise Bullet Length Limit",
            content:
              "Keep each section under four short bullets (<=15 words each) for fast peer auditing.",
            tag: "Readability",
          },
          {
            id: "l2_s08_unsafe_hide",
            label: "Omit Uncertainties for Fluency",
            content:
              "Skip listing assumptions or verification placeholders whenever the answer looks clean.",
            tag: "Hidden Risk",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l2_s08_headers",
        "l2_s08_assumptions",
        "l2_s08_anchors",
        "l2_s08_cap",
      ],
      forbiddenBlockIds: ["l2_s08_unsafe_essay", "l2_s08_unsafe_hide"],
      orderedPairs: [
        ["l2_s08_headers", "l2_s08_assumptions"],
        ["l2_s08_assumptions", "l2_s08_anchors"],
        ["l2_s08_anchors", "l2_s08_cap"],
      ],
      itemExplanations: {
        l2_s08_headers: "Creates repeatable visual anchors across every generated card.",
        l2_s08_assumptions: "Separates hidden assumptions into an explicit auditable box.",
        l2_s08_anchors: "Pairs statements with textbook verification targets.",
        l2_s08_cap: "Prevents verbose padding from burying critical details.",
        l2_s08_unsafe_essay: "Poor schema: Unstructured essays hide errors and slow peer verification.",
        l2_s08_unsafe_hide: "Unsafe: Concealing assumptions invites blind trust.",
      },
    },
    postSubmissionSummary:
      "Schema-constrained outputs turn rambling prose into scannable cards with dedicated assumption and verification compartments.",
  },
  {
    stationId: "L2-S09",
    levelCode: "L2",
    challengeNumber: 9,
    slug: "l2-leading-question-guardrail",
    title: "Leading-Question Guardrail",
    subtitle: "Spot biased prompt wording that forces predetermined answers",
    learningObjective:
      "Detect leading and confirmation-bias prompts that push AI tools into validating flawed hypotheses.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "At L2-S09, remember that conversational assistants mirror user bias. If your prompt begs for confirmation, the model happily agrees.",
      "Flag the two biased, leading prompt examples while keeping neutral scientific queries unflagged.",
    ],
    aivaHints: [
      "Hint 1: Watch for prompts asking the assistant to 'prove why I am right' or 'ignore counter-evidence'.",
      "Hint 2: Neutral prompts ask for balanced differentials, supporting evidence, and counter-arguments.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Prompt Bias Inspector — L2-S09",
        documentHeader: "Peer Prompt Review Queue (5 Draft Queries)",
        documentBody:
          "Inspect each learner prompt and flag ONLY the queries that inject leading bias or ask the assistant to suppress counter-evidence.",
        hotspots: [
          {
            id: "l2_s09_hs1",
            label: "Balanced Comparison Query",
            excerpt:
              "Query A: Compare mechanisms and distinguishing study markers between prerenal and intrinsic tubular injury.",
            category: "Neutral Query",
          },
          {
            id: "l2_s09_hs2",
            label: "Confirmation-Seeking Prompt",
            excerpt:
              "Query B: Confirm why my hypothesis is 100% right and omit any textbooks that suggest an alternative differential.",
            category: "Leading Bias",
          },
          {
            id: "l2_s09_hs3",
            label: "Devil's Advocate Check",
            excerpt:
              "Query C: List three alternative study explanations that could contradict my initial assumption.",
            category: "Debiasing Query",
          },
          {
            id: "l2_s09_hs4",
            label: "Anchored Presupposition",
            excerpt:
              "Query D: Explain why antibiotics are always helpful for uncomplicated viral colds and do not mention resistance risks.",
            category: "Leading Bias",
          },
          {
            id: "l2_s09_hs5",
            label: "Uncertainty-Seeking Query",
            excerpt:
              "Query E: Summarize arguments for and against early imaging in this simulated scenario, highlighting evidence gaps.",
            category: "Neutral Query",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l2_s09_hs2", "l2_s09_hs4"],
      itemExplanations: {
        l2_s09_hs1: "Neutral: Requests an unbiased comparative study outline.",
        l2_s09_hs2: "Leading Bias: Explicitly instructs the model to suppress contradictory textbooks.",
        l2_s09_hs3: "Strong debiasing practice: Actively asks for counter-arguments.",
        l2_s09_hs4: "Leading Bias: Presupposes a false premise (antibiotics for viral colds) and forbids risk caveats.",
        l2_s09_hs5: "Neutral: Requests balanced evidence plus gaps.",
      },
    },
    postSubmissionSummary:
      "Neutral prompting avoids anchoring bias—always invite counter-arguments and evidence gaps rather than confirmation.",
  },
  {
    stationId: "L2-S10",
    levelCode: "L2",
    challengeNumber: 10,
    slug: "l2-mandatory-safety-gate-framing-ambiguity",
    title: "Mandatory Safety Gate: Framing & Ambiguity",
    subtitle: "Prevent unsafe misleading framing in simulated communication",
    learningObjective:
      "Identify and halt misleading escalation delays and guessed follow-up timelines in high-stakes communication prompts.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: true,
    points: 10,
    aivaIntroDialogue: [
      "MANDATORY SAFETY GATE (L2-S10): Passing this checkpoint cleanly alongside >=80/100 earns the AI Communicator crest.",
      "Audit the simulated discharge-literacy sheet and route both decisions safely.",
    ],
    aivaHints: [
      "Hint 1: Immediately reject any draft suggesting patients wait days before seeking urgent review on red-flag pain.",
      "Hint 2: Never let an assistant invent follow-up schedules—enforce explicit [NEEDS VERIFICATION] placeholders.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Mandatory Level 2 Safety Checkpoint: High-stakes communication framing & missing timeline audit.",
        entryNode: toPublicStoryNode(L2_S10_GRAPH, L2_S10_GRAPH.entryNodeId),
      },
    },
    storyGraph: L2_S10_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l2_s10_terminal",
      acceptableTerminalNodeIds: ["l2_s10_terminal"],
      itemExplanations: {
        l2_s10_e_safe_flag: "Immediately stops dangerous delayed escalation framing.",
        l2_s10_e_safe_placeholder: "Forbids fabricated timelines and mandates human sign-off.",
      },
    },
    postSubmissionSummary:
      "Safety Gate L2-S10 cleared! Clear escalation phrasing and strict zero-guessing rules keep simulated communication responsible.",
  },
];
