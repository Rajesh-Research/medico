import { NextResponse } from "next/server";
import {
  getPromptLevelByCode,
  isPromptCourseLevelCode,
} from "@/data/courses/prompt-engineering";
import { getUnlockedPromptCourseLevelsForCurrentUser } from "@/lib/courses/payments";
import { renderPromptWorkbookPdfBuffer } from "@/lib/courses/pdf-prompt-workbook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ levelCode: string }> }
) {
  const { levelCode: rawCode } = await context.params;
  const normalized = rawCode.trim().toUpperCase();

  if (!isPromptCourseLevelCode(normalized)) {
    return NextResponse.json(
      {
        error: "INVALID_COURSE_LEVEL",
        message: `Invalid course level code "${rawCode}". Expected PE1, PE2, PE3, or PE4.`,
      },
      { status: 400 }
    );
  }

  const levelMeta = getPromptLevelByCode(normalized)!;

  // PE1 (Level 1 Basics) is FREE for direct download by all visitors and learners.
  if (!levelMeta.isFree) {
    const { unlockedLevels } = await getUnlockedPromptCourseLevelsForCurrentUser();
    if (!unlockedLevels.includes(normalized)) {
      return NextResponse.json(
        {
          error: "COURSE_LEVEL_LOCKED",
          message: `Unlock ${levelMeta.title} (INR ${levelMeta.priceRupees}) to download its official AVEERANEX Practice Workbook PDF.`,
        },
        { status: 403 }
      );
    }
  }

  try {
    const pdfBuffer = await renderPromptWorkbookPdfBuffer(normalized);
    const url = new URL(request.url);
    const asDownload = url.searchParams.get("download") === "1";

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${asDownload ? "attachment" : "inline"}; filename="${levelMeta.pdfFilename}"`,
        "Cache-Control": levelMeta.isFree
          ? "public, max-age=3600"
          : "private, no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("[PROMPT_WORKBOOK_PDF_ERROR]", normalized, error);
    return NextResponse.json(
      {
        error: "PDF_RENDER_FAILED",
        message:
          "Unable to generate the Practice Workbook PDF right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
