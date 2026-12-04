import { NextResponse } from "next/server";
import {
  getPaymentRepository,
  resolveCurrentPaymentActor,
} from "@/lib/payments/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  const repo = getPaymentRepository();
  const [unlockedLevels, orders] = await Promise.all([
    repo.getUnlockedLevelCodes(actor.userId),
    repo.listOrdersForUser(actor.userId),
  ]);

  return NextResponse.json(
    {
      actor,
      unlockedLevels,
      orders,
    },
    { status: 200 }
  );
}
