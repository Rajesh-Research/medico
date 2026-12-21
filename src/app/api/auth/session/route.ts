import { NextResponse } from "next/server";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { isSuperAdminRole } from "@/lib/admin/rbac";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        authenticated: false,
        displayName: null,
        roleLabel: null,
        isSuperAdmin: false,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  try {
    const actor = await resolveCurrentAdminActor();
    if (!actor) {
      return NextResponse.json(
        {
          authenticated: false,
          displayName: null,
          roleLabel: null,
          isSuperAdmin: false,
        },
        {
          status: 200,
          headers: { "Cache-Control": "no-store, max-age=0" },
        }
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        displayName: actor.fullName,
        roleLabel: actor.roleLabel,
        isSuperAdmin: isSuperAdminRole(actor.role),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch {
    return NextResponse.json(
      {
        authenticated: false,
        displayName: null,
        roleLabel: null,
        isSuperAdmin: false,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }
}
