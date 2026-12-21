import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import { getAdminRepository } from "@/lib/admin/store";
import { adminUserRoleUpdateSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  try {
    const actor = await requireAdminPermission("manage_roles");
    const raw = await parseJsonBody(request);
    const parsed = adminUserRoleUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Invalid user role payload.",
        },
        { status: 400 }
      );
    }

    const result = await getAdminRepository().updateUserRole({
      actor,
      ...parsed.data,
    });

    return NextResponse.json(
      {
        ok: true,
        targetUserId: result.targetUserId,
        targetRole: result.roleSlug,
      },
      { status: 200 }
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}
