import type { AdminPermission, AdminRoleSlug } from "@/lib/admin/types";
import type { ChallengeStatus, RoleSlug } from "@/lib/supabase/database.types";

export const ADMIN_ROLE_LABELS: Record<RoleSlug, string> = {
  student: "User",
  super_admin: "Super Admin",
  content_admin: "Admin",
  medical_reviewer: "Admin (Reserved)",
  finance_admin: "Admin (Reserved)",
  support_admin: "Admin (Reserved)",
};

// Only Super Admin currently holds platform governance permissions.
// Assigned Admin roles intentionally have no separate features yet.
export const ADMIN_ROLE_PERMISSIONS: Record<
  AdminRoleSlug,
  readonly AdminPermission[]
> = {
  super_admin: [
    "view_console",
    "manage_students",
    "manage_roles",
    "manage_pricing",
    "edit_content_draft",
    "review_content",
    "publish_content",
    "manage_transactions_refunds",
    "revoke_badges",
    "view_analytics",
    "view_audit_logs",
    "manage_support",
  ],
  content_admin: [],
  medical_reviewer: [],
  finance_admin: [],
  support_admin: [],
};

export function isSuperAdminRole(slug: string): slug is "super_admin" {
  return slug === "super_admin";
}

export function isAssignedAdminRole(slug: string): boolean {
  return (
    slug === "content_admin" ||
    slug === "medical_reviewer" ||
    slug === "finance_admin" ||
    slug === "support_admin"
  );
}

export function isAdminRole(slug: string): slug is AdminRoleSlug {
  return slug === "super_admin";
}

export function canInspectCurriculum(role: RoleSlug): boolean {
  return role === "super_admin";
}

export function getPermissionsForRole(role: RoleSlug): AdminPermission[] {
  if (!isSuperAdminRole(role)) {
    return [];
  }
  return [...ADMIN_ROLE_PERMISSIONS[role]];
}

export function hasAdminPermission(
  role: RoleSlug,
  permission: AdminPermission
): boolean {
  if (!isSuperAdminRole(role)) {
    return false;
  }
  return ADMIN_ROLE_PERMISSIONS[role].includes(permission);
}

export interface WorkflowTransitionCheck {
  allowed: boolean;
  decision?:
    | "submitted"
    | "approved"
    | "changes_requested"
    | "published"
    | "archived";
  reason?: string;
}

export function canTransitionChallengeStatus(
  role: RoleSlug,
  from: ChallengeStatus,
  to: ChallengeStatus
): WorkflowTransitionCheck {
  if (from === to) {
    return {
      allowed: false,
      reason: `Challenge is already in "${from}" state.`,
    };
  }

  if (from === "draft" && to === "review") {
    return hasAdminPermission(role, "edit_content_draft")
      ? { allowed: true, decision: "submitted" }
      : {
          allowed: false,
          reason: "Only Super Admin can submit drafts for Review.",
        };
  }

  if (from === "review" && to === "approved") {
    return hasAdminPermission(role, "review_content")
      ? { allowed: true, decision: "approved" }
      : {
          allowed: false,
          reason: "Only Super Admin can approve content in Review.",
        };
  }

  if (from === "review" && to === "draft") {
    return hasAdminPermission(role, "review_content")
      ? { allowed: true, decision: "changes_requested" }
      : {
          allowed: false,
          reason: "Only Super Admin can return items for changes.",
        };
  }

  if (from === "approved" && to === "published") {
    return hasAdminPermission(role, "publish_content")
      ? { allowed: true, decision: "published" }
      : {
          allowed: false,
          reason: "Only Super Admin can publish Approved versions.",
        };
  }

  if (from === "published" && to === "archived") {
    return hasAdminPermission(role, "publish_content")
      ? { allowed: true, decision: "archived" }
      : {
          allowed: false,
          reason: "Only Super Admin can archive Published challenges.",
        };
  }

  if (from === "archived" && to === "draft") {
    return hasAdminPermission(role, "edit_content_draft")
      ? { allowed: true, decision: "submitted" }
      : {
          allowed: false,
          reason: "Only Super Admin can reopen Archived items into Draft.",
        };
  }

  return {
    allowed: false,
    reason: `Invalid workflow transition "${from} -> ${to}". Strict sequence required: Draft -> Review -> Approved -> Published -> Archived.`,
  };
}
