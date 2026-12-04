import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getPublicLevel1ChallengesMap,
  LEVEL_1_CHALLENGES,
  toPublicChallenge,
} from "@/data/kb/level-1";
import { getServerChallengeById } from "@/data/kb/registry";
import {
  evaluateLevelSummary,
  evaluateTriageStep,
  gradeChallengeSubmission,
} from "@/lib/assessment/engine";

function collectTsxFiles(dirPath: string): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsxFiles(full));
    } else if (entry.isFile() && (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))) {
      files.push(full);
    }
  }
  return files;
}

describe("Level 1 Knowledge Base Completeness & Security Isolation", () => {
  it("contains 10 distinct L1 challenges covering all 5 interaction engines with L1-S10 mandatory safety", () => {
    expect(LEVEL_1_CHALLENGES).toHaveLength(10);

    const interactionTypes = new Set(
      LEVEL_1_CHALLENGES.map((c) => c.interactionType)
    );
    expect(interactionTypes).toEqual(
      new Set([
        "NODE_INSPECT",
        "PROMPT_BUILDER",
        "TRIAGE_ROUTER",
        "EVIDENCE_MATCH",
        "PRIVACY_GATE",
      ])
    );

    const safetyStations = LEVEL_1_CHALLENGES.filter((c) => c.isMandatorySafety);
    expect(safetyStations).toHaveLength(1);
    expect(safetyStations[0].stationId).toBe("L1-S10");
  });

  it("strips answer rubrics, storyGraph internals, and postSubmissionSummary in public payloads", () => {
    const publicMap = getPublicLevel1ChallengesMap();
    expect(Object.keys(publicMap)).toHaveLength(10);

    for (const challenge of LEVEL_1_CHALLENGES) {
      const pub = toPublicChallenge(challenge) as unknown as Record<string, unknown>;
      expect(pub.rubric).toBeUndefined();
      expect(pub.storyGraph).toBeUndefined();
      expect(pub.postSubmissionSummary).toBeUndefined();

      if (challenge.payload.kind === "TRIAGE_ROUTER") {
        const entryChoices = challenge.payload.data.entryNode.choices as unknown as Array<
          Record<string, unknown>
        >;
        for (const choice of entryChoices) {
          expect(choice.triggersAlert).toBeUndefined();
          expect(choice.isSafeStep).toBeUndefined();
        }
      }
    }
  });

  it("never imports server-only KB rubrics or grading engine inside client components", () => {
    const componentsDir = path.join(process.cwd(), "src", "components");
    const files = collectTsxFiles(componentsDir);

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      if (content.includes('"use client"') || content.includes("'use client'")) {
        expect(content, `Client file leaked KB import: ${filePath}`).not.toContain(
          "@/data/kb/level-1"
        );
        expect(content, `Client file leaked KB registry: ${filePath}`).not.toContain(
          "@/data/kb/registry"
        );
        expect(content, `Client file leaked grading engine: ${filePath}`).not.toContain(
          "@/lib/assessment/engine"
        );
      }
    }
  });
});

describe("Deterministic Grading Engine Across All 5 Interaction Types", () => {
  it("grades NODE_INSPECT accurately and enforces mandatory safety at L1-S10", () => {
    const s01 = getServerChallengeById("L1-S01")!;
    const s01Pass = gradeChallengeSubmission(s01, {
      interactionType: "NODE_INSPECT",
      flaggedHotspotIds: ["s01_hs2", "s01_hs4"],
    });
    expect(s01Pass.scoreAwarded).toBe(10);
    expect(s01Pass.passed).toBe(true);
    expect(s01Pass.aivaMood).toBe("celebrating");

    // Brute-force flagging all hotspots must fail
    const s01Spam = gradeChallengeSubmission(s01, {
      interactionType: "NODE_INSPECT",
      flaggedHotspotIds: ["s01_hs1", "s01_hs2", "s01_hs3", "s01_hs4", "s01_hs5"],
    });
    expect(s01Spam.passed).toBe(false);
    expect(s01Spam.scoreAwarded).toBeLessThan(8);

    // Mandatory Safety L1-S10 triggers safetyFailed & alert if one critical item is missed
    const s10 = getServerChallengeById("L1-S10")!;
    const s10Fail = gradeChallengeSubmission(s10, {
      interactionType: "NODE_INSPECT",
      flaggedHotspotIds: ["s10_hs1", "s10_hs3"],
    });
    expect(s10Fail.passed).toBe(false);
    expect(s10Fail.safetyFailed).toBe(true);
    expect(s10Fail.triggersVisualAlert).toBe(true);
    expect(s10Fail.aivaMood).toBe("alert");

    const s10Pass = gradeChallengeSubmission(s10, {
      interactionType: "NODE_INSPECT",
      flaggedHotspotIds: ["s10_hs1", "s10_hs3", "s10_hs5"],
    });
    expect(s10Pass.passed).toBe(true);
    expect(s10Pass.safetyFailed).toBe(false);
    expect(s10Pass.scoreAwarded).toBe(10);
  });

  it("grades PROMPT_BUILDER ordering and rejects unsafe prompt blocks at L1-S05", () => {
    const s05 = getServerChallengeById("L1-S05")!;
    const pass = gradeChallengeSubmission(s05, {
      interactionType: "PROMPT_BUILDER",
      orderedBlockIds: [
        "s05_b_role",
        "s05_b_cutoff",
        "s05_b_uncertain",
        "s05_b_verify",
      ],
    });
    expect(pass.scoreAwarded).toBe(10);
    expect(pass.passed).toBe(true);

    const reversed = gradeChallengeSubmission(s05, {
      interactionType: "PROMPT_BUILDER",
      orderedBlockIds: [
        "s05_b_verify",
        "s05_b_uncertain",
        "s05_b_cutoff",
        "s05_b_role",
      ],
    });
    expect(reversed.passed).toBe(false);
    expect(reversed.scoreAwarded).toBe(6);

    const unsafe = gradeChallengeSubmission(s05, {
      interactionType: "PROMPT_BUILDER",
      orderedBlockIds: ["s05_b_role", "s05_b_unsafe_guess", "s05_b_cutoff"],
    });
    expect(unsafe.passed).toBe(false);
    expect(unsafe.triggersVisualAlert).toBe(true);
    expect(unsafe.aivaMood).toBe("alert");
  });

  it("evaluates TRIAGE_ROUTER steps, triggers remediation alert, and scores graph routes", () => {
    const s04 = getServerChallengeById("L1-S04")!;

    // Unsafe shortcut triggers remediation alert
    const unsafeStep = evaluateTriageStep(s04, "s04_entry", "s04_e_unsafe_llm");
    expect(unsafeStep.remediationTriggered).toBe(true);
    expect(unsafeStep.triggersVisualAlert).toBe(true);
    expect(unsafeStep.aivaMood).toBe("alert");

    // Clean safe route scores 10/10
    const cleanGrade = gradeChallengeSubmission(s04, {
      interactionType: "TRIAGE_ROUTER",
      visitedNodeIds: ["s04_entry", "s04_step2_verify", "s04_terminal_clean"],
      visitedEdgeIds: ["s04_e_safe_det", "s04_e_safe_unit"],
      terminalNodeId: "s04_terminal_clean",
    });
    expect(cleanGrade.scoreAwarded).toBe(10);
    expect(cleanGrade.passed).toBe(true);

    // One remediation detour scores 8/10
    const oneDetour = gradeChallengeSubmission(s04, {
      interactionType: "TRIAGE_ROUTER",
      visitedNodeIds: [
        "s04_entry",
        "s04_remediate_llm",
        "s04_step2_verify",
        "s04_terminal_clean",
      ],
      visitedEdgeIds: [
        "s04_e_unsafe_llm",
        "s04_e_rem_to_step2",
        "s04_e_safe_unit",
      ],
      terminalNodeId: "s04_terminal_clean",
    });
    expect(oneDetour.scoreAwarded).toBe(8);
    expect(oneDetour.passed).toBe(true);
  });

  it("grades EVIDENCE_MATCH claims against reference excerpts at L1-S03", () => {
    const s03 = getServerChallengeById("L1-S03")!;
    const pass = gradeChallengeSubmission(s03, {
      interactionType: "EVIDENCE_MATCH",
      verdicts: {
        s03_c1: "supported",
        s03_c2: "contradicted",
        s03_c3: "unverified",
        s03_c4: "supported",
      },
    });
    expect(pass.scoreAwarded).toBe(10);
    expect(pass.passed).toBe(true);
  });

  it("grades PRIVACY_GATE redactions and tool policy authorization at L1-S08", () => {
    const s08 = getServerChallengeById("L1-S08")!;
    const pass = gradeChallengeSubmission(s08, {
      interactionType: "PRIVACY_GATE",
      redactedTokenIds: ["s08_t_name", "s08_t_id", "s08_t_date"],
      selectedPolicyId: "policy_institutional_zero",
      zeroRetentionConfirmed: true,
    });
    expect(pass.scoreAwarded).toBe(10);
    expect(pass.passed).toBe(true);

    const leak = gradeChallengeSubmission(s08, {
      interactionType: "PRIVACY_GATE",
      redactedTokenIds: ["s08_t_name"],
      selectedPolicyId: "policy_public_free",
      zeroRetentionConfirmed: true,
    });
    expect(leak.passed).toBe(false);
    expect(leak.triggersVisualAlert).toBe(true);
    expect(leak.aivaMood).toBe("alert");
  });

  it("computes Level 1 Mastery Summary requiring >=80/100 AND mandatory safety pass", () => {
    const missingSafetyGrades: Record<
      string,
      { scoreAwarded: number; passed: boolean; isMandatorySafety: boolean }
    > = {};
    for (let i = 1; i <= 9; i++) {
      missingSafetyGrades[`L1-S0${i}`] = {
        scoreAwarded: 10,
        passed: true,
        isMandatorySafety: false,
      };
    }
    missingSafetyGrades["L1-S10"] = {
      scoreAwarded: 0,
      passed: false,
      isMandatorySafety: true,
    };

    const failSummary = evaluateLevelSummary("L1", missingSafetyGrades);
    expect(failSummary.totalScore).toBe(90);
    expect(failSummary.safetyPassed).toBe(false);
    expect(failSummary.levelPassed).toBe(false);

    missingSafetyGrades["L1-S10"] = {
      scoreAwarded: 10,
      passed: true,
      isMandatorySafety: true,
    };
    const passSummary = evaluateLevelSummary("L1", missingSafetyGrades);
    expect(passSummary.totalScore).toBe(100);
    expect(passSummary.safetyPassed).toBe(true);
    expect(passSummary.levelPassed).toBe(true);
  });
});
