import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import { getAdminRepository } from "@/lib/admin/store";
import { adminRefundSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  try {
    const actor = await requireAdminPermission("manage_transactions_refunds");
    const raw = await parseJsonBody(request);
    const parsed = adminRefundSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Invalid refund request.",
        },
        { status: 400 }
      );
    }

    await getAdminRepository().processAdminRefund({
      actor,
      ...parsed.data,
    });

    return NextResponse.json({ ok: true, ...parsed.data }, { status: 200 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
