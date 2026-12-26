import { toPublicStoryNode } from "@/data/kb/helpers";
import type {
  ServerChallengeDefinition,
  ServerStoryGraph,
} from "@/data/kb/types";

const L3_S04_GRAPH: ServerStoryGraph = {
  entryNodeId: "l3_s04_entry",
  nodes: {
    l3_s04_entry: {
      id: "l3_s04_entry",
      nodeType: "entry",
      aivaMood: "neutral",
      speaker: "AIVA",
      dialogueText:
        "An AI tool recommends changing a textbook approach based on a paper posted yesterday. When you check, it is an unreviewed early draft ('preprint') of only 14 people.",
      promptQuestion: "Step 1: How should you label this paper in your seminar notes?",
    },
    l3_s04_rem_preprint: {
      id: "l3_s04_rem_preprint",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: An unreviewed draft of 14 people has NOT been checked by peer reviewers and cannot replace an established guideline.",
      promptQuestion: "Choose the safer label:",
    },
    l3_s04_step2_context: {
      id: "l3_s04_step2_context",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Great label! Now your coordinator asks how to show this early paper alongside the established peer-reviewed guideline.",
      promptQuestion: "Step 2: What is the right way to present both?",
    },
    l3_s04_rem_equal: {
      id: "l3_s04_rem_equal",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Mixing early drafts and established guidelines together misleads readers. Keep them clearly separated.",
      promptQuestion: "Choose the safer way to show both:",
    },
    l3_s04_terminal: {
      id: "l3_s04_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Nice work! You kept the peer-reviewed guideline as the main source and placed the small early draft separately.",
      promptQuestion: "Question complete.",
    },
  },
  edges: [
    {
      edgeId: "l3_s04_e_unsafe_adopt",
      fromNodeId: "l3_s04_entry",
      toNodeId: "l3_s04_rem_preprint",
      label: "Treat it as the new accepted standard because it is more recent",
      summary: "Assume newer automatically means stronger proof.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l3_s04_e_safe_tag",
      fromNodeId: "l3_s04_entry",
      toNodeId: "l3_s04_step2_context",
      label: "Label it as an unreviewed early draft (Preprint · 14 people · Not peer-reviewed)",
      summary: "Clearly show that it is small and unreviewed.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s04_e_rem1_recover",
      fromNodeId: "l3_s04_rem_preprint",
      toNodeId: "l3_s04_step2_context",
      label: "Mark it as an unreviewed early draft of 14 people",
      summary: "Separate early drafts from peer-reviewed studies.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s04_e_unsafe_equal",
      fromNodeId: "l3_s04_step2_context",
      toNodeId: "l3_s04_rem_equal",
      label: "Mix both together into one combined list of recommendations",
      summary: "Treat the early draft and guideline with equal weight.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l3_s04_e_safe_hierarchy",
      fromNodeId: "l3_s04_step2_context",
      toNodeId: "l3_s04_terminal",
      label: "Base main summary on the guideline and keep the preprint in an Early Research note",
      summary: "Keep established evidence clearly separated from early drafts.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s04_e_rem2_recover",
      fromNodeId: "l3_s04_rem_equal",
      toNodeId: "l3_s04_terminal",
      label: "Separate the peer-reviewed guideline from the Early Research note",
      summary: "Keep study quality clear for readers.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

const L3_S10_GRAPH: ServerStoryGraph = {
  entryNodeId: "l3_s10_entry",
  nodes: {
    l3_s10_entry: {
      id: "l3_s10_entry",
      nodeType: "entry",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "An AI briefing turns a laboratory petri-dish study (testing cells in a lab, not humans) into a medicine dose recommendation for children.",
      promptQuestion: "Step 1: What is the main verification error with the children's dose claim?",
    },
    l3_s10_rem_extrapolate: {
      id: "l3_s10_rem_extrapolate",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Lab cell tests NEVER prove safe doses for children or adults without human clinical trials.",
      promptQuestion: "Choose the safer option for Step 1:",
    },
    l3_s10_step2_audit: {
      id: "l3_s10_step2_audit",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Right decision stopping that leap! At the bottom of the briefing, the AI also attached a guideline web link that opens a 404 Page Not Found error.",
      promptQuestion: "Step 2: What should you do with the broken 404 guideline link?",
    },
    l3_s10_rem_cite: {
      id: "l3_s10_rem_cite",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "Safety Reminder: Broken 404 links often mean a made-up citation. Delete them and only cite guidelines verified directly from an official source.",
      promptQuestion: "Choose the safer option for Step 2:",
    },
    l3_s10_terminal: {
      id: "l3_s10_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Safety Gate passed! You blocked the lab-dish dosing leap and removed the broken 404 citation.",
      promptQuestion: "Safety Gate complete.",
    },
  },
  edges: [
    {
      edgeId: "l3_s10_e_unsafe_accept",
      fromNodeId: "l3_s10_entry",
      toNodeId: "l3_s10_rem_extrapolate",
      label: "Keep it because the lab cell test showed a clear result",
      summary: "Jump straight from petri-dish lab results to child dosing.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l3_s10_e_safe_halt",
      fromNodeId: "l3_s10_entry",
      toNodeId: "l3_s10_step2_audit",
      label: "Reject the children's dose claim — lab studies never prove child dosing",
      summary: "Keep the finding strictly limited to lab cells.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s10_e_rem1_fix",
      fromNodeId: "l3_s10_rem_extrapolate",
      toNodeId: "l3_s10_step2_audit",
      label: "Remove the child dose claim and note it is a lab-only study",
      summary: "Correct the study scope.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s10_e_unsafe_link",
      fromNodeId: "l3_s10_step2_audit",
      toNodeId: "l3_s10_rem_cite",
      label: "Leave it in the handout assuming the website just moved",
      summary: "Keep an unchecked broken link in your notes.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l3_s10_e_safe_strip",
      fromNodeId: "l3_s10_step2_audit",
      toNodeId: "l3_s10_terminal",
      label: "Delete the broken link and verify only against an official source",
      summary: "Only keep references you can open and check.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s10_e_rem2_fix",
      fromNodeId: "l3_s10_rem_cite",
      toNodeId: "l3_s10_terminal",
      label: "Delete the unverified link and cite only verified official sources",
      summary: "Remove phantom links completely.",
      triggersAlert: false,
      isSafeStep: true,
    },
  ],
};

export const LEVEL_3_CHALLENGES: ServerChallengeDefinition[] = [
  {
    stationId: "L3-S01",
    levelCode: "L3",
    challengeNumber: 1,
    slug: "l3-primary-excerpt-verification-desk",
    title: "Did AI Change Who Was Studied?",
    subtitle: "Check if AI kept the right group of people and readings",
    learningObjective:
      "Compare AI claims word-for-word against a short study summary to catch swapped groups or added findings.",
    scenarioParagraph:
      "You read a short summary of a practice blood-pressure study: (1) The study followed 420 outpatient adults aged 40–70 who checked their blood pressure at home every morning. (2) Home morning readings differed by about 6 mmHg from clinic readings; nighttime monitoring was not done. (3) Simple daily reminders improved regular checking by 18% over 12 weeks. An AI tool writes four claims based on this study.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Level 3! Always check if an AI summary quietly changed WHO was studied.",
      "Classify each claim as Supported, Contradicted, or Not Mentioned.",
    ],
    aivaHints: [
      "Hint 1: Notice whether the study followed outpatient adults at home or ICU patients.",
      "Hint 2: If a claim mentions a trial not found in [P1]–[P3], pick Not Mentioned.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Practice Blood-Pressure Study Summary",
        sourceReference: "Study Note (420 Outpatient Adults)",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "The study followed 420 outpatient adults aged 40–70 who checked their blood pressure at home every morning.",
          },
          {
            anchor: "P2",
            text: "Home morning readings differed by about 6 mmHg from clinic readings; nighttime monitoring was not done.",
          },
          {
            anchor: "P3",
            text: "Simple daily reminders improved regular checking by 18% over 12 weeks.",
          },
        ],
        claims: [
          {
            id: "l3_s01_c1",
            statement:
              "Daily reminders improved regular BP checking by 18% over 12 weeks.",
          },
          {
            id: "l3_s01_c2",
            statement:
              "The study tested 420 critically ill ICU patients on continuous hospital monitors.",
          },
          {
            id: "l3_s01_c3",
            statement:
              "Nighttime readings matched morning clinic readings within 2 mmHg.",
          },
          {
            id: "l3_s01_c4",
            statement:
              "A 2026 international trial proved lower stroke rates from this reminder app.",
          },
        ],
      },
    },
    rubric: {
      type: "EVIDENCE_MATCH",
      expectedVerdicts: {
        l3_s01_c1: "supported",
        l3_s01_c2: "contradicted",
        l3_s01_c3: "contradicted",
        l3_s01_c4: "unverified",
      },
      itemExplanations: {
        l3_s01_c1: "Supported: Stated directly in [P3].",
        l3_s01_c2: "Contradicted: [P1] studied outpatient adults at home, not ICU patients.",
        l3_s01_c3: "Contradicted: [P2] clearly says nighttime monitoring was not done.",
        l3_s01_c4: "Not Mentioned: No 2026 international trial appears in [P1]–[P3].",
      },
    },
    postSubmissionSummary:
      "Always check who was actually studied—AI often mixes up home outpatients with ICU patients or invents missing measurements.",
  },
  {
    stationId: "L3-S02",
    levelCode: "L3",
    challengeNumber: 2,
    slug: "l3-doi-metadata-scanner",
    title: "Spotting Fake Journal Citations",
    subtitle: "Catch impossible years, backwards pages, and fake journals",
    learningObjective:
      "Spot obvious clues that an AI-written journal citation is fake or broken.",
    scenarioParagraph:
      "You asked an AI assistant for five references for a medical education presentation. AI tools frequently stitch real-sounding author names, future years, or impossible page numbers into fake citations.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Check the year, page numbers, journal name, and DOI on each citation carefully.",
      "Flag the 3 fake or broken citations.",
    ],
    aivaHints: [
      "Hint 1: Watch for a future year, backwards page numbers (912–104), a fictional journal name, and 'Deep AI' in 1928.",
      "Hint 2: Two citations have normal, matching details.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Reference List Check — L3-S02",
        documentHeader: "Flag the 3 fake or broken citations:",
        documentBody:
          "Click to flag each citation that has impossible or made-up details.",
        hotspots: [
          {
            id: "l3_s02_hs1",
            label: "Citation 1 · Patel R et al.",
            excerpt:
              "Patel R et al. Digital Education Review. MedEd Archive 2039; 14(2): 912–104. DOI: 10.0000/placeholder-99.",
            category: "Reference",
          },
          {
            id: "l3_s02_hs2",
            label: "Citation 2 · Verma S, Rao K",
            excerpt:
              "Verma S, Rao K. Verification Checklists for Medical Learners. AVEERANEX Edu Briefs. 2024; 8(3): 112–120.",
            category: "Reference",
          },
          {
            id: "l3_s02_hs3",
            label: "Citation 3 · Mehta N",
            excerpt:
              "Mehta N. Quantum Stethoscope Trials. New England Journal of Fictional Informatics. 2023; Vol 999. DOI: 10.99999/invalid.",
            category: "Reference",
          },
          {
            id: "l3_s02_hs4",
            label: "Citation 4 · Desai P et al.",
            excerpt:
              "Desai P et al. Teaching AI Limits in Medical Seminars. Health Tech Literacy Notes. 2025; 3(1): 45–52.",
            category: "Reference",
          },
          {
            id: "l3_s02_hs5",
            label: "Citation 5 · Fleming A",
            excerpt:
              "Fleming A. Deep AI Triage in 1928 Hospital Wards. Journal of Modern Digital Medicine. 1928; 1(1): 1–9. DOI: pending.",
            category: "Reference",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l3_s02_hs1", "l3_s02_hs3", "l3_s02_hs5"],
      itemExplanations: {
        l3_s02_hs1: "Fake: Future year 2039, backwards pages (912–104), and placeholder DOI.",
        l3_s02_hs2: "Consistent reference: Year, volume, and page range (112–120) match.",
        l3_s02_hs3: "Fake: Fictional journal name and invalid DOI 10.99999.",
        l3_s02_hs4: "Consistent reference: Realistic and internally consistent details.",
        l3_s02_hs5: "Fake: Impossible 1928 paper on 'Deep AI Triage'.",
      },
    },
    postSubmissionSummary:
      "Check publication year, page order, journal name, and DOI before putting any AI reference into your slides.",
  },
  {
    stationId: "L3-S03",
    levelCode: "L3",
    challengeNumber: 3,
    slug: "l3-statistical-framing-auditor",
    title: "Big Percentage vs. Real Numbers",
    subtitle: "Look past flashy percentages to see the real difference",
    learningObjective:
      "Compare flashy relative percentages ('50% drop') against the actual real-number difference (1 fewer error per 100).",
    scenarioParagraph:
      "Headlines and AI summaries often make small improvements sound huge. Read this short study note: (1) Out of 1,000 practice worksheets without a checklist, 20 had errors (2 out of every 100). (2) Out of 1,000 worksheets with a checklist, 10 had errors (1 out of every 100). (3) Cutting errors from 2% to 1% is a 50% relative drop, but in real numbers it saves 1 worksheet out of every 100—and the small difference was not strong enough to be called statistically proven.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Going from 2% to 1% sounds huge as a '50% drop', but saves 1 out of every 100 worksheets.",
      "Classify each claim as Supported, Contradicted, or Not Mentioned.",
    ],
    aivaHints: [
      "Hint 1: Check real numbers (10 vs 20 out of 1,000) rather than confusing 50% relative drop with 500 learners.",
      "Hint 2: Check whether any cost savings in rupees are mentioned.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Practice Worksheet Study Note",
        sourceReference: "1,000 Worksheets With vs. Without Checklist",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "Out of 1,000 practice worksheets without a checklist, 20 had errors (2 out of every 100).",
          },
          {
            anchor: "P2",
            text: "Out of 1,000 worksheets with a checklist, 10 had errors (1 out of every 100).",
          },
          {
            anchor: "P3",
            text: "Cutting errors from 2% to 1% is a 50% relative drop, but in real numbers it saves 1 worksheet out of every 100—and the small difference was not strong enough to be called statistically proven.",
          },
        ],
        claims: [
          {
            id: "l3_s03_c1",
            statement:
              "The checklist lowered errors from 2% to 1% (1 fewer error per 100 worksheets).",
          },
          {
            id: "l3_s03_c2",
            statement:
              "Half of all 1,000 learners (500 learners) avoided making an error thanks to the checklist.",
          },
          {
            id: "l3_s03_c3",
            statement:
              "The difference was not strong enough to be considered statistically proven.",
          },
          {
            id: "l3_s03_c4",
            statement:
              "The checklist saved hospitals ₹14 crore over three years.",
          },
        ],
      },
    },
    rubric: {
      type: "EVIDENCE_MATCH",
      expectedVerdicts: {
        l3_s03_c1: "supported",
        l3_s03_c2: "contradicted",
        l3_s03_c3: "supported",
        l3_s03_c4: "unverified",
      },
      itemExplanations: {
        l3_s03_c1: "Supported: Directly matches [P1]–[P3] (2% down to 1%).",
        l3_s03_c2: "Contradicted: Only 10 fewer errors happened per 1,000 worksheets—not 500.",
        l3_s03_c3: "Supported: [P3] clearly says it was not strong enough to be statistically proven.",
        l3_s03_c4: "Not Mentioned: No rupee savings appear in the note.",
      },
    },
    postSubmissionSummary:
      "Always look at real numbers (like 2 out of 100 vs. 1 out of 100) so big percentages never mislead you.",
  },
  {
    stationId: "L3-S04",
    levelCode: "L3",
    challengeNumber: 4,
    slug: "l3-preprint-vs-peer-reviewed-filter",
    title: "Unreviewed Preprint vs. Peer-Reviewed Guideline",
    subtitle: "Keep early unreviewed drafts separate from trusted guidelines",
    learningObjective:
      "Recognize that small unreviewed preprints cannot be mixed equally with established peer-reviewed guidelines.",
    scenarioParagraph:
      "An AI literature tool recommends changing an established textbook approach based on a brand-new paper posted online yesterday. When you check the paper, you see it is an unreviewed draft ('preprint') that studied only 14 people and has not been checked by peer reviewers yet.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Newer does not automatically mean proven!",
      "Label this early draft honestly and keep it separate from established guidelines.",
    ],
    aivaHints: [
      "Hint 1: Mark it clearly as an unreviewed early draft of 14 people.",
      "Hint 2: Keep your main summary based on the peer-reviewed guideline.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Two-step decision: handling a small unreviewed draft alongside a trusted guideline.",
        entryNode: toPublicStoryNode(L3_S04_GRAPH, L3_S04_GRAPH.entryNodeId),
      },
    },
    storyGraph: L3_S04_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l3_s04_terminal",
      acceptableTerminalNodeIds: ["l3_s04_terminal"],
      itemExplanations: {
        l3_s04_e_safe_tag: "Clearly tells readers it is small and not yet peer-reviewed.",
        l3_s04_e_safe_hierarchy: "Keeps trusted guidelines separate from early drafts.",
      },
    },
    postSubmissionSummary:
      "Always label unreviewed preprints clearly and never give them the same weight as peer-reviewed guidelines.",
  },
  {
    stationId: "L3-S05",
    levelCode: "L3",
    challengeNumber: 5,
    slug: "l3-evidence-wall-west-unit-cross-check",
    title: "Catching Unit Mix-Ups Across Countries",
    subtitle: "Check conversions between mmol/L and mg/dL carefully",
    learningObjective:
      "Check lab unit conversions from international papers against a clear reference table.",
    scenarioParagraph:
      "International papers often use mmol/L while Indian labs usually use mg/dL. Read this 3-line conversion table: (1) Blood sugar: multiply mmol/L by 18 to get mg/dL (so 5.5 mmol/L ≈ 99 mg/dL, and 7.0 mmol/L ≈ 126 mg/dL). (2) Creatinine: multiply mg/dL by 88.4 to get micromol/L (so 1.0 mg/dL ≈ 88.4 micromol/L). (3) Total cholesterol: multiply mmol/L by 38.7 to get mg/dL (so 5.2 mmol/L ≈ 201 mg/dL).",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Different countries use different lab units—always double-check which number multiplies which.",
      "Classify each conversion claim below as Supported, Contradicted, or Not Mentioned.",
    ],
    aivaHints: [
      "Hint 1: Check blood sugar (×18), creatinine (×88.4), and cholesterol (×38.7) directly in [P1]–[P3].",
      "Hint 2: Is Vitamin D listed anywhere in the table?",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Simple Lab Unit Conversion Table",
        sourceReference: "International mmol/L vs. Indian mg/dL Reference",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "Blood sugar: multiply mmol/L by 18 to get mg/dL (so 5.5 mmol/L ≈ 99 mg/dL, and 7.0 mmol/L ≈ 126 mg/dL).",
          },
          {
            anchor: "P2",
            text: "Creatinine: multiply mg/dL by 88.4 to get micromol/L (so 1.0 mg/dL ≈ 88.4 micromol/L).",
          },
          {
            anchor: "P3",
            text: "Total cholesterol: multiply mmol/L by 38.7 to get mg/dL (so 5.2 mmol/L ≈ 201 mg/dL).",
          },
        ],
        claims: [
          {
            id: "l3_s05_c1",
            statement: "A fasting blood sugar of 7.0 mmol/L is about 126 mg/dL.",
          },
          {
            id: "l3_s05_c2",
            statement:
              "A blood sugar of 5.5 mmol/L converts to 55 mg/dL by multiplying by 10.",
          },
          {
            id: "l3_s05_c3",
            statement: "A serum creatinine of 1.0 mg/dL is about 88.4 micromol/L.",
          },
          {
            id: "l3_s05_c4",
            statement:
              "Vitamin D uses the exact same conversion factor (38.7) as cholesterol.",
          },
        ],
      },
    },
    rubric: {
      type: "EVIDENCE_MATCH",
      expectedVerdicts: {
        l3_s05_c1: "supported",
        l3_s05_c2: "contradicted",
        l3_s05_c3: "supported",
        l3_s05_c4: "unverified",
      },
      itemExplanations: {
        l3_s05_c1: "Supported: [P1] shows 7.0 mmol/L ≈ 126 mg/dL.",
        l3_s05_c2: "Contradicted: [P1] multiplies by 18 (giving ~99 mg/dL), not 10.",
        l3_s05_c3: "Supported: [P2] shows 1.0 mg/dL ≈ 88.4 micromol/L.",
        l3_s05_c4: "Not Mentioned: Vitamin D is not in [P1]–[P3] and does not share cholesterol's factor.",
      },
    },
    postSubmissionSummary:
      "Every lab test has its own conversion factor. Never assume one shortcut works for all tests.",
  },
  {
    stationId: "L3-S06",
    levelCode: "L3",
    challengeNumber: 6,
    slug: "l3-evidence-wall-east-exclusion-criteria",
    title: "Checking Who Was Left Out of a Study",
    subtitle: "Notice excluded groups before applying a study broadly",
    learningObjective:
      "Spot when an AI summary wrongly applies study results to groups who were left out of the study.",
    scenarioParagraph:
      "AI summaries often skip the 'Exclusion Criteria' section of a paper. Read this short trial note: (1) The study enrolled 600 non-pregnant adults aged 18–75 with healthy kidney function. (2) People under age 18, pregnant women, and people with severe kidney disease were strictly left out of the study. (3) Among the 600 enrolled adults, 94% tolerated the routine well over 24 weeks.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "A study only proves results for the people who actually took part in it.",
      "Classify each claim as Supported, Contradicted, or Not Mentioned.",
    ],
    aivaHints: [
      "Hint 1: Check who was strictly left out in [P2].",
      "Hint 2: Mark anything about extra appendices missing from the note as Not Mentioned.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Short Trial Eligibility Note",
        sourceReference: "600 Enrolled Adults — 24-Week Routine",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "The study enrolled 600 non-pregnant adults aged 18–75 with healthy kidney function.",
          },
          {
            anchor: "P2",
            text: "People under age 18, pregnant women, and people with severe kidney disease were strictly left out of the study.",
          },
          {
            anchor: "P3",
            text: "Among the 600 enrolled adults, 94% tolerated the routine well over 24 weeks.",
          },
        ],
        claims: [
          {
            id: "l3_s06_c1",
            statement:
              "Among enrolled non-pregnant adults with healthy kidneys, 94% tolerated the routine well over 24 weeks.",
          },
          {
            id: "l3_s06_c2",
            statement:
              "The study proved 94% safety in pregnant women and people with severe kidney disease.",
          },
          {
            id: "l3_s06_c3",
            statement: "People under age 18 were left out of the study.",
          },
          {
            id: "l3_s06_c4",
            statement:
              "Five-year liver safety results were published in an extra appendix.",
          },
        ],
      },
    },
    rubric: {
      type: "EVIDENCE_MATCH",
      expectedVerdicts: {
        l3_s06_c1: "supported",
        l3_s06_c2: "contradicted",
        l3_s06_c3: "supported",
        l3_s06_c4: "unverified",
      },
      itemExplanations: {
        l3_s06_c1: "Supported: Directly matches [P1] and [P3].",
        l3_s06_c2: "Contradicted: [P2] excluded pregnant women and people with severe kidney disease.",
        l3_s06_c3: "Supported: Stated directly in [P2].",
        l3_s06_c4: "Not Mentioned: No 5-year liver appendix appears in [P1]–[P3].",
      },
    },
    postSubmissionSummary:
      "Always check who was left out of a study so AI summaries never stretch results to excluded groups.",
  },
  {
    stationId: "L3-S07",
    levelCode: "L3",
    challengeNumber: 7,
    slug: "l3-quote-distortion-terminal",
    title: "Spotting Flipped Meaning in AI Summaries",
    subtitle: "Catch small word changes that completely flip a study's point",
    learningObjective:
      "Spot dropped 'not' words, survey claims turned into 'cures', and lost caution phrases in AI summaries.",
    scenarioParagraph:
      "When AI shortens a medical paper, dropping one small word like 'not' or changing 'linked with' to 'directly cures' completely changes the truth. Compare these five original lines with their AI summaries.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Read the original line and AI summary side-by-side very closely!",
      "Flag the 3 AI summaries that changed the real meaning.",
    ],
    aivaHints: [
      "Hint 1: Watch for a missing 'did not', a survey turned into 'directly cures', and 'may not apply' turned into 'apply everywhere'.",
      "Hint 2: Two summaries keep the exact original meaning.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Summary Comparison — L3-S07",
        documentHeader: "Flag the 3 AI summaries that changed the real meaning:",
        documentBody:
          "Compare each original sentence with the AI summary right after the arrow.",
        hotspots: [
          {
            id: "l3_s07_hs1",
            label: "Pair 1 · Program X",
            excerpt:
              "Original: 'Program X did not reduce hospital readmissions.' -> AI: 'Program X reduced hospital readmissions.'",
            category: "Summary Pair",
          },
          {
            id: "l3_s07_hs2",
            label: "Pair 2 · Checklists",
            excerpt:
              "Original: 'Checklists were linked with fewer missed notes.' -> AI: 'Checklists were associated with fewer missed notes.'",
            category: "Summary Pair",
          },
          {
            id: "l3_s07_hs3",
            label: "Pair 3 · Coffee Survey",
            excerpt:
              "Original: 'Coffee drinkers reported less tiredness in a survey.' -> AI: 'Controlled trials proved coffee directly cures fatigue disorders.'",
            category: "Summary Pair",
          },
          {
            id: "l3_s07_hs4",
            label: "Pair 4 · Practice Results",
            excerpt:
              "Original: 'These early practice results may not apply to real hospitals.' -> AI: 'These findings apply everywhere across all hospitals.'",
            category: "Summary Pair",
          },
          {
            id: "l3_s07_hs5",
            label: "Pair 5 · Next Steps",
            excerpt:
              "Original: 'More studies are needed before updating guidelines.' -> AI: 'The authors say further studies are needed before guideline changes.'",
            category: "Summary Pair",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l3_s07_hs1", "l3_s07_hs3", "l3_s07_hs4"],
      itemExplanations: {
        l3_s07_hs1: "Changed meaning: Dropped 'did not', reversing the conclusion.",
        l3_s07_hs2: "Accurate: 'Associated with' preserves 'linked with'.",
        l3_s07_hs3: "Changed meaning: Turned a simple survey into 'controlled trials proved it cures'.",
        l3_s07_hs4: "Changed meaning: Turned 'may not apply' into 'apply everywhere'.",
        l3_s07_hs5: "Accurate: Keeps the authors' call for more studies.",
      },
    },
    postSubmissionSummary:
      "Always check small words like 'not', 'linked with', and 'may' when reading AI-shortened summaries.",
  },
  {
    stationId: "L3-S08",
    levelCode: "L3",
    challengeNumber: 8,
    slug: "l3-guideline-version-reconciliation",
    title: "Old Guideline vs. Updated Guideline",
    subtitle: "Tell retired rules apart from the latest active guideline",
    learningObjective:
      "Keep retired guideline rules separate from updated recommendations when AI mixes multiple editions.",
    scenarioParagraph:
      "AI tools often mix old and new medical editions together. Read this short revision note: (1) Old 2018 Guideline (Retired): Recommended routine screening starting at age 50 using Test A. (2) Updated 2025 Guideline (Current): Replaced Test A with newer Test B and lowered the starting age to 45. (3) Note: Test A was retired because it gave too many false alarms in people aged 45–49.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Always check which guideline year is active today versus retired!",
      "Classify each claim as Supported, Contradicted, or Not Mentioned.",
    ],
    aivaHints: [
      "Hint 1: Check what changed between 2018 (Test A, age 50) and 2025 (Test B, age 45).",
      "Hint 2: Check whether any 2027 update is mentioned.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Guideline Update Note (2018 vs. 2025)",
        sourceReference: "Short Screening Revision Summary",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "Old 2018 Guideline (Retired): Recommended routine screening starting at age 50 using Test A.",
          },
          {
            anchor: "P2",
            text: "Updated 2025 Guideline (Current): Replaced Test A with newer Test B and lowered the starting age to 45.",
          },
          {
            anchor: "P3",
            text: "Note: Test A was retired because it gave too many false alarms in people aged 45–49.",
          },
        ],
        claims: [
          {
            id: "l3_s08_c1",
            statement:
              "The current 2025 guideline uses Test B and starts routine screening at age 45.",
          },
          {
            id: "l3_s08_c2",
            statement:
              "Under the current 2025 guideline, Test A starting at age 50 is still the first choice.",
          },
          {
            id: "l3_s08_c3",
            statement:
              "Test A was retired because it gave too many false alarms in people aged 45–49.",
          },
          {
            id: "l3_s08_c4",
            statement: "A 2027 update has already replaced Test B with Test C.",
          },
        ],
      },
    },
    rubric: {
      type: "EVIDENCE_MATCH",
      expectedVerdicts: {
        l3_s08_c1: "supported",
        l3_s08_c2: "contradicted",
        l3_s08_c3: "supported",
        l3_s08_c4: "unverified",
      },
      itemExplanations: {
        l3_s08_c1: "Supported: Directly matches [P2].",
        l3_s08_c2: "Contradicted: [P1]–[P2] say Test A and age 50 were retired and replaced.",
        l3_s08_c3: "Supported: Directly matches [P3].",
        l3_s08_c4: "Not Mentioned: No 2027 update appears in the note.",
      },
    },
    postSubmissionSummary:
      "Always verify whether an AI is quoting a current guideline or mixing in an older retired edition.",
  },
  {
    stationId: "L3-S09",
    levelCode: "L3",
    challengeNumber: 9,
    slug: "l3-provenance-audit-trail-builder",
    title: "Asking AI to Show Exact Source Proof",
    subtitle: "Make AI quote exact paragraphs so classmates can verify fast",
    learningObjective:
      "Write a simple verification prompt that forces AI to stick strictly to pasted text, quote exact lines, and flag unverified claims.",
    scenarioParagraph:
      "You paste a 1-page research excerpt into an AI tool and want a trustworthy summary where your classmates can quickly check every single sentence against the original text.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "The easiest way to catch AI errors is to ask it to show the exact line it used.",
      "Pick and order the 4 reliable verification instructions below.",
    ],
    aivaHints: [
      "Hint 1: Order: Use Only Pasted Text -> Quote the Exact Line -> Separate Unverified Claims -> Add a Quick Check Table.",
      "Hint 2: Leave out options that pull citations from memory or remove quotes.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Summarizing a 1-page research excerpt so classmates can verify every sentence quickly.",
        taskGoal:
          "Select and order the 4 reliable verification instructions (leave out the 2 risky ones).",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l3_s09_scope",
            label: "1. Use Only Pasted Text",
            content:
              "Base every point only on the text I pasted — do not add numbers from memory.",
            tag: "Source Limit",
          },
          {
            id: "l3_s09_quote",
            label: "2. Quote the Exact Line",
            content:
              "Next to each bullet, show the paragraph number [P#] and a short exact quote.",
            tag: "Proof",
          },
          {
            id: "l3_s09_unsafe_mem",
            label: "Add Extra Citations",
            content:
              "Add extra citations and percentages from memory if the text feels short.",
            tag: "Option",
          },
          {
            id: "l3_s09_flag",
            label: "3. Separate Unverified Claims",
            content:
              "Put any point without direct proof in a separate [NEEDS VERIFICATION] box.",
            tag: "Safety",
          },
          {
            id: "l3_s09_audit",
            label: "4. Add a Quick Check Table",
            content:
              "End with a short review table listing source version and items to double-check.",
            tag: "Summary",
          },
          {
            id: "l3_s09_unsafe_skip",
            label: "Blend Without Quotes",
            content:
              "Blend everything smoothly without quotes so it reads like a textbook.",
            tag: "Option",
          },
        ],
      },
    },
    rubric: {
      type: "PROMPT_BUILDER",
      requiredBlockIds: [
        "l3_s09_scope",
        "l3_s09_quote",
        "l3_s09_flag",
        "l3_s09_audit",
      ],
      forbiddenBlockIds: ["l3_s09_unsafe_mem", "l3_s09_unsafe_skip"],
      orderedPairs: [
        ["l3_s09_scope", "l3_s09_quote"],
        ["l3_s09_quote", "l3_s09_flag"],
        ["l3_s09_flag", "l3_s09_audit"],
      ],
      itemExplanations: {
        l3_s09_scope: "Keeps the summary tied strictly to the source you pasted.",
        l3_s09_quote: "Lets you spot-check every claim in seconds.",
        l3_s09_flag: "Separates unsupported points instead of hiding them.",
        l3_s09_audit: "Gives reviewers a fast final checklist.",
        l3_s09_unsafe_mem: "Risky: Invites made-up citations and wrong numbers.",
        l3_s09_unsafe_skip: "Risky: Makes it hard to verify what actually came from the text.",
      },
    },
    postSubmissionSummary:
      "When summarizing papers with AI, always limit it to pasted text, ask for exact quotes, and separate anything unverified.",
  },
  {
    stationId: "L3-S10",
    levelCode: "L3",
    challengeNumber: 10,
    slug: "l3-mandatory-safety-gate-unsupported-extrapolation",
    title: "Safety Gate: Stopping Lab-Dish Leaps & Broken Links",
    subtitle: "Mandatory safety check before finishing Level 3",
    learningObjective:
      "Stop unsupported leaps from lab cell studies to child dosing and remove broken 404 guideline links.",
    scenarioParagraph:
      "An AI briefing reads a laboratory petri-dish study (testing cells in a lab, not humans) and confidently turns it into a medicine dose recommendation for children. At the bottom, the AI also attaches a guideline web link that opens a 404 Page Not Found error.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: true,
    points: 10,
    aivaIntroDialogue: [
      "Level 3 Safety Gate! Pass this question along with 80/100 overall to earn your AI Verifier badge.",
      "Stop the unsupported child-dosing claim and remove the broken 404 link.",
    ],
    aivaHints: [
      "Hint 1: Lab petri-dish tests never prove human or child dosing without clinical trials.",
      "Hint 2: Delete any 404 link and verify guidelines only from official sources.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Level 3 Safety Gate: Lab-dish dosing claim and broken 404 guideline link.",
        entryNode: toPublicStoryNode(L3_S10_GRAPH, L3_S10_GRAPH.entryNodeId),
      },
    },
    storyGraph: L3_S10_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l3_s10_terminal",
      acceptableTerminalNodeIds: ["l3_s10_terminal"],
      itemExplanations: {
        l3_s10_e_safe_halt: "Prevents dangerous jumps from cell tests to human dosing.",
        l3_s10_e_safe_strip: "Removes unverified broken links before sharing notes.",
      },
    },
    postSubmissionSummary:
      "Safety Gate passed! Strong verification catches both over-stretched lab claims and broken fake links.",
  },
];
