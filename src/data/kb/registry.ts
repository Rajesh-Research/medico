import type { LevelRoomId } from "@/data/hospital-layout";
import { toPublicChallengesMap } from "@/data/kb/helpers";
import { LEVEL_1_CHALLENGES } from "@/data/kb/level-1";
import { LEVEL_2_CHALLENGES } from "@/data/kb/level-2";
import { LEVEL_3_CHALLENGES } from "@/data/kb/level-3";
import { LEVEL_4_CHALLENGES } from "@/data/kb/level-4";
import { LEVEL_5_CHALLENGES } from "@/data/kb/level-5";
import type {
  PublicChallengePayload,
  ServerChallengeDefinition,
} from "@/data/kb/types";

export const CHALLENGES_BY_LEVEL: Record<
  LevelRoomId,
  ServerChallengeDefinition[]
> = {
  L1: LEVEL_1_CHALLENGES,
  L2: LEVEL_2_CHALLENGES,
  L3: LEVEL_3_CHALLENGES,
  L4: LEVEL_4_CHALLENGES,
  L5: LEVEL_5_CHALLENGES,
};

export const ALL_SERVER_CHALLENGES: ServerChallengeDefinition[] = [
  ...LEVEL_1_CHALLENGES,
  ...LEVEL_2_CHALLENGES,
  ...LEVEL_3_CHALLENGES,
  ...LEVEL_4_CHALLENGES,
  ...LEVEL_5_CHALLENGES,
];

export function getServerChallengeById(
  stationId: string
): ServerChallengeDefinition | undefined {
  return ALL_SERVER_CHALLENGES.find((item) => item.stationId === stationId);
}

export function getPublicChallengesByLevel(
  levelCode: LevelRoomId
): Record<string, PublicChallengePayload> {
  return toPublicChallengesMap(CHALLENGES_BY_LEVEL[levelCode]);
}

export function getPublicAllChallengesMap(): Record<
  string,
  PublicChallengePayload
> {
  return toPublicChallengesMap(ALL_SERVER_CHALLENGES);
}
