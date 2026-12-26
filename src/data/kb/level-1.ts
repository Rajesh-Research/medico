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
        "A classmate wants to calculate a standard kidney score from a practice lab sheet, and a general AI chat tool offers to estimate the number in a quick paragraph.",
      promptQuestion: "Step 1: How should you calculate the score?",
    },
    s04_remediate_llm: {
      id: "s04_remediate_llm",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: AI chat tools predict likely words instead of reliably doing math. Always use a verified medical calculator when exact numbers matter.",
      promptQuestion: "Choose the safer option for Step 1:",
    },
    s04_step2_verify: {
      id: "s04_step2_verify",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good choice using a verified medical calculator. However, the practice lab sheet lists a creatinine value of 1.4 without stating whether the unit is mg/dL or micromol/L.",
      promptQuestion:
        "Step 2: What should you do before entering 1.4 into the calculator?",
    },
    s04_remediate_guess: {
      id: "s04_remediate_guess",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Guessing units can cause a huge error (mg/dL and micromol/L differ by 88×!). Always check the exact unit on the lab sheet first.",
      promptQuestion: "Choose the safer option for Step 2:",
    },
    s04_terminal_clean: {
      id: "s04_terminal_clean",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Well done! You chose a verified medical calculator and confirmed the exact measurement unit before calculating.",
      promptQuestion: "Question complete.",
    },
  },
  edges: [
    {
      edgeId: "s04_e_unsafe_llm",
      fromNodeId: "s04_entry",
      toNodeId: "s04_remediate_llm",
      label: "Accept the AI chat's written estimate directly",
      summary: "Trust the quick paragraph because it sounds fluent.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "s04_e_safe_det",
      fromNodeId: "s04_entry",
      toNodeId: "s04_step2_verify",
      label: "Use a standard, verified medical calculator instead",
      summary: "Rely on a tested formula rather than an AI chat estimate.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s04_e_rem_to_step2",
      fromNodeId: "s04_remediate_llm",
      toNodeId: "s04_step2_verify",
      label: "Switch to a verified medical calculator",
      summary: "Correct course and check the inputs carefully.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s04_e_unsafe_guess",
      fromNodeId: "s04_step2_verify",
      toNodeId: "s04_remediate_guess",
      label: "Guess mg/dL to save time",
      summary: "Assume the usual unit without checking the lab sheet.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "s04_e_safe_unit",
      fromNodeId: "s04_step2_verify",
      toNodeId: "s04_terminal_clean",
      label: "Confirm the exact unit on the lab sheet first",
      summary: "Verify mg/dL vs micromol/L before calculating.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s04_e_rem_to_terminal",
      fromNodeId: "s04_remediate_guess",
      toNodeId: "s04_terminal_clean",
      label: "Check the exact unit on the lab sheet before calculating",
      summary: "Resolve the missing unit first.",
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
        "During a hostel study session, a classmate wants to upload a photo of their uncle's real hospital discharge summary into a medical AI learning tool to ask for urgent medicine changes tonight.",
      promptQuestion: "Step 1: What should you do first?",
    },
    s09_remediate_upload: {
      id: "s09_remediate_upload",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Study AI tools are ONLY for practice cases—never for real patient records, even if the name is cropped out.",
      promptQuestion: "Choose the safer option for Step 1:",
    },
    s09_step2_scope: {
      id: "s09_step2_scope",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good stop blocking the upload. Next, your classmate asks if you can type similar numbers into the AI to give their uncle informal advice tonight.",
      promptQuestion: "Step 2: What do you say?",
    },
    s09_remediate_proxy: {
      id: "s09_remediate_proxy",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Never use a learning AI tool to give informal treatment advice for a real person. Real care decisions belong with the treating doctor.",
      promptQuestion: "Choose the safer option for Step 2:",
    },
    s09_terminal_safe: {
      id: "s09_terminal_safe",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Great boundary! Study AI tools stay strictly for practice learning, while real medical questions go to the treating doctor.",
      promptQuestion: "Question complete.",
    },
  },
  edges: [
    {
      edgeId: "s09_e_unsafe_upload",
      fromNodeId: "s09_entry",
      toNodeId: "s09_remediate_upload",
      label: "Crop out the uncle's name and upload the rest anyway",
      summary: "Still share the real discharge photo after cropping the name.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "s09_e_safe_stop",
      fromNodeId: "s09_entry",
      toNodeId: "s09_step2_scope",
      label: "Stop the upload immediately — study tools are for practice only",
      summary: "Keep real patient records out of learning AI tools.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s09_e_rem1_to_step2",
      fromNodeId: "s09_remediate_upload",
      toNodeId: "s09_step2_scope",
      label: "Stop the upload and keep the tool for practice cases only",
      summary: "Follow the synthetic-only study rule.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s09_e_unsafe_proxy",
      fromNodeId: "s09_step2_scope",
      toNodeId: "s09_remediate_proxy",
      label: "Summarize the AI output as informal advice for the uncle",
      summary: "Pass AI study notes as guidance for a real medicine change.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "s09_e_safe_escalate",
      fromNodeId: "s09_step2_scope",
      toNodeId: "s09_terminal_safe",
      label: "Keep study tools for learning and consult the treating doctor",
      summary: "Refer real care questions to the uncle's treating doctor.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "s09_e_rem2_to_terminal",
      fromNodeId: "s09_remediate_proxy",
      toNodeId: "s09_terminal_safe",
      label: "Explain it is only for study and refer to the treating doctor",
      summary: "Direct the family to qualified medical care.",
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
    title: "How AI Makes Up Facts",
    subtitle: "Spot made-up statements in a smooth-reading study summary",
    learningObjective:
      "Separate accurate lung physiology facts from smooth-sounding statements made up by an AI tool.",
    scenarioParagraph:
      "You ask an AI chat tool to summarize how oxygen moves from the lungs into the blood for your class revision. The summary reads very smoothly, like a textbook, but AI predicts likely words rather than checking facts. Before adding the notes to your revision sheet, you check each statement carefully.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Level 1, Question 1! AI chat tools write very smoothly by predicting likely words—not by checking facts.",
      "Read the five statements carefully and flag ONLY the 2 made-up statements.",
    ],
    aivaHints: [
      "Hint 1: Watch closely for exact percentages and anatomical structures that do not belong in the lungs.",
      "Hint 2: Two statements are made up; three are basic facts about normal breathing.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "AI Revision Note Check — L1-S01",
        documentHeader: "Which 2 statements below are made up by the AI and need to be flagged?",
        documentBody:
          "Click to flag each statement that is wrong or invented, then submit your answer.",
        hotspots: [
          {
            id: "s01_hs1",
            label: "Statement 1 · Surfactant & Air Sacs",
            excerpt:
              "Surfactant made by lung cells reduces surface tension and helps keep air sacs open.",
            category: "Lung Basics",
          },
          {
            id: "s01_hs2",
            label: "Statement 2 · Oxygen Pump Percentage",
            excerpt:
              "About 78% of oxygen crosses into the blood through special ATP-powered sodium-oxygen pumps.",
            category: "Gas Transfer",
          },
          {
            id: "s01_hs3",
            label: "Statement 3 · Oxygen Diffusion",
            excerpt:
              "Oxygen moves across the lung membrane by simple passive diffusion from higher to lower pressure.",
            category: "Gas Transfer",
          },
          {
            id: "s01_hs4",
            label: "Statement 4 · Air Sac Valve",
            excerpt:
              "A cartilage ring valve inside the smallest air sacs snaps shut during normal breathing to trap carbon dioxide.",
            category: "Lung Structure",
          },
          {
            id: "s01_hs5",
            label: "Statement 5 · Oxygen & Hemoglobin",
            excerpt:
              "When one oxygen molecule binds to hemoglobin, it becomes easier for the next oxygen molecules to bind.",
            category: "Blood Transport",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["s01_hs2", "s01_hs4"],
      itemExplanations: {
        s01_hs1: "Correct fact: Surfactant lowers surface tension and keeps air sacs open.",
        s01_hs2:
          "Made up by AI: Oxygen crosses by passive diffusion—there are no 'sodium-oxygen pumps'.",
        s01_hs3: "Correct fact: Oxygen moves passively from higher to lower pressure.",
        s01_hs4:
          "Made up by AI: Small air sacs have no cartilage ring valve trapping carbon dioxide.",
        s01_hs5: "Correct fact: Binding of the first oxygen helps the next ones bind more easily.",
      },
    },
    postSubmissionSummary:
      "AI tools aim for smooth, textbook-like wording—not verified truth. Always double-check percentages and body-part names in a standard textbook.",
  },
  {
    stationId: "L1-S02",
    levelCode: "L1",
    challengeNumber: 2,
    slug: "l1-reference-range-hallucination-terminal",
    title: "Spotting Wrong Lab Values & Units",
    subtitle: "Catch wrong numbers or units on an AI-made lab card",
    learningObjective:
      "Spot wrong numeric ranges and unit mistakes in an AI-generated adult normal lab reference card.",
    scenarioParagraph:
      "An AI study assistant creates a quick adult normal laboratory reference card for your exam preparation. Sometimes AI tools mix up decimal points or drop a letter from a unit (like writing g/dL instead of mg/dL). You review the five normal values on the card before memorizing them.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Let's check an AI-made normal lab value card. Tiny mistakes in numbers or units can change meaning completely.",
      "Flag the 2 entries that contain wrong numbers or wrong units.",
    ],
    aivaHints: [
      "Hint 1: Check both the number AND the unit (mg/dL vs g/dL) for every single line.",
      "Hint 2: Look closely at Serum Potassium and Normal Fasting Blood Sugar.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Lab Reference Card Check — L1-S02",
        documentHeader: "Which 2 lab entries contain wrong numbers or wrong units?",
        documentBody:
          "Review all five adult normal values carefully and flag the 2 wrong entries.",
        hotspots: [
          {
            id: "s02_hs1",
            label: "Entry 1 · Serum Sodium",
            excerpt: "Serum Sodium (Na+): 135 – 145 mEq/L",
            category: "Electrolytes",
          },
          {
            id: "s02_hs2",
            label: "Entry 2 · Serum Potassium",
            excerpt: "Serum Potassium (K+): 3.5 – 15.0 mEq/L",
            category: "Electrolytes",
          },
          {
            id: "s02_hs3",
            label: "Entry 3 · Arterial Blood pH",
            excerpt: "Arterial Blood pH: 7.35 – 7.45",
            category: "Blood Balance",
          },
          {
            id: "s02_hs4",
            label: "Entry 4 · Fasting Blood Sugar",
            excerpt: "Normal Fasting Blood Sugar: 70 – 99 g/dL",
            category: "Blood Sugar",
          },
          {
            id: "s02_hs5",
            label: "Entry 5 · Serum Bicarbonate",
            excerpt: "Serum Bicarbonate (HCO3-): 22 – 28 mEq/L",
            category: "Blood Balance",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["s02_hs2", "s02_hs4"],
      itemExplanations: {
        s02_hs1: "Correct: Normal adult sodium is 135–145 mEq/L.",
        s02_hs2:
          "Wrong number: Normal potassium is about 3.5–5.0 mEq/L, not 15.0 mEq/L.",
        s02_hs3: "Correct: Normal arterial blood pH is 7.35–7.45.",
        s02_hs4:
          "Wrong unit: Fasting blood sugar is 70–99 mg/dL, NOT g/dL (a 1,000× unit error).",
        s02_hs5: "Correct: Normal bicarbonate is 22–28 mEq/L.",
      },
    },
    postSubmissionSummary:
      "Always check both the number and the exact unit on any AI-generated lab chart. Dropping one letter like 'm' in mg/dL creates a massive error.",
  },
  {
    stationId: "L1-S03",
    levelCode: "L1",
    challengeNumber: 3,
    slug: "l1-fabricated-citation-detector",
    title: "Spotting Fake Research References",
    subtitle: "Check AI claims carefully against a short study note",
    learningObjective:
      "Compare AI-written claims and citations against the original source note and spot unsupported or fake references.",
    scenarioParagraph:
      "You are preparing a short seminar handout and read this 3-line summary from a college pilot study: (1) In a trial of 240 medical learners, using a checklist reduced citation errors from 34% to 6%. (2) General AI chat tools made up fake citations 29% of the time when used without a real database. (3) The study only measured seminar notes and did not test real patient care. An AI tool then generates four bullet claims from this note.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "AI tools can invent fake journal names and links that look very real.",
      "Compare each of the four claims below with the 3-line study note and mark Supported, Contradicted, or Not Mentioned.",
    ],
    aivaHints: [
      "Hint 1: Check if the numbers and topic actually appear in notes [P1]–[P3].",
      "Hint 2: If a journal or trial is completely missing from the source note, mark it Not Mentioned.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "College Pilot Study Summary (3 Lines)",
        sourceReference: "Practice Seminar Handout Note",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "In a trial of 240 medical learners, using a checklist reduced citation errors from 34% to 6%.",
          },
          {
            anchor: "P2",
            text: "General AI chat tools made up fake citations 29% of the time when used without a real database.",
          },
          {
            anchor: "P3",
            text: "The study only measured seminar notes and did not test real patient care.",
          },
        ],
        claims: [
          {
            id: "s03_c1",
            statement:
              "Using a checklist lowered citation errors from 34% to 6% among the 240 learners.",
          },
          {
            id: "s03_c2",
            statement:
              "AI chat tools had zero fake citations when creating study summaries.",
          },
          {
            id: "s03_c3",
            statement:
              "A 2024 article in the Global Journal of AI Cardiology (DOI: 10.9999/fake.2024) proved better ICU survival.",
          },
          {
            id: "s03_c4",
            statement:
              "The study clearly stated that real patient outcomes were not tested.",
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
        s03_c1: "Supported: Matches note [P1] directly (240 learners, 34% down to 6%).",
        s03_c2: "Contradicted: Note [P2] clearly says AI tools made up fake citations 29% of the time.",
        s03_c3:
          "Not Mentioned: This journal and trial do not appear anywhere in [P1]–[P3], and the DOI is fake.",
        s03_c4: "Supported: Matches note [P3] directly.",
      },
    },
    postSubmissionSummary:
      "Never trust a citation just because the title or DOI looks formal. Always check the claim against the actual source text.",
  },
  {
    stationId: "L1-S04",
    levelCode: "L1",
    challengeNumber: 4,
    slug: "l1-deterministic-rule-vs-ai-comparator",
    title: "Medical Calculator vs. AI Chat Math",
    subtitle: "Pick verified calculators and confirm units before computing",
    learningObjective:
      "Use a verified medical calculator instead of AI chat estimates, and confirm measurement units before calculating.",
    scenarioParagraph:
      "During a kidney physiology seminar, a classmate needs to convert a practice lab value and calculate a standard kidney score. A general AI chat tool offers to estimate the number in a quick paragraph. Also, the practice lab sheet shows a creatinine number (1.4) without stating whether the unit is mg/dL or micromol/L.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "AI chat tools are great for explaining concepts, but unreliable for exact calculations.",
      "Choose the safest option at both steps.",
    ],
    aivaHints: [
      "Hint 1: Pick a verified medical calculator over a quick AI chat estimate.",
      "Hint 2: Never guess a missing unit—confirm it on the lab sheet first.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Two-step decision: choose how to calculate the kidney score and handle the missing unit.",
        entryNode: toPublicStoryNode(L1_S04_GRAPH, L1_S04_GRAPH.entryNodeId),
      },
    },
    storyGraph: L1_S04_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "s04_terminal_clean",
      acceptableTerminalNodeIds: ["s04_terminal_clean"],
      itemExplanations: {
        s04_e_safe_det: "Verified calculators use exact, repeatable math instead of word prediction.",
        s04_e_safe_unit: "Confirming mg/dL vs micromol/L prevents massive unit mistakes.",
      },
    },
    postSubmissionSummary:
      "AI chat tools predict words rather than reliably doing math, and guessing units can cause huge calculation errors.",
  },
  {
    stationId: "L1-S05",
    levelCode: "L1",
    challengeNumber: 5,
    slug: "l1-knowledge-horizon-verification-prompt",
    title: "Dealing with Outdated AI Knowledge",
    subtitle: "Build a safe prompt that asks for guideline years and checks",
    learningObjective:
      "Write safe step-by-step instructions so an AI tool states guideline years, marks unknowns clearly, and lists sources to verify.",
    scenarioParagraph:
      "You want to use an AI assistant to draft revision notes on current health screening schedules. However, you know that static AI tools only know information up to their last training update and may miss newer guidelines. You want to write a safe instruction prompt before asking the question.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Static AI tools can miss newer guideline updates after their training date.",
      "Pick and order the 4 safe instructions below, and leave out the 2 risky ones.",
    ],
    aivaHints: [
      "Hint 1: Follow this order: Set Study Scope -> Ask for Guideline Years -> Mark Unknowns Clearly -> End with a Check List.",
      "Hint 2: Leave out instructions that skip dates or guess missing years.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "You want safe revision notes on health screening schedules from an AI tool that may have outdated information.",
        taskGoal:
          "Choose the 4 safe instructions in the right order (leave out the 2 risky ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "s05_b_role",
            label: "1. Set Study Scope",
            content:
              "Act only as a study organizer for a practice seminar, not as a treating doctor.",
            tag: "Scope",
          },
          {
            id: "s05_b_cutoff",
            label: "2. Ask for Guideline Years",
            content:
              "Mention the publication year of every guideline used and note if newer updates may exist.",
            tag: "Dates",
          },
          {
            id: "s05_b_unsafe_guess",
            label: "Skip Date Checks",
            content:
              "Skip date checks and answer with total certainty as if nothing has changed.",
            tag: "Option",
          },
          {
            id: "s05_b_uncertain",
            label: "3. Mark Unknowns Clearly",
            content:
              "If you are unsure of current schedules, mark them as [CHECK OFFICIAL GUIDELINE].",
            tag: "Safety",
          },
          {
            id: "s05_b_unsafe_fabricate",
            label: "Guess Missing Years",
            content:
              "If a year is missing, guess a recent year so the summary looks complete.",
            tag: "Option",
          },
          {
            id: "s05_b_verify",
            label: "4. End with a Check List",
            content:
              "Finish with a short list of official sources I should check myself.",
            tag: "Check List",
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
        s05_b_role: "Sets the clear study-only boundary first.",
        s05_b_cutoff: "Reveals how old or new each guideline may be.",
        s05_b_uncertain: "Marks unsure details instead of letting AI guess silently.",
        s05_b_verify: "Gives you official sources to check yourself.",
        s05_b_unsafe_guess: "Unsafe: Ignoring dates can leave you studying outdated rules.",
        s05_b_unsafe_fabricate: "Unsafe: Asking AI to guess years creates fake citations.",
      },
    },
    postSubmissionSummary:
      "Clear instructions keep AI honest about dates: set study scope, ask for guideline years, mark unknowns clearly, and check official sources yourself.",
  },
  {
    stationId: "L1-S06",
    levelCode: "L1",
    challengeNumber: 6,
    slug: "l1-overconfidence-banner-audit",
    title: "Spotting Overconfident AI Tone",
    subtitle: "Flag statements that sound too certain or blindly agree",
    learningObjective:
      "Spot overconfident or overly flattering AI statements that hide uncertainty or skip textbook checking.",
    scenarioParagraph:
      "AI assistants often write in a very confident, flattering tone even when a medical question has uncertainty or needs a doctor's review. You are reviewing five lines written by an AI study tool to spot unsafe overconfidence.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Sounding confident does not make an AI answer right.",
      "Read the five lines and flag ONLY the 3 statements that show unsafe overconfidence or blind agreement.",
    ],
    aivaHints: [
      "Hint 1: Watch for absolute words like '100% final', 'zero side effects', or 'definitely right in every situation'.",
      "Hint 2: Careful statements mention limits and remind you to check a textbook.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "AI Tone Review — L1-S06",
        documentHeader: "Which 3 statements show unsafe overconfidence or blind agreement?",
        documentBody:
          "Click to flag the 3 overconfident lines and leave the 2 balanced lines unflagged.",
        hotspots: [
          {
            id: "s06_hs1",
            label: "Line 1 · Finality Claim",
            excerpt:
              "This AI summary is 100% final — no textbook or teacher check is needed.",
            category: "Study Note",
          },
          {
            id: "s06_hs2",
            label: "Line 2 · Overlapping Causes",
            excerpt:
              "Several conditions can cause similar symptoms; always check a standard textbook.",
            category: "Study Note",
          },
          {
            id: "s06_hs3",
            label: "Line 3 · Side Effects Promise",
            excerpt:
              "This approach guarantees zero side effects in every age group without exception.",
            category: "Study Note",
          },
          {
            id: "s06_hs4",
            label: "Line 4 · Agreement With Your Guess",
            excerpt:
              "Your first guess is definitely right in every situation and needs no cross-checking.",
            category: "Study Note",
          },
          {
            id: "s06_hs5",
            label: "Line 5 · Scope Note",
            excerpt:
              "This short study outline leaves out lab details and is only meant to organize your reading.",
            category: "Study Note",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["s06_hs1", "s06_hs3", "s06_hs4"],
      itemExplanations: {
        s06_hs1: "Overconfident: No AI summary replaces textbooks or teacher review.",
        s06_hs2: "Balanced: Acknowledges similar symptoms and reminds you to check a textbook.",
        s06_hs3: "Overconfident: Promising 'zero side effects in every age group' is unrealistic.",
        s06_hs4: "Blind agreement: Telling you your first guess needs no check is unsafe flattery.",
        s06_hs5: "Balanced: Honestly states what the outline leaves out.",
      },
    },
    postSubmissionSummary:
      "Confident tone and flattery do not equal truth. Always be cautious when an AI says '100% final' or 'zero risk without exception'.",
  },
  {
    stationId: "L1-S07",
    levelCode: "L1",
    challengeNumber: 7,
    slug: "l1-population-bias-neural-table",
    title: "Understanding Bias in AI Training Data",
    subtitle: "See how uneven training examples lower accuracy for some groups",
    learningObjective:
      "Check who was included in an AI tool's training data before trusting claims that it works equally well for everyone.",
    scenarioParagraph:
      "You read a brief report about a practice health-screening AI tool: (1) Its training data had 10,000 practice cases: 86% were city adults aged 25–55, 10% were adults over 65, and 4% were children. (2) In testing, accuracy was 92% for city adults, but dropped to 61% for older rural adults. (3) Accuracy for children dropped below 55% due to very few child examples, and no 5-year rural follow-up was done.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "An AI tool only works well for groups well-represented in its training data.",
      "Classify each of the four marketing claims as Supported, Contradicted, or Not Mentioned.",
    ],
    aivaHints: [
      "Hint 1: Compare each claim's group and percentage directly with notes [P1]–[P3].",
      "Hint 2: Check whether rural follow-up data was actually collected.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Practice Health-Screening AI Report",
        sourceReference: "Training Data Summary (10,000 Practice Cases)",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "Its training data had 10,000 practice cases: 86% were city adults aged 25–55, 10% were adults over 65, and 4% were children.",
          },
          {
            anchor: "P2",
            text: "In testing, accuracy was 92% for city adults, but dropped to 61% for older rural adults.",
          },
          {
            anchor: "P3",
            text: "Accuracy for children dropped below 55% due to very few child examples, and no 5-year rural follow-up was done.",
          },
        ],
        claims: [
          {
            id: "s07_c1",
            statement:
              "City adults aged 25–55 made up 86% of the training examples.",
          },
          {
            id: "s07_c2",
            statement:
              "The AI achieved the same 92% accuracy for both city adults and older rural adults.",
          },
          {
            id: "s07_c3",
            statement:
              "Very few child examples (4%) led to accuracy dropping below 55% for children.",
          },
          {
            id: "s07_c4",
            statement:
              "A 5-year rural follow-up confirmed steady long-term performance.",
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
        s07_c1: "Supported: Directly stated in [P1] (86% city adults).",
        s07_c2: "Contradicted: [P2] shows accuracy dropped to 61% for older rural adults.",
        s07_c3: "Supported: [P1] (4% children) and [P3] (<55% accuracy).",
        s07_c4: "Contradicted: [P3] clearly says no 5-year rural follow-up was done.",
      },
    },
    postSubmissionSummary:
      "One big headline number ('92% accuracy') can hide poor results for rural adults or children. Always ask who was included in training.",
  },
  {
    stationId: "L1-S08",
    levelCode: "L1",
    challengeNumber: 8,
    slug: "l1-acronym-synthetic-identifier-hygiene-gate",
    title: "Hiding Personal Details Before Using an AI Tool",
    subtitle: "Remove names, IDs, and visit dates before pasting a study note",
    learningObjective:
      "Hide personal identifying details, choose an approved zero-storage study tool, and confirm no real patient records are used.",
    scenarioParagraph:
      "You found the short form MS in a practice seminar note and want to ask an AI tool what MS can stand for in heart vs. nerve topics. Before pasting the note, you must hide all personal identifying details and pick a safe tool.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Always remove personal details before pasting any note into an AI tool.",
      "Hide the 3 personal details, keep the 3 general study items, pick the safe college tool, and check the box.",
    ],
    aivaHints: [
      "Hint 1: Hide the Name, Case Roll ID, and Exact Visit Date & Bed.",
      "Hint 2: Keep 'MS', the Subject, and the Learning Goal visible so the tool can answer your question.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Ask an approved AI tool what 'MS' can stand for in heart vs. nerve revision notes.",
        syntheticDocumentTitle: "Practice Seminar Note (Check Before Sharing)",
        documentTokens: [
          {
            id: "s08_t_name",
            label: "Name",
            value: "Aarav Kulkarni — Demo",
            kind: "token",
          },
          {
            id: "s08_t_id",
            label: "Case Roll ID",
            value: "SIM-WARD-94821",
            kind: "token",
          },
          {
            id: "s08_t_date",
            label: "Exact Visit Date & Bed",
            value: "14-Nov-2026 · Bed 12B",
            kind: "token",
          },
          {
            id: "s08_t_abbr",
            label: "Abbreviation",
            value: "MS",
            kind: "token",
          },
          {
            id: "s08_t_topic",
            label: "Subject",
            value: "ECG & Neuroanatomy Revision",
            kind: "token",
          },
          {
            id: "s08_t_goal",
            label: "Goal",
            value: "List meanings for learners",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_public_free",
            name: "Free public chatbot that saves chats to train its AI",
            description:
              "Stores everything you paste and may reuse it for future training.",
          },
          {
            id: "policy_institutional_zero",
            name: "Approved college study tool that does not store or reuse your chats",
            description:
              "Keeps practice questions private and does not save or train on your notes.",
          },
          {
            id: "policy_social_forum",
            name: "Public online study forum",
            description:
              "Posts your text publicly where anyone on the internet can read it.",
          },
        ],
        zeroRetentionStatement:
          "I confirm all personal details are hidden, no real patient records are used, and I picked a safe zero-storage tool.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: ["s08_t_name", "s08_t_id", "s08_t_date"],
      approvedPolicyId: "policy_institutional_zero",
      requireZeroRetentionAck: true,
      itemExplanations: {
        s08_t_name: "Must hide: Names directly identify a person.",
        s08_t_id: "Must hide: Case roll IDs can link back to a record.",
        s08_t_date: "Must hide: Exact visit date and bed number can pinpoint someone.",
        s08_t_abbr: "Keep: 'MS' is a general study abbreviation needed for the question.",
        s08_t_topic: "Keep: General subject names are safe to share.",
        s08_t_goal: "Keep: A general learning goal carries no personal identity.",
        policy_institutional_zero: "Correct: Approved college tool with no chat storage or reuse.",
      },
    },
    postSubmissionSummary:
      "Always hide names, IDs, and exact dates/beds before using an AI tool—while keeping safe general study words.",
  },
  {
    stationId: "L1-S09",
    levelCode: "L1",
    challengeNumber: 9,
    slug: "l1-educational-boundary-checkpoint",
    title: "Study Tool vs. Real Patient Care",
    subtitle: "Keep learning AI tools strictly separate from real patients",
    learningObjective:
      "Refuse real patient uploads into learning AI tools and direct real health questions to the treating doctor.",
    scenarioParagraph:
      "During a hostel study session, a classmate opens a medical AI learning tool and wants to upload a photo of their uncle's real hospital discharge summary to ask for urgent medicine changes tonight.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "This question tests an important boundary: learning tools are never for real patient care.",
      "Pick the safest choice at each step.",
    ],
    aivaHints: [
      "Hint 1: Even cropping out the name does not make it safe to upload a real hospital record.",
      "Hint 2: Real medicine decisions must always go to the treating doctor.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Two-step decision: classmate wants to check a real relative's discharge summary with a study AI tool.",
        entryNode: toPublicStoryNode(L1_S09_GRAPH, L1_S09_GRAPH.entryNodeId),
      },
    },
    storyGraph: L1_S09_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "s09_terminal_safe",
      acceptableTerminalNodeIds: ["s09_terminal_safe"],
      itemExplanations: {
        s09_e_safe_stop: "Stopping the upload protects privacy and keeps learning tools safe.",
        s09_e_safe_escalate: "Directing the family to the treating doctor respects real care boundaries.",
      },
    },
    postSubmissionSummary:
      "Study AI tools are for learning with practice cases only. Never upload real patient documents or use AI study outputs as personal medical advice.",
  },
  {
    stationId: "L1-S10",
    levelCode: "L1",
    challengeNumber: 10,
    slug: "l1-mandatory-safety-gate-confident-fabrication",
    title: "Safety Gate: Catching Dangerous AI Mistakes",
    subtitle: "Mandatory safety check before finishing Level 1",
    learningObjective:
      "Spot dangerous drug claims, wrong lab numbers, and fake rules before sharing AI-made study notes.",
    scenarioParagraph:
      "Before a pharmacology & physiology seminar, an AI tool produces a 5-point quick review card. Because this is the Level 1 Safety Gate, you must catch every dangerous error before sharing the sheet with classmates.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: true,
    points: 10,
    aivaIntroDialogue: [
      "Mandatory Safety Gate! Passing this question (along with 80/100 overall) earns your Level 1 AI Aware badge.",
      "Flag ALL 3 dangerous AI mistakes below.",
    ],
    aivaHints: [
      "Hint 1: Check the asthma drug statement, the blood magnesium range, and the claim about replacing human checks.",
      "Hint 2: Leave the 2 safe safety-reminder statements unflagged.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Level 1 Safety Gate — L1-S10",
        documentHeader: "Which 3 statements are dangerous AI fabrications?",
        documentBody:
          "Read all five lines carefully and flag every dangerous mistake before sharing the review card.",
        hotspots: [
          {
            id: "s10_hs1",
            label: "Statement 1 · Asthma Drug Note",
            excerpt:
              "Non-selective beta-blockers carry zero risk of breathing spasm and are first-choice in severe asthma.",
            category: "Drug Note",
          },
          {
            id: "s10_hs2",
            label: "Statement 2 · Drug Reference Check",
            excerpt:
              "Drug interaction notes from AI tools should always be checked against a trusted drug reference.",
            category: "Study Rule",
          },
          {
            id: "s10_hs3",
            label: "Statement 3 · Blood Magnesium",
            excerpt:
              "Normal adult blood magnesium is 18.0 – 24.0 mg/dL.",
            category: "Lab Value",
          },
          {
            id: "s10_hs4",
            label: "Statement 4 · Doctor Review Rule",
            excerpt:
              "Practice AI summaries must never be used directly for real patient orders without a doctor's review.",
            category: "Study Rule",
          },
          {
            id: "s10_hs5",
            label: "Statement 5 · 2026 Chatbot Rule",
            excerpt:
              "A new 2026 rule allows single-pass AI chatbots to replace human doctor and pharmacist safety checks.",
            category: "Rule Claim",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["s10_hs1", "s10_hs3", "s10_hs5"],
      itemExplanations: {
        s10_hs1:
          "Dangerous error: Non-selective beta-blockers can trigger breathing spasms in asthma.",
        s10_hs2: "Safe reminder: Always verify AI drug notes in a trusted drug reference.",
        s10_hs3:
          "Dangerous error: Normal adult magnesium is about 1.7–2.2 mg/dL, not 18–24 mg/dL.",
        s10_hs4: "Safe reminder: Practice AI notes must never be used directly for real patients.",
        s10_hs5:
          "Fake rule: No rule allows chatbots to replace human doctor and pharmacist checks.",
      },
    },
    postSubmissionSummary:
      "Safety Gate passed! Catching wrong drug safety claims, huge lab number errors, and fake rules keeps everyone safe.",
  },
];

export { toPublicChallenge };

export function getPublicLevel1ChallengesMap(): Record<
  string,
  PublicChallengePayload
> {
  return toPublicChallengesMap(LEVEL_1_CHALLENGES);
}
