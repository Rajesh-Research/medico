import type { LevelRoomId } from "@/data/hospital-layout";
import type { PublicChallengePayload } from "@/data/kb/types";

function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic seeded Fisher-Yates shuffle.
 * Ensures arrays with more than 1 element do not accidentally stay in identity order.
 */
export function shuffleWithSeed<T>(
  items: readonly T[],
  seedKey: string
): T[] {
  const result = [...items];
  if (result.length <= 1) {
    return result;
  }

  const rng = mulberry32(fnv1aHash(seedKey));
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }

  // Guard against accidental identity permutation
  const isIdentity = result.every((item, idx) => item === items[idx]);
  if (isIdentity) {
    const swapIdx = 1 + Math.floor(rng() * (result.length - 1));
    const temp = result[0];
    result[0] = result[swapIdx];
    result[swapIdx] = temp;
  }

  return result;
}

/**
 * Returns the 10 room stations in a deterministic per-user shuffled sequence.
 * When `userSeed` is null/empty (e.g. Super Admin QA preview), returns canonical order.
 */
export function getRandomizedRoomStations<T extends { id: string }>(
  stations: readonly T[],
  levelCode: LevelRoomId,
  userSeed: string | null | undefined
): T[] {
  const normalizedSeed = userSeed?.trim();
  if (!normalizedSeed) {
    return [...stations];
  }
  return shuffleWithSeed(
    stations,
    `aveeranex-qorder-v1:${normalizedSeed}:${levelCode}`
  );
}

/**
 * Shuffles interactive options/items inside a public challenge payload per user
 * while keeping every semantic ID untouched for strict server-side grading.
 */
export function randomizeChallengePayloadForUser(
  challenge: PublicChallengePayload,
  userSeed: string | null | undefined
): PublicChallengePayload {
  const normalizedSeed = userSeed?.trim();
  if (!normalizedSeed) {
    return challenge;
  }

  const baseKey = `aveeranex-opt-v1:${normalizedSeed}:${challenge.stationId}`;

  switch (challenge.payload.kind) {
    case "NODE_INSPECT":
      return {
        ...challenge,
        payload: {
          kind: "NODE_INSPECT",
          data: {
            ...challenge.payload.data,
            hotspots: shuffleWithSeed(
              challenge.payload.data.hotspots,
              `${baseKey}:hotspots`
            ),
          },
        },
      };
    case "PROMPT_BUILDER":
      return {
        ...challenge,
        payload: {
          kind: "PROMPT_BUILDER",
          data: {
            ...challenge.payload.data,
            availableBlocks: shuffleWithSeed(
              challenge.payload.data.availableBlocks,
              `${baseKey}:blocks`
            ),
          },
        },
      };
    case "EVIDENCE_MATCH":
      return {
        ...challenge,
        payload: {
          kind: "EVIDENCE_MATCH",
          data: {
            ...challenge.payload.data,
            claims: shuffleWithSeed(
              challenge.payload.data.claims,
              `${baseKey}:claims`
            ),
          },
        },
      };
    case "PRIVACY_GATE":
      return {
        ...challenge,
        payload: {
          kind: "PRIVACY_GATE",
          data: {
            ...challenge.payload.data,
            documentTokens: shuffleWithSeed(
              challenge.payload.data.documentTokens,
              `${baseKey}:tokens`
            ),
            toolPolicies: shuffleWithSeed(
              challenge.payload.data.toolPolicies,
              `${baseKey}:policies`
            ),
          },
        },
      };
    case "TRIAGE_ROUTER":
      return {
        ...challenge,
        payload: {
          kind: "TRIAGE_ROUTER",
          data: {
            ...challenge.payload.data,
            entryNode: {
              ...challenge.payload.data.entryNode,
              choices: shuffleWithSeed(
                challenge.payload.data.entryNode.choices,
                `${baseKey}:node:${challenge.payload.data.entryNode.id}`
              ),
            },
          },
        },
      };
  }
}
