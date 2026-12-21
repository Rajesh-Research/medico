import { describe, expect, it } from "vitest";
import { getStationsByRoom, type LevelRoomId } from "@/data/hospital-layout";
import { getPublicAllChallengesMap } from "@/data/kb/registry";
import {
  getRandomizedRoomStations,
  randomizeChallengePayloadForUser,
} from "@/lib/assessment/randomize";

const LEVELS: readonly LevelRoomId[] = ["L1", "L2", "L3", "L4", "L5"];

describe("Per-User Deterministic Question & Option Randomization", () => {
  it("produces distinct deterministic station sequences across users for every level L1-L5", () => {
    for (const level of LEVELS) {
      const canonical = getStationsByRoom(level);
      const canonicalIds = canonical.map((s) => s.id);

      const userAFirst = getRandomizedRoomStations(canonical, level, "user-alpha-001").map((s) => s.id);
      const userASecond = getRandomizedRoomStations(canonical, level, "user-alpha-001").map((s) => s.id);
      const userB = getRandomizedRoomStations(canonical, level, "user-beta-999").map((s) => s.id);

      // Deterministic for the same user
      expect(userAFirst).toEqual(userASecond);

      // Contains exact set of 10 unique stations
      expect([...userAFirst].sort()).toEqual([...canonicalIds].sort());
      expect([...userB].sort()).toEqual([...canonicalIds].sort());

      // Never stays in canonical fixed 1..10 sequence
      expect(userAFirst).not.toEqual(canonicalIds);
      expect(userB).not.toEqual(canonicalIds);

      // Different users receive different question orders
      expect(userAFirst).not.toEqual(userB);
    }
  });

  it("keeps canonical order when userSeed is null (Super Admin QA preview)", () => {
    const canonical = getStationsByRoom("L1");
    expect(getRandomizedRoomStations(canonical, "L1", null).map((s) => s.id)).toEqual(
      canonical.map((s) => s.id)
    );
  });

  it("randomizes interactive items cleanly across all 5 engine types while preserving IDs", () => {
    const allPublic = Object.values(getPublicAllChallengesMap());
    const samples = [
      allPublic.find((c) => c.payload.kind === "NODE_INSPECT")!,
      allPublic.find((c) => c.payload.kind === "PROMPT_BUILDER")!,
      allPublic.find((c) => c.payload.kind === "EVIDENCE_MATCH")!,
      allPublic.find((c) => c.payload.kind === "PRIVACY_GATE")!,
      allPublic.find((c) => c.payload.kind === "TRIAGE_ROUTER")!,
    ];

    for (const sample of samples) {
      const randA = randomizeChallengePayloadForUser(sample, "learner-a");
      const randARepeat = randomizeChallengePayloadForUser(sample, "learner-a");
      expect(randA).toEqual(randARepeat);

      if (sample.payload.kind === "NODE_INSPECT" && randA.payload.kind === "NODE_INSPECT") {
        expect(randA.payload.data.hotspots.map((h) => h.id)).not.toEqual(
          sample.payload.data.hotspots.map((h) => h.id)
        );
        expect(randA.payload.data.hotspots.map((h) => h.id).sort()).toEqual(
          sample.payload.data.hotspots.map((h) => h.id).sort()
        );
      }
      if (sample.payload.kind === "PROMPT_BUILDER" && randA.payload.kind === "PROMPT_BUILDER") {
        expect(randA.payload.data.availableBlocks.map((b) => b.id)).not.toEqual(
          sample.payload.data.availableBlocks.map((b) => b.id)
        );
      }
      if (sample.payload.kind === "EVIDENCE_MATCH" && randA.payload.kind === "EVIDENCE_MATCH") {
        expect(randA.payload.data.claims.map((c) => c.id)).not.toEqual(
          sample.payload.data.claims.map((c) => c.id)
        );
      }
      if (sample.payload.kind === "PRIVACY_GATE" && randA.payload.kind === "PRIVACY_GATE") {
        expect(randA.payload.data.documentTokens.map((t) => t.id)).not.toEqual(
          sample.payload.data.documentTokens.map((t) => t.id)
        );
        expect(randA.payload.data.toolPolicies.map((p) => p.id)).not.toEqual(
          sample.payload.data.toolPolicies.map((p) => p.id)
        );
      }
      if (sample.payload.kind === "TRIAGE_ROUTER" && randA.payload.kind === "TRIAGE_ROUTER") {
        expect(randA.payload.data.entryNode.choices.map((c) => c.edgeId)).not.toEqual(
          sample.payload.data.entryNode.choices.map((c) => c.edgeId)
        );
      }
    }
  });
});
