import { NextResponse } from "next/server";
import { SANDBOX_ADMIN_ROLE_COOKIE } from "@/lib/admin/auth";
import { adminErrorResponse, parseJsonBody } from "@/lib/admin/http";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { sandboxAdminRoleSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error: "SANDBOX_DISABLED",
        message:
          "Sandbox role switching is strictly disabled when live Supabase auth is enabled.",
      },
      { status: 403 }
    );
  }

  try {
    const raw = await parseJsonBody(request);
    const parsed = sandboxAdminRoleSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ADMIN_VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Invalid role slug.",
        },
        { status: 400 }
      );
    }

    const response = NextResponse.json(
      { ok: true, role: parsed.data.role },
      { status: 200 }
    );
    response.cookies.set(SANDBOX_ADMIN_ROLE_COOKIE, parsed.data.role, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch (error) {
    return adminErrorResponse(error);
  }
}
