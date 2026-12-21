import { NextResponse } from "next/server";
import { getServerChallengeById } from "@/data/kb/registry";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse } from "@/lib/admin/http";

const STATION_ID_REGEX = /^L[1-5]-S(0[1-9]|10)$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ stationId: string }> }
) {
  try {
    await requireAdminPermission("view_console");

    const { stationId: rawStationId } = await context.params;
    const stationId = rawStationId.trim().toUpperCase();
    if (!STATION_ID_REGEX.test(stationId)) {
      return NextResponse.json(
        {
          error: "INVALID_STATION_ID",
          message: `Invalid station identifier "${rawStationId}". Expected format L1-S01 through L5-S10.`,
        },
        { status: 400 }
      );
    }

    const station = getServerChallengeById(stationId);
    if (!station) {
      return NextResponse.json(
        {
          error: "STATION_NOT_FOUND",
          message: `Station "${stationId}" was not found in the knowledge base.`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { station },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}
