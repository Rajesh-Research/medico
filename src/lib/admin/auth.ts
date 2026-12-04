import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import {
  ADMIN_ROLE_LABELS,
  getPermissionsForRole,
  hasAdminPermission,
} from "@/lib/admin/rbac";
import type { AdminActor, AdminPermission } from "@/lib/admin/types";
import type { Database, RoleSlug } from "@/lib/supabase/database.types";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const SANDBOX_ADMIN_ROLE_COOKIE = "aveeranex_sandbox_admin_role";

export class AdminUnauthorizedError extends Error {
  readonly code = "ADMIN_UNAUTHORIZED";
  constructor(message = "Authentication required for admin console.") {
    super(message);
    this.name = "AdminUnauthorizedError";
  }
}

export class AdminForbiddenError extends Error {
  readonly code = "ADMIN_FORBIDDEN";
  constructor(permission: AdminPermission, role: RoleSlug) {
    super(
      `Role "${ADMIN_ROLE_LABELS[role]}" lacks permission "${permission}".`
    );
    this.name = "AdminForbiddenError";
  }
}

export class AdminValidationError extends Error {
  readonly code = "ADMIN_VALIDATION_ERROR";
  constructor(message: string) {
    super(message);
    this.name = "AdminValidationError";
  }
}

const VALID_ROLE_SLUGS: readonly RoleSlug[] = [
  "student",
  "super_admin",
  "content_admin",
  "medical_reviewer",
  "finance_admin",
  "support_admin",
];

let sandboxRoleOverrideForTests: RoleSlug | null = null;

export function setSandboxAdminRoleOverrideForTests(
  role: RoleSlug | null
): void {
  sandboxRoleOverrideForTests = role;
}

function getServiceRoleClient() {
  const env = getSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!env || !serviceKey || serviceKey === "your-supabase-service-role-key") {
    return null;
  }
  return createClient<Database>(env.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function resolveCurrentAdminActor(): Promise<AdminActor | null> {
  if (!isSupabaseConfigured()) {
    let roleSlug: RoleSlug = sandboxRoleOverrideForTests ?? "super_admin";

    if (!sandboxRoleOverrideForTests) {
      try {
        const cookieStore = await cookies();
        const cookieVal = cookieStore.get(SANDBOX_ADMIN_ROLE_COOKIE)?.value;
        if (
          cookieVal &&
          VALID_ROLE_SLUGS.includes(cookieVal as RoleSlug)
        ) {
          roleSlug = cookieVal as RoleSlug;
        }
      } catch {
        // Called outside request cookie store (e.g., Vitest unit context)
      }
    }

    return {
      userId: `sandbox-actor-${roleSlug}`,
      email: `${roleSlug.replace(/_/g, ".")}@aveeranex.com`,
      fullName: `Sandbox ${ADMIN_ROLE_LABELS[roleSlug]}`,
      role: roleSlug,
      roleLabel: ADMIN_ROLE_LABELS[roleSlug],
      permissions: getPermissionsForRole(roleSlug),
      isSandbox: true,
    };
  }

  const supabase = await createSupabaseServerClient();
  const admin = getServiceRoleClient();
  if (!supabase || !admin) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("email, full_name, role_id")
    .eq("id", user.id)
    .maybeSingle();

  let roleSlug: RoleSlug = "student";
  if (profile?.role_id) {
    const { data: roleRow } = await admin
      .from("roles")
      .select("slug")
      .eq("id", profile.role_id)
      .maybeSingle();
    if (roleRow?.slug) {
      roleSlug = roleRow.slug;
    }
  }

  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? "",
    fullName: profile?.full_name || ADMIN_ROLE_LABELS[roleSlug],
    role: roleSlug,
    roleLabel: ADMIN_ROLE_LABELS[roleSlug],
    permissions: getPermissionsForRole(roleSlug),
    isSandbox: false,
  };
}

export async function requireAdminPermission(
  permission: AdminPermission
): Promise<AdminActor> {
  const actor = await resolveCurrentAdminActor();
  if (!actor) {
    throw new AdminUnauthorizedError();
  }
  if (!hasAdminPermission(actor.role, permission)) {
    throw new AdminForbiddenError(permission, actor.role);
  }
  return actor;
}
