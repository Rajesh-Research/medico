import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import { getAdminRepository } from "@/lib/admin/store";
import { adminPricingUpdateSchema } from "@/lib/validators/admin";

export async function PATCH(request: Request) {
  try {
    const actor = await requireAdminPermission("manage_pricing");
    const raw = await parseJsonBody(request);
    const parsed = adminPricingUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Invalid pricing payload.",
        },
        { status: 400 }
      );
    }

    const updated = await getAdminRepository().updateLevelPrice({
      actor,
      ...parsed.data,
    });

    return NextResponse.json({ ok: true, price: updated }, { status: 200 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
