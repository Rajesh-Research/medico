import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import { getAdminRepository } from "@/lib/admin/store";
import { adminChallengeWorkflowSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  try {
    const actor = await requireAdminPermission("view_console");
    const raw = await parseJsonBody(request);
    const parsed = adminChallengeWorkflowSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Invalid workflow transition.",
        },
        { status: 400 }
      );
    }

    const updated = await getAdminRepository().transitionChallengeWorkflow({
      actor,
      ...parsed.data,
    });

    return NextResponse.json({ ok: true, challenge: updated }, { status: 200 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
