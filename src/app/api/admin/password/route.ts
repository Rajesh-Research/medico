import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import {
  createSuperadminGateToken,
  SUPERADMIN_GATE_COOKIE,
  updateSuperadminPassword,
} from "@/lib/admin/security";
import { recordSandboxAdminAudit } from "@/lib/admin/store";
import { superadminPasswordUpdateSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  try {
    const actor = await requireAdminPermission("manage_roles");
    const raw = await parseJsonBody(request);
    const parsed = superadminPasswordUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ??
            "Invalid Super Admin password update.",
        },
        { status: 400 }
      );
    }

    let passwordVersion: number;
    try {
      const updated = await updateSuperadminPassword({
        actor,
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
      });
      passwordVersion = updated.passwordVersion;
    } catch (err) {
      return NextResponse.json(
        {
          error: "PASSWORD_UPDATE_REJECTED",
          message:
            err instanceof Error
              ? err.message
              : "Failed to update Super Admin password.",
        },
        { status: 400 }
      );
    }

    if (actor.isSandbox) {
      recordSandboxAdminAudit({
        actor,
        action: "superadmin.password.updated",
        entityType: "admin_security_config",
        entityId: "superadmin_gate",
        afterState: { passwordVersion },
      });
    }

    const token = createSuperadminGateToken({
      userId: actor.userId,
      email: actor.email,
      passwordVersion,
    });

    const response = NextResponse.json(
      {
        ok: true,
        passwordVersion,
        message: "Super Admin password updated.",
      },
      { status: 200 }
    );
    response.cookies.set(SUPERADMIN_GATE_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch (error) {
    return adminErrorResponse(error);
  }
}
