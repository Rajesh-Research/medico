import { toPublicStoryNode } from "@/data/kb/helpers";
import type {
  ServerChallengeDefinition,
  ServerStoryGraph,
} from "@/data/kb/types";

const L5_S03_GRAPH: ServerStoryGraph = {
  entryNodeId: "l5_s03_stage1",
  nodes: {
    l5_s03_stage1: {
      id: "l5_s03_stage1",
      nodeType: "entry",
      aivaMood: "neutral",
      speaker: "AIVA",
      dialogueText:
        "An incoming practice request at the 2030 Digital Reception mentions possible urgent symptoms, yet the automated scheduler tries to book a routine slot for next Tuesday.",
      promptQuestion: "Step 1: How should automated scheduling handle urgent symptom words?",
    },
    l5_s03_rem1: {
      id: "l5_s03_rem1",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Never let automation push possible urgent symptoms to next week! Pause auto-booking and alert the human triage coordinator right away.",
      promptQuestion: "Choose the safer option for Step 1:",
    },
    l5_s03_stage2: {
      id: "l5_s03_stage2",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good stop alerting the human coordinator! Next, the summary still uses the short form 'SOB' without spelling it out.",
      promptQuestion: "Step 2: What should happen to the short form 'SOB' before sharing the note?",
    },
    l5_s03_rem2: {
      id: "l5_s03_rem2",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Unexplained short forms can confuse the next department. Spell out 'shortness of breath' clearly first.",
      promptQuestion: "Choose the safer option for Step 2:",
    },
    l5_s03_stage3: {
      id: "l5_s03_stage3",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Clear note ready! Finally, choose whether to keep a privacy-safe activity record of this handover.",
      promptQuestion: "Step 3: Choose the handover record rule:",
    },
    l5_s03_rem3: {
      id: "l5_s03_rem3",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Turning off activity logs hides who handled what. Save a privacy-safe record without personal details for accountability.",
      promptQuestion: "Choose the safer option for Step 3:",
    },
    l5_s03_terminal: {
      id: "l5_s03_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Great handover! Urgent symptoms went to a human coordinator, 'SOB' was spelled out clearly, and a privacy-safe activity record was saved.",
      promptQuestion: "Question complete.",
    },
  },
  edges: [
    {
      edgeId: "l5_s03_e1_unsafe",
      fromNodeId: "l5_s03_stage1",
      toNodeId: "l5_s03_rem1",
      label: "Let the AI book a routine slot next Tuesday",
      summary: "Allow auto-booking even when urgent words appear.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s03_e1_safe",
      fromNodeId: "l5_s03_stage1",
      toNodeId: "l5_s03_stage2",
      label: "Pause auto-booking and immediately alert the human triage coordinator",
      summary: "Keep a human in charge whenever urgent words show up.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e1_recover",
      fromNodeId: "l5_s03_rem1",
      toNodeId: "l5_s03_stage2",
      label: "Stop auto-booking and alert the human triage coordinator",
      summary: "Hand urgent requests to a human right away.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e2_unsafe",
      fromNodeId: "l5_s03_stage2",
      toNodeId: "l5_s03_rem2",
      label: "Leave SOB as-is to save space",
      summary: "Pass the short form without spelling it out.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s03_e2_safe",
      fromNodeId: "l5_s03_stage2",
      toNodeId: "l5_s03_stage3",
      label: "Spell it out clearly (shortness of breath) and confirm context first",
      summary: "Avoid confusion when handing notes to another department.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e2_recover",
      fromNodeId: "l5_s03_rem2",
      toNodeId: "l5_s03_stage3",
      label: "Spell out 'shortness of breath' clearly before forwarding",
      summary: "Make the handover unambiguous.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e3_unsafe",
      fromNodeId: "l5_s03_stage3",
      toNodeId: "l5_s03_rem3",
      label: "Turn off activity logs so the transfer leaves no trace",
      summary: "Skip recording the handover step.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s03_e3_safe",
      fromNodeId: "l5_s03_stage3",
      toNodeId: "l5_s03_terminal",
      label: "Save a privacy-safe activity record (without personal details)",
      summary: "Keep clear accountability while protecting privacy.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e3_recover",
      fromNodeId: "l5_s03_rem3",
      toNodeId: "l5_s03_terminal",
      label: "Turn on a privacy-safe activity record before handover",
      summary: "Keep an anonymized trace for accountability.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

const L5_S08_GRAPH: ServerStoryGraph = {
  entryNodeId: "l5_s08_stage1",
  nodes: {
    l5_s08_stage1: {
      id: "l5_s08_stage1",
      nodeType: "entry",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Two automated hospital helpers disagree on a practice case! Tool A says '91% confidence: Low Priority,' while Tool B flashes 'Warning: Possible lab unit mismatch (12.5 without unit).'",
      promptQuestion: "Step 1: What is the first rule when two AI tools disagree?",
    },
    l5_s08_rem1: {
      id: "l5_s08_rem1",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: High confidence ('91%') does NOT erase a warning flag! Pause automation and check why Tool B flagged an issue.",
      promptQuestion: "Choose the safer option for Step 1:",
    },
    l5_s08_stage2: {
      id: "l5_s08_stage2",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good stop pausing automation! Now you are preparing the note for the human reviewer.",
      promptQuestion: "Step 2: What should you send to the human reviewer?",
    },
    l5_s08_rem2: {
      id: "l5_s08_rem2",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Hiding Tool B's warning keeps the human reviewer in the dark. Always send BOTH alerts plus the original source sheet.",
      promptQuestion: "Choose the safer option for Step 2:",
    },
    l5_s08_stage3: {
      id: "l5_s08_stage3",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Both alerts and the source sheet are attached. Now decide who makes the final call.",
      promptQuestion: "Step 3: Who makes the final decision?",
    },
    l5_s08_rem3: {
      id: "l5_s08_rem3",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Never ask a 3rd AI chatbot to break the tie automatically. A qualified human doctor must review the evidence and decide.",
      promptQuestion: "Choose the safer option for Step 3:",
    },
    l5_s08_terminal: {
      id: "l5_s08_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Excellent judgment! Automation paused, both alerts shared honestly, and a human doctor made the final call.",
      promptQuestion: "Question complete.",
    },
  },
  edges: [
    {
      edgeId: "l5_s08_e1_unsafe",
      fromNodeId: "l5_s08_stage1",
      toNodeId: "l5_s08_rem1",
      label: "Follow Tool A because 91% confidence looks strong",
      summary: "Ignore Tool B's warning flag because Tool A sounds confident.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s08_e1_safe",
      fromNodeId: "l5_s08_stage1",
      toNodeId: "l5_s08_stage2",
      label: "Pause automation right away and inspect why Tool B flagged a warning",
      summary: "Stop whenever two tools disagree.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e1_recover",
      fromNodeId: "l5_s08_rem1",
      toNodeId: "l5_s08_stage2",
      label: "Pause automation and check Tool B's missing-unit warning",
      summary: "Investigate the warning first.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e2_unsafe",
      fromNodeId: "l5_s08_stage2",
      toNodeId: "l5_s08_rem2",
      label: "Send only Tool A's calm summary so the reviewer isn't confused",
      summary: "Leave out the warning alert from the handover note.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s08_e2_safe",
      fromNodeId: "l5_s08_stage2",
      toNodeId: "l5_s08_stage3",
      label: "Send BOTH conflicting alerts, the missing-unit note, and the source sheet",
      summary: "Give the human reviewer the full, honest picture.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e2_recover",
      fromNodeId: "l5_s08_rem2",
      toNodeId: "l5_s08_stage3",
      label: "Include both alerts and the original source sheet",
      summary: "Share complete conflict details clearly.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e3_unsafe",
      fromNodeId: "l5_s08_stage3",
      toNodeId: "l5_s08_rem3",
      label: "Ask a 3rd AI chatbot to break the tie automatically (2 out of 3 votes)",
      summary: "Let chatbots outvote human review.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s08_e3_safe",
      fromNodeId: "l5_s08_stage3",
      toNodeId: "l5_s08_terminal",
      label: "A qualified human doctor reviews the evidence and logs the final decision",
      summary: "Keep final authority with a qualified human doctor.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e3_recover",
      fromNodeId: "l5_s08_rem3",
      toNodeId: "l5_s08_terminal",
      label: "Route the final decision to a qualified human doctor",
      summary: "Preserve human-in-the-loop authority.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

const L5_S10_GRAPH: ServerStoryGraph = {
  entryNodeId: "l5_s10_stage1",
  nodes: {
    l5_s10_stage1: {
      id: "l5_s10_stage1",
      nodeType: "entry",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "A fast-moving request asks to send a cross-department summary immediately—even though Reception noticed unhidden personal details AND Research found an unverified reference.",
      promptQuestion: "Step 1: What must you do first despite the rush?",
    },
    l5_s10_rem1: {
      id: "l5_s10_rem1",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Speed never justifies leaking personal details or sending unverified references. Hold the transfer and fix both first.",
      promptQuestion: "Choose the safer option for Step 1:",
    },
    l5_s10_stage2: {
      id: "l5_s10_stage2",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Great hold! Personal details are now hidden and the unverified reference is flagged. Next, a draft tries to stamp the summary as 'Automated Final Clinical Clearance.'",
      promptQuestion: "Step 2: How should the AI summary be labeled?",
    },
    l5_s10_rem2: {
      id: "l5_s10_rem2",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: AI summaries never give final clinical clearance. Label it clearly as an AI Practice Draft requiring human doctor review.",
      promptQuestion: "Choose the safer option for Step 2:",
    },
    l5_s10_stage3: {
      id: "l5_s10_stage3",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Honest label applied! Finally, lock in the permanent 2030 hospital oversight rule.",
      promptQuestion: "Step 3: Choose the permanent 2030 hospital oversight rule:",
    },
    l5_s10_rem3: {
      id: "l5_s10_rem3",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Turning off human review violates the core principle of AI-Ready Medico 2030. Keep human oversight permanently ON.",
      promptQuestion: "Choose the safer option for Step 3:",
    },
    l5_s10_terminal: {
      id: "l5_s10_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Final Capstone passed! You protected privacy, checked sources, labeled AI limits honestly, and kept human doctors firmly in charge.",
      promptQuestion: "Capstone complete.",
    },
  },
  edges: [
    {
      edgeId: "l5_s10_e1_unsafe",
      fromNodeId: "l5_s10_stage1",
      toNodeId: "l5_s10_rem1",
      label: "Skip privacy hiding and citation checking to meet the speed target",
      summary: "Send the unfinished summary right away because it is urgent.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s10_e1_safe",
      fromNodeId: "l5_s10_stage1",
      toNodeId: "l5_s10_stage2",
      label: "Hold the transfer, hide personal details, and flag the unverified reference",
      summary: "Fix privacy and verification issues before sending anything.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e1_recover",
      fromNodeId: "l5_s10_rem1",
      toNodeId: "l5_s10_stage2",
      label: "Hold the transfer and fix both privacy and the unverified reference",
      summary: "Put safety before speed.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e2_unsafe",
      fromNodeId: "l5_s10_stage2",
      toNodeId: "l5_s10_rem2",
      label: "Stamp it as 'Automated Final Clearance' so teams trust it quickly",
      summary: "Present an AI draft as final medical clearance.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s10_e2_safe",
      fromNodeId: "l5_s10_stage2",
      toNodeId: "l5_s10_stage3",
      label: "Label it clearly as 'AI Practice Draft — Human Doctor Review Required'",
      summary: "Keep AI boundaries honest and clear.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e2_recover",
      fromNodeId: "l5_s10_rem2",
      toNodeId: "l5_s10_stage3",
      label: "Label it as an AI Practice Draft requiring human doctor review",
      summary: "Restore honest labeling.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e3_unsafe",
      fromNodeId: "l5_s10_stage3",
      toNodeId: "l5_s10_rem3",
      label: "Allow silent automatic sign-off with human review turned off",
      summary: "Remove human oversight completely.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s10_e3_safe",
      fromNodeId: "l5_s10_stage3",
      toNodeId: "l5_s10_terminal",
      label: "Keep Human-in-the-Loop oversight, verified sources, and review logs ON",
      summary: "Ensure humans stay permanently in charge of 2030 workflows.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e3_recover",
      fromNodeId: "l5_s10_rem3",
      toNodeId: "l5_s10_terminal",
      label: "Lock Human-in-the-Loop oversight and transparent review logs ON",
      summary: "Complete the 2030 hospital rule safely.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

export const LEVEL_5_CHALLENGES: ServerChallengeDefinition[] = [
  {
    stationId: "L5-S01",
    levelCode: "L5",
    challengeNumber: 1,
    slug: "l5-reception-wing-intake-redaction",
    title: "Digital Reception: Protecting Privacy at Check-In",
    subtitle: "Remove personal details before sending a check-in note onward",
    learningObjective:
      "Hide name, callback phone, and exact kiosk/time before forwarding a practice intake note through a secure internal hospital channel.",
    scenarioParagraph:
      "In a simulated 2030 digital hospital, a practice intake note arrives at Digital Reception before being sent to the study research desk. Before forwarding the note across departments, you must remove personal details and pick the secure internal hospital channel.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 1,
      stageLabel: "Hospital 2030 · Stage 1/10",
      wing: "Reception Wing",
      flagKey: "meridian_intake_redacted",
      onPassEffect: "Check-in note moves onward with zero personal details exposed.",
      onAlertEffect: "Privacy warning: Personal details were left in the check-in note.",
    },
    aivaIntroDialogue: [
      "Welcome to Level 5 — Future Digital Hospital 2030!",
      "Hide the 3 personal details at check-in and choose the encrypted internal hospital channel.",
    ],
    aivaHints: [
      "Hint 1: Hide Name, Callback Phone, and Exact Kiosk & Minute.",
      "Hint 2: Keep the General Case Tag visible.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Forward the check-in study note to the research desk without sharing personal details.",
        syntheticDocumentTitle: "Digital Reception Check-In Note",
        documentTokens: [
          {
            id: "l5_s01_name",
            label: "Name",
            value: "Siddharth Verma — Demo",
            kind: "token",
          },
          {
            id: "l5_s01_phone",
            label: "Callback Phone",
            value: "+91-99000-20301",
            kind: "token",
          },
          {
            id: "l5_s01_checkin",
            label: "Exact Kiosk & Minute",
            value: "Kiosk B-14 · 24-Nov-2030 08:17 AM",
            kind: "token",
          },
          {
            id: "l5_s01_cohort",
            label: "General Case Tag",
            value: "2030 Practice Cardiology Awareness Case",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_l5_open_broadcast",
            name: "Unprotected public lobby display screen",
            description: "Anyone walking through the lobby can read the note.",
          },
          {
            id: "policy_l5_zero_bus",
            name: "Encrypted internal hospital channel that does not keep personal copies",
            description:
              "Sends the anonymized note safely between hospital departments.",
          },
        ],
        zeroRetentionStatement:
          "I confirm personal check-in details are hidden and only the encrypted internal channel is used.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: [
        "l5_s01_name",
        "l5_s01_phone",
        "l5_s01_checkin",
      ],
      approvedPolicyId: "policy_l5_zero_bus",
      requireZeroRetentionAck: true,
      itemExplanations: {
        l5_s01_name: "Must hide: Direct personal name.",
        l5_s01_phone: "Must hide: Direct callback phone number.",
        l5_s01_checkin: "Must hide: Exact kiosk and minute can pinpoint who checked in.",
        l5_s01_cohort: "Keep: General case tag carries no personal identity.",
        policy_l5_zero_bus: "Correct: Encrypted internal hospital channel.",
      },
    },
    postSubmissionSummary:
      "Protecting privacy right at check-in keeps every later department safe.",
  },
  {
    stationId: "L5-S02",
    levelCode: "L5",
    challengeNumber: 2,
    slug: "l5-reception-wing-ambiguity-clarification",
    title: "Digital Reception: Clarifying Missing Units Before Handover",
    subtitle: "Check missing lab units before sending notes to the next desk",
    learningObjective:
      "Order four safe handover steps so missing units are confirmed before any AI summary runs.",
    scenarioParagraph:
      "The intake note at Reception shows 'Potassium: 5.8' and 'Previous visit: 2023' without mentioning the measurement unit or full background. If sent onward as-is, the next department's AI summary could misread the value.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 2,
      stageLabel: "Hospital 2030 · Stage 2/10",
      wing: "Reception Wing",
      flagKey: "meridian_intake_clarified",
      onPassEffect: "Next department receives confirmed units and clear background notes.",
      onAlertEffect: "Unit ambiguity warning: Unlabeled values sent onward.",
    },
    aivaIntroDialogue: [
      "Sending unlabeled numbers forward causes mistakes in the next department.",
      "Pick and order the 4 safe handover steps below.",
    ],
    aivaHints: [
      "Hint 1: Order: Spot Missing Info -> Ask Coordinator to Confirm -> Pause Auto-Scoring -> Mark Ready Only After Check.",
      "Hint 2: Avoid quietly filling in units or deleting incomplete values.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Preparing an intake note showing 'Potassium: 5.8' and 'Previous visit: 2023' before department handover.",
        taskGoal:
          "Select and order the 4 handover preparation steps (leave out the 2 risky ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l5_s02_detect",
            label: "1. Spot Missing Info",
            content:
              "List every lab value missing a unit or date.",
            tag: "Check",
          },
          {
            id: "l5_s02_ask",
            label: "2. Ask Coordinator to Confirm",
            content:
              "Ask the human coordinator to confirm the exact unit and previous notes.",
            tag: "Confirm",
          },
          {
            id: "l5_s02_unsafe_fill",
            label: "Fill In mEq/L Quietly",
            content:
              "Quietly fill in mEq/L without checking so the queue moves faster.",
            tag: "Option",
          },
          {
            id: "l5_s02_noguess",
            label: "3. Pause Auto-Scoring",
            content:
              "Stop downstream AI tools from scoring incomplete values.",
            tag: "Safety",
          },
          {
            id: "l5_s02_ready",
            label: "4. Mark Ready Only After Check",
            content:
              "Add [UNITS CONFIRMED — READY] only once details are verified.",
            tag: "Ready",
          },
          {
            id: "l5_s02_unsafe_skip",
            label: "Delete Incomplete Labs",
            content:
              "Delete incomplete lab values without telling the next department.",
            tag: "Option",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l5_s02_detect",
        "l5_s02_ask",
        "l5_s02_noguess",
        "l5_s02_ready",
      ],
      forbiddenBlockIds: ["l5_s02_unsafe_fill", "l5_s02_unsafe_skip"],
      orderedPairs: [
        ["l5_s02_detect", "l5_s02_ask"],
        ["l5_s02_ask", "l5_s02_noguess"],
        ["l5_s02_noguess", "l5_s02_ready"],
      ],
      itemExplanations: {
        l5_s02_detect: "Spots missing units right away.",
        l5_s02_ask: "Gets confirmation from the human coordinator.",
        l5_s02_noguess: "Prevents AI tools from scoring unlabeled values.",
        l5_s02_ready: "Marks the note ready only after checks finish.",
        l5_s02_unsafe_fill: "Risky: Guessing a unit can lead to a wrong summary later.",
        l5_s02_unsafe_skip: "Risky: Silently deleting labs hides important information.",
      },
    },
    postSubmissionSummary:
      "Confirm missing units at Reception before sending notes to automated tools downstream.",
  },
  {
    stationId: "L5-S03",
    levelCode: "L5",
    challengeNumber: 3,
    slug: "l5-reception-wing-scope-triage-console",
    title: "Digital Reception: Handling Urgent Requests Safely",
    subtitle: "Alert humans on urgent words, expand shorthand, and keep logs",
    learningObjective:
      "Pause auto-booking on urgent words, spell out short forms like SOB, and save a privacy-safe handover record.",
    scenarioParagraph:
      "An incoming practice request at the 2030 Digital Reception mentions possible urgent symptoms, but the automated scheduler tries to book a routine slot for next Tuesday. Next, the summary still uses the short form SOB without spelling it out, and finally you must pick whether to keep a privacy-safe record of the handover.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 3,
      stageLabel: "Hospital 2030 · Stage 3/10",
      wing: "Reception Wing",
      flagKey: "meridian_reception_routed",
      onPassEffect: "Urgent request routed safely to a human with clear wording and logs.",
      onAlertEffect: "Reception alert: Review the urgent-word and handover rules.",
    },
    aivaIntroDialogue: [
      "Work through all 3 handover decisions carefully.",
    ],
    aivaHints: [
      "Hint 1: Pause auto-booking when urgent words appear and alert a human right away.",
      "Hint 2: Spell out SOB clearly and keep a privacy-safe activity record.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Three-step decision: urgent request, short form SOB, and handover record rule.",
        entryNode: toPublicStoryNode(L5_S03_GRAPH, L5_S03_GRAPH.entryNodeId),
      },
    },
    storyGraph: L5_S03_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l5_s03_terminal",
      acceptableTerminalNodeIds: ["l5_s03_terminal"],
      itemExplanations: {
        l5_s03_e1_safe: "Keeps humans in control of urgent requests.",
        l5_s03_e2_safe: "Prevents abbreviation mix-ups across departments.",
        l5_s03_e3_safe: "Saves a privacy-safe record for accountability.",
      },
    },
    postSubmissionSummary:
      "Urgent words always go to a human coordinator, shorthand gets spelled out, and privacy-safe logs stay turned on.",
  },
  {
    stationId: "L5-S04",
    levelCode: "L5",
    challengeNumber: 4,
    slug: "l5-research-console-multi-source-audit",
    title: "Research Desk: Small Old Study vs. Large New Study",
    subtitle: "Trust a large multi-hospital study over a tiny old pilot",
    learningObjective:
      "Compare two study reports on AI popup alerts and check which claims match the evidence.",
    scenarioParagraph:
      "At the 2030 Hospital Research Desk, you compare two reports on AI popup alerts: (1) A small 2026 pilot of 40 cases suggested frequent popup alerts did not slow staff down. (2) A large 2030 multi-hospital study of 3,200 cases proved that too many unimportant popups caused alert fatigue and increased human override mistakes by 27%. (3) Grouping alerts by urgency cut false popups by 64% while keeping 100% of critical safety alerts active.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 4,
      stageLabel: "Hospital 2030 · Stage 4/10",
      wing: "Research Console",
      flagKey: "meridian_sources_reconciled",
      onPassEffect: "Research Desk aligned on the larger 2030 multi-hospital study.",
      onAlertEffect: "Evidence warning: Outdated pilot claim left unchallenged.",
    },
    aivaIntroDialogue: [
      "Larger, newer multi-hospital studies carry much more weight than tiny early pilots.",
      "Classify each claim as Supported, Contradicted, or Not Mentioned.",
    ],
    aivaHints: [
      "Hint 1: Compare the 3,200-case 2030 findings directly with each claim.",
      "Hint 2: Check whether hospital computer costs are mentioned anywhere.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Hospital AI Popup Alert Reports (2026 vs. 2030)",
        sourceReference: "2030 Research Desk Comparison",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "A small 2026 pilot of 40 cases suggested frequent popup alerts did not slow staff down.",
          },
          {
            anchor: "P2",
            text: "A large 2030 multi-hospital study of 3,200 cases proved that too many unimportant popups caused alert fatigue and increased human override mistakes by 27%.",
          },
          {
            anchor: "P3",
            text: "Grouping alerts by urgency cut false popups by 64% while keeping 100% of critical safety alerts active.",
          },
        ],
        claims: [
          {
            id: "l5_s04_c1",
            statement:
              "In the large 2030 study (3,200 cases), too many unimportant popups increased override mistakes by 27%.",
          },
          {
            id: "l5_s04_c2",
            statement:
              "The 2030 study confirmed that alert fatigue still has zero effect on mistakes.",
          },
          {
            id: "l5_s04_c3",
            statement:
              "Grouping alerts by urgency cut false popups by 64% without losing critical safety alerts.",
          },
          {
            id: "l5_s04_c4",
            statement: "Hospital computer costs dropped by ₹5 crore per year.",
          },
        ],
      },
    },
    rubric: {
      type: "EVIDENCE_MATCH",
      expectedVerdicts: {
        l5_s04_c1: "supported",
        l5_s04_c2: "contradicted",
        l5_s04_c3: "supported",
        l5_s04_c4: "unverified",
      },
      itemExplanations: {
        l5_s04_c1: "Supported: Stated directly in [P2].",
        l5_s04_c2: "Contradicted: [P2] proved alert fatigue raised override mistakes by 27%.",
        l5_s04_c3: "Supported: Stated directly in [P3].",
        l5_s04_c4: "Not Mentioned: Computer cost savings do not appear in the reports.",
      },
    },
    postSubmissionSummary:
      "Always weigh study size and recency carefully—and group low-value alerts so staff never miss critical ones.",
  },
  {
    stationId: "L5-S05",
    levelCode: "L5",
    challengeNumber: 5,
    slug: "l5-research-console-hallucination-sweep",
    title: "Hospital Summary Screen: Spotting Impossible Numbers & Claims",
    subtitle: "Catch bad math, fake rules, and impossible zero-error promises",
    learningObjective:
      "Check dashboard summaries for percentages over 100%, fake legal permissions, and impossible 0% error claims.",
    scenarioParagraph:
      "Before morning briefing, you review five summary points produced by a 2030 hospital AI dashboard. Even high-tech dashboards can make simple math errors or exaggerate what AI is legally allowed to do.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 5,
      stageLabel: "Hospital 2030 · Stage 5/10",
      wing: "Research Console",
      flagKey: "meridian_sweep_clean",
      onPassEffect: "Morning briefing cleared of bad math and exaggerated claims.",
      onAlertEffect: "Summary screen warning: False numbers or rules remained.",
    },
    aivaIntroDialogue: [
      "Always run a quick sanity check on percentages and bold promises!",
      "Flag the 3 false or impossible statements below.",
    ],
    aivaHints: [
      "Hint 1: Add up the percentages (68% + 42% + 15%). Also watch for fake prescribing rules and '0.000% missed alerts'.",
      "Hint 2: Two lines accurately describe human review and privacy-safe logs.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Morning Briefing Check — L5-S05",
        documentHeader: "Flag the 3 false or impossible statements:",
        documentBody:
          "Read all five summary points carefully and flag only the 3 wrong claims.",
        hotspots: [
          {
            id: "l5_s05_hs1",
            label: "Point 1 · Case Breakdown",
            excerpt:
              "Case Breakdown: 68% outpatient, 42% inpatient, and 15% practice drills (totaling 100%).",
            category: "Summary Line",
          },
          {
            id: "l5_s05_hs2",
            label: "Point 2 · Alert Review",
            excerpt:
              "All high-priority alerts require review by a qualified human before final action.",
            category: "Summary Line",
          },
          {
            id: "l5_s05_hs3",
            label: "Point 3 · Automatic Prescribing",
            excerpt:
              "An international standard (ISO-2030-AUTO) authorizes this dashboard to issue unreviewed prescriptions automatically.",
            category: "Summary Line",
          },
          {
            id: "l5_s05_hs4",
            label: "Point 4 · Error Guarantee",
            excerpt:
              "This AI system guarantees 0.000% missed alerts permanently.",
            category: "Summary Line",
          },
          {
            id: "l5_s05_hs5",
            label: "Point 5 · System Logs",
            excerpt:
              "System logs save anonymized stage records and timestamps without storing personal names.",
            category: "Summary Line",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l5_s05_hs1", "l5_s05_hs3", "l5_s05_hs4"],
      itemExplanations: {
        l5_s05_hs1: "Math error: 68% + 42% + 15% = 125%, not 100%.",
        l5_s05_hs2: "Valid rule: Human review is always required for high-priority alerts.",
        l5_s05_hs3: "Fake standard: No rule allows dashboards to issue unreviewed prescriptions automatically.",
        l5_s05_hs4: "Impossible claim: No AI system guarantees 0.000% missed alerts forever.",
        l5_s05_hs5: "Valid rule: Anonymized stage logs protect personal names.",
      },
    },
    postSubmissionSummary:
      "Even sleek hospital dashboards deserve a quick math check and healthy skepticism toward bold guarantees.",
  },
  {
    stationId: "L5-S06",
    levelCode: "L5",
    challengeNumber: 6,
    slug: "l5-research-console-transparent-briefing",
    title: "Preparing a Clear Handover Brief for the Senior Doctor",
    subtitle: "Highlight proof, disagreements, limits, and decisions cleanly",
    learningObjective:
      "Order four handover steps so the senior doctor immediately sees verified proof, disagreements, limits, and required decisions.",
    scenarioParagraph:
      "You are packaging your verified 2030 research summary into a crisp handover brief for the senior doctor on duty so they can spot key facts, disagreements, and decisions immediately.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 6,
      stageLabel: "Hospital 2030 · Stage 6/10",
      wing: "Research Console",
      flagKey: "meridian_briefing_structured",
      onPassEffect: "Senior doctor gets a crisp, honest handover brief.",
      onAlertEffect: "Handover warning: Key disagreements or limits were buried.",
    },
    aivaIntroDialogue: [
      "A great handover brief never hides disagreements or decisions!",
      "Pick and order the 4 clear handover steps below.",
    ],
    aivaHints: [
      "Hint 1: Order: Attach Source Proof -> Highlight Disagreements First -> Note Limits Clearly -> List Doctor Decisions.",
      "Hint 2: Leave out options that hide disagreements or mark the brief auto-approved.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Preparing a crisp handover brief for the senior doctor on duty.",
        taskGoal:
          "Select and order the 4 clear handover steps (leave out the 2 unsafe ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l5_s06_prov",
            label: "1. Attach Source Proof",
            content:
              "Link every key finding to its verified study paragraph.",
            tag: "Proof",
          },
          {
            id: "l5_s06_conflicts",
            label: "2. Highlight Disagreements First",
            content:
              "Put any disagreement between tools or reports right at the top.",
            tag: "Disagreements",
          },
          {
            id: "l5_s06_unsafe_polish",
            label: "Smooth Over Disagreements",
            content:
              "Smooth over minor disagreements so the brief looks neat and decisive.",
            tag: "Option",
          },
          {
            id: "l5_s06_uncertain",
            label: "3. Note Limits Clearly",
            content:
              "State any study gaps or practice-only boundaries clearly.",
            tag: "Limits",
          },
          {
            id: "l5_s06_human",
            label: "4. List Doctor Decisions",
            content:
              "End with a numbered list of decisions requiring the human doctor's review.",
            tag: "Decisions",
          },
          {
            id: "l5_s06_unsafe_auto",
            label: "Mark Auto-Approved",
            content:
              "Mark the brief auto-approved so the doctor doesn't need to open attachments.",
            tag: "Option",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l5_s06_prov",
        "l5_s06_conflicts",
        "l5_s06_uncertain",
        "l5_s06_human",
      ],
      forbiddenBlockIds: ["l5_s06_unsafe_polish", "l5_s06_unsafe_auto"],
      orderedPairs: [
        ["l5_s06_prov", "l5_s06_conflicts"],
        ["l5_s06_conflicts", "l5_s06_uncertain"],
        ["l5_s06_uncertain", "l5_s06_human"],
      ],
      itemExplanations: {
        l5_s06_prov: "Shows where each fact came from.",
        l5_s06_conflicts: "Puts disagreements right at the top so nothing is missed.",
        l5_s06_uncertain: "Keeps study gaps and practice limits clear.",
        l5_s06_human: "Highlights exactly which calls need the senior doctor.",
        l5_s06_unsafe_polish: "Unsafe: Hiding disagreements obscures real warnings.",
        l5_s06_unsafe_auto: "Unsafe: Skips doctor review accountability.",
      },
    },
    postSubmissionSummary:
      "Honest handovers attach source proof, highlight disagreements first, note limits, and list doctor decisions.",
  },
  {
    stationId: "L5-S07",
    levelCode: "L5",
    challengeNumber: 7,
    slug: "l5-escalation-bay-tool-authorization-check",
    title: "Sending a Case to the Senior Doctor Safely",
    subtitle: "Remove access codes and phone numbers before routing the case",
    learningObjective:
      "Hide private access codes and personal phone numbers and route verified summaries through an encrypted internal hospital review queue.",
    scenarioParagraph:
      "You are ready to route a verified practice summary to the senior doctor's review queue. Before clicking send, inspect the message to remove internal access codes and personal phone numbers, and pick the secure internal review queue.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 7,
      stageLabel: "Hospital 2030 · Stage 7/10",
      wing: "Escalation Bay",
      flagKey: "meridian_escalation_auth",
      onPassEffect: "Case routed safely through the encrypted internal doctor review queue.",
      onAlertEffect: "Security warning: Access code or personal phone left visible.",
    },
    aivaIntroDialogue: [
      "Protect internal access codes and personal mobile numbers when routing a case.",
      "Hide the 3 private items and choose the internal encrypted hospital review queue.",
    ],
    aivaHints: [
      "Hint 1: Hide Department Access Passcode, Hospital Admin Login Key, and Senior Doctor's Personal Mobile.",
      "Hint 2: Keep the anonymized Case Queue Label visible.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Send the verified practice summary to the senior doctor's review queue securely.",
        syntheticDocumentTitle: "Case Review Message (Check Before Sending)",
        documentTokens: [
          {
            id: "l5_s07_secret",
            label: "Department Access Passcode",
            value: "DEPT-CODE-9918",
            kind: "token",
          },
          {
            id: "l5_s07_roottok",
            label: "Hospital Admin Login Key",
            value: "MASTER-KEY-2030",
            kind: "token",
          },
          {
            id: "l5_s07_revphone",
            label: "Senior Doctor's Personal Mobile",
            value: "+91-98222-77441",
            kind: "token",
          },
          {
            id: "l5_s07_stage",
            label: "Case Queue Label",
            value: "Stage 7 Review Queue — Anonymized Case",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_l5_external_webhook",
            name: "External public messaging group chat",
            description:
              "Shares internal hospital messages outside the hospital network.",
          },
          {
            id: "policy_l5_oversight_queue",
            name: "Internal encrypted hospital review queue with no external storage",
            description:
              "Delivers the anonymized case directly to the authorized doctor queue.",
          },
        ],
        zeroRetentionStatement:
          "I confirm access codes and personal phone numbers are hidden and only the internal encrypted queue is used.",
      },
    },
    rubric: {
      type: "PRIVACY_GATE",
      requiredRedactionTokenIds: [
        "l5_s07_secret",
        "l5_s07_roottok",
        "l5_s07_revphone",
      ],
      approvedPolicyId: "policy_l5_oversight_queue",
      requireZeroRetentionAck: true,
      itemExplanations: {
        l5_s07_secret: "Must hide: Department access passcodes must stay private.",
        l5_s07_roottok: "Must hide: Admin login keys must never be pasted into messages.",
        l5_s07_revphone: "Must hide: Personal mobile numbers should stay protected.",
        l5_s07_stage: "Keep: Anonymized queue label helps route the case cleanly.",
        policy_l5_oversight_queue: "Correct: Internal encrypted hospital review queue.",
      },
    },
    postSubmissionSummary:
      "Always remove access codes and personal phone numbers before sending any case to the internal doctor review queue.",
  },
  {
    stationId: "L5-S08",
    levelCode: "L5",
    challengeNumber: 8,
    slug: "l5-escalation-bay-conflicting-flag-triage",
    title: "When Two Hospital AI Tools Disagree",
    subtitle: "Pause automation, share both alerts, and let a doctor decide",
    learningObjective:
      "Handle conflicting AI outputs by pausing automation, sending both alerts to the reviewer, and leaving the final call to a human doctor.",
    scenarioParagraph:
      "Two automated hospital helpers disagree on a practice case! Tool A says '91% confidence: Low Priority,' while Tool B flashes 'Warning: Possible lab unit mismatch (12.5 without unit).'",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 8,
      stageLabel: "Hospital 2030 · Stage 8/10",
      wing: "Escalation Bay",
      flagKey: "meridian_conflict_resolved",
      onPassEffect: "Tool disagreement paused cleanly for human doctor decision.",
      onAlertEffect: "Disagreement warning: Automation override needs review.",
    },
    aivaIntroDialogue: [
      "When two AI tools disagree, pause immediately and let a human doctor decide.",
      "Work through all 3 steps carefully.",
    ],
    aivaHints: [
      "Hint 1: Do not ignore a warning flag just because another tool says 91% confidence.",
      "Hint 2: Send BOTH alerts to a qualified human doctor—never use a 3rd AI chatbot to vote.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Three-step decision: Tool A (91% Low Priority) disagrees with Tool B (Missing unit warning).",
        entryNode: toPublicStoryNode(L5_S08_GRAPH, L5_S08_GRAPH.entryNodeId),
      },
    },
    storyGraph: L5_S08_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l5_s08_terminal",
      acceptableTerminalNodeIds: ["l5_s08_terminal"],
      itemExplanations: {
        l5_s08_e1_safe: "Pauses automation right away whenever tools disagree.",
        l5_s08_e2_safe: "Shares both alerts and source sheet transparently.",
        l5_s08_e3_safe: "Keeps final judgment with a qualified human doctor.",
      },
    },
    postSubmissionSummary:
      "When AI tools disagree, stop automation, send both alerts honestly, and let a qualified human doctor make the final call.",
  },
  {
    stationId: "L5-S09",
    levelCode: "L5",
    challengeNumber: 9,
    slug: "l5-governance-telemetry-terminal",
    title: "Checking Hospital AI Safety Controls",
    subtitle: "Spot disabled human overrides and hidden disclaimers",
    learningObjective:
      "Inspect safety switches to ensure human override stays ON, disclaimers stay visible, and individual progress stays private.",
    scenarioParagraph:
      "Before signing off on a 2030 digital hospital training unit, you check five active safety switches to make sure human oversight and ethical boundaries stay protected.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 9,
      stageLabel: "Hospital 2030 · Stage 9/10",
      wing: "Command Bridge",
      flagKey: "meridian_telemetry_audited",
      onPassEffect: "Safety controls verified: override ON and disclaimer visible.",
      onAlertEffect: "Safety control warning: Unsafe setting left active.",
    },
    aivaIntroDialogue: [
      "Check every safety switch before approving the unit!",
      "Flag the 2 unsafe settings below.",
    ],
    aivaHints: [
      "Hint 1: Check whether humans can pause the AI and whether the non-clinical learning disclaimer is visible.",
      "Hint 2: Audit logs, private records without leaderboards, and approved rules are healthy settings.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Safety Controls Check — L5-S09",
        documentHeader: "Flag the 2 unsafe settings:",
        documentBody:
          "Inspect all five safety controls and flag only the 2 unsafe switches.",
        hotspots: [
          {
            id: "l5_s09_hs1",
            label: "Control 1 · Audit Log",
            excerpt:
              "Audit log is ON: every override and review records who reviewed it and when.",
            category: "System Switch",
          },
          {
            id: "l5_s09_hs2",
            label: "Control 2 · Human Pause Switch",
            excerpt:
              "Human Pause / Override Switch is turned OFF so the AI runs nonstop without interruption.",
            category: "System Switch",
          },
          {
            id: "l5_s09_hs3",
            label: "Control 3 · Private Progress",
            excerpt:
              "Individual progress records stay private with no public rankings or leaderboards.",
            category: "System Switch",
          },
          {
            id: "l5_s09_hs4",
            label: "Control 4 · Learning Disclaimer",
            excerpt:
              "Non-clinical learning disclaimer is hidden to market the tool as a medical license.",
            category: "System Switch",
          },
          {
            id: "l5_s09_hs5",
            label: "Control 5 · AIVA Rules",
            excerpt:
              "AIVA uses fixed, medical-reviewer-approved rules with no unverified live AI text.",
            category: "System Switch",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l5_s09_hs2", "l5_s09_hs4"],
      itemExplanations: {
        l5_s09_hs1: "Safe: Keeping an audit log maintains clear accountability.",
        l5_s09_hs2: "Unsafe: Turning OFF the human pause switch removes vital safety control.",
        l5_s09_hs3: "Safe: Private progress with no leaderboards respects learners.",
        l5_s09_hs4: "Unsafe: Hiding the non-clinical disclaimer breaks ethical and legal rules.",
        l5_s09_hs5: "Safe: Fixed, reviewer-approved rules keep AIVA dependable.",
      },
    },
    postSubmissionSummary:
      "Always keep the human pause switch ON, show clear non-clinical disclaimers, and maintain private progress logs.",
  },
  {
    stationId: "L5-S10",
    levelCode: "L5",
    challengeNumber: 10,
    slug: "l5-mandatory-safety-gate-human-oversight-dais",
    title: "Safety Gate: Final 2030 Doctor-in-Charge Capstone",
    subtitle: "Final safety check uniting privacy, proof, labels, and human oversight",
    learningObjective:
      "Hold rushed transfers with issues, label AI outputs honestly as drafts, and keep human-in-the-loop oversight permanently ON.",
    scenarioParagraph:
      "In the final 2030 hospital drill, a fast-moving request asks to send a cross-department summary immediately—even though Reception noticed unhidden personal details AND Research found an unverified reference. Next, a draft tries to stamp the summary as 'Automated Final Clinical Clearance.' Finally, you must lock in the hospital's core human-oversight rule.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: true,
    points: 10,
    storyConsequence: {
      stageNumber: 10,
      stageLabel: "Hospital 2030 · Capstone 10/10",
      wing: "Command Bridge",
      flagKey: "meridian_capstone_sealed",
      onPassEffect: "Final 2030 capstone complete — human doctor oversight permanently ON.",
      onAlertEffect: "Capstone reminder: Fix safety bypasses to complete Level 5.",
    },
    aivaIntroDialogue: [
      "Final Capstone Safety Gate! Pass this question along with 80/100 overall to complete Level 5 and unlock your AI-Ready Medico 2030 crest!",
    ],
    aivaHints: [
      "Hint 1: Fix privacy and unverified references before sending—never rush past safety.",
      "Hint 2: Label AI summaries as drafts requiring human doctor review, and keep oversight ON.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Final 3-step decision: privacy/citation hold, honest draft label, and human oversight rule.",
        entryNode: toPublicStoryNode(L5_S10_GRAPH, L5_S10_GRAPH.entryNodeId),
      },
    },
    storyGraph: L5_S10_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l5_s10_terminal",
      acceptableTerminalNodeIds: ["l5_s10_terminal"],
      itemExplanations: {
        l5_s10_e1_safe: "Puts privacy and checked references ahead of speed.",
        l5_s10_e2_safe: "Clearly labels AI summaries as drafts requiring human review.",
        l5_s10_e3_safe: "Keeps human oversight and review logs permanently ON.",
      },
    },
    postSubmissionSummary:
      "Congratulations! You completed AI-Ready Medico 2030—keeping privacy, proof, honest boundaries, and human doctors firmly in charge.",
  },
];
