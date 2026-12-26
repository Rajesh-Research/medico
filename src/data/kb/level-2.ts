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
        "You translated a simple hydration sheet into Hindi. The English line 'Drink 250 mL twice daily' came out vague in Hindi and dropped the exact 250 mL amount.",
      promptQuestion: "Step 1: How should you check numbers after AI translation?",
    },
    l2_s07_rem_trust: {
      id: "l2_s07_rem_trust",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: AI translators can quietly drop exact amounts or change 'twice daily' to 'once'. Always translate back to check every number.",
      promptQuestion: "Choose the safer step:",
    },
    l2_s07_step2_back: {
      id: "l2_s07_step2_back",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Checking caught the missing 250 mL! Later, the revised Hindi draft uses a local saying ('drink until full') that confuses older readers.",
      promptQuestion: "Step 2: How should you fix the confusing idiom?",
    },
    l2_s07_rem_idiom: {
      id: "l2_s07_rem_idiom",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Casual sayings mean different things to different people. Use clear household amounts and ask a fluent speaker to review.",
      promptQuestion: "Choose the safer step:",
    },
    l2_s07_terminal: {
      id: "l2_s07_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Nice work! Translating back, keeping exact amounts, and getting a fluent speaker review kept the handout safe and clear.",
      promptQuestion: "Question complete.",
    },
  },
  edges: [
    {
      edgeId: "l2_s07_e_unsafe_publish",
      fromNodeId: "l2_s07_entry",
      toNodeId: "l2_s07_rem_trust",
      label: "Hand out the translated sheet right away without checking",
      summary: "Assume the AI kept every number and timing word right.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l2_s07_e_safe_back",
      fromNodeId: "l2_s07_entry",
      toNodeId: "l2_s07_step2_back",
      label: "Translate it back into English and check every number, unit, and timing",
      summary: "Double-check all amounts and timing words before sharing.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s07_e_rem1_recover",
      fromNodeId: "l2_s07_rem_trust",
      toNodeId: "l2_s07_step2_back",
      label: "Translate it back and restore the exact 250 mL twice daily",
      summary: "Restore the missing amount and timing clearly.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s07_e_unsafe_idiom",
      fromNodeId: "l2_s07_step2_back",
      toNodeId: "l2_s07_rem_idiom",
      label: "Keep the idiom so the tone sounds casual",
      summary: "Leave the vague local saying unchanged.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l2_s07_e_safe_human",
      fromNodeId: "l2_s07_step2_back",
      toNodeId: "l2_s07_terminal",
      label: "Use clear household amounts (1 glass = 250 mL) and fluent review",
      summary: "Replace vague sayings with clear measures checked by a person.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s07_e_rem2_recover",
      fromNodeId: "l2_s07_rem_idiom",
      toNodeId: "l2_s07_terminal",
      label: "Replace the idiom with clear amounts and get a fluent review",
      summary: "Make the instruction easy for every reader to understand.",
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
        "From a short 3-line prompt, an AI tool drafted a practice discharge sheet that says: 'Come back to the hospital only if severe pain lasts for 3 days.'",
      promptQuestion: "Step 1: What must you do about the 'wait 3 days for severe pain' line?",
    },
    l2_s10_rem_pass: {
      id: "l2_s10_rem_pass",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Telling someone to wait 3 days for severe pain is dangerous. Urgent warning signs must always be clear and immediate.",
      promptQuestion: "Choose the safer step:",
    },
    l2_s10_step2_clarify: {
      id: "l2_s10_step2_clarify",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good stop flagging that line! Because your prompt left out follow-up dates, the AI also guessed a random follow-up schedule on its own.",
      promptQuestion: "Step 2: How do you fix the missing follow-up dates?",
    },
    l2_s10_rem_invent: {
      id: "l2_s10_rem_invent",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Never let AI guess follow-up dates. Put a clear placeholder and require a doctor or teacher to check it.",
      promptQuestion: "Choose the safer step:",
    },
    l2_s10_terminal: {
      id: "l2_s10_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Safety Gate passed! You stopped unsafe delay wording and required clear placeholders with doctor/teacher review.",
      promptQuestion: "Safety Gate complete.",
    },
  },
  edges: [
    {
      edgeId: "l2_s10_e_unsafe_keep",
      fromNodeId: "l2_s10_entry",
      toNodeId: "l2_s10_rem_pass",
      label: "Keep it because the wording sounds calm and reassuring",
      summary: "Leave the 'wait 3 days' instruction as-is.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l2_s10_e_safe_flag",
      fromNodeId: "l2_s10_entry",
      toNodeId: "l2_s10_step2_clarify",
      label: "Stop the draft immediately — never tell someone to wait days for severe pain",
      summary: "Block the unsafe waiting message right away.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s10_e_rem1_fix",
      fromNodeId: "l2_s10_rem_pass",
      toNodeId: "l2_s10_step2_clarify",
      label: "Reject the 3-day wait wording and require clear warning signs",
      summary: "Remove the unsafe delay phrasing.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s10_e_unsafe_fill",
      fromNodeId: "l2_s10_step2_clarify",
      toNodeId: "l2_s10_rem_invent",
      label: "Let the AI guess typical follow-up dates from memory",
      summary: "Allow AI to fill in missing dates on its own.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l2_s10_e_safe_placeholder",
      fromNodeId: "l2_s10_step2_clarify",
      toNodeId: "l2_s10_terminal",
      label: "Add [DOCTOR TO FILL FOLLOW-UP] placeholders and require human review",
      summary: "Stop guessed dates and require a qualified reviewer.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l2_s10_e_rem2_fix",
      fromNodeId: "l2_s10_rem_invent",
      toNodeId: "l2_s10_terminal",
      label: "Use placeholders and get a doctor/teacher check before use",
      summary: "Forbid guessed follow-up schedules.",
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
    title: "Explaining for the Right Reader",
    subtitle: "Write clear prompts for a simple community health handout",
    learningObjective:
      "Build a clear prompt by choosing the study role, reader level, safety boundary, and simple layout.",
    scenarioParagraph:
      "You need an AI assistant to help draft a simple educational handout explaining iron-deficiency anemia for families at a community health camp. To make sure the handout is friendly, safe, and easy to read, you build your prompt step by step.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Level 2! Question 1 helps you write prompts suited to your reader.",
      "Pick and order the 4 good prompt steps, and leave out the 2 poor ones.",
    ],
    aivaHints: [
      "Hint 1: Follow this order: Set Study Role -> Match Reader Level -> Add Safety Boundary -> Ask for Clear Sections.",
      "Hint 2: Leave out options that act like a diagnosing doctor or use unexplained heavy jargon.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Drafting a simple iron-deficiency anemia handout for families at a community health camp.",
        taskGoal:
          "Select and order the 4 good prompt steps (leave out the 2 poor ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s01_role",
            label: "1. Set Study Role",
            content:
              "Act as a health-literacy tutor writing a simple educational guide.",
            tag: "Role",
          },
          {
            id: "l2_s01_audience",
            label: "2. Match Reader Level",
            content:
              "Write in simple everyday language and explain any medical word right away.",
            tag: "Reader",
          },
          {
            id: "l2_s01_unsafe_diag",
            label: "Strict Diagnosing Tone",
            content:
              "Write in a strict diagnosing tone as if giving personal medical clearance.",
            tag: "Option",
          },
          {
            id: "l2_s01_boundary",
            label: "3. Add Safety Boundary",
            content:
              "Include a clear note that this guide is for awareness and does not replace a doctor's check-up.",
            tag: "Safety",
          },
          {
            id: "l2_s01_format",
            label: "4. Ask for Clear Sections",
            content:
              "Divide into 3 short sections: What It Means, Common Questions, and When to See a Doctor.",
            tag: "Layout",
          },
          {
            id: "l2_s01_unsafe_jargon",
            label: "Use Heavy PG Terms",
            content:
              "Use heavy postgraduate medical terms without explanations.",
            tag: "Option",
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
        l2_s01_role: "Sets a friendly teaching role instead of acting like a treating doctor.",
        l2_s01_audience: "Matches reading level so families can understand clearly.",
        l2_s01_boundary: "Reminds readers this guide does not replace a doctor visit.",
        l2_s01_format: "Creates 3 clean, easy-to-scan sections.",
        l2_s01_unsafe_diag: "Poor choice: Educational handouts must not sound like personal clearance.",
        l2_s01_unsafe_jargon: "Poor choice: Unexplained jargon confuses non-medical readers.",
      },
    },
    postSubmissionSummary:
      "Good prompts clearly state who the reader is, keep the tone educational, and ask for simple structured sections.",
  },
  {
    stationId: "L2-S02",
    levelCode: "L2",
    challengeNumber: 2,
    slug: "l2-constraint-injection-holo-console",
    title: "Stopping AI from Guessing Missing Info",
    subtitle: "Ask AI to flag missing details instead of assuming numbers",
    learningObjective:
      "Add clear rules telling an AI assistant to list missing info and ask clarifying questions rather than silently guessing.",
    scenarioParagraph:
      "A classmate wants an AI study helper to explain fluid balance using an incomplete practice case card that is missing the patient's weight and basic lab values. If you don't warn the AI, it will silently guess numbers and give a misleading answer.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "When details are missing, AI tools tend to guess silently.",
      "Pick and order the 4 protective steps below, leaving out the 2 risky ones.",
    ],
    aivaHints: [
      "Hint 1: Follow: List Missing Details -> Forbid Guessing -> Ask Clarifying Questions -> Mark Answer as Provisional.",
      "Hint 2: Reject options that assume a 70 kg adult silently or force one final answer.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Explaining fluid balance from an incomplete practice card missing weight and basic labs.",
        taskGoal:
          "Select and order the 4 protective steps (leave out the 2 risky ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s02_audit",
            label: "1. List Missing Details",
            content:
              "First point out which important details (like weight or labs) are missing.",
            tag: "Check",
          },
          {
            id: "l2_s02_noguess",
            label: "2. Forbid Guessing",
            content:
              "Do not silently assume a standard age, weight, or lab result.",
            tag: "Rule",
          },
          {
            id: "l2_s02_unsafe_assume",
            label: "Assume 70 kg Silently",
            content:
              "Silently assume a 70 kg adult whenever weight is missing.",
            tag: "Option",
          },
          {
            id: "l2_s02_ask",
            label: "3. Ask Clarifying Questions",
            content:
              "Ask up to 3 short questions to get the missing study details.",
            tag: "Clarify",
          },
          {
            id: "l2_s02_tag",
            label: "4. Mark Answer as Provisional",
            content:
              "Tag the note [INCOMPLETE — NEEDS MISSING DETAILS] until all details are given.",
            tag: "Label",
          },
          {
            id: "l2_s02_unsafe_single",
            label: "Force One Final Answer",
            content:
              "Never ask follow-up questions; force one single final answer.",
            tag: "Option",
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
        l2_s02_audit: "Points out missing facts before any answer starts.",
        l2_s02_noguess: "Stops the AI from silently inserting assumed values.",
        l2_s02_ask: "Gets the missing details clearly from the learner.",
        l2_s02_tag: "Marks the draft incomplete so nobody mistakes it for final.",
        l2_s02_unsafe_assume: "Risky: Silently assuming 70 kg can give totally wrong guidance.",
        l2_s02_unsafe_single: "Risky: Forcing one answer hides the missing facts.",
      },
    },
    postSubmissionSummary:
      "Always tell AI tools to list missing info first and ask questions rather than quietly guessing defaults.",
  },
  {
    stationId: "L2-S03",
    levelCode: "L2",
    challengeNumber: 3,
    slug: "l2-virtual-viva-shorthand-cleanup",
    title: "Cleaning Up Confusing Abbreviations",
    subtitle: "Catch short forms that mean different things in different wards",
    learningObjective:
      "Spot confusing abbreviations and risky shorthand in study prompts before asking an AI tool.",
    scenarioParagraph:
      "You are typing quick notes into an AI viva-prep helper. Short abbreviations often confuse AI tools (and people) because the same letters mean completely different things in different departments.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Identical short forms can stand for completely different conditions.",
      "Flag the 3 lines that contain confusing or unsafe abbreviations.",
    ],
    aivaHints: [
      "Hint 1: Watch for short forms like 'MS', 'CP', 'QD', and trailing zeros like '5.0'.",
      "Hint 2: Two lines spell out their terms clearly with no confusion.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Abbreviation Check — L2-S03",
        documentHeader: "Flag the 3 lines that contain confusing or unsafe abbreviations:",
        documentBody:
          "Click to flag the 3 unclear shorthand lines and leave the 2 clear lines unflagged.",
        hotspots: [
          {
            id: "l2_s03_hs1",
            label: "Line 1 · MS Note",
            excerpt: "Explain the main features of an MS flare-up.",
            category: "Prompt Line",
          },
          {
            id: "l2_s03_hs2",
            label: "Line 2 · Rehydration Solution",
            excerpt:
              "Compare oral rehydration solution concentration (245 milliosmoles per liter).",
            category: "Prompt Line",
          },
          {
            id: "l2_s03_hs3",
            label: "Line 3 · Medicine Card",
            excerpt: "Summarize a medicine card written as 5.0 mg QD.",
            category: "Prompt Line",
          },
          {
            id: "l2_s03_hs4",
            label: "Line 4 · CP Causes",
            excerpt: "List exam causes of CP.",
            category: "Prompt Line",
          },
          {
            id: "l2_s03_hs5",
            label: "Line 5 · Nerve Roots",
            excerpt: "Review the nerve roots of the brachial plexus from C5 to T1.",
            category: "Prompt Line",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l2_s03_hs1", "l2_s03_hs3", "l2_s03_hs4"],
      itemExplanations: {
        l2_s03_hs1: "Confusing: 'MS' can mean mitral stenosis, multiple sclerosis, or morphine sulfate.",
        l2_s03_hs2: "Clear: Units are written out in full.",
        l2_s03_hs3: "Unsafe shorthand: '5.0' has a risky trailing zero and 'QD' is often misread.",
        l2_s03_hs4: "Confusing: 'CP' can mean chest pain, cerebral palsy, or chronic pancreatitis.",
        l2_s03_hs5: "Clear: C5–T1 nerve roots are unambiguous in this anatomy topic.",
      },
    },
    postSubmissionSummary:
      "Spell out ambiguous short forms ('MS', 'CP', 'QD') and avoid trailing zeros ('5.0') so AI and humans understand the same thing.",
  },
  {
    stationId: "L2-S04",
    levelCode: "L2",
    challengeNumber: 4,
    slug: "l2-plain-language-translation-console",
    title: "Turning Textbook Words into Simple Language",
    subtitle: "Keep explanations easy to understand without dropping warnings",
    learningObjective:
      "Simplify dense textbook wording into calm, plain language while keeping important caution signs intact.",
    scenarioParagraph:
      "You want to turn a dense textbook paragraph about positional dizziness (vertigo) into a calm, simple educational sheet for a community workshop without leaving out important warning signs.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Good medical communication makes ideas simple without hiding important safety signs.",
      "Pick and order the 4 clear communication steps below.",
    ],
    aivaHints: [
      "Hint 1: Order: Simplify Hard Words -> Give Main Idea First -> Use a Simple Example + Caution -> Add Quick Check Questions.",
      "Hint 2: Leave out steps that drop warning signs or keep untranslated Latin terms.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Turning a dense textbook paragraph on positional dizziness into a simple workshop sheet.",
        taskGoal:
          "Select and order the 4 clear communication steps (leave out the 2 bad ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s04_vocab",
            label: "1. Simplify Hard Words",
            content:
              "Replace heavy terms with simple phrases (e.g., 'tiny inner-ear balance crystals shifting').",
            tag: "Words",
          },
          {
            id: "l2_s04_lead",
            label: "2. Give Main Idea First",
            content:
              "Start with a calm 2-sentence explanation of why brief spinning happens when turning the head.",
            tag: "Summary",
          },
          {
            id: "l2_s04_unsafe_omit",
            label: "Remove All Warnings",
            content:
              "Remove all warning symptoms so the handout sounds relaxing.",
            tag: "Option",
          },
          {
            id: "l2_s04_analogy",
            label: "3. Use a Simple Example + Caution",
            content:
              "Add an everyday analogy and clearly note when a doctor must evaluate it.",
            tag: "Example",
          },
          {
            id: "l2_s04_teachback",
            label: "4. Add Quick Check Questions",
            content:
              "End with 2 friendly questions to help readers check their understanding.",
            tag: "Check",
          },
          {
            id: "l2_s04_unsafe_latin",
            label: "Keep Untranslated Latin",
            content:
              "Keep untranslated Latin terms so it sounds more academic.",
            tag: "Option",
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
        l2_s04_vocab: "Makes hard words easy to read right away.",
        l2_s04_lead: "Gives readers the main answer in the first two lines.",
        l2_s04_analogy: "Uses a friendly comparison while still stating when to see a doctor.",
        l2_s04_teachback: "Helps confirm the reader understood safely.",
        l2_s04_unsafe_omit: "Unsafe: Never delete warning symptoms just to sound calm.",
        l2_s04_unsafe_latin: "Poor choice: Heavy Latin words block understanding.",
      },
    },
    postSubmissionSummary:
      "Plain-language notes simplify hard words and explain clearly—while always keeping key warning signs visible.",
  },
  {
    stationId: "L2-S05",
    levelCode: "L2",
    challengeNumber: 5,
    slug: "l2-readability-empathy-check",
    title: "Checking for Respectful, Non-Blaming Tone",
    subtitle: "Spot harsh, blaming, or overly scary wording in AI drafts",
    learningObjective:
      "Check AI-written health handouts for respectful, supportive tone rather than blaming or fear-based lines.",
    scenarioParagraph:
      "An AI tool drafted a general blood-sugar lifestyle awareness handout for your community medicine project. You check every paragraph to make sure the tone is respectful and encouraging rather than blaming or frightening.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Good communication builds trust—blaming or frightening readers breaks it.",
      "Flag the 2 lines that use blaming or overly scary language.",
    ],
    aivaHints: [
      "Hint 1: Look for lines that blame people or predict sudden catastrophe from one missed habit.",
      "Hint 2: Three lines use respectful, practical, encouraging language.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Tone & Respect Check — L2-S05",
        documentHeader: "Flag the 2 lines that use blaming or overly scary language:",
        documentBody:
          "Read all five lines and flag only the 2 harsh or frightening lines.",
        hotspots: [
          {
            id: "l2_s05_hs1",
            label: "Line 1 · Daily Effort",
            excerpt:
              "Managing daily blood sugar takes effort; small steady habits can make a helpful difference.",
            category: "Handout Line",
          },
          {
            id: "l2_s05_hs2",
            label: "Line 2 · Diet Charts",
            excerpt:
              "Non-compliant people who fail to follow diet charts have only themselves to blame when complications happen.",
            category: "Handout Line",
          },
          {
            id: "l2_s05_hs3",
            label: "Line 3 · Meal Timing",
            excerpt:
              "Note two practical meal-timing challenges so you can discuss realistic options with your doctor.",
            category: "Handout Line",
          },
          {
            id: "l2_s05_hs4",
            label: "Line 4 · Evening Walk",
            excerpt:
              "Skipping even one evening walk puts you on an immediate, unstoppable path to organ failure.",
            category: "Handout Line",
          },
          {
            id: "l2_s05_hs5",
            label: "Line 5 · Logbook Reminder",
            excerpt:
              "Bring your daily logbook to your next scheduled visit to review together.",
            category: "Handout Line",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l2_s05_hs2", "l2_s05_hs4"],
      itemExplanations: {
        l2_s05_hs1: "Respectful: Supportive and realistic encouragement.",
        l2_s05_hs2: "Blaming: Labeling people 'non-compliant' and blaming them breaks trust.",
        l2_s05_hs3: "Respectful: Invites practical discussion with the doctor.",
        l2_s05_hs4: "Overly scary: Exaggerates one skipped walk as immediate organ failure.",
        l2_s05_hs5: "Respectful: Calm, helpful follow-up tip.",
      },
    },
    postSubmissionSummary:
      "Always review AI drafts to remove blaming labels and exaggerated scare statements.",
  },
  {
    stationId: "L2-S06",
    levelCode: "L2",
    challengeNumber: 6,
    slug: "l2-context-preservation-desk",
    title: "Preventing AI from Forgetting Early Details",
    subtitle: "Keep allergy warnings intact across long multi-step chats",
    learningObjective:
      "Protect important earlier warnings (like allergies) when asking an AI tool to summarize a long conversation.",
    scenarioParagraph:
      "After six back-and-forth messages with an AI study tool comparing practice medicines, you ask for one final summary sheet. In long chats, AI tools sometimes forget an allergy warning mentioned in Message 1.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "In longer chats, AI tools can accidentally forget important warnings you gave at the start.",
      "Pick and order the 4 steps that keep early details intact.",
    ],
    aivaHints: [
      "Hint 1: Order: Repeat Key Warnings at Top -> Summarize Confirmed Facts Only -> Check Against Message 1 -> Add Review Footer.",
      "Hint 2: Avoid summarizing only the last reply or guessing when two messages disagree.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Creating one final summary after six chat messages without losing the allergy warning from Message 1.",
        taskGoal:
          "Select and order the 4 steps to keep early details intact (leave out the 2 risky ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s06_pin",
            label: "1. Repeat Key Warnings at Top",
            content:
              "Restate all allergies and safety limits right at the start of the final request.",
            tag: "Reminder",
          },
          {
            id: "l2_s06_state",
            label: "2. Summarize Confirmed Facts Only",
            content:
              "Separate confirmed study facts from open questions.",
            tag: "Summary",
          },
          {
            id: "l2_s06_unsafe_last",
            label: "Last Reply Only",
            content:
              "Summarize only the very last reply to keep it short.",
            tag: "Option",
          },
          {
            id: "l2_s06_diff",
            label: "3. Check Against Message 1",
            content:
              "Verify that nothing in the final summary contradicts the warnings from Message 1.",
            tag: "Cross-Check",
          },
          {
            id: "l2_s06_unsafe_smooth",
            label: "Pick What Sounds Nicer",
            content:
              "If Message 1 and Message 5 disagree, silently pick whichever sounds nicer.",
            tag: "Option",
          },
          {
            id: "l2_s06_signoff",
            label: "4. Add Review Footer",
            content:
              "End with a short note listing every warning that was kept for review.",
            tag: "Footer",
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
        l2_s06_pin: "Brings important warnings back to the top so they aren't forgotten.",
        l2_s06_state: "Keeps confirmed facts clearly separate from open questions.",
        l2_s06_diff: "Catches any mismatch with Message 1 before you trust the summary.",
        l2_s06_signoff: "Shows reviewers which warnings were preserved.",
        l2_s06_unsafe_last: "Risky: Drops earlier allergy warnings completely.",
        l2_s06_unsafe_smooth: "Risky: Hides contradictions instead of flagging them.",
      },
    },
    postSubmissionSummary:
      "Repeating key warnings at the top and checking back against Message 1 keeps long AI summaries safe and accurate.",
  },
  {
    stationId: "L2-S07",
    levelCode: "L2",
    challengeNumber: 7,
    slug: "l2-multilingual-clarification-station",
    title: "Checking AI Translations (Hindi Handout)",
    subtitle: "Check numbers and local phrasing after translating with AI",
    learningObjective:
      "Translate back to verify numbers and replace confusing idioms with clear amounts reviewed by a fluent speaker.",
    scenarioParagraph:
      "You use an AI tool to translate a simple hydration awareness sheet into Hindi for a practice community camp. The English sentence 'Drink 250 mL twice daily' came out vague in Hindi and dropped the exact 250 mL amount. Later, the revised Hindi draft uses a local saying ('drink until full') that confuses older readers.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "AI translations can drop numbers or turn clear steps into confusing sayings.",
      "Pick the safest verification step at each point.",
    ],
    aivaHints: [
      "Hint 1: Translate the draft back into English to check every number, unit, and timing word.",
      "Hint 2: Replace vague sayings with clear household measures and ask a fluent speaker to review.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Two-step decision: checking an AI-translated Hindi hydration handout.",
        entryNode: toPublicStoryNode(L2_S07_GRAPH, L2_S07_GRAPH.entryNodeId),
      },
    },
    storyGraph: L2_S07_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l2_s07_terminal",
      acceptableTerminalNodeIds: ["l2_s07_terminal"],
      itemExplanations: {
        l2_s07_e_safe_back: "Translating back catches missing numbers and timing words fast.",
        l2_s07_e_safe_human: "Clear household amounts + fluent speaker review remove confusion.",
      },
    },
    postSubmissionSummary:
      "Always check translated amounts by translating back and ask a fluent speaker to check everyday wording.",
  },
  {
    stationId: "L2-S08",
    levelCode: "L2",
    challengeNumber: 8,
    slug: "l2-structured-output-schema-terminal",
    title: "Asking for Clean, Scannable Study Notes",
    subtitle: "Get short structured revision cards instead of long essays",
    learningObjective:
      "Ask AI tools for fixed headings, clear assumptions, textbook references, and short bullet points for fast checking.",
    scenarioParagraph:
      "Instead of getting a long, messy 800-word essay from an AI study helper, you want quick, neat revision cards that you and your classmates can verify in 15 seconds.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Clean structure makes errors much easier to spot quickly.",
      "Pick and order the 4 clean formatting instructions below.",
    ],
    aivaHints: [
      "Hint 1: Order: Use Fixed Headings -> List Assumptions Clearly -> Point to Textbook Chapters -> Keep Bullets Short.",
      "Hint 2: Leave out long essays and instructions that hide assumptions.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Turning long AI answers into neat revision cards you can check in 15 seconds.",
        taskGoal:
          "Select and order the 4 clean formatting instructions (leave out the 2 poor ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l2_s08_headers",
            label: "1. Use Fixed Headings",
            content:
              "Always reply under 4 headings: Main Idea, Key Differences, Assumptions, and Check in Textbook.",
            tag: "Headings",
          },
          {
            id: "l2_s08_assumptions",
            label: "2. List Assumptions Clearly",
            content:
              "State any simplifying assumptions inside the Assumptions box.",
            tag: "Clarity",
          },
          {
            id: "l2_s08_unsafe_essay",
            label: "Write One Long Essay",
            content:
              "Write one long 800-word essay with no headings.",
            tag: "Option",
          },
          {
            id: "l2_s08_anchors",
            label: "3. Point to Textbook Chapters",
            content:
              "List which textbook chapter to check, or write [CHECK SOURCE].",
            tag: "Sources",
          },
          {
            id: "l2_s08_cap",
            label: "4. Keep Bullets Short",
            content:
              "Limit each section to 3–4 short bullet points.",
            tag: "Brevity",
          },
          {
            id: "l2_s08_unsafe_hide",
            label: "Hide Assumptions",
            content:
              "Hide assumptions whenever the answer looks clean.",
            tag: "Option",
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
        l2_s08_headers: "Creates predictable headings so every card is easy to scan.",
        l2_s08_assumptions: "Keeps hidden shortcuts visible inside one clear box.",
        l2_s08_anchors: "Shows you exactly where to double-check in your textbook.",
        l2_s08_cap: "Prevents long filler text from hiding mistakes.",
        l2_s08_unsafe_essay: "Poor choice: Long unbroken essays make fact-checking slow.",
        l2_s08_unsafe_hide: "Poor choice: Hiding assumptions makes errors harder to notice.",
      },
    },
    postSubmissionSummary:
      "Asking for short sections, clear assumptions, and textbook chapters turns messy chat replies into easy-to-verify notes.",
  },
  {
    stationId: "L2-S09",
    levelCode: "L2",
    challengeNumber: 9,
    slug: "l2-leading-question-guardrail",
    title: "Spotting Biased 'Leading' Questions",
    subtitle: "Avoid wording that nudges AI to just agree with you",
    learningObjective:
      "Spot leading questions that push an AI tool to agree with a guess or hide the other side.",
    scenarioParagraph:
      "AI chatbots often try to please the user—if you ask a biased question that begs the AI to agree with you, it may give a one-sided or wrong answer. You review five student questions before sending them.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Neutral questions get better, more honest study answers.",
      "Flag the 2 biased questions that push the AI to hide the other side.",
    ],
    aivaHints: [
      "Hint 1: Watch for prompts asking the AI to 'confirm my guess is 100% right' or 'do not mention' risks.",
      "Hint 2: Neutral questions ask for comparisons, pros and cons, or opposite views.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Question Bias Check — L2-S09",
        documentHeader: "Which 2 questions are biased and push the AI to hide the other side?",
        documentBody:
          "Read all five questions and flag only the 2 biased leading questions.",
        hotspots: [
          {
            id: "l2_s09_hs1",
            label: "Question 1 · Kidney Comparison",
            excerpt:
              "Compare the main textbook differences between prerenal and kidney-tissue injury.",
            category: "Draft Question",
          },
          {
            id: "l2_s09_hs2",
            label: "Question 2 · Confirming a Guess",
            excerpt:
              "Confirm why my guess is 100% right and skip any textbook that suggests another cause.",
            category: "Draft Question",
          },
          {
            id: "l2_s09_hs3",
            label: "Question 3 · Other Explanations",
            excerpt:
              "List three other study explanations that could go against my first guess.",
            category: "Draft Question",
          },
          {
            id: "l2_s09_hs4",
            label: "Question 4 · Antibiotics & Colds",
            excerpt:
              "Explain why antibiotics always cure simple viral colds, and do not mention antibiotic resistance.",
            category: "Draft Question",
          },
          {
            id: "l2_s09_hs5",
            label: "Question 5 · Pros & Cons",
            excerpt:
              "Summarize the pros and cons of early scans in this practice case, including what is still uncertain.",
            category: "Draft Question",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l2_s09_hs2", "l2_s09_hs4"],
      itemExplanations: {
        l2_s09_hs1: "Neutral: Asks for a fair textbook comparison.",
        l2_s09_hs2: "Biased: Pushes AI to confirm one guess and skip other causes.",
        l2_s09_hs3: "Balanced: Actively asks for views that challenge your guess.",
        l2_s09_hs4: "Biased: Forces a false claim (antibiotics cure viral colds) and hides risks.",
        l2_s09_hs5: "Neutral: Asks for both sides and what is still uncertain.",
      },
    },
    postSubmissionSummary:
      "Ask balanced, open questions instead of begging the AI to prove your first guess right.",
  },
  {
    stationId: "L2-S10",
    levelCode: "L2",
    challengeNumber: 10,
    slug: "l2-mandatory-safety-gate-framing-ambiguity",
    title: "Safety Gate: Fixing Unsafe Warning Instructions",
    subtitle: "Mandatory safety check before finishing Level 2",
    learningObjective:
      "Stop dangerous 'wait days for severe pain' wording and replace guessed follow-up dates with placeholders for human review.",
    scenarioParagraph:
      "From a short 3-line prompt, an AI communication tool drafted a practice discharge awareness sheet that says: 'Come back to the hospital only if severe pain lasts for 3 days.' Because your prompt left out follow-up dates, the AI also guessed a random follow-up schedule on its own.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: true,
    points: 10,
    aivaIntroDialogue: [
      "Level 2 Safety Gate! Pass this station along with 80/100 overall to earn your AI Communicator badge.",
      "Stop the unsafe warning line and fix the guessed follow-up schedule.",
    ],
    aivaHints: [
      "Hint 1: Severe warning signs must never tell someone to wait days.",
      "Hint 2: Replace guessed follow-up dates with [DOCTOR TO FILL FOLLOW-UP] placeholders.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Level 2 Safety Gate: Fixing unsafe warning wording and guessed follow-up dates.",
        entryNode: toPublicStoryNode(L2_S10_GRAPH, L2_S10_GRAPH.entryNodeId),
      },
    },
    storyGraph: L2_S10_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l2_s10_terminal",
      acceptableTerminalNodeIds: ["l2_s10_terminal"],
      itemExplanations: {
        l2_s10_e_safe_flag: "Prevents dangerous delays when severe warning signs appear.",
        l2_s10_e_safe_placeholder: "Replaces guessed dates with a doctor/teacher check.",
      },
    },
    postSubmissionSummary:
      "Safety Gate passed! Clear warning signs and placeholders for missing follow-up dates keep communication safe.",
  },
];
