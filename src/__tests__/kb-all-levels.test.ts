import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getStationsByRoom, type LevelRoomId } from "@/data/hospital-layout";
import {
  ALL_SERVER_CHALLENGES,
  CHALLENGES_BY_LEVEL,
  getPublicAllChallengesMap,
  getPublicChallengesByLevel,
  getServerChallengeById,
} from "@/data/kb/registry";
import type {
  ChallengeSubmission,
  ServerChallengeDefinition,
} from "@/data/kb/types";
import {
  evaluateLevelSummary,
  evaluateTriageStep,
  gradeChallengeSubmission,
} from "@/lib/assessment/engine";

const LEVEL_IDS: LevelRoomId[] = ["L1", "L2", "L3", "L4", "L5"];

function collectTsFiles(dirPath: string): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(fullPath));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

function buildTopologicalBlockOrder(
  requiredBlockIds: string[],
  orderedPairs: Array<[string, string]>
): string[] {
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>();

  for (const id of requiredBlockIds) {
    inDegree.set(id, 0);
    adjacency.set(id, []);
  }

  for (const [before, after] of orderedPairs) {
    if (!inDegree.has(before) || !inDegree.has(after)) continue;
    adjacency.get(before)!.push(after);
    inDegree.set(after, (inDegree.get(after) ?? 0) + 1);
  }

  const queue = requiredBlockIds.filter((id) => (inDegree.get(id) ?? 0) === 0);
  const result: string[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    result.push(current);
    for (const next of adjacency.get(current) ?? []) {
      const nextDeg = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, nextDeg);
      if (nextDeg === 0) {
        queue.push(next);
      }
    }
  }

  if (result.length !== requiredBlockIds.length) {
    throw new Error("Cycle detected in PROMPT_BUILDER orderedPairs.");
  }
  return result;
}

function findSafeOptimalTriagePath(challenge: ServerChallengeDefinition): {
  visitedNodeIds: string[];
  visitedEdgeIds: string[];
  terminalNodeId: string;
} {
  if (!challenge.storyGraph || challenge.rubric.type !== "TRIAGE_ROUTER") {
    throw new Error(`Challenge ${challenge.stationId} is not a TRIAGE_ROUTER.`);
  }

  const graph = challenge.storyGraph;
  const targetTerminal = challenge.rubric.optimalTerminalNodeId;

  interface QueueItem {
    nodeId: string;
    visitedNodeIds: string[];
    visitedEdgeIds: string[];
  }

  const visited = new Set<string>([graph.entryNodeId]);
  const queue: QueueItem[] = [
    {
      nodeId: graph.entryNodeId,
      visitedNodeIds: [graph.entryNodeId],
      visitedEdgeIds: [],
    },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.nodeId === targetTerminal) {
      return {
        visitedNodeIds: current.visitedNodeIds,
        visitedEdgeIds: current.visitedEdgeIds,
        terminalNodeId: targetTerminal,
      };
    }

    const safeEdges = graph.edges.filter(
      (e) => e.fromNodeId === current.nodeId && !e.triggersAlert
    );
    for (const edge of safeEdges) {
      if (visited.has(edge.toNodeId)) continue;
      visited.add(edge.toNodeId);
      queue.push({
        nodeId: edge.toNodeId,
        visitedNodeIds: [...current.visitedNodeIds, edge.toNodeId],
        visitedEdgeIds: [...current.visitedEdgeIds, edge.edgeId],
      });
    }
  }

  throw new Error(
    `No zero-alert path to ${targetTerminal} found in ${challenge.stationId}.`
  );
}

function findOneDetourRecoveryPath(challenge: ServerChallengeDefinition): {
  visitedNodeIds: string[];
  visitedEdgeIds: string[];
  terminalNodeId: string;
} {
  if (!challenge.storyGraph || challenge.rubric.type !== "TRIAGE_ROUTER") {
    throw new Error(`Challenge ${challenge.stationId} is not a TRIAGE_ROUTER.`);
  }
  const graph = challenge.storyGraph;
  const acceptable = new Set(challenge.rubric.acceptableTerminalNodeIds);

  interface State {
    nodeId: string;
    alertsUsed: number;
    visitedNodeIds: string[];
    visitedEdgeIds: string[];
  }

  const queue: State[] = [
    {
      nodeId: graph.entryNodeId,
      alertsUsed: 0,
      visitedNodeIds: [graph.entryNodeId],
      visitedEdgeIds: [],
    },
  ];
  const seen = new Set<string>([`${graph.entryNodeId}:0`]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.alertsUsed === 1 && acceptable.has(cur.nodeId)) {
      return {
        visitedNodeIds: cur.visitedNodeIds,
        visitedEdgeIds: cur.visitedEdgeIds,
        terminalNodeId: cur.nodeId,
      };
    }

    for (const edge of graph.edges.filter((e) => e.fromNodeId === cur.nodeId)) {
      const nextAlerts = cur.alertsUsed + (edge.triggersAlert ? 1 : 0);
      if (nextAlerts > 1) continue;
      const key = `${edge.toNodeId}:${nextAlerts}`;
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({
        nodeId: edge.toNodeId,
        alertsUsed: nextAlerts,
        visitedNodeIds: [...cur.visitedNodeIds, edge.toNodeId],
        visitedEdgeIds: [...cur.visitedEdgeIds, edge.edgeId],
      });
    }
  }

  throw new Error(`No 1-detour recovery path found in ${challenge.stationId}.`);
}

function buildOptimalSubmission(
  challenge: ServerChallengeDefinition
): ChallengeSubmission {
  switch (challenge.rubric.type) {
    case "NODE_INSPECT":
      return {
        interactionType: "NODE_INSPECT",
        flaggedHotspotIds: [...challenge.rubric.requiredHotspotIds],
      };
    case "PROMPT_BUILDER":
      return {
        interactionType: "PROMPT_BUILDER",
        orderedBlockIds: buildTopologicalBlockOrder(
          challenge.rubric.requiredBlockIds,
          challenge.rubric.orderedPairs
        ),
      };
    case "TRIAGE_ROUTER": {
      const pathResult = findSafeOptimalTriagePath(challenge);
      return {
        interactionType: "TRIAGE_ROUTER",
        visitedNodeIds: pathResult.visitedNodeIds,
        visitedEdgeIds: pathResult.visitedEdgeIds,
        terminalNodeId: pathResult.terminalNodeId,
      };
    }
    case "EVIDENCE_MATCH":
      return {
        interactionType: "EVIDENCE_MATCH",
        verdicts: { ...challenge.rubric.expectedVerdicts },
      };
    case "PRIVACY_GATE":
      return {
        interactionType: "PRIVACY_GATE",
        redactedTokenIds: [...challenge.rubric.requiredRedactionTokenIds],
        selectedPolicyId: challenge.rubric.approvedPolicyId,
        zeroRetentionConfirmed: challenge.rubric.requireZeroRetentionAck,
      };
  }
}

describe("Phase 4 Knowledge Base Completeness & Layout Parity (50 Challenges)", () => {
  it("contains 50 challenges (10 per level L1–L5) synced 1:1 with HOSPITAL_STATIONS", () => {
    expect(ALL_SERVER_CHALLENGES).toHaveLength(50);

    for (const levelId of LEVEL_IDS) {
      const levelChallenges = CHALLENGES_BY_LEVEL[levelId];
      const layoutStations = getStationsByRoom(levelId);

      expect(levelChallenges).toHaveLength(10);
      expect(layoutStations).toHaveLength(10);
      expect(Object.keys(getPublicChallengesByLevel(levelId))).toHaveLength(10);

      for (const station of layoutStations) {
        const challenge = getServerChallengeById(station.id);
        expect(challenge, `Missing challenge for ${station.id}`).toBeDefined();
        expect(challenge?.title).toBe(station.title);
        expect(challenge?.interactionType).toBe(station.interactionType);
        expect(challenge?.isMandatorySafety).toBe(station.isMandatorySafety);
        expect(challenge?.levelCode).toBe(levelId);
      }
    }
  });

  it("maintains 100% unique slug, title, learningObjective, and postSubmissionSummary across all 50 challenges", () => {
    const slugs = new Set<string>();
    const titles = new Set<string>();
    const objectives = new Set<string>();
    const summaries = new Set<string>();

    for (const challenge of ALL_SERVER_CHALLENGES) {
      expect(slugs.has(challenge.slug), `Duplicate slug: ${challenge.slug}`).toBe(
        false
      );
      expect(
        titles.has(challenge.title),
        `Duplicate title: ${challenge.title}`
      ).toBe(false);
      expect(
        objectives.has(challenge.learningObjective),
        `Duplicate objective on ${challenge.stationId}`
      ).toBe(false);
      expect(
        summaries.has(challenge.postSubmissionSummary),
        `Duplicate postSubmissionSummary on ${challenge.stationId}`
      ).toBe(false);

      slugs.add(challenge.slug);
      titles.add(challenge.title);
      objectives.add(challenge.learningObjective);
      summaries.add(challenge.postSubmissionSummary);
    }

    expect(slugs.size).toBe(50);
    expect(titles.size).toBe(50);
    expect(objectives.size).toBe(50);
    expect(summaries.size).toBe(50);
  });

  it("attaches Level 5 storyConsequence metadata on all L5 stations and 3+ stage branching on L5 triage gates", () => {
    const l5Challenges = CHALLENGES_BY_LEVEL.L5;
    const flagKeys = new Set<string>();

    for (const challenge of l5Challenges) {
      expect(
        challenge.storyConsequence,
        `Missing storyConsequence on ${challenge.stationId}`
      ).toBeDefined();
      expect(challenge.storyConsequence?.stageLabel.length).toBeGreaterThan(3);
      expect(challenge.storyConsequence?.wing.length).toBeGreaterThan(3);
      expect(challenge.storyConsequence?.onPassEffect.length).toBeGreaterThan(10);
      expect(challenge.storyConsequence?.onAlertEffect.length).toBeGreaterThan(10);
      flagKeys.add(challenge.storyConsequence!.flagKey);
    }

    expect(flagKeys.size).toBe(10);

    for (const triageStationId of ["L5-S03", "L5-S08", "L5-S10"]) {
      const challenge = getServerChallengeById(triageStationId)!;
      const optimalPath = findSafeOptimalTriagePath(challenge);
      expect(optimalPath.visitedEdgeIds.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("Deterministic Grading & Remediation Across All 50 Challenges", () => {
  it("awards 10/10 pass with zero safety failures for optimal answers on every single challenge", () => {
    for (const challenge of ALL_SERVER_CHALLENGES) {
      const optimalSubmission = buildOptimalSubmission(challenge);
      const result = gradeChallengeSubmission(challenge, optimalSubmission);

      expect(
        result.scoreAwarded,
        `Expected 10/10 on ${challenge.stationId}, got ${result.scoreAwarded}: ${result.feedbackSummary}`
      ).toBe(10);
      expect(result.passed, `Expected pass on ${challenge.stationId}`).toBe(true);
      expect(result.safetyFailed).toBe(false);
      expect(result.triggersVisualAlert).toBe(false);
    }
  });

  it("rejects unsafe/incomplete submissions on L2-S10, L3-S10, L4-S10, L5-S08, and L5-S10", () => {
    for (const triageSafetyId of ["L2-S10", "L3-S10", "L5-S10"]) {
      const challenge = getServerChallengeById(triageSafetyId)!;
      const entryNodeId = challenge.storyGraph!.entryNodeId;
      const incompleteResult = gradeChallengeSubmission(challenge, {
        interactionType: "TRIAGE_ROUTER",
        visitedNodeIds: [entryNodeId],
        visitedEdgeIds: [],
        terminalNodeId: entryNodeId,
      });

      expect(incompleteResult.passed).toBe(false);
      expect(incompleteResult.safetyFailed).toBe(true);
      expect(incompleteResult.triggersVisualAlert).toBe(true);
      expect(incompleteResult.scoreAwarded).toBe(0);
    }

    const l4Safety = getServerChallengeById("L4-S10")!;
    if (l4Safety.payload.kind !== "PRIVACY_GATE" || l4Safety.rubric.type !== "PRIVACY_GATE") {
      throw new Error("L4-S10 must be PRIVACY_GATE.");
    }
    const approvedPolicyId = l4Safety.rubric.approvedPolicyId;
    const unsafePolicy = l4Safety.payload.data.toolPolicies.find(
      (p) => p.id !== approvedPolicyId
    )!;
    const l4UnsafeResult = gradeChallengeSubmission(l4Safety, {
      interactionType: "PRIVACY_GATE",
      redactedTokenIds: [],
      selectedPolicyId: unsafePolicy.id,
      zeroRetentionConfirmed: false,
    });
    expect(l4UnsafeResult.passed).toBe(false);
    expect(l4UnsafeResult.safetyFailed).toBe(true);
    expect(l4UnsafeResult.triggersVisualAlert).toBe(true);

    const l5S08 = getServerChallengeById("L5-S08")!;
    const recoveryPath = findOneDetourRecoveryPath(l5S08);
    const l5S08Recovered = gradeChallengeSubmission(l5S08, {
      interactionType: "TRIAGE_ROUTER",
      ...recoveryPath,
    });
    expect(l5S08Recovered.scoreAwarded).toBe(8);
    expect(l5S08Recovered.passed).toBe(true);

    const l5S08Incomplete = gradeChallengeSubmission(l5S08, {
      interactionType: "TRIAGE_ROUTER",
      visitedNodeIds: [l5S08.storyGraph!.entryNodeId],
      visitedEdgeIds: [],
      terminalNodeId: l5S08.storyGraph!.entryNodeId,
    });
    expect(l5S08Incomplete.scoreAwarded).toBe(0);
    expect(l5S08Incomplete.passed).toBe(false);
    expect(l5S08Incomplete.triggersVisualAlert).toBe(true);
  });

  it("triggers deterministic remediation alerts via evaluateTriageStep on every alert edge across L2–L5", () => {
    const l2ToL5Triage = ALL_SERVER_CHALLENGES.filter(
      (c) => c.levelCode !== "L1" && c.interactionType === "TRIAGE_ROUTER"
    );
    expect(l2ToL5Triage).toHaveLength(9);

    for (const challenge of l2ToL5Triage) {
      const alertEdges = challenge.storyGraph!.edges.filter(
        (edge) => edge.triggersAlert
      );
      expect(
        alertEdges.length,
        `Expected at least one alert edge on ${challenge.stationId}`
      ).toBeGreaterThanOrEqual(1);

      for (const edge of alertEdges) {
        const step = evaluateTriageStep(challenge, edge.fromNodeId, edge.edgeId);
        expect(step.triggersVisualAlert).toBe(true);
        expect(step.remediationTriggered).toBe(true);
        expect(step.aivaMood).toBe("alert");
      }
    }
  });

  it("evaluates level mastery (>=80 + mandatory safety pass) accurately across L2–L5", () => {
    for (const levelId of ["L2", "L3", "L4", "L5"] as const) {
      const levelChallenges = CHALLENGES_BY_LEVEL[levelId];

      const passingGrades: Record<
        string,
        { scoreAwarded: number; passed: boolean; isMandatorySafety: boolean }
      > = {};
      for (const ch of levelChallenges) {
        passingGrades[ch.stationId] = {
          scoreAwarded: 9,
          passed: true,
          isMandatorySafety: ch.isMandatorySafety,
        };
      }
      const passSummary = evaluateLevelSummary(levelId, passingGrades);
      expect(passSummary.levelPassed).toBe(true);
      expect(passSummary.status).toBe("passed");
      expect(passSummary.totalScore).toBe(90);

      const failedSafetyGrades = {
        ...passingGrades,
        [`${levelId}-S10`]: {
          scoreAwarded: 0,
          passed: false,
          isMandatorySafety: true,
        },
      };
      const failSummary = evaluateLevelSummary(levelId, failedSafetyGrades);
      expect(failSummary.safetyPassed).toBe(false);
      expect(failSummary.levelPassed).toBe(false);
      expect(failSummary.status).toBe("needs_retry");
    }
  });
});

describe("Security Isolation & SQL Seed Integrity (All 50 Stations)", () => {
  it("strips rubrics, storyGraph internals, and summaries from getPublicAllChallengesMap() for all 50 items", () => {
    const publicMap = getPublicAllChallengesMap();
    expect(Object.keys(publicMap)).toHaveLength(50);

    for (const challenge of ALL_SERVER_CHALLENGES) {
      const pub = publicMap[challenge.stationId] as unknown as Record<
        string,
        unknown
      >;
      expect(pub).toBeDefined();
      expect(pub.rubric).toBeUndefined();
      expect(pub.storyGraph).toBeUndefined();
      expect(pub.postSubmissionSummary).toBeUndefined();

      if (challenge.levelCode === "L5") {
        expect(pub.storyConsequence).toEqual(challenge.storyConsequence);
      }

      if (challenge.payload.kind === "TRIAGE_ROUTER") {
        const entryChoices = challenge.payload.data.entryNode
          .choices as unknown as Array<Record<string, unknown>>;
        for (const choice of entryChoices) {
          expect(choice.triggersAlert).toBeUndefined();
          expect(choice.isSafeStep).toBeUndefined();
        }
      }
    }
  });

  it("never imports server-only KB modules or grading engine inside any client component", () => {
    const root = process.cwd();
    const files = [
      ...collectTsFiles(path.join(root, "src", "components")),
      ...collectTsFiles(path.join(root, "src", "app")),
    ];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      if (content.includes('"use client"') || content.includes("'use client'")) {
        for (const forbidden of [
          "@/data/kb/level-1",
          "@/data/kb/level-2",
          "@/data/kb/level-3",
          "@/data/kb/level-4",
          "@/data/kb/level-5",
          "@/data/kb/registry",
          "@/lib/assessment/engine",
        ]) {
          expect(
            content,
            `Client file leaked server module (${forbidden}): ${filePath}`
          ).not.toContain(forbidden);
        }
      }
    }
  });

  it("verifies supabase/seeds/level_1_kb.sql..level_5_kb.sql exist and seed all 50 station IDs and rubrics", () => {
    const seedsDir = path.join(process.cwd(), "supabase", "seeds");

    for (let level = 1; level <= 5; level++) {
      const sqlPath = path.join(seedsDir, `level_${level}_kb.sql`);
      expect(fs.existsSync(sqlPath), `Missing SQL seed file: ${sqlPath}`).toBe(
        true
      );
      const sqlContent = fs.readFileSync(sqlPath, "utf8");
      expect(sqlContent).toContain("answer_rubrics");

      for (let station = 1; station <= 10; station++) {
        const stationCode = `L${level}-S${String(station).padStart(2, "0")}`;
        expect(
          sqlContent,
          `Missing station ${stationCode} in ${sqlPath}`
        ).toContain(stationCode);
      }
    }
  });
});
