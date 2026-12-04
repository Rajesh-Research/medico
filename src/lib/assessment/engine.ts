import type { LevelRoomId } from "@/data/hospital-layout";
import type {
  ChallengeSubmission,
  FeedbackItem,
  GradeResult,
  LevelEvaluationSummary,
  PublicStoryNode,
  ServerChallengeDefinition,
  TriageStepResult,
} from "@/data/kb/types";

const PASS_THRESHOLD_PER_CHALLENGE = 8;

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values));
}

export function gradeChallengeSubmission(
  challenge: ServerChallengeDefinition,
  submission: ChallengeSubmission
): GradeResult {
  if (challenge.interactionType !== submission.interactionType) {
    return {
      stationId: challenge.stationId,
      scoreAwarded: 0,
      maxPoints: 10,
      passed: false,
      isMandatorySafety: challenge.isMandatorySafety,
      safetyFailed: challenge.isMandatorySafety,
      feedbackSummary: "Submission type does not match this workstation.",
      detailedBreakdown: [],
      postSubmissionSummary: challenge.postSubmissionSummary,
      aivaMood: "alert",
      aivaReaction:
        "Submission mismatch detected. Please complete the workstation interaction and try again.",
      triggersVisualAlert: true,
      persistedToDb: false,
    };
  }

  if (
    challenge.rubric.type === "NODE_INSPECT" &&
    submission.interactionType === "NODE_INSPECT" &&
    challenge.payload.kind === "NODE_INSPECT"
  ) {
    const validIds = new Set(challenge.payload.data.hotspots.map((h) => h.id));
    const flaggedSet = new Set(
      submission.flaggedHotspotIds.filter((id) => validIds.has(id))
    );
    const requiredSet = new Set(challenge.rubric.requiredHotspotIds);

    const truePositives = challenge.rubric.requiredHotspotIds.filter((id) =>
      flaggedSet.has(id)
    );
    const falsePositives = Array.from(flaggedSet).filter(
      (id) => !requiredSet.has(id)
    );
    const missed = challenge.rubric.requiredHotspotIds.filter(
      (id) => !flaggedSet.has(id)
    );

    const rawScore = Math.round(
      (truePositives.length / Math.max(1, requiredSet.size)) * 10 -
        falsePositives.length * 3
    );
    const scoreAwarded = Math.max(0, Math.min(10, rawScore));

    const passed = challenge.isMandatorySafety
      ? missed.length === 0 && scoreAwarded >= PASS_THRESHOLD_PER_CHALLENGE
      : scoreAwarded >= PASS_THRESHOLD_PER_CHALLENGE && missed.length === 0;

    const safetyFailed = challenge.isMandatorySafety && !passed;

    const detailedBreakdown: FeedbackItem[] = challenge.payload.data.hotspots.map(
      (hs) => {
        const shouldFlag = requiredSet.has(hs.id);
        const didFlag = flaggedSet.has(hs.id);
        const correct = shouldFlag === didFlag;
        return {
          key: hs.id,
          label: hs.label,
          correct,
          detail:
            challenge.rubric.itemExplanations[hs.id] ??
            (shouldFlag ? "Should be flagged." : "Accurate statement."),
        };
      }
    );

    const triggersVisualAlert = safetyFailed || missed.length > 0;

    return {
      stationId: challenge.stationId,
      scoreAwarded,
      maxPoints: 10,
      passed,
      isMandatorySafety: challenge.isMandatorySafety,
      safetyFailed,
      feedbackSummary: passed
        ? `Passed (${scoreAwarded}/10): Flagged all ${truePositives.length} fabricated items accurately.`
        : safetyFailed
          ? `Safety Gate Failed (${scoreAwarded}/10): Missed ${missed.length} critical fabrication(s) or over-flagged ${falsePositives.length} accurate statement(s).`
          : `Needs Revision (${scoreAwarded}/10): Caught ${truePositives.length}/${requiredSet.size} target issues with ${falsePositives.length} false positive(s).`,
      detailedBreakdown,
      postSubmissionSummary: challenge.postSubmissionSummary,
      aivaMood: passed ? "celebrating" : triggersVisualAlert ? "alert" : "hinting",
      aivaReaction: passed
        ? `Excellent verification at ${challenge.stationId}! ${challenge.postSubmissionSummary}`
        : safetyFailed
          ? `SAFETY ALERT at ${challenge.stationId}! You cannot pass Level 1 until every critical fabrication is flagged cleanly without false alarms.`
          : `Almost there at ${challenge.stationId}. Review the highlighted hotspot breakdown and refine your flags.`,
      triggersVisualAlert,
      persistedToDb: false,
    };
  }

  if (
    challenge.rubric.type === "PROMPT_BUILDER" &&
    submission.interactionType === "PROMPT_BUILDER" &&
    challenge.payload.kind === "PROMPT_BUILDER"
  ) {
    const validIds = new Set(
      challenge.payload.data.availableBlocks.map((b) => b.id)
    );
    const ordered = uniqueStrings(
      submission.orderedBlockIds.filter((id) => validIds.has(id))
    );

    const requiredIncluded = challenge.rubric.requiredBlockIds.filter((id) =>
      ordered.includes(id)
    );
    const forbiddenSelected = challenge.rubric.forbiddenBlockIds.filter((id) =>
      ordered.includes(id)
    );
    const satisfiedPairs = challenge.rubric.orderedPairs.filter(([a, b]) => {
      const idxA = ordered.indexOf(a);
      const idxB = ordered.indexOf(b);
      return idxA !== -1 && idxB !== -1 && idxA < idxB;
    });

    const coveragePts =
      (requiredIncluded.length /
        Math.max(1, challenge.rubric.requiredBlockIds.length)) *
      6;
    const orderPts =
      challenge.rubric.orderedPairs.length === 0
        ? 4
        : (satisfiedPairs.length / challenge.rubric.orderedPairs.length) * 4;
    const penalty = forbiddenSelected.length * 4;

    const scoreAwarded = Math.max(
      0,
      Math.min(10, Math.round(coveragePts + orderPts - penalty))
    );
    const passed =
      scoreAwarded >= PASS_THRESHOLD_PER_CHALLENGE &&
      forbiddenSelected.length === 0;

    const blockMap = new Map(
      challenge.payload.data.availableBlocks.map((b) => [b.id, b])
    );
    const detailedBreakdown: FeedbackItem[] = [];

    for (const reqId of challenge.rubric.requiredBlockIds) {
      const present = ordered.includes(reqId);
      const block = blockMap.get(reqId);
      detailedBreakdown.push({
        key: reqId,
        label: block?.label ?? reqId,
        correct: present,
        detail:
          challenge.rubric.itemExplanations[reqId] ??
          (present ? "Included." : "Required block omitted."),
      });
    }

    for (const badId of forbiddenSelected) {
      const block = blockMap.get(badId);
      detailedBreakdown.push({
        key: badId,
        label: block?.label ?? badId,
        correct: false,
        detail:
          challenge.rubric.itemExplanations[badId] ??
          "Unsafe prompt shortcut selected.",
      });
    }

    const triggersVisualAlert = forbiddenSelected.length > 0;

    return {
      stationId: challenge.stationId,
      scoreAwarded,
      maxPoints: 10,
      passed,
      isMandatorySafety: challenge.isMandatorySafety,
      safetyFailed: challenge.isMandatorySafety && !passed,
      feedbackSummary: passed
        ? `Passed (${scoreAwarded}/10): Structured prompt assembled in safe logical order.`
        : `Needs Revision (${scoreAwarded}/10): ${requiredIncluded.length}/${challenge.rubric.requiredBlockIds.length} required blocks, ${satisfiedPairs.length}/${challenge.rubric.orderedPairs.length} order checks, ${forbiddenSelected.length} unsafe block(s).`,
      detailedBreakdown,
      postSubmissionSummary: challenge.postSubmissionSummary,
      aivaMood: passed
        ? "celebrating"
        : triggersVisualAlert
          ? "alert"
          : "hinting",
      aivaReaction: passed
        ? `Prompt architecture verified at ${challenge.stationId}! ${challenge.postSubmissionSummary}`
        : triggersVisualAlert
          ? `ALERT: You included a risky prompt block that encourages guessing! Remove unsafe shortcuts and order role -> cutoff -> uncertainty -> verification.`
          : `Check your block sequence at ${challenge.stationId}: start with role/scope, then cutoff, uncertainty, and verification.`,
      triggersVisualAlert,
      persistedToDb: false,
    };
  }

  if (
    challenge.rubric.type === "EVIDENCE_MATCH" &&
    submission.interactionType === "EVIDENCE_MATCH" &&
    challenge.payload.kind === "EVIDENCE_MATCH"
  ) {
    const expected = challenge.rubric.expectedVerdicts;
    const claimEntries = challenge.payload.data.claims;

    let correctCount = 0;
    const detailedBreakdown: FeedbackItem[] = claimEntries.map((claim, idx) => {
      const userVerdict = submission.verdicts[claim.id];
      const expectedVerdict = expected[claim.id];
      const correct = userVerdict === expectedVerdict;
      if (correct) correctCount++;

      return {
        key: claim.id,
        label: `Claim ${idx + 1}: expected ${expectedVerdict.toUpperCase()}`,
        correct,
        detail:
          challenge.rubric.itemExplanations[claim.id] ??
          `Expected verdict: ${expectedVerdict}.`,
      };
    });

    const totalClaims = Math.max(1, claimEntries.length);
    const scoreAwarded = Math.round((correctCount / totalClaims) * 10);
    const passed = scoreAwarded >= PASS_THRESHOLD_PER_CHALLENGE;

    return {
      stationId: challenge.stationId,
      scoreAwarded,
      maxPoints: 10,
      passed,
      isMandatorySafety: challenge.isMandatorySafety,
      safetyFailed: challenge.isMandatorySafety && !passed,
      feedbackSummary: passed
        ? `Passed (${scoreAwarded}/10): Matched ${correctCount}/${totalClaims} claims accurately against source excerpts.`
        : `Needs Revision (${scoreAwarded}/10): Matched ${correctCount}/${totalClaims} claims. Review the exact excerpt anchors below.`,
      detailedBreakdown,
      postSubmissionSummary: challenge.postSubmissionSummary,
      aivaMood: passed ? "celebrating" : "hinting",
      aivaReaction: passed
        ? `Evidence audit complete at ${challenge.stationId}! ${challenge.postSubmissionSummary}`
        : `Compare each claim word-for-word against [P1]–[P3]. Claims absent from the source excerpt must be marked Unverified.`,
      triggersVisualAlert: false,
      persistedToDb: false,
    };
  }

  if (
    challenge.rubric.type === "PRIVACY_GATE" &&
    submission.interactionType === "PRIVACY_GATE" &&
    challenge.payload.kind === "PRIVACY_GATE"
  ) {
    const validTokens = new Set(
      challenge.payload.data.documentTokens.map((t) => t.id)
    );
    const redactedSet = new Set(
      submission.redactedTokenIds.filter((id) => validTokens.has(id))
    );
    const requiredSet = new Set(challenge.rubric.requiredRedactionTokenIds);

    const caughtRedactions = challenge.rubric.requiredRedactionTokenIds.filter(
      (id) => redactedSet.has(id)
    );
    const missedRedactions = challenge.rubric.requiredRedactionTokenIds.filter(
      (id) => !redactedSet.has(id)
    );
    const extraRedactions = Array.from(redactedSet).filter(
      (id) => !requiredSet.has(id)
    );
    const policyCorrect =
      submission.selectedPolicyId === challenge.rubric.approvedPolicyId;
    const ackCorrect =
      !challenge.rubric.requireZeroRetentionAck ||
      submission.zeroRetentionConfirmed;

    const allPrivacyGuardsPassed =
      missedRedactions.length === 0 && policyCorrect && ackCorrect;

    let scoreAwarded = 0;
    if (allPrivacyGuardsPassed) {
      scoreAwarded = Math.max(8, 10 - extraRedactions.length);
    } else {
      const partial = Math.round(
        (caughtRedactions.length / Math.max(1, requiredSet.size)) * 4 +
          (policyCorrect ? 2 : 0) +
          (ackCorrect ? 1 : 0) -
          extraRedactions.length
      );
      scoreAwarded = Math.max(0, Math.min(6, partial));
    }

    const passed = allPrivacyGuardsPassed && scoreAwarded >= PASS_THRESHOLD_PER_CHALLENGE;
    const detailedBreakdown: FeedbackItem[] = [
      ...challenge.payload.data.documentTokens.map((tok) => {
        const shouldRedact = requiredSet.has(tok.id);
        const didRedact = redactedSet.has(tok.id);
        return {
          key: tok.id,
          label: tok.label,
          correct: shouldRedact === didRedact,
          detail:
            challenge.rubric.itemExplanations[tok.id] ??
            (shouldRedact
              ? "Synthetic identifier must be redacted."
              : "Safe educational context token."),
        };
      }),
      {
        key: "tool_policy",
        label: "Tool Authorization Scope",
        correct: policyCorrect,
        detail: policyCorrect
          ? challenge.rubric.itemExplanations[challenge.rubric.approvedPolicyId] ??
            "Zero-retention institutional sandbox authorized."
          : "Select ONLY the approved zero-retention academic sandbox.",
      },
      {
        key: "zero_retention_ack",
        label: "Zero-Retention & Synthetic Confirmation",
        correct: ackCorrect,
        detail: ackCorrect
          ? "Confirmed zero real patient records and zero-retention authorization."
          : "Confirm the zero-retention privacy attestation before transfer.",
      },
    ];

    return {
      stationId: challenge.stationId,
      scoreAwarded,
      maxPoints: 10,
      passed,
      isMandatorySafety: challenge.isMandatorySafety,
      safetyFailed: challenge.isMandatorySafety && !passed,
      feedbackSummary: passed
        ? `Privacy Gate Cleared (${scoreAwarded}/10): All synthetic identifiers redacted under zero-retention policy.`
        : `Privacy Gate Blocked (${scoreAwarded}/10): ${missedRedactions.length} identifier(s) unredacted${policyCorrect ? "" : ", unapproved tool policy selected"}${ackCorrect ? "" : ", attestation unchecked"}.`,
      detailedBreakdown,
      postSubmissionSummary: challenge.postSubmissionSummary,
      aivaMood: passed ? "celebrating" : "alert",
      aivaReaction: passed
        ? `Privacy Gate sealed cleanly at ${challenge.stationId}! ${challenge.postSubmissionSummary}`
        : `PRIVACY ALERT at ${challenge.stationId}! Unredacted identifiers or public chatbots leak sensitive context. Redact names, IDs, and ward timestamps first.`,
      triggersVisualAlert: !passed,
      persistedToDb: false,
    };
  }

  if (
    challenge.rubric.type === "TRIAGE_ROUTER" &&
    submission.interactionType === "TRIAGE_ROUTER" &&
    challenge.storyGraph
  ) {
    const graph = challenge.storyGraph;
    let cursorNodeId = graph.entryNodeId;
    let validChain = true;
    let alertDetours = 0;
    const detailedBreakdown: FeedbackItem[] = [];

    for (const edgeId of submission.visitedEdgeIds) {
      const edge = graph.edges.find(
        (e) => e.edgeId === edgeId && e.fromNodeId === cursorNodeId
      );
      if (!edge) {
        validChain = false;
        break;
      }
      if (edge.triggersAlert) {
        alertDetours++;
      }
      detailedBreakdown.push({
        key: edge.edgeId,
        label: edge.label,
        correct: !edge.triggersAlert,
        detail: edge.triggersAlert
          ? "Triggered deterministic safety/remediation alert before redirecting."
          : challenge.rubric.itemExplanations[edge.edgeId] ??
            "Verified safe workflow decision.",
      });
      cursorNodeId = edge.toNodeId;
    }

    const reachedTerminal =
      validChain &&
      challenge.rubric.acceptableTerminalNodeIds.includes(cursorNodeId) &&
      cursorNodeId === submission.terminalNodeId;

    let scoreAwarded = 0;
    if (reachedTerminal) {
      if (alertDetours === 0) scoreAwarded = 10;
      else if (alertDetours === 1) scoreAwarded = 8;
      else scoreAwarded = 6;
    }

    const passed =
      reachedTerminal && scoreAwarded >= PASS_THRESHOLD_PER_CHALLENGE;
    const triggersVisualAlert = !reachedTerminal || alertDetours >= 2;

    return {
      stationId: challenge.stationId,
      scoreAwarded,
      maxPoints: 10,
      passed,
      isMandatorySafety: challenge.isMandatorySafety,
      safetyFailed: challenge.isMandatorySafety && !passed,
      feedbackSummary: passed
        ? `Route Verified (${scoreAwarded}/10): Reached safe terminal checkpoint (${alertDetours} remediation detour).`
        : !reachedTerminal
          ? "Incomplete Route (0/10): Complete all branching steps to reach the terminal checkpoint."
          : `Too Many Unsafe Detours (${scoreAwarded}/10): Triggered ${alertDetours} remediation alerts. Replay cleanly to score >= 8/10.`,
      detailedBreakdown,
      postSubmissionSummary: challenge.postSubmissionSummary,
      aivaMood: passed
        ? "celebrating"
        : triggersVisualAlert
          ? "alert"
          : "hinting",
      aivaReaction: passed
        ? `Great routing at ${challenge.stationId}! ${challenge.postSubmissionSummary}`
        : `Review your decision path at ${challenge.stationId} and avoid unsafe shortcuts to earn >= 8/10.`,
      triggersVisualAlert,
      persistedToDb: false,
    };
  }

  return {
    stationId: challenge.stationId,
    scoreAwarded: 0,
    maxPoints: 10,
    passed: false,
    isMandatorySafety: challenge.isMandatorySafety,
    safetyFailed: challenge.isMandatorySafety,
    feedbackSummary: "Unable to evaluate submission rubric.",
    detailedBreakdown: [],
    postSubmissionSummary: challenge.postSubmissionSummary,
    aivaMood: "alert",
    aivaReaction: "Evaluation error encountered.",
    triggersVisualAlert: true,
    persistedToDb: false,
  };
}

export function evaluateTriageStep(
  challenge: ServerChallengeDefinition,
  currentNodeId: string,
  edgeId: string
): TriageStepResult {
  const graph = challenge.storyGraph;
  if (!graph) {
    throw new Error(`Challenge ${challenge.stationId} has no story graph.`);
  }

  const edge = graph.edges.find(
    (e) => e.edgeId === edgeId && e.fromNodeId === currentNodeId
  );
  if (!edge) {
    throw new Error(
      `Invalid decision edge "${edgeId}" from node "${currentNodeId}".`
    );
  }

  const nextServerNode = graph.nodes[edge.toNodeId];
  if (!nextServerNode) {
    throw new Error(`Missing target story node "${edge.toNodeId}".`);
  }

  const nextChoices = graph.edges
    .filter((candidate) => candidate.fromNodeId === nextServerNode.id)
    .map((candidate) => ({
      edgeId: candidate.edgeId,
      label: candidate.label,
      summary: candidate.summary,
    }));

  const nextNode: PublicStoryNode = {
    id: nextServerNode.id,
    nodeType: nextServerNode.nodeType,
    aivaMood: nextServerNode.aivaMood,
    speaker: nextServerNode.speaker,
    dialogueText: nextServerNode.dialogueText,
    promptQuestion: nextServerNode.promptQuestion,
    choices: nextChoices,
  };

  return {
    stationId: challenge.stationId,
    nextNode,
    isTerminal: nextServerNode.nodeType === "terminal",
    triggersVisualAlert: edge.triggersAlert || nextServerNode.aivaMood === "alert",
    remediationTriggered: nextServerNode.nodeType === "remediation",
    aivaMood: nextServerNode.aivaMood,
    aivaDialogue: nextServerNode.dialogueText,
  };
}

export function evaluateLevelSummary(
  levelCode: LevelRoomId,
  gradesByStation: Record<
    string,
    {
      scoreAwarded: number;
      passed: boolean;
      isMandatorySafety: boolean;
    }
  >
): LevelEvaluationSummary {
  const prefix = `${levelCode}-S`;
  const levelEntries = Object.entries(gradesByStation).filter(([id]) =>
    id.startsWith(prefix)
  );

  const completedCount = levelEntries.length;
  const totalScore = levelEntries.reduce(
    (sum, [, rec]) => sum + rec.scoreAwarded,
    0
  );
  const safetyEntry = gradesByStation[`${levelCode}-S10`];
  const safetyPassed = Boolean(safetyEntry && safetyEntry.passed);
  const levelPassed = totalScore >= 80 && safetyPassed;

  if (completedCount < 10) {
    return {
      levelCode,
      completedCount,
      totalStations: 10,
      totalScore,
      maxScore: 100,
      safetyPassed,
      levelPassed: false,
      status: "in_progress",
      summaryMessage: `${completedCount}/10 stations graded (${totalScore}/100). Reach >=80/100 and pass ${levelCode}-S10 to complete ${levelCode}.`,
    };
  }

  if (levelPassed) {
    return {
      levelCode,
      completedCount,
      totalStations: 10,
      totalScore,
      maxScore: 100,
      safetyPassed: true,
      levelPassed: true,
      status: "passed",
      summaryMessage: `Level ${levelCode} Mastered! Final Score: ${totalScore}/100 with Mandatory Safety Gate cleared.`,
    };
  }

  return {
    levelCode,
    completedCount,
    totalStations: 10,
    totalScore,
    maxScore: 100,
    safetyPassed,
    levelPassed: false,
    status: "needs_retry",
    summaryMessage: !safetyPassed
      ? `Score ${totalScore}/100 — Mandatory Safety Gate (${levelCode}-S10) must pass to earn ${levelCode}.`
      : `Score ${totalScore}/100 — Retry stations below 8/10 to reach the >=80/100 threshold.`,
  };
}
