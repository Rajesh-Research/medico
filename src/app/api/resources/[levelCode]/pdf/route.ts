import { NextResponse } from "next/server";
import type { LevelRoomId } from "@/data/hospital-layout";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { isAssignedAdminRole, isSuperAdminRole } from "@/lib/admin/rbac";
import { getUnlockedLevelsForCurrentUser } from "@/lib/payments/gating";
import { renderLevelStudyGuidePdfBuffer } from "@/lib/resources/pdf-study-guide";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_LEVEL_CODES = new Set<LevelRoomId>(["L1", "L2", "L3", "L4", "L5"]);

export async function GET(
  request: Request,
  context: { params: Promise<{ levelCode: string }> }
) {
  const { levelCode: rawCode } = await context.params;
  const normalized = rawCode.trim().toUpperCase() as LevelRoomId;

  if (!VALID_LEVEL_CODES.has(normalized)) {
    return NextResponse.json(
      {
        error: "INVALID_LEVEL_CODE",
        message: `Invalid level code "${rawCode}". Expected L1 through L5.`,
      },
      { status: 400 }
    );
  }

  const [{ unlockedLevels }, adminActor] = await Promise.all([
    getUnlockedLevelsForCurrentUser(),
    resolveCurrentAdminActor(),
  ]);

  const isPrivilegedRole = Boolean(
    adminActor &&
      (isSuperAdminRole(adminActor.role) || isAssignedAdminRole(adminActor.role))
  );

  if (!isPrivilegedRole && !unlockedLevels.includes(normalized)) {
    return NextResponse.json(
      {
        error: "LEVEL_LOCKED",
        message: `Unlock ${normalized} to access its official AVEERANEX Study Resource Material PDF.`,
      },
      { status: 403 }
    );
  }

  try {
    const pdfBuffer = await renderLevelStudyGuidePdfBuffer(normalized);
    const url = new URL(request.url);
    const asDownload = url.searchParams.get("download") === "1";

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${asDownload ? "attachment" : "inline"}; filename="AVEERANEX-${normalized}-Study-Resource-Material.pdf"`,
        "Cache-Control": "private, no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("[PDF_STUDY_GUIDE_ERROR]", normalized, error);
    return NextResponse.json(
      {
        error: "PDF_RENDER_FAILED",
        message:
          "Unable to generate the study resource PDF right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
