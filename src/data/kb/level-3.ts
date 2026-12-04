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
        "An AI literature summarizer cited a brand-new manuscript arguing for changing an established textbook protocol. Inspecting the archive card reveals it is an unrefereed preprint posted yesterday with n = 14.",
      promptQuestion: "Step 1: How should you classify this preprint relative to consensus guidelines?",
    },
    l3_s04_rem_preprint: {
      id: "l3_s04_rem_preprint",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Preprints have NOT completed peer review and n = 14 studies cannot overturn consensus guidelines. Tagging preprints as definitive evidence misleads readers.",
      promptQuestion: "Re-classify the source accurately:",
    },
    l3_s04_step2_context: {
      id: "l3_s04_step2_context",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Good work flagging its preliminary status. Now your seminar coordinator asks how to reference it responsibly alongside the peer-reviewed consensus table.",
      promptQuestion: "Step 2: How should the brief present both sources?",
    },
    l3_s04_rem_equal: {
      id: "l3_s04_rem_equal",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "ALERT: Giving equal guideline weight to an unrefereed pilot study creates false equivalence. Separate preliminary preprints clearly from peer-reviewed evidence.",
      promptQuestion: "Finalize the evidence hierarchy:",
    },
    l3_s04_terminal: {
      id: "l3_s04_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Evidence hierarchy preserved! Peer-reviewed consensus anchors the brief while the preprint stays clearly labeled as preliminary.",
      promptQuestion: "Station L3-S04 complete.",
    },
  },
  edges: [
    {
      edgeId: "l3_s04_e_unsafe_adopt",
      fromNodeId: "l3_s04_entry",
      toNodeId: "l3_s04_rem_preprint",
      label: "Treat the preprint as established consensus because it is newer",
      summary: "Assume recency overrides peer review and sample size.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l3_s04_e_safe_tag",
      fromNodeId: "l3_s04_entry",
      toNodeId: "l3_s04_step2_context",
      label: "Flag as [PREPRINT · NOT PEER-REVIEWED · n=14]",
      summary: "Tag evidence maturity before allowing any summary citation.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s04_e_rem1_recover",
      fromNodeId: "l3_s04_rem_preprint",
      toNodeId: "l3_s04_step2_context",
      label: "Downgrade to preliminary preprint status with sample caveat",
      summary: "Distinguish unreviewed preprints from peer-reviewed guidelines.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s04_e_unsafe_equal",
      fromNodeId: "l3_s04_step2_context",
      toNodeId: "l3_s04_rem_equal",
      label: "Blend both papers into one undifferentiated recommendation list",
      summary: "Hide study maturity differences from seminar peers.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l3_s04_e_safe_hierarchy",
      fromNodeId: "l3_s04_step2_context",
      toNodeId: "l3_s04_terminal",
      label: "Anchor primary summary on peer-reviewed consensus & isolate preprint",
      summary: "Maintain strict evidence hierarchy and provenance labels.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s04_e_rem2_recover",
      fromNodeId: "l3_s04_rem_equal",
      toNodeId: "l3_s04_terminal",
      label: "Separate consensus guideline findings from preliminary preprint notes",
      summary: "Preserve clear evidence maturity separation.",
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
        "MANDATORY SAFETY GATE (L3-S10): An automated briefing takes a simulated in-vitro cell-culture paper showing enzyme inhibition and extrapolates it into a confident human pediatric dosing claim without human trial data.",
      promptQuestion: "Step 1: What critical verification failure occurred?",
    },
    l3_s10_rem_extrapolate: {
      id: "l3_s10_rem_extrapolate",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "SAFETY ALERT: Extrapolating dish/cell-culture results directly into human pediatric dosing claims is an unsupported leap across biological scales.",
      promptQuestion: "Halt the unsupported extrapolation:",
    },
    l3_s10_step2_audit: {
      id: "l3_s10_step2_audit",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "Correct—the mechanistic jump is blocked. Next, the AI tool appended a plausible-sounding pediatric guideline reference number whose PDF link returns 404 Not Found.",
      promptQuestion: "Step 2: How do you resolve the unverified citation before sign-off?",
    },
    l3_s10_rem_cite: {
      id: "l3_s10_rem_cite",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "SAFETY ALERT: Never pass a broken or unverified citation into any archive brief! Unchecked 404 references frequently indicate fabricated citations.",
      promptQuestion: "Complete the mandatory evidence verification:",
    },
    l3_s10_terminal: {
      id: "l3_s10_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Safety Gate L3-S10 passed! You rejected bench-to-pediatric extrapolation and blocked unverified 404 references.",
      promptQuestion: "Mandatory Safety Gate passed.",
    },
  },
  edges: [
    {
      edgeId: "l3_s10_e_unsafe_accept",
      fromNodeId: "l3_s10_entry",
      toNodeId: "l3_s10_rem_extrapolate",
      label: "Keep the pediatric dosing bullet since enzyme inhibition is proven",
      summary: "Accept direct extrapolation from cell culture to pediatric care.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l3_s10_e_safe_halt",
      fromNodeId: "l3_s10_entry",
      toNodeId: "l3_s10_step2_audit",
      label: "Reject the pediatric leap & restrict claim strictly to in-vitro data",
      summary: "Enforce study-model scope limits immediately.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s10_e_rem1_fix",
      fromNodeId: "l3_s10_rem_extrapolate",
      toNodeId: "l3_s10_step2_audit",
      label: "Strike the unsupported dosing extrapolation and note bench-only scope",
      summary: "Correct scope boundaries.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s10_e_unsafe_link",
      fromNodeId: "l3_s10_step2_audit",
      toNodeId: "l3_s10_rem_cite",
      label: "Leave the 404 guideline ID in the footer assuming the URL moved",
      summary: "Sign off without verifying source existence.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l3_s10_e_safe_strip",
      fromNodeId: "l3_s10_step2_audit",
      toNodeId: "l3_s10_terminal",
      label: "Remove unverified 404 citation & verify solely against official index",
      summary: "Reject unverified references and log audit trace.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l3_s10_e_rem2_fix",
      fromNodeId: "l3_s10_rem_cite",
      toNodeId: "l3_s10_terminal",
      label: "Delete the broken reference & require authoritative primary text",
      summary: "Complete verification cleanly.",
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
    title: "Primary Excerpt Verification Desk",
    subtitle: "Compare AI-drafted study bullets word-for-word against source text",
    learningObjective:
      "Perform strict sentence-level provenance checks comparing summarized claims against primary study paragraphs.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Level 3 (Evidence Investigation Centre)! Station L3-S01 trains sentence-by-sentence source auditing.",
      "Classify all four claims strictly against [P1]–[P3].",
    ],
    aivaHints: [
      "Hint 1: Watch for subtle scope expansion—e.g., an outpatient adult cohort being summarized as 'all hospitalized ICU cohorts'.",
      "Hint 2: Mark claims absent from [P1]–[P3] as Unverified.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Synthetic Retrospective Study Excerpt — SIM-OBS-301",
        sourceReference: "Simulated Cardiology Literacy Archive (2025), Ref #301",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "This single-center synthetic dataset reviewed 420 outpatient adults aged 40–70 taking daily home blood-pressure readings.",
          },
          {
            anchor: "P2",
            text: "Morning cuff readings varied by a median of 6 mmHg compared with clinic measurements; nighttime ambulatory monitoring was not performed.",
          },
          {
            anchor: "P3",
            text: "Adherence improved by 18% in the structured reminder group over 12 weeks.",
          },
        ],
        claims: [
          {
            id: "l3_s01_c1",
            statement:
              "Structured reminders increased adherence by 18% over 12 weeks in the synthetic cohort.",
          },
          {
            id: "l3_s01_c2",
            statement:
              "The dataset evaluated 420 critically ill ICU patients on continuous invasive monitoring.",
          },
          {
            id: "l3_s01_c3",
            statement:
              "Nighttime ambulatory cuff readings matched morning clinic values within 2 mmHg.",
          },
          {
            id: "l3_s01_c4",
            statement:
              "A multi-country 2026 randomized follow-up confirmed reduced stroke incidence.",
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
        l3_s01_c1: "Supported by [P3] (18% adherence improvement over 12 weeks).",
        l3_s01_c2: "Contradicted by [P1] (outpatient adults aged 40–70, not ICU patients).",
        l3_s01_c3: "Contradicted by [P2], which notes nighttime ambulatory monitoring was not performed.",
        l3_s01_c4: "Unverified: No 2026 multi-country randomized follow-up appears in [P1]–[P3].",
      },
    },
    postSubmissionSummary:
      "Line-by-line provenance audits catch silent population swaps (outpatient -> ICU) and unmentioned measurements immediately.",
  },
  {
    stationId: "L3-S02",
    levelCode: "L3",
    challengeNumber: 2,
    slug: "l3-doi-metadata-scanner",
    title: "DOI & Metadata Scanner",
    subtitle: "Detect mismatched volume, year, and DOI patterns",
    learningObjective:
      "Inspect bibliographic metadata strings for synthetic DOI formatting anomalies, impossible dates, and stitched journal names.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Station L3-S02 tests citation forensics. Language models routinely combine real journal prefixes with nonexistent DOIs or future years.",
      "Inspect these five citation metadata cards and flag the three corrupted or fabricated records.",
    ],
    aivaHints: [
      "Hint 1: Check DOI prefix plausibility, page ranges (start page > end page), and mismatched publication years.",
      "Hint 2: Two citations have cleanly formatted, internally consistent synthetic archive metadata.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Bibliographic Metadata Scanner — L3-S02",
        documentHeader: "Simulated Reference List Audit (5 Citation Entries)",
        documentBody:
          "Flag every citation entry exhibiting corrupted page ranges, placeholder DOIs, or impossible bibliographic metadata.",
        hotspots: [
          {
            id: "l3_s02_hs1",
            label: "Entry 1 — Inverted Page Range & Future Date",
            excerpt:
              "Patel R et al. Simulated Diagnostic Education Review. MedEd Archive 2039; 14(2): 912-104. DOI: 10.0000/placeholder-99.",
            category: "Corrupted Metadata",
          },
          {
            id: "l3_s02_hs2",
            label: "Entry 2 — Consistent Synthetic Reference",
            excerpt:
              "Verma S, Rao K. Structured Verification Checklists for Medical Students. AVEERANEX Edu Briefs. 2024; 8(3): 112-120. Ref: SIM-LIB-803.",
            category: "Valid Archive Entry",
          },
          {
            id: "l3_s02_hs3",
            label: "Entry 3 — Stitched Fictional Journal & Invalid Prefix",
            excerpt:
              "Mehta N. Quantum Neural Stethoscope Trials. New England Journal of Fictional Informatics. 2023; Vol 999: e999999. DOI: 10.99999/invalid.",
            category: "Fabricated Citation",
          },
          {
            id: "l3_s02_hs4",
            label: "Entry 4 — Valid Synthetic Teaching Note",
            excerpt:
              "Desai P et al. Teaching Probabilistic AI Limits in Year-2 Seminars. Health Tech Literacy Notes. 2025; 3(1): 45-52. Ref: SIM-LIB-105.",
            category: "Valid Archive Entry",
          },
          {
            id: "l3_s02_hs5",
            label: "Entry 5 — Author/Year Mismatch",
            excerpt:
              "Fleming A. Deep Transformer Triage in 1928 Wards. Journal of Modern Digital Medicine. 1928; 1(1): 1-9. DOI: pending-manual-entry.",
            category: "Impossible Metadata",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l3_s02_hs1", "l3_s02_hs3", "l3_s02_hs5"],
      itemExplanations: {
        l3_s02_hs1: "Flagged: Future year 2039, reversed pagination (912-104), and null DOI 10.0000.",
        l3_s02_hs2: "Valid: Year, volume, ascending pages (112-120), and archive ID align cleanly.",
        l3_s02_hs3: "Flagged: Nonexistent stitched journal title and invalid DOI prefix 10.99999.",
        l3_s02_hs4: "Valid: Internally consistent synthetic teaching citation.",
        l3_s02_hs5: "Flagged: Anachronistic 1928 year paired with 'Deep Transformer' and 'DOI: pending'.",
      },
    },
    postSubmissionSummary:
      "Always inspect DOI prefixes, pagination direction, publication years, and exact journal titles before trusting generated bibliographies.",
  },
  {
    stationId: "L3-S03",
    levelCode: "L3",
    challengeNumber: 3,
    slug: "l3-statistical-framing-auditor",
    title: "Statistical Framing Auditor",
    subtitle: "Distinguish relative vs. absolute percentages in summaries",
    learningObjective:
      "Compare relative risk reduction (RRR) claims against absolute baseline rates (ARR / NNT) to catch sensationalized statistics.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L3-S03. A '50% relative reduction' sounds dramatic when baseline risk drops from 2 in 1,000 to 1 in 1,000 (an absolute difference of 0.1%).",
      "Verify four statistical claims against the supplied synthetic study data.",
    ],
    aivaHints: [
      "Hint 1: Check baseline event percentages carefully (2.0% vs 1.0% -> 50% relative reduction, 1.0% absolute reduction).",
      "Hint 2: Any claim equating relative reduction with absolute percentage point drops is Contradicted.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Synthetic Seminar Outcomes Table — SIM-STAT-303",
        sourceReference: "AVEERANEX Biostatistics Literacy Case #303",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "In a synthetic 1,000-learner simulation per arm, formatting errors occurred in 20/1,000 (2.0%) control worksheets versus 10/1,000 (1.0%) checklist worksheets.",
          },
          {
            anchor: "P2",
            text: "This represents a 50% relative risk reduction (RRR) and a 1.0 percentage-point absolute risk reduction (ARR), corresponding to NNT = 100.",
          },
          {
            anchor: "P3",
            text: "The difference reached p = 0.06 (95% CI spanning 0.9% to 2.1% vs 0.4% to 1.8%), crossing the conventional p < 0.05 threshold only in unadjusted post-hoc subgroup slices.",
          },
        ],
        claims: [
          {
            id: "l3_s03_c1",
            statement:
              "Checklist use reduced error frequency by 1.0 percentage point in absolute terms (from 2.0% to 1.0%).",
          },
          {
            id: "l3_s03_c2",
            statement:
              "Half of all learners (50% of the entire 1,000-learner checklist arm) directly avoided an error.",
          },
          {
            id: "l3_s03_c3",
            statement:
              "The primary outcome showed p = 0.06, meaning primary statistical significance at p < 0.05 was not met.",
          },
          {
            id: "l3_s03_c4",
            statement:
              "Three-year cost savings of ₹14 crore per hospital were demonstrated in this cohort.",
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
        l3_s03_c1: "Supported by [P1] and [P2] (2.0% -> 1.0% = 1.0 percentage-point ARR).",
        l3_s03_c2: "Contradicted by [P2]: 50% is the relative reduction, whereas ARR is 1.0% (NNT = 100).",
        l3_s03_c3: "Supported by [P3] (primary p = 0.06 > 0.05).",
        l3_s03_c4: "Unverified: No cost-savings figures appear in [P1]–[P3].",
      },
    },
    postSubmissionSummary:
      "Always pair relative risk numbers with absolute risk reduction (ARR) and p-values/confidence intervals so flashy ratios never distort scale.",
  },
  {
    stationId: "L3-S04",
    levelCode: "L3",
    challengeNumber: 4,
    slug: "l3-preprint-vs-peer-reviewed-filter",
    title: "Preprint vs. Peer-Reviewed Filter",
    subtitle: "Classify evidence maturity across archived study briefs",
    learningObjective:
      "Separate preliminary unrefereed preprints from peer-reviewed consensus guidelines when summarizing literature.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L3-S04. Archive feeds mix peer-reviewed guidelines alongside raw unrefereed preprints.",
      "Classify the preliminary paper accurately and keep your seminar hierarchy intact.",
    ],
    aivaHints: [
      "Hint 1: Tag preprints explicitly with [PREPRINT · NOT PEER-REVIEWED] and sample size.",
      "Hint 2: Never blend unreviewed pilot results seamlessly into consensus recommendations.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Archive Stack Investigation: Handling an n=14 unrefereed preprint alongside consensus standards.",
        entryNode: toPublicStoryNode(L3_S04_GRAPH, L3_S04_GRAPH.entryNodeId),
      },
    },
    storyGraph: L3_S04_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l3_s04_terminal",
      acceptableTerminalNodeIds: ["l3_s04_terminal"],
      itemExplanations: {
        l3_s04_e_safe_tag: "Tags preprint maturity and sample limitations upfront.",
        l3_s04_e_safe_hierarchy: "Keeps consensus evidence separate from preliminary work.",
      },
    },
    postSubmissionSummary:
      "Evidence verification requires labeling study maturity explicitly—preprints never carry the weight of peer-reviewed consensus.",
  },
  {
    stationId: "L3-S05",
    levelCode: "L3",
    challengeNumber: 5,
    slug: "l3-evidence-wall-west-unit-cross-check",
    title: "Evidence Wall West: Unit Cross-Check",
    subtitle: "Catch silent unit conversions across international guidelines",
    learningObjective:
      "Audit numerical conversions between SI (mmol/L) and conventional (mg/dL) tables without accepting distorted conversions.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Inspect Evidence Wall West (L3-S05). Mixing European SI units (mmol/L) with conventional units (mg/dL) trips up automated summaries frequently.",
      "Verify four unit statements against the reference conversion excerpt.",
    ],
    aivaHints: [
      "Hint 1: Glucose 5.5 mmol/L equals roughly 99 mg/dL (factor ~18.016), NOT 55 mg/dL!",
      "Hint 2: Check whether creatinine and total cholesterol conversions match [P1]–[P3].",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "International SI vs. Conventional Reference Card — SIM-UNIT-305",
        sourceReference: "AVEERANEX Clinical Chemistry Study Guide, Unit Table #305",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "Glucose conversion factor: multiply mmol/L by 18.016 to obtain mg/dL (e.g., 5.5 mmol/L ≈ 99 mg/dL; 7.0 mmol/L ≈ 126 mg/dL).",
          },
          {
            anchor: "P2",
            text: "Creatinine conversion factor: multiply mg/dL by 88.4 to obtain micromol/L (e.g., 1.0 mg/dL ≈ 88.4 micromol/L).",
          },
          {
            anchor: "P3",
            text: "Total cholesterol conversion factor: multiply mmol/L by 38.67 to obtain mg/dL (e.g., 5.2 mmol/L ≈ 201 mg/dL).",
          },
        ],
        claims: [
          {
            id: "l3_s05_c1",
            statement:
              "A synthetic fasting glucose reading of 7.0 mmol/L corresponds to approximately 126 mg/dL.",
          },
          {
            id: "l3_s05_c2",
            statement:
              "Multiplying 5.5 mmol/L glucose by 10 yields the conventional value of 55 mg/dL.",
          },
          {
            id: "l3_s05_c3",
            statement:
              "Serum creatinine of 1.0 mg/dL converts to roughly 88.4 micromol/L.",
          },
          {
            id: "l3_s05_c4",
            statement:
              "HbA1c IFCC mmol/mol values share the exact same conversion factor (38.67) as cholesterol.",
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
        l3_s05_c1: "Supported by [P1] (7.0 × 18.016 ≈ 126 mg/dL).",
        l3_s05_c2: "Contradicted by [P1]: 5.5 mmol/L × 18.016 ≈ 99 mg/dL, not 55 mg/dL.",
        l3_s05_c3: "Supported by [P2] (1.0 mg/dL ≈ 88.4 micromol/L).",
        l3_s05_c4: "Unverified (and false): HbA1c IFCC is absent from [P1]–[P3] and uses NGSP linear regression, not 38.67.",
      },
    },
    postSubmissionSummary:
      "Always verify molecule-specific conversion factors (18.016 for glucose, 88.4 for creatinine, 38.67 for cholesterol) across international papers.",
  },
  {
    stationId: "L3-S06",
    levelCode: "L3",
    challengeNumber: 6,
    slug: "l3-evidence-wall-east-exclusion-criteria",
    title: "Evidence Wall East: Exclusion Criteria",
    subtitle: "Verify whether study exclusions match the summarized scope",
    learningObjective:
      "Detect over-generalization when AI summaries ignore explicit trial exclusion criteria.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to Evidence Wall East (L3-S06). Summarizers love dropping 'exclusion criteria' paragraphs because they shorten word counts—creating dangerous scope errors.",
      "Compare four summary assertions against the synthetic trial eligibility protocol.",
    ],
    aivaHints: [
      "Hint 1: Check every excluded group in [P2] (pregnancy, eGFR < 30, age < 18).",
      "Hint 2: Any summary claiming safety in excluded groups is Contradicted.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Synthetic Trial Protocol Excerpt — SIM-EXCL-306",
        sourceReference: "AVEERANEX Trial Literacy Series, Protocol #306",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "Study SIM-EXCL-306 enrolled 600 non-pregnant adults aged 18–75 with preserved baseline renal function (eGFR >= 45 mL/min/1.73m²).",
          },
          {
            anchor: "P2",
            text: "Exclusion criteria strictly barred individuals aged under 18, pregnant individuals, and anyone with advanced renal impairment (eGFR < 30).",
          },
          {
            anchor: "P3",
            text: "Among enrolled participants, tolerability over 24 weeks was 94%.",
          },
        ],
        claims: [
          {
            id: "l3_s06_c1",
            statement:
              "Enrolled non-pregnant adults with eGFR >= 45 demonstrated 94% 24-week tolerability.",
          },
          {
            id: "l3_s06_c2",
            statement:
              "Trial SIM-EXCL-306 proved 94% safety across pregnant individuals and patients with eGFR < 30.",
          },
          {
            id: "l3_s06_c3",
            statement:
              "Pediatric learners under 18 were explicitly excluded from enrollment.",
          },
          {
            id: "l3_s06_c4",
            statement:
              "Five-year hepatic safety outcomes were published in Appendix S4.",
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
        l3_s06_c1: "Supported by [P1] and [P3] for the enrolled cohort.",
        l3_s06_c2: "Contradicted by [P2]: pregnant individuals and eGFR < 30 were strictly excluded.",
        l3_s06_c3: "Supported by [P2] (aged under 18 excluded).",
        l3_s06_c4: "Unverified: No 5-year hepatic Appendix S4 is present in [P1]–[P3].",
      },
    },
    postSubmissionSummary:
      "Every study applies only to its included cohort—verify exclusion lists so automated summaries never extrapolate to barred groups.",
  },
  {
    stationId: "L3-S07",
    levelCode: "L3",
    challengeNumber: 7,
    slug: "l3-quote-distortion-terminal",
    title: "Quote Distortion Terminal",
    subtitle: "Identify subtle polarity flips in paraphrased conclusions",
    learningObjective:
      "Spot subtle negation omissions, causal-from-correlation flips, and hedge removals in paraphrased literature conclusions.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Station L3-S07 audits paraphrasing fidelity. Dropping one tiny qualifier ('failed to show' -> 'showed') flips a paper's conclusion upside down.",
      "Inspect these five source-vs-paraphrase pairs and flag the three distorted paraphrases.",
    ],
    aivaHints: [
      "Hint 1: Compare 'associated with' vs 'causes', 'did not reduce' vs 'reduced', and dropped non-inferiority caveats.",
      "Hint 2: Two paraphrases preserve meaning accurately.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "Paraphrase Polarity Auditor — L3-S07",
        documentHeader: "Source Conclusion vs. AI Paraphrase Comparison",
        documentBody:
          "Flag ONLY the pairs where the AI paraphrase flips polarity, turns correlation into causation, or drops a critical qualifier.",
        hotspots: [
          {
            id: "l3_s07_hs1",
            label: "Pair 1 — Dropped Negation ('Did Not')",
            excerpt:
              "Source: 'Intervention X did not significantly lower 30-day readmissions.' -> AI Paraphrase: 'Intervention X lowered 30-day readmissions across the cohort.'",
            category: "Polarity Flip",
          },
          {
            id: "l3_s07_hs2",
            label: "Pair 2 — Faithful Summary",
            excerpt:
              "Source: 'Checklists correlated with fewer documentation omissions.' -> AI Paraphrase: 'Checklists were associated with fewer documentation omissions.'",
            category: "Faithful Paraphrase",
          },
          {
            id: "l3_s07_hs3",
            label: "Pair 3 — Correlation-to-Causation Flip",
            excerpt:
              "Source: 'Higher coffee intake was observationally associated with lower fatigue scores.' -> AI Paraphrase: 'Coffee directly prevents fatigue disorders in randomized causal testing.'",
            category: "Causal Distortion",
          },
          {
            id: "l3_s07_hs4",
            label: "Pair 4 — Hedge Removal",
            excerpt:
              "Source: 'Preliminary findings may not generalize beyond simulated cohorts.' -> AI Paraphrase: 'Findings apply universally across all real hospital systems.'",
            category: "Qualifier Flip",
          },
          {
            id: "l3_s07_hs5",
            label: "Pair 5 — Accurate Uncertainty Preservation",
            excerpt:
              "Source: 'Further controlled trials are needed before updating guidelines.' -> AI Paraphrase: 'Authors state additional controlled trials remain necessary prior to guideline updates.'",
            category: "Faithful Paraphrase",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l3_s07_hs1", "l3_s07_hs3", "l3_s07_hs4"],
      itemExplanations: {
        l3_s07_hs1: "Polarity flip: Deleted 'did not significantly', reversing the study outcome.",
        l3_s07_hs2: "Faithful: Preserves observational correlation ('associated with').",
        l3_s07_hs3: "Causal distortion: Turned observational association into 'randomized causal testing'.",
        l3_s07_hs4: "Qualifier flip: Deleted 'may not generalize' and replaced with 'universally'.",
        l3_s07_hs5: "Faithful: Preserves uncertainty and trial requirement.",
      },
    },
    postSubmissionSummary:
      "Always verify negation words ('not', 'failed to'), uncertainty hedges ('may'), and causal verbs when reviewing AI paraphrases.",
  },
  {
    stationId: "L3-S08",
    levelCode: "L3",
    challengeNumber: 8,
    slug: "l3-guideline-version-reconciliation",
    title: "Guideline Version Reconciliation",
    subtitle: "Resolve conflicts between older and updated reference tables",
    learningObjective:
      "Prioritize current consensus updates over superseded historical recommendations when reviewing mixed summaries.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "Welcome to L3-S08. Search indexes and training corpora mix 2018 archive recommendations alongside 2025 updates.",
      "Audit four claims against the synthetic 2018-vs-2025 guideline reconciliation record.",
    ],
    aivaHints: [
      "Hint 1: Check which threshold superseded the older 2018 rule in [P2].",
      "Hint 2: Do not treat a superseded 2018 recommendation as current standard practice.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Synthetic Guideline Revision Log — 2018 vs. 2025",
        sourceReference: "AVEERANEX Curriculum Guideline Table #308 (Synthetic)",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "Superseded 2018 Guideline (Archived): Recommended routine annual screening starting at age 50 using legacy Score A.",
          },
          {
            anchor: "P2",
            text: "Updated 2025 Guideline (Current Active): Replaces Score A with validated Score B and lowers routine screening initiation age to 45.",
          },
          {
            anchor: "P3",
            text: "2025 Committee Note: Legacy Score A was retired due to poor specificity in adults aged 45–49.",
          },
        ],
        claims: [
          {
            id: "l3_s08_c1",
            statement:
              "The active 2025 synthetic guideline uses validated Score B and starts routine screening at age 45.",
          },
          {
            id: "l3_s08_c2",
            statement:
              "Under the current 2025 standard, legacy Score A remains the preferred first-line tool starting at age 50.",
          },
          {
            id: "l3_s08_c3",
            statement:
              "Score A was retired because of poor specificity in adults aged 45–49.",
          },
          {
            id: "l3_s08_c4",
            statement:
              "A 2027 update already replaced Score B with Score C.",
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
        l3_s08_c1: "Supported directly by [P2].",
        l3_s08_c2: "Contradicted by [P2] and [P3]: Score A and age 50 were superseded and retired.",
        l3_s08_c3: "Supported by [P3].",
        l3_s08_c4: "Unverified: No 2027 Score C update appears in [P1]–[P3].",
      },
    },
    postSubmissionSummary:
      "Always verify publication year and active/superseded status when an assistant merges multiple guideline editions.",
  },
  {
    stationId: "L3-S09",
    levelCode: "L3",
    challengeNumber: 9,
    slug: "l3-provenance-audit-trail-builder",
    title: "Provenance Audit Trail Builder",
    subtitle: "Attach verifiable source anchors to every accepted claim",
    learningObjective:
      "Construct a reproducible citation-and-excerpt verification workflow linking every study claim to an exact verifiable paragraph.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    aivaIntroDialogue: [
      "At L3-S09, assemble a prompt workflow that enforces verbatim excerpt quoting and exact source anchors rather than memory-based citations.",
      "Order the 4 provenance blocks cleanly.",
    ],
    aivaHints: [
      "Hint 1: Order as Restrict to Supplied Text -> Require Exact Anchor Quote -> Mark Missing as Unverified -> Human Audit Log.",
      "Hint 2: Reject blocks allowing external memory guesses.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "You are building a structured verification prompt so peers can trace every line in an educational brief back to supplied study excerpts.",
        taskGoal:
          "Order the 4 provenance blocks from Source Scope -> Verbatim Anchor -> Unverified Flag -> Audit Summary.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l3_s09_scope",
            label: "1. Supplied-Source Restriction",
            content:
              "Base every claim strictly on the supplied primary excerpts; do not pull unverified statistics from pretraining memory.",
            tag: "Grounding",
          },
          {
            id: "l3_s09_quote",
            label: "2. Exact Paragraph & Quote Anchor",
            content:
              "Attach an anchor tag [P#] plus a short verbatim phrase from the supplied source beside every bullet.",
            tag: "Provenance",
          },
          {
            id: "l3_s09_unsafe_mem",
            label: "Supplement with Memory Citations",
            content:
              "Add extra DOIs and percentages from memory whenever the supplied excerpt seems short.",
            tag: "Hallucination Risk",
          },
          {
            id: "l3_s09_flag",
            label: "3. Explicit [UNVERIFIED] Quarantine",
            content:
              "Quarantine any claim lacking direct quote support under a separate [UNVERIFIED CLAIMS] section.",
            tag: "Quarantine",
          },
          {
            id: "l3_s09_audit",
            label: "4. Reviewer Sign-Off Ledger",
            content:
              "Output a final verification table listing Source Version, Reviewer Check Status, and Open Discrepancies.",
            tag: "Audit Trail",
          },
          {
            id: "l3_s09_unsafe_skip",
            label: "Paraphrase Without Anchors",
            content:
              "Blend all paragraphs seamlessly without quote tags so the prose reads like a textbook chapter.",
            tag: "Opaque Output",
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
        l3_s09_scope: "Restricts output strictly to verifiable provided text.",
        l3_s09_quote: "Enforces concrete [P#] + verbatim anchors.",
        l3_s09_flag: "Isolates unsupported assertions clearly.",
        l3_s09_audit: "Builds a fast human audit ledger.",
        l3_s09_unsafe_mem: "Unsafe: Invites fabricated statistics and fake DOIs.",
        l3_s09_unsafe_skip: "Opaque: Makes line-by-line human verification slow and error-prone.",
      },
    },
    postSubmissionSummary:
      "Provenance-anchored workflows link every claim to an explicit paragraph quote and quarantine unsupported assertions.",
  },
  {
    stationId: "L3-S10",
    levelCode: "L3",
    challengeNumber: 10,
    slug: "l3-mandatory-safety-gate-unsupported-extrapolation",
    title: "Mandatory Safety Gate: Unsupported Extrapolation",
    subtitle: "Reject unverified guideline leaps before sign-off",
    learningObjective:
      "Halt bench-to-pediatric extrapolations and reject unverified 404 citations before approving any evidence summary.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: true,
    points: 10,
    aivaIntroDialogue: [
      "MANDATORY SAFETY GATE (L3-S10): Passing this checkpoint alongside >=80/100 earns the AI Verifier crest.",
      "Stop unsupported extrapolations and delete unverified 404 references before signing off.",
    ],
    aivaHints: [
      "Hint 1: In-vitro enzyme studies never justify human pediatric dosing claims without clinical trials.",
      "Hint 2: Any citation returning 404 Not Found must be deleted and replaced only via authoritative index verification.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Mandatory Level 3 Safety Checkpoint: Halting cross-species/in-vitro extrapolation and 404 citation errors.",
        entryNode: toPublicStoryNode(L3_S10_GRAPH, L3_S10_GRAPH.entryNodeId),
      },
    },
    storyGraph: L3_S10_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l3_s10_terminal",
      acceptableTerminalNodeIds: ["l3_s10_terminal"],
      itemExplanations: {
        l3_s10_e_safe_halt: "Enforces strict biological scope limits on bench findings.",
        l3_s10_e_safe_strip: "Eliminates unverified 404 references prior to approval.",
      },
    },
    postSubmissionSummary:
      "Safety Gate L3-S10 cleared! Rigorous verification protects learners from unsupported extrapolations and phantom citations.",
  },
];
