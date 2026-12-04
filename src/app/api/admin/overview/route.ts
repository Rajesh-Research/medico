import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse } from "@/lib/admin/http";
import { getAdminRepository } from "@/lib/admin/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const actor = await requireAdminPermission("view_console");
    const snapshot = await getAdminRepository().getConsoleSnapshot(actor);
    return NextResponse.json(snapshot, { status: 200 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
