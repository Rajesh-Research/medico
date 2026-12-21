import { NextResponse } from "next/server";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import { isSuperAdminRole } from "@/lib/admin/rbac";
import {
  createSuperadminGateToken,
  recordSecurityAuditLog,
  setSandboxSuperadminGateLocked,
  SUPERADMIN_GATE_COOKIE,
  verifySuperadminPassword,
} from "@/lib/admin/security";
import { recordSandboxAdminAudit } from "@/lib/admin/store";
import { superadminUnlockSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  try {
    const actor = await resolveCurrentAdminActor();
    if (!actor) {
      return NextResponse.json(
        {
          error: "ADMIN_UNAUTHORIZED",
          message: "Sign in with an authorized Super Admin account first.",
        },
        { status: 401 }
      );
    }

    if (!isSuperAdminRole(actor.role)) {
      return NextResponse.json(
        {
          error: "ADMIN_FORBIDDEN",
          message:
            "Only authorized Super Admin accounts may unlock the governance console.",
        },
        { status: 403 }
      );
    }

    const raw = await parseJsonBody(request);
    const parsed = superadminUnlockSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Enter the Super Admin password.",
        },
        { status: 400 }
      );
    }

    const check = await verifySuperadminPassword(parsed.data.password);
    if (!check.valid) {
      return NextResponse.json(
        {
          error: "INVALID_SUPERADMIN_PASSWORD",
          message: "Incorrect Super Admin password. Console remains locked.",
        },
        { status: 401 }
      );
    }

    if (actor.isSandbox) {
      setSandboxSuperadminGateLocked(false);
      recordSandboxAdminAudit({
        actor,
        action: "superadmin.console.unlocked",
        entityType: "admin_security_config",
        entityId: "superadmin_gate",
        afterState: { unlocked: true },
      });
    } else {
      await recordSecurityAuditLog({
        actor,
        action: "superadmin.console.unlocked",
        entityType: "admin_security_config",
        entityId: "superadmin_gate",
        afterState: { unlocked: true },
      });
    }

    const token = createSuperadminGateToken({
      userId: actor.userId,
      email: actor.email,
      passwordVersion: check.passwordVersion,
    });

    const response = NextResponse.json({ ok: true }, { status: 200 });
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
