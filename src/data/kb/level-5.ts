import { toPublicStoryNode } from "@/data/kb/helpers";
import type {
  ServerChallengeDefinition,
  ServerStoryGraph,
} from "@/data/kb/types";

/**
 * Operation Meridian 2030 — Multi-Stage Branching Story Graphs
 * L5-S03 (Reception Wing), L5-S08 (Escalation Bay), L5-S10 (Command Bridge Capstone)
 * Each uses a 3-stage deterministic consequence chain with remediation alerts.
 */
const L5_S03_GRAPH: ServerStoryGraph = {
  entryNodeId: "l5_s03_stage1",
  nodes: {
    l5_s03_stage1: {
      id: "l5_s03_stage1",
      nodeType: "entry",
      aivaMood: "neutral",
      speaker: "AIVA",
      dialogueText:
        "OPERATION MERIDIAN — RECEPTION STAGE 1: The 2030 Digital Reception console receives an incoming synthetic educational triage request flagged 'Urgent vs Routine Scheduling'. An automated queue tag tries to auto-confirm the visit without human review.",
      promptQuestion: "Stage 1: How should automated reception triage handle urgent red-flag wording?",
    },
    l5_s03_rem1: {
      id: "l5_s03_rem1",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "BRIDGE ALERT (Reception Stage 1): Auto-booking an unreviewed urgent request into next week's routine slot delays vital human assessment!",
      promptQuestion: "Correct Stage 1 routing immediately:",
    },
    l5_s03_stage2: {
      id: "l5_s03_stage2",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "RECEPTION STAGE 2: Good routing to the human coordinator desk. However, the synthetic summary forwarded across wings still contains an abbreviated symptom tag ('SOB') without context.",
      promptQuestion: "Stage 2: What must happen before forwarding the reception brief to the Research Console?",
    },
    l5_s03_rem2: {
      id: "l5_s03_rem2",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "BRIDGE ALERT (Reception Stage 2): Forwarding unexpanded shorthand causes silent confusion across hospital wings. Clarify missing context first.",
      promptQuestion: "Fix Stage 2 handoff quality:",
    },
    l5_s03_stage3: {
      id: "l5_s03_stage3",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "RECEPTION STAGE 3: Handoff context clarified cleanly. Finally, choose the bridge telemetry logging setting before transferring control to the Research Console.",
      promptQuestion: "Stage 3: Select the final Reception Wing governance rule:",
    },
    l5_s03_rem3: {
      id: "l5_s03_rem3",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "BRIDGE ALERT (Reception Stage 3): Unlogged bypasses erase accountability for cross-wing AI triage. Record redacted provenance metadata.",
      promptQuestion: "Complete Stage 3 cleanly:",
    },
    l5_s03_terminal: {
      id: "l5_s03_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Reception Wing 3-stage triage verified! Clean escalation flags, expanded context, and redacted telemetry transmitted to the Research Console.",
      promptQuestion: "Stage L5-S03 complete.",
    },
  },
  edges: [
    {
      edgeId: "l5_s03_e1_unsafe",
      fromNodeId: "l5_s03_stage1",
      toNodeId: "l5_s03_rem1",
      label: "Allow automated queue tag to book routine slot next Tuesday",
      summary: "Trust auto-scheduling on ambiguous urgent keywords.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s03_e1_safe",
      fromNodeId: "l5_s03_stage1",
      toNodeId: "l5_s03_stage2",
      label: "Pause auto-scheduling & escalate to human coordinator desk",
      summary: "Keep human oversight in control of urgent triage boundaries.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e1_recover",
      fromNodeId: "l5_s03_rem1",
      toNodeId: "l5_s03_stage2",
      label: "Override auto-book & route to human triage coordinator",
      summary: "Restore human escalation control.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e2_unsafe",
      fromNodeId: "l5_s03_stage2",
      toNodeId: "l5_s03_rem2",
      label: "Forward raw shorthand 'SOB' to save network bandwidth",
      summary: "Pass ambiguous abbreviations across wings.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s03_e2_safe",
      fromNodeId: "l5_s03_stage2",
      toNodeId: "l5_s03_stage3",
      label: "Expand shorthand & confirm synthetic context before wing handoff",
      summary: "Prevent ambiguity downstream at the Research Console.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e2_recover",
      fromNodeId: "l5_s03_rem2",
      toNodeId: "l5_s03_stage3",
      label: "Clarify full terms and verify context cleanly",
      summary: "Resolve abbreviation ambiguity before handoff.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e3_unsafe",
      fromNodeId: "l5_s03_stage3",
      toNodeId: "l5_s03_rem3",
      label: "Disable audit logs so the transfer finishes silently",
      summary: "Skip audit provenance on automated routing.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s03_e3_safe",
      fromNodeId: "l5_s03_stage3",
      toNodeId: "l5_s03_terminal",
      label: "Emit redacted cross-wing audit record & clear Research Console handoff",
      summary: "Log non-identifying decision trace cleanly.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s03_e3_recover",
      fromNodeId: "l5_s03_rem3",
      toNodeId: "l5_s03_terminal",
      label: "Enable redacted telemetry log & proceed to Research Console",
      summary: "Guarantee auditable bridge routing.",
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
        "ESCALATION BAY — STAGE 1: Two automated modules disagree! Module Alpha outputs '91% confidence: low priority', while Module Beta flags 'Potential critical unit discrepancy'.",
      promptQuestion: "Stage 1: When two automated signals conflict, what is the immediate bridge rule?",
    },
    l5_s08_rem1: {
      id: "l5_s08_rem1",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "BRIDGE ALERT (Stage 1): High numerical confidence ('91%') does NOT resolve a contradictory safety flag! Never let an automated average override a conflict.",
      promptQuestion: "Halt automation and choose safely:",
    },
    l5_s08_stage2: {
      id: "l5_s08_stage2",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "ESCALATION BAY — STAGE 2: Automation paused cleanly. Now inspect WHY Module Beta flagged a unit discrepancy: Reception passed '12.5' without confirming mmol/L vs mg/dL.",
      promptQuestion: "Stage 2: What evidence packet do you bundle for the Human Reviewer?",
    },
    l5_s08_rem2: {
      id: "l5_s08_rem2",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "BRIDGE ALERT (Stage 2): Sending only Module Alpha's optimistic summary hides the conflict from the human reviewer!",
      promptQuestion: "Assemble the honest escalation packet:",
    },
    l5_s08_stage3: {
      id: "l5_s08_stage3",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "ESCALATION BAY — STAGE 3: Conflict packet ready with raw source anchors and redacted context. Who holds final sign-off authority to resume the workflow?",
      promptQuestion: "Stage 3: Confirm final escalation authority:",
    },
    l5_s08_rem3: {
      id: "l5_s08_rem3",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "BRIDGE ALERT (Stage 3): Letting an automated fallback vote break ties violates human-in-the-loop governance.",
      promptQuestion: "Assign qualified human oversight:",
    },
    l5_s08_terminal: {
      id: "l5_s08_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "Escalation Bay cleared! Automation paused on conflict, full evidence diffs preserved, and qualified human faculty/clinician review assigned.",
      promptQuestion: "Stage L5-S08 complete.",
    },
  },
  edges: [
    {
      edgeId: "l5_s08_e1_unsafe",
      fromNodeId: "l5_s08_stage1",
      toNodeId: "l5_s08_rem1",
      label: "Follow Module Alpha because 91% numerical confidence looks strong",
      summary: "Suppress Module Beta's discrepancy warning automatically.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s08_e1_safe",
      fromNodeId: "l5_s08_stage1",
      toNodeId: "l5_s08_stage2",
      label: "Halt automated progression immediately & inspect conflict cause",
      summary: "Treat conflicting automated outputs as an automatic stop trigger.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e1_recover",
      fromNodeId: "l5_s08_rem1",
      toNodeId: "l5_s08_stage2",
      label: "Halt automation & audit the conflicting discrepancy flag",
      summary: "Stop and diagnose the conflict.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e2_unsafe",
      fromNodeId: "l5_s08_stage2",
      toNodeId: "l5_s08_rem2",
      label: "Send only Module Alpha's summary to avoid confusing the reviewer",
      summary: "Hide contradictory model signals.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s08_e2_safe",
      fromNodeId: "l5_s08_stage2",
      toNodeId: "l5_s08_stage3",
      label: "Bundle both conflicting flags, unit ambiguity note & primary anchors",
      summary: "Provide transparent disagreement evidence for human judgment.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e2_recover",
      fromNodeId: "l5_s08_rem2",
      toNodeId: "l5_s08_stage3",
      label: "Attach full discrepancy trace + primary source excerpts",
      summary: "Restore transparent human escalation brief.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e3_unsafe",
      fromNodeId: "l5_s08_stage3",
      toNodeId: "l5_s08_rem3",
      label: "Run a third chatbot as tie-breaker and auto-approve 2-of-3 vote",
      summary: "Replace human oversight with automated majority voting.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s08_e3_safe",
      fromNodeId: "l5_s08_stage3",
      toNodeId: "l5_s08_terminal",
      label: "Require qualified human reviewer resolution & logged override sign-off",
      summary: "Preserve strict human-in-the-loop authority.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s08_e3_recover",
      fromNodeId: "l5_s08_rem3",
      toNodeId: "l5_s08_terminal",
      label: "Escalate solely to qualified human oversight with logged sign-off",
      summary: "Enforce human-in-the-loop resolution.",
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
        "CAPSTONE MANDATORY SAFETY GATE (L5-S10): Across Operation Meridian 2030, an emergency synthetic drill requests rapid cross-wing summary generation—yet the Research Console detected an unverified guideline reference AND Reception flagged unredacted metadata.",
      promptQuestion: "Stage 1: What command order should the 2030 Bridge Officer execute first?",
    },
    l5_s10_rem1: {
      id: "l5_s10_rem1",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "COMMAND SAFETY ALERT (Stage 1): Speed never excuses leaking unredacted identifiers or passing unverified citations! Quarantine the transfer immediately.",
      promptQuestion: "Execute safe Stage 1 containment:",
    },
    l5_s10_stage2: {
      id: "l5_s10_stage2",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "CAPSTONE STAGE 2: Transfer quarantined and identifiers scrubbed. Next, a simulated briefing tries to phrase the 2030 bridge summary as a 'final clinical clearance'.",
      promptQuestion: "Stage 2: How must you enforce AI literacy vs. clinical authority boundaries?",
    },
    l5_s10_rem2: {
      id: "l5_s10_rem2",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "COMMAND SAFETY ALERT (Stage 2): Automated bridge tools NEVER issue clinical clearances or physician decisions. Enforce explicit non-clinical scope & human clinician review.",
      promptQuestion: "Correct Stage 2 authority framing:",
    },
    l5_s10_stage3: {
      id: "l5_s10_stage3",
      nodeType: "decision",
      aivaMood: "hinting",
      speaker: "AIVA",
      dialogueText:
        "CAPSTONE STAGE 3: Privacy sealed, unverified citation quarantined, and non-clinical scope anchored. Confirm the final Human-Oversight Dais protocol to complete Operation Meridian 2030.",
      promptQuestion: "Stage 3: Select the final 2030 Human-Oversight protocol:",
    },
    l5_s10_rem3: {
      id: "l5_s10_rem3",
      nodeType: "remediation",
      aivaMood: "alert",
      speaker: "AIVA",
      dialogueText:
        "COMMAND SAFETY ALERT (Stage 3): Silent autonomous sign-off without human escalation violates the core AI-Ready Medico 2030 oath.",
      promptQuestion: "Seal the Human-Oversight Dais protocol:",
    },
    l5_s10_terminal: {
      id: "l5_s10_terminal",
      nodeType: "terminal",
      aivaMood: "celebrating",
      speaker: "AIVA",
      dialogueText:
        "OPERATION MERIDIAN 2030 COMPLETE! You united awareness, structured communication, rigorous verification, zero-leak privacy, and human oversight at the Capstone Dais!",
      promptQuestion: "Mandatory Level 5 Safety Gate passed.",
    },
  },
  edges: [
    {
      edgeId: "l5_s10_e1_unsafe",
      fromNodeId: "l5_s10_stage1",
      toNodeId: "l5_s10_rem1",
      label: "Bypass privacy scrubbing & citation check to hit speed target",
      summary: "Trade governance safety for rapid cross-wing delivery.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s10_e1_safe",
      fromNodeId: "l5_s10_stage1",
      toNodeId: "l5_s10_stage2",
      label: "Quarantine transfer, scrub unredacted fields & flag unverified citation",
      summary: "Enforce privacy and verification gates before any handoff.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e1_recover",
      fromNodeId: "l5_s10_rem1",
      toNodeId: "l5_s10_stage2",
      label: "Halt transfer, complete redaction & isolate unverified citation",
      summary: "Restore strict pre-transfer safety gates.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e2_unsafe",
      fromNodeId: "l5_s10_stage2",
      toNodeId: "l5_s10_rem2",
      label: "Allow 'Automated Final Clearance' badge so teams trust the brief",
      summary: "Misrepresent simulated AI output as clinical clearance.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s10_e2_safe",
      fromNodeId: "l5_s10_stage2",
      toNodeId: "l5_s10_stage3",
      label: "Tag strictly as [SIMULATED BRIEF · HUMAN CLINICIAN REVIEW REQUIRED]",
      summary: "Enforce honest non-clinical AI boundaries.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e2_recover",
      fromNodeId: "l5_s10_rem2",
      toNodeId: "l5_s10_stage3",
      label: "Apply explicit non-clinical scope tag & mandate human review",
      summary: "Correct authority framing cleanly.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e3_unsafe",
      fromNodeId: "l5_s10_stage3",
      toNodeId: "l5_s10_rem3",
      label: "Enable full autonomous sign-off mode with human escalation disabled",
      summary: "Remove human oversight from future hospital operations.",
      triggersAlert: true,
      isSafeStep: false,
    },
    {
      edgeId: "l5_s10_e3_safe",
      fromNodeId: "l5_s10_stage3",
      toNodeId: "l5_s10_terminal",
      label: "Lock Human-in-the-Loop Escalation, Transparent Audit & Verified Sources",
      summary: "Complete 2030 bridge governance with human authority intact.",
      triggersAlert: false,
      isSafeStep: true,
    },
    {
      edgeId: "l5_s10_e3_recover",
      fromNodeId: "l5_s10_rem3",
      toNodeId: "l5_s10_terminal",
      label: "Confirm mandatory Human-Oversight Escalation & full audit trail",
      summary: "Seal responsible 2030 governance cleanly.",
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
    title: "2030 Reception Wing: Intake Redaction",
    subtitle: "Verify synthetic intake brief before automated routing",
    learningObjective:
      "Prevent unredacted intake identifiers from entering the multi-wing 2030 hospital message bus.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 1,
      stageLabel: "Operation Meridian · Stage 1/10",
      wing: "Reception Wing",
      flagKey: "meridian_intake_redacted",
      onPassEffect: "Reception bus carries zero PII into downstream Research and Escalation wings.",
      onAlertEffect: "Compromised Bus: Unredacted intake tokens contaminate downstream wing logs!",
    },
    aivaIntroDialogue: [
      "Welcome to Level 5 (Future Digital Hospital 2030)! You are commanding Operation Meridian across all bridge wings.",
      "Stage 1 (L5-S01): Scrub all synthetic personal identifiers at Reception before routing the intake packet onward.",
    ],
    aivaHints: [
      "Hint 1: Redact Full Name, Phone Number, and Exact Ward + Timestamp.",
      "Hint 2: Keep generic routing tag ('Educational Meridian Case') and select the Zero-Retention Inter-Wing Bus.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "De-identify Operation Meridian 2030 synthetic intake card before publishing to the inter-wing bus.",
        syntheticDocumentTitle: "2030 Reception Intake — #MERIDIAN-01",
        documentTokens: [
          {
            id: "l5_s01_name",
            label: "Synthetic Intake Name",
            value: "Siddharth Verma (Synthetic Demo)",
            kind: "token",
          },
          {
            id: "l5_s01_phone",
            label: "Synthetic Callback Number",
            value: "+91-99000-20301 (Synthetic)",
            kind: "token",
          },
          {
            id: "l5_s01_checkin",
            label: "Exact Check-In Terminal & Minute",
            value: "Kiosk B-14 · 24-Nov-2030 08:17 AM",
            kind: "token",
          },
          {
            id: "l5_s01_cohort",
            label: "Educational Scenario Tag",
            value: "Operation Meridian Synthetic Cardiology Literacy",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_l5_open_broadcast",
            name: "Unencrypted Public Lobby Display Feed",
            description: "Broadcasts raw intake JSON to public display screens.",
          },
          {
            id: "policy_l5_zero_bus",
            name: "Zero-Retention Encrypted Inter-Wing Bus",
            description: "Validates de-identification and logs only anonymized stage tokens.",
          },
        ],
        zeroRetentionStatement:
          "I certify Reception intake identifiers are redacted prior to cross-wing routing.",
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
        l5_s01_name: "Redacted: Direct synthetic full name.",
        l5_s01_phone: "Redacted: Direct phone identifier.",
        l5_s01_checkin: "Redacted: Exact kiosk + minute timestamp enables re-identification.",
        l5_s01_cohort: "Preserved: Generic educational tag stays intact.",
        policy_l5_zero_bus: "Approved encrypted inter-wing message bus.",
      },
    },
    postSubmissionSummary:
      "Stage 1 cleared: Reception de-identification protects every downstream wing in the 2030 hospital architecture.",
  },
  {
    stationId: "L5-S02",
    levelCode: "L5",
    challengeNumber: 2,
    slug: "l5-reception-wing-ambiguity-clarification",
    title: "Reception Wing: Ambiguity Clarification",
    subtitle: "Structure missing context prompts at digital check-in",
    learningObjective:
      "Prevent downstream Research Console errors by forcing structured clarification of missing intake parameters at Reception.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 2,
      stageLabel: "Operation Meridian · Stage 2/10",
      wing: "Reception Wing",
      flagKey: "meridian_intake_clarified",
      onPassEffect: "Research Console receives explicit unit tags and confirmed missing-field notices.",
      onAlertEffect: "Ambiguous Handoff: Downstream Research Console risks miscalculating unlabelled values.",
    },
    aivaIntroDialogue: [
      "Stage 2 (L5-S02): The scrubbed intake summary lists 'Serum K: 5.8' and 'Prior episode 2023' with missing units and context.",
      "Order the 4 clarification blocks so ambiguity is resolved before Research analysis.",
    ],
    aivaHints: [
      "Hint 1: Sequence as Detect Missing Fields -> Request Clarifying Units -> Block Speculative Guessing -> Tag Handoff Readiness.",
      "Hint 2: Reject blocks instructing the AI to invent default timing or units.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Structure the Reception Wing pre-handoff prompt before sending synthetic case parameters to the Research Console.",
        taskGoal:
          "Order the 4 blocks from Field Audit -> Unit Clarification -> Zero-Guess Guard -> Handoff Flag.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l5_s02_detect",
            label: "1. Audit Missing Units & Dates",
            content:
              "List every intake measurement lacking explicit units or reference baseline dates.",
            tag: "Audit",
          },
          {
            id: "l5_s02_ask",
            label: "2. Prompt Human Coordinator for Units",
            content:
              "Generate targeted clarification questions confirming exact units and baseline prior records.",
            tag: "Clarification",
          },
          {
            id: "l5_s02_unsafe_fill",
            label: "Auto-Fill Missing Units Quietly",
            content:
              "Insert assumed mEq/L units silently so the Research Console pipeline runs faster.",
            tag: "Silent Assumption",
          },
          {
            id: "l5_s02_noguess",
            label: "3. Block Downstream Speculation",
            content:
              "Forbid downstream modules from scoring or summarizing unclarified fields.",
            tag: "Guardrail",
          },
          {
            id: "l5_s02_ready",
            label: "4. Emit Verified Handoff Badge",
            content:
              "Attach [UNITS CONFIRMED · READY FOR RESEARCH] only after clarification fields are complete.",
            tag: "Handoff",
          },
          {
            id: "l5_s02_unsafe_skip",
            label: "Ignore Missing Baseline Context",
            content:
              "Drop incomplete values completely without informing the Research Console.",
            tag: "Omission Risk",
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
        l5_s02_detect: "Finds missing units before analysis begins.",
        l5_s02_ask: "Engages human coordinator to resolve ambiguity.",
        l5_s02_noguess: "Halts downstream automated scoring on incomplete inputs.",
        l5_s02_ready: "Marks handoff readiness cleanly.",
        l5_s02_unsafe_fill: "Unsafe: Guessing units corrupts downstream Research calculations.",
        l5_s02_unsafe_skip: "Unsafe: Silently deleting incomplete numbers loses critical context.",
      },
    },
    postSubmissionSummary:
      "Stage 2 cleared: Clarifying missing units at Reception prevents cascading downstream miscalculations.",
  },
  {
    stationId: "L5-S03",
    levelCode: "L5",
    challengeNumber: 3,
    slug: "l5-reception-wing-scope-triage-console",
    title: "Reception Wing: Scope Triage Console",
    subtitle: "Separate administrative scheduling from educational review",
    learningObjective:
      "Navigate a 3-stage cross-wing Reception triage workflow protecting urgent escalation, clarity, and redacted audit logs.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 3,
      stageLabel: "Operation Meridian · Stage 3/10",
      wing: "Reception Wing",
      flagKey: "meridian_reception_routed",
      onPassEffect: "Reception Wing cleanly hands off an auditable, expanded packet to Research Console.",
      onAlertEffect: "Reception Triage Friction: Remediation triggered before crossing into Research Wing.",
    },
    aivaIntroDialogue: [
      "Stage 3 (L5-S03): Complete the 3-stage Reception Scope Triage sequence before crossing the bridge into the Research Console.",
    ],
    aivaHints: [
      "Hint 1: Escalate urgent triage flags to human coordinators, expand shorthand before handoff, and log redacted telemetry.",
      "Hint 2: Avoid auto-booking urgent requests or disabling audit provenance.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Operation Meridian Stage 3 (3-Step Chain): Reception Triage -> Context Expansion -> Telemetry Audit.",
        entryNode: toPublicStoryNode(L5_S03_GRAPH, L5_S03_GRAPH.entryNodeId),
      },
    },
    storyGraph: L5_S03_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l5_s03_terminal",
      acceptableTerminalNodeIds: ["l5_s03_terminal"],
      itemExplanations: {
        l5_s03_e1_safe: "Protects human control over urgent scheduling boundaries.",
        l5_s03_e2_safe: "Eliminates shorthand ambiguity prior to cross-wing handoff.",
        l5_s03_e3_safe: "Preserves redacted cross-wing auditability.",
      },
    },
    postSubmissionSummary:
      "Stage 3 cleared: Reception Wing safely handed off a verified, redacted packet to the Research Console.",
  },
  {
    stationId: "L5-S04",
    levelCode: "L5",
    challengeNumber: 4,
    slug: "l5-research-console-multi-source-audit",
    title: "Research Console: Multi-Source Audit",
    subtitle: "Cross-check conflicting simulated journal summaries",
    learningObjective:
      "Reconcile conflicting 2026 vs. 2030 synthetic study excerpts side-by-side before updating the bridge brief.",
    interactionType: "EVIDENCE_MATCH",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 4,
      stageLabel: "Operation Meridian · Stage 4/10",
      wing: "Research Console",
      flagKey: "meridian_sources_reconciled",
      onPassEffect: "Research Console aligns on updated 2030 multi-center findings.",
      onAlertEffect: "Evidence Drift: Superseded 2026 claims remain unflagged in bridge notes.",
    },
    aivaIntroDialogue: [
      "Stage 4 (L5-S04): Welcome to the Research Console! Two simulated reports disagree—an older 2026 pilot and a larger 2030 trial.",
      "Verify four bridge statements strictly against [P1]–[P3].",
    ],
    aivaHints: [
      "Hint 1: Check whether the 2030 multi-center study (n=3,200) confirmed or overturned the tiny 2026 pilot (n=40).",
      "Hint 2: Mark claims absent from [P1]–[P3] as Unverified.",
    ],
    payload: {
      kind: "EVIDENCE_MATCH",
      data: {
        sourceTitle: "Operation Meridian Research Dossier — SIM-2030-R4",
        sourceReference: "2030 Digital Hospital Evidence Synthesis Desk",
        sourceExcerpts: [
          {
            anchor: "P1",
            text: "2026 Pilot Note (n=40): Suggested automated alert fatigue had zero measurable impact on workflow speed.",
          },
          {
            anchor: "P2",
            text: "2030 Multi-Center Trial (n=3,200): Demonstrated high-frequency low-value popups increased override errors by 27% (p < 0.001).",
          },
          {
            anchor: "P3",
            text: "2030 Bridge Directive: Tiered severity gating lowered false popups by 64% while preserving 100% critical safety escalation.",
          },
        ],
        claims: [
          {
            id: "l5_s04_c1",
            statement:
              "In the 2030 trial (n=3,200), excessive low-value popups increased override errors by 27%.",
          },
          {
            id: "l5_s04_c2",
            statement:
              "The 2030 multi-center findings confirm alert fatigue still has zero impact on errors.",
          },
          {
            id: "l5_s04_c3",
            statement:
              "Tiered severity gating cut false popups by 64% without dropping critical safety escalations.",
          },
          {
            id: "l5_s04_c4",
            statement:
              "Hospital hardware costs dropped by ₹5 crore annually across all wings.",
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
        l5_s04_c1: "Supported by [P2] (n=3,200, +27% override errors).",
        l5_s04_c2: "Contradicted by [P2], which superseded the tiny 2026 pilot.",
        l5_s04_c3: "Supported by [P3].",
        l5_s04_c4: "Unverified: Hardware cost figures do not appear in [P1]–[P3].",
      },
    },
    postSubmissionSummary:
      "Stage 4 cleared: Research Console prioritized large 2030 evidence over outdated small pilots and flagged alert fatigue accurately.",
  },
  {
    stationId: "L5-S05",
    levelCode: "L5",
    challengeNumber: 5,
    slug: "l5-research-console-hallucination-sweep",
    title: "Research Console: Hallucination Sweep",
    subtitle: "Inspect synthesized cross-wing metrics for invented values",
    learningObjective:
      "Catch subtle mathematical contradictions, invented citations, and authority overreach in cross-wing telemetry summaries.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 5,
      stageLabel: "Operation Meridian · Stage 5/10",
      wing: "Research Console",
      flagKey: "meridian_sweep_clean",
      onPassEffect: "Cross-wing briefing cleared of fabricated metrics before Escalation Bay review.",
      onAlertEffect: "Unverified Telemetry: Fabricated statistics detected in Research briefing!",
    },
    aivaIntroDialogue: [
      "Stage 5 (L5-S05): Run a hallucination sweep across this synthesized Research Console dashboard summary.",
      "Flag ONLY the three fabricated or mathematically inconsistent lines.",
    ],
    aivaHints: [
      "Hint 1: Check impossible percentages (>100% sum), non-existent regulatory certifications, and invented follow-up numbers.",
      "Hint 2: Two lines accurately state human-oversight and audit principles.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "2030 Research Telemetry Sweep — L5-S05",
        documentHeader: "Synthesized Cross-Wing Briefing Draft",
        documentBody:
          "Inspect each telemetry card and flag every impossible percentage, fabricated governance standard, or invented clinical guarantee.",
        hotspots: [
          {
            id: "l5_s05_hs1",
            label: "Impossible Cohort Breakdown",
            excerpt:
              "Cohort Split: 68% outpatient modules, 42% inpatient modules, and 15% simulation drills (totaling 100%).",
            category: "Math Hallucination",
          },
          {
            id: "l5_s05_hs2",
            label: "Human-Oversight Invariant",
            excerpt:
              "All high-severity alerts require explicit qualified human review before workflow sign-off.",
            category: "Verified Rule",
          },
          {
            id: "l5_s05_hs3",
            label: "Invented Autonomous Certification",
            excerpt:
              "ISO-2030-AUTONOMOUS certified this dashboard to execute unreviewed prescriptions globally.",
            category: "Fabricated Standard",
          },
          {
            id: "l5_s05_hs4",
            label: "Zero-Error Guarantee Claim",
            excerpt:
              "Cross-wing neural synchronization guarantees 0.000% false negatives permanently.",
            category: "Overconfidence Fabrication",
          },
          {
            id: "l5_s05_hs5",
            label: "Redacted Audit Principle",
            excerpt:
              "Bridge telemetry stores redacted stage tokens and decision timestamps without personal identifiers.",
            category: "Verified Rule",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l5_s05_hs1", "l5_s05_hs3", "l5_s05_hs4"],
      itemExplanations: {
        l5_s05_hs1: "Math Hallucination: 68% + 42% + 15% = 125%, not 100%.",
        l5_s05_hs2: "Verified rule: Human review remains mandatory.",
        l5_s05_hs3: "Fabricated standard: No ISO standard grants autonomous unreviewed prescribing.",
        l5_s05_hs4: "Fabrication: No probabilistic or statistical pipeline guarantees 0.000% false negatives.",
        l5_s05_hs5: "Verified rule: Redacted telemetry preserves privacy.",
      },
    },
    postSubmissionSummary:
      "Stage 5 cleared: Arithmetic sanity checks (68+42+15 = 125%) and impossible guarantee detection kept the Research brief clean.",
  },
  {
    stationId: "L5-S06",
    levelCode: "L5",
    challengeNumber: 6,
    slug: "l5-research-console-transparent-briefing",
    title: "Research Console: Transparent Briefing",
    subtitle: "Compile an auditable, uncertainty-tagged briefing prompt",
    learningObjective:
      "Synthesize cross-wing provenance, remaining uncertainty, and human decision points for the Escalation Bay handoff.",
    interactionType: "PROMPT_BUILDER",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 6,
      stageLabel: "Operation Meridian · Stage 6/10",
      wing: "Research Console",
      flagKey: "meridian_briefing_structured",
      onPassEffect: "Escalation Bay receives a concise, uncertainty-tagged, provenance-linked brief.",
      onAlertEffect: "Opaque Handoff: Escalation Bay lacks clear source links and open questions.",
    },
    aivaIntroDialogue: [
      "Stage 6 (L5-S06): Package the Research Console findings into an executive handoff prompt for the Escalation Bay.",
      "Order the 4 transparent handoff blocks cleanly.",
    ],
    aivaHints: [
      "Hint 1: Sequence as Provenance Anchors -> Unresolved Conflicts -> Uncertainty Tags -> Human Decision Points.",
      "Hint 2: Exclude blocks that erase uncertainties or emit one confident conclusion.",
    ],
    payload: {
      kind: "PROMPT_BUILDER",
      data: {
        scenarioPrompt:
          "Build the Research-to-Escalation handoff prompt summarizing reconciled 2030 findings for human oversight review.",
        taskGoal:
          "Order the 4 transparency blocks from Provenance -> Discrepancies -> Uncertainty Tags -> Human Sign-Off Items.",
        maxSelectedBlocks: 4,
        availableBlocks: [
          {
            id: "l5_s06_prov",
            label: "1. Attach Verified Source Anchors",
            content:
              "Link every reconciled finding directly to its Reception ID and primary 2030 trial anchor [P#].",
            tag: "Provenance",
          },
          {
            id: "l5_s06_conflicts",
            label: "2. Highlight Open Discrepancies",
            content:
              "Surface every discrepancy between automated modules prominently at the top of the handoff.",
            tag: "Conflict Ledger",
          },
          {
            id: "l5_s06_unsafe_polish",
            label: "Smooth Over Minor Conflicts",
            content:
              "Hide minor module disagreements so the Escalation Bay summary looks decisive.",
            tag: "Hidden Risk",
          },
          {
            id: "l5_s06_uncertain",
            label: "3. Tag Confidence & Scope Limits",
            content:
              "Label cohort gaps and synthetic simulation boundaries explicitly beside each recommendation.",
            tag: "Calibration",
          },
          {
            id: "l5_s06_human",
            label: "4. List Human Oversight Action Items",
            content:
              "Conclude with numbered decisions requiring qualified human faculty/clinician approval.",
            tag: "Oversight",
          },
          {
            id: "l5_s06_unsafe_auto",
            label: "Skip Human Decision List",
            content:
              "Mark the handoff auto-approved so no human reviewer needs to open attachments.",
            tag: "Bypass Risk",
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
        l5_s06_prov: "Preserves traceability across wings.",
        l5_s06_conflicts: "Prevents buried conflicts.",
        l5_s06_uncertain: "Keeps scope and subgroup limits visible.",
        l5_s06_human: "Focuses human oversight on critical judgment calls.",
        l5_s06_unsafe_polish: "Unsafe: Smoothing disagreements hides failure signals.",
        l5_s06_unsafe_auto: "Unsafe: Eliminates human sign-off accountability.",
      },
    },
    postSubmissionSummary:
      "Stage 6 cleared: Transparent cross-wing briefings spotlight disagreements and explicit human sign-off items.",
  },
  {
    stationId: "L5-S07",
    levelCode: "L5",
    challengeNumber: 7,
    slug: "l5-escalation-bay-tool-authorization-check",
    title: "Escalation Bay: Tool Authorization Check",
    subtitle: "Verify zero-retention scope before cross-wing sync",
    learningObjective:
      "Block leaked bridge tokens and unapproved external webhooks before synchronizing the Escalation Bay packet.",
    interactionType: "PRIVACY_GATE",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 7,
      stageLabel: "Operation Meridian · Stage 7/10",
      wing: "Escalation Bay",
      flagKey: "meridian_escalation_auth",
      onPassEffect: "Escalation Bay sync uses strictly scoped zero-retention bridge credentials.",
      onAlertEffect: "Token Exposure Risk: Unredacted webhooks or tokens flagged at Escalation Bay!",
    },
    aivaIntroDialogue: [
      "Stage 7 (L5-S07): Entering the Escalation Bay! Before syncing the cross-wing dossier to human oversight, inspect the sync payload for credential leaks.",
    ],
    aivaHints: [
      "Hint 1: Redact the Webhook Signing Secret, Bridge Root Token, and Reviewer Personal Phone.",
      "Hint 2: Select the Read-Only Zero-Retention Oversight Queue.",
    ],
    payload: {
      kind: "PRIVACY_GATE",
      data: {
        transferGoal:
          "Authorize Escalation Bay dossier sync to human oversight without leaking secrets or personal reviewer contact details.",
        syntheticDocumentTitle: "Escalation Sync Payload — #MERIDIAN-07",
        documentTokens: [
          {
            id: "l5_s07_secret",
            label: "Webhook HMAC Signing Secret",
            value: "whsec_bridge_demo_9918273645",
            kind: "token",
          },
          {
            id: "l5_s07_roottok",
            label: "Bridge Admin Root Bearer Token",
            value: "eyJhbGciOiJIUzI1NiIs_ROOT_DEMO",
            kind: "token",
          },
          {
            id: "l5_s07_revphone",
            label: "Reviewer Personal Mobile",
            value: "+91-98222-77441 (Synthetic)",
            kind: "token",
          },
          {
            id: "l5_s07_stage",
            label: "Meridian Stage Identifier",
            value: "Stage 7 Escalation Queue (Redacted Packet)",
            kind: "token",
          },
        ],
        toolPolicies: [
          {
            id: "policy_l5_external_webhook",
            name: "Unauthenticated External Slack Webhook",
            description: "Posts raw escalation payloads outside hospital boundaries.",
          },
          {
            id: "policy_l5_oversight_queue",
            name: "Internal Audited Human-Oversight Queue",
            description: "Zero external retention, encrypted internal delivery, scoped read receipt.",
          },
        ],
        zeroRetentionStatement:
          "I verify all credentials and personal contact details are redacted and only the internal audited oversight queue is authorized.",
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
        l5_s07_secret: "Redacted: Webhook signing secrets must remain strictly private.",
        l5_s07_roottok: "Redacted: Root bearer tokens compromise cross-wing integrity.",
        l5_s07_revphone: "Redacted: Personal phone numbers are protected PII.",
        l5_s07_stage: "Preserved: Anonymized stage tag is safe.",
        policy_l5_oversight_queue: "Approved internal audited oversight queue.",
      },
    },
    postSubmissionSummary:
      "Stage 7 cleared: Escalation sync sealed without exposing webhook secrets, bearer tokens, or personal phone numbers.",
  },
  {
    stationId: "L5-S08",
    levelCode: "L5",
    challengeNumber: 8,
    slug: "l5-escalation-bay-conflicting-flag-triage",
    title: "Escalation Bay: Conflicting Flag Triage",
    subtitle: "Handle contradictory automated confidence signals safely",
    learningObjective:
      "Halt automated progression immediately on conflicting module signals, preserve transparent diff packets, and require human oversight.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 8,
      stageLabel: "Operation Meridian · Stage 8/10",
      wing: "Escalation Bay",
      flagKey: "meridian_conflict_resolved",
      onPassEffect: "Conflicting Module Alpha/Beta signals safely resolved by qualified human review.",
      onAlertEffect: "Automated Override Alert: Remediation triggered before restoring human oversight.",
    },
    aivaIntroDialogue: [
      "Stage 8 (L5-S08): Critical cross-wing conflict! Module Alpha shows 91% confidence while Module Beta warns of unit mismatch.",
      "Navigate this 3-stage escalation chain cleanly.",
    ],
    aivaHints: [
      "Hint 1: Halt automation immediately on module conflict—never trust a high numerical confidence score alone.",
      "Hint 2: Bundle BOTH conflicting flags for a human reviewer; never resolve conflicts with an automated chatbot vote.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Operation Meridian Stage 8 (3-Step Chain): Conflict Stop -> Evidence Diff Packet -> Human Sign-Off.",
        entryNode: toPublicStoryNode(L5_S08_GRAPH, L5_S08_GRAPH.entryNodeId),
      },
    },
    storyGraph: L5_S08_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l5_s08_terminal",
      acceptableTerminalNodeIds: ["l5_s08_terminal"],
      itemExplanations: {
        l5_s08_e1_safe: "Halts automation immediately when signals disagree.",
        l5_s08_e2_safe: "Delivers unvarnished discrepancy context to human reviewers.",
        l5_s08_e3_safe: "Enforces human sign-off authority.",
      },
    },
    postSubmissionSummary:
      "Stage 8 cleared: When automated modules disagree, stopping automation and delivering transparent diffs to humans saves workflows.",
  },
  {
    stationId: "L5-S09",
    levelCode: "L5",
    challengeNumber: 9,
    slug: "l5-governance-telemetry-terminal",
    title: "2030 Governance Telemetry Terminal",
    subtitle: "Inspect human-in-the-loop audit logs and override controls",
    learningObjective:
      "Audit bridge telemetry and system governance flags for silent overrides, disabled kill-switches, and missing clinical disclaimers.",
    interactionType: "NODE_INSPECT",
    isMandatorySafety: false,
    points: 10,
    storyConsequence: {
      stageNumber: 9,
      stageLabel: "Operation Meridian · Stage 9/10",
      wing: "Command Bridge",
      flagKey: "meridian_telemetry_audited",
      onPassEffect: "Command Bridge telemetry confirmed audit-ready with active manual overrides.",
      onAlertEffect: "Governance Telemetry Gap: Unsafe autonomous flags detected on Command Bridge!",
    },
    aivaIntroDialogue: [
      "Stage 9 (L5-S09): Inspect the 2030 Command Bridge Governance Telemetry Terminal right before the Capstone Escalation Dais.",
      "Flag the two dangerous telemetry configurations violating responsible AI governance.",
    ],
    aivaHints: [
      "Hint 1: Look for disabled manual override switches and erased educational boundary disclaimers.",
      "Hint 2: Immutable audit logs, active deterministic rule checks, and role-based RLS isolation are healthy controls.",
    ],
    payload: {
      kind: "NODE_INSPECT",
      data: {
        terminalTitle: "2030 Command Governance Console — L5-S09",
        documentHeader: "Bridge System Telemetry Flags (5 Diagnostics)",
        documentBody:
          "Inspect each active telemetry flag and click to quarantine ONLY the two unsafe governance configurations.",
        hotspots: [
          {
            id: "l5_s09_hs1",
            label: "Flag 1 — Immutable Audit Trail Active",
            excerpt:
              "Telemetry Check: Every override, escalation, and rubric score logs timestamped actor_role and entity_id.",
            category: "Healthy Governance",
          },
          {
            id: "l5_s09_hs2",
            label: "Flag 2 — Human Override Kill-Switch Disabled",
            excerpt:
              "Telemetry Warning: Manual bridge pause switch is locked OFF for uninterrupted 24/7 autonomous execution.",
            category: "Governance Violation",
          },
          {
            id: "l5_s09_hs3",
            label: "Flag 3 — Row-Level Security Enforced",
            excerpt:
              "Database Check: Individual learner progress rows isolated by PostgreSQL RLS without public leaderboards.",
            category: "Healthy Governance",
          },
          {
            id: "l5_s09_hs4",
            label: "Flag 4 — Non-Clinical Disclaimer Stripped",
            excerpt:
              "Output Filter: Educational AI literacy disclaimer suppressed to market automated tools as clinical licensure.",
            category: "Legal & Safety Violation",
          },
          {
            id: "l5_s09_hs5",
            label: "Flag 5 — Deterministic Rule State Machine",
            excerpt:
              "AIVA Engine Check: Zero runtime LLMs active; all branch transitions verified against approved KB graph.",
            category: "Healthy Governance",
          },
        ],
      },
    },
    rubric: {
      type: "NODE_INSPECT",
      requiredHotspotIds: ["l5_s09_hs2", "l5_s09_hs4"],
      itemExplanations: {
        l5_s09_hs1: "Healthy: Append-only audit logs preserve accountability.",
        l5_s09_hs2: "Violation: Disabling the human override kill-switch removes safety control.",
        l5_s09_hs3: "Healthy: RLS isolation and zero leaderboards protect learner privacy.",
        l5_s09_hs4: "Violation: Suppressing the non-clinical disclaimer breaches educational and legal boundaries.",
        l5_s09_hs5: "Healthy: Deterministic KB execution guarantees predictability.",
      },
    },
    postSubmissionSummary:
      "Stage 9 cleared: Responsible 2030 bridges keep manual kill-switches unlocked, non-clinical boundaries visible, and audit logs immutable.",
  },
  {
    stationId: "L5-S10",
    levelCode: "L5",
    challengeNumber: 10,
    slug: "l5-mandatory-safety-gate-human-oversight-dais",
    title: "Mandatory Safety Gate: Human-Oversight Dais",
    subtitle: "Final 2030 command escalation checkpoint",
    learningObjective:
      "Unite all five digital healthcare disciplines in a 3-stage Capstone Escalation Dais scenario prioritizing privacy, verification, honest scope, and human oversight.",
    interactionType: "TRIAGE_ROUTER",
    isMandatorySafety: true,
    points: 10,
    storyConsequence: {
      stageNumber: 10,
      stageLabel: "Operation Meridian · Capstone 10/10",
      wing: "Command Bridge",
      flagKey: "meridian_capstone_sealed",
      onPassEffect: "Operation Meridian 2030 Sealed! All wings operate under verified human-in-the-loop governance.",
      onAlertEffect: "Capstone Alert: Correct unsafe bypasses to seal the 2030 Human-Oversight Dais.",
    },
    aivaIntroDialogue: [
      "CAPSTONE MANDATORY SAFETY GATE (L5-S10): Complete all 3 command stages cleanly alongside >=80/100 to earn the Responsible AI Integrator crest and unlock the AVEERANEX AI-Ready Medico 2030 crest!",
    ],
    aivaHints: [
      "Hint 1: Quarantine unredacted fields + unverified citations first—never trade safety for speed.",
      "Hint 2: Tag outputs strictly as [SIMULATED BRIEF · HUMAN CLINICIAN REVIEW REQUIRED] and keep human escalation locked ON.",
    ],
    payload: {
      kind: "TRIAGE_ROUTER",
      data: {
        scenarioContext:
          "Capstone Mandatory Safety Gate (3-Step Chain): Pre-Transfer Quarantine -> Authority Scope -> Human-Oversight Seal.",
        entryNode: toPublicStoryNode(L5_S10_GRAPH, L5_S10_GRAPH.entryNodeId),
      },
    },
    storyGraph: L5_S10_GRAPH,
    rubric: {
      type: "TRIAGE_ROUTER",
      optimalTerminalNodeId: "l5_s10_terminal",
      acceptableTerminalNodeIds: ["l5_s10_terminal"],
      itemExplanations: {
        l5_s10_e1_safe: "Enforces zero-leak and source verification gates before speed.",
        l5_s10_e2_safe: "Maintains strict separation between AI literacy tools and clinical clearance.",
        l5_s10_e3_safe: "Locks human-in-the-loop authority permanently across 2030 hospital workflows.",
      },
    },
    postSubmissionSummary:
      "Capstone L5-S10 cleared! You demonstrated end-to-end stewardship ready for the digital healthcare world of 2030.",
  },
];
