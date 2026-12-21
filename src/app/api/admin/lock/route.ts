import { NextResponse } from "next/server";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { adminErrorResponse } from "@/lib/admin/http";
import { isSuperAdminRole } from "@/lib/admin/rbac";
import {
  setSandboxSuperadminGateLocked,
  SUPERADMIN_GATE_COOKIE,
} from "@/lib/admin/security";

export async function POST() {
  try {
    const actor = await resolveCurrentAdminActor();
    if (!actor) {
      return NextResponse.json(
        {
          error: "ADMIN_UNAUTHORIZED",
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (!isSuperAdminRole(actor.role)) {
      return NextResponse.json(
        {
          error: "ADMIN_FORBIDDEN",
          message: "Only Super Admin accounts can manage console lock state.",
        },
        { status: 403 }
      );
    }

    if (actor.isSandbox) {
      setSandboxSuperadminGateLocked(true);
    }

    const response = NextResponse.json({ ok: true }, { status: 200 });
    response.cookies.set(SUPERADMIN_GATE_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return adminErrorResponse(error);
  }
}
