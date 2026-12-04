import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import { getAdminRepository } from "@/lib/admin/store";
import { adminBadgeRevocationSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  try {
    const actor = await requireAdminPermission("revoke_badges");
    const raw = await parseJsonBody(request);
    const parsed = adminBadgeRevocationSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Invalid badge revocation input.",
        },
        { status: 400 }
      );
    }

    const badge = await getAdminRepository().revokeOrReinstateBadge({
      actor,
      ...parsed.data,
    });

    return NextResponse.json({ ok: true, badge }, { status: 200 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
