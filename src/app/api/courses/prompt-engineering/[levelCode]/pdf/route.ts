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
  const url = new URL(request.url);
  const asDownload = url.searchParams.get("download") === "1";
  const moduleParam = url.searchParams.get("module");

  let moduleNumbers: readonly number[] | undefined;
  let filename = levelMeta.pdfFilename;
  let isPublicFreePdf = false;

  if (normalized === "PE1") {
    if (moduleParam === "1") {
      // Level 1 Module 1 is always FREE for everyone.
      moduleNumbers = [1];
      filename = "AVEERANEX-Prompt-Engineering-PE1-Module-1-Free.pdf";
      isPublicFreePdf = true;
    } else if (moduleParam === "2") {
      // Level 1 Module 2 requires ₹49 unlock (or Admin/Super Admin).
      const { unlockedLevels } = await getUnlockedPromptCourseLevelsForCurrentUser();
      if (!unlockedLevels.includes("PE1")) {
        return NextResponse.json(
          {
            error: "COURSE_LEVEL_LOCKED",
            message:
              "Unlock Level 1 Module 2 (INR 49) to download the Module 2 Practice Workbook PDF.",
          },
          { status: 403 }
        );
      }
      moduleNumbers = [2];
      filename = "AVEERANEX-Prompt-Engineering-PE1-Module-2.pdf";
    } else {
      // No module query: unpaid users get ONLY free Module 1; paid users get full PE1 (Modules 1 & 2).
      const { unlockedLevels } = await getUnlockedPromptCourseLevelsForCurrentUser();
      if (unlockedLevels.includes("PE1")) {
        filename = "AVEERANEX-Prompt-Engineering-PE1-Complete.pdf";
      } else {
        moduleNumbers = [1];
        filename = "AVEERANEX-Prompt-Engineering-PE1-Module-1-Free.pdf";
        isPublicFreePdf = true;
      }
    }
  } else {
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
    const pdfBuffer = await renderPromptWorkbookPdfBuffer(normalized, {
      moduleNumbers,
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${asDownload ? "attachment" : "inline"}; filename="${filename}"`,
        "Cache-Control": isPublicFreePdf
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
