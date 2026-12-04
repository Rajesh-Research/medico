import { LEVELS_CATALOG } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";
import {
  getPaymentRepository,
  resolveCurrentPaymentActor,
} from "@/lib/payments/store";
import type { PaymentActor } from "@/lib/payments/types";

export class LevelLockedError extends Error {
  readonly code = "LEVEL_LOCKED";
  readonly levelCode: LevelRoomId;
  readonly checkoutUrl: string;

  constructor(levelCode: LevelRoomId) {
    const levelItem = LEVELS_CATALOG.find((l) => l.code === levelCode);
    const title = levelItem ? `${levelItem.code}: ${levelItem.title}` : levelCode;
    const checkoutUrl = `/checkout?level=${levelCode}`;
    super(
      `LEVEL_LOCKED: ${title} requires an active one-time unlock before stations can be evaluated. Unlock at ${checkoutUrl}.`
    );
    this.name = "LevelLockedError";
    this.levelCode = levelCode;
    this.checkoutUrl = checkoutUrl;
  }
}

export async function getUnlockedLevelsForCurrentUser(): Promise<{
  actor: PaymentActor | null;
  unlockedLevels: LevelRoomId[];
}> {
  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    return { actor: null, unlockedLevels: [] };
  }

  const repo = getPaymentRepository();
  const unlockedLevels = await repo.getUnlockedLevelCodes(actor.userId);
  return { actor, unlockedLevels };
}

export async function assertLevelUnlockedForCurrentUser(
  levelCode: LevelRoomId
): Promise<PaymentActor> {
  const { actor, unlockedLevels } = await getUnlockedLevelsForCurrentUser();
  if (!actor || !unlockedLevels.includes(levelCode)) {
    throw new LevelLockedError(levelCode);
  }
  return actor;
}
