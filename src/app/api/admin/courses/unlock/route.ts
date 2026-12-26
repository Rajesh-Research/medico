import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import { getAdminRepository } from "@/lib/admin/store";
import { adminCourseUnlockSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  try {
    const actor = await requireAdminPermission("manage_students");
    const raw = await parseJsonBody(request);
    const parsed = adminCourseUnlockSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Invalid course unlock payload.",
        },
        { status: 400 }
      );
    }

    await getAdminRepository().grantOrRevokeCourseUnlock({
      actor,
      ...parsed.data,
    });

    return NextResponse.json({ ok: true, ...parsed.data }, { status: 200 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
