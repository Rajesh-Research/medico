import type { AdminPermission, AdminRoleSlug } from "@/lib/admin/types";
import type { ChallengeStatus, RoleSlug } from "@/lib/supabase/database.types";

export const ADMIN_ROLE_LABELS: Record<RoleSlug, string> = {
  student: "Learner",
  super_admin: "Super Admin",
  content_admin: "Content Admin",
  medical_reviewer: "Medical Reviewer",
  finance_admin: "Finance Admin",
  support_admin: "Support Admin",
};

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
  content_admin: [
    "view_console",
    "edit_content_draft",
    "publish_content",
    "view_analytics",
  ],
  medical_reviewer: ["view_console", "review_content", "view_analytics"],
  finance_admin: [
    "view_console",
    "manage_students",
    "manage_pricing",
    "manage_transactions_refunds",
    "view_analytics",
    "view_audit_logs",
  ],
  support_admin: [
    "view_console",
    "manage_students",
    "revoke_badges",
    "view_analytics",
    "view_audit_logs",
    "manage_support",
  ],
};

export function isAdminRole(slug: string): slug is AdminRoleSlug {
  return (
    slug === "super_admin" ||
    slug === "content_admin" ||
    slug === "medical_reviewer" ||
    slug === "finance_admin" ||
    slug === "support_admin"
  );
}

export function canInspectCurriculum(role: RoleSlug): boolean {
  return (
    role === "super_admin" ||
    role === "content_admin" ||
    role === "medical_reviewer"
  );
}

export function getPermissionsForRole(role: RoleSlug): AdminPermission[] {
  if (!isAdminRole(role)) {
    return [];
  }
  return [...ADMIN_ROLE_PERMISSIONS[role]];
}

export function hasAdminPermission(
  role: RoleSlug,
  permission: AdminPermission
): boolean {
  if (!isAdminRole(role)) {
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
          reason:
            "Only Content Admin or Super Admin can submit drafts for Medical Review.",
        };
  }

  if (from === "review" && to === "approved") {
    return hasAdminPermission(role, "review_content")
      ? { allowed: true, decision: "approved" }
      : {
          allowed: false,
          reason:
            "Only Medical Reviewer or Super Admin can approve content in Review.",
        };
  }

  if (from === "review" && to === "draft") {
    return hasAdminPermission(role, "review_content")
      ? { allowed: true, decision: "changes_requested" }
      : {
          allowed: false,
          reason:
            "Only Medical Reviewer or Super Admin can return items for changes.",
        };
  }

  if (from === "approved" && to === "published") {
    return hasAdminPermission(role, "publish_content")
      ? { allowed: true, decision: "published" }
      : {
          allowed: false,
          reason:
            "Only Content Admin or Super Admin can publish Approved versions.",
        };
  }

  if (from === "published" && to === "archived") {
    return hasAdminPermission(role, "publish_content")
      ? { allowed: true, decision: "archived" }
      : {
          allowed: false,
          reason:
            "Only Content Admin or Super Admin can archive Published challenges.",
        };
  }

  if (from === "archived" && to === "draft") {
    return hasAdminPermission(role, "edit_content_draft")
      ? { allowed: true, decision: "submitted" }
      : {
          allowed: false,
          reason:
            "Only Content Admin or Super Admin can reopen Archived items into Draft.",
        };
  }

  return {
    allowed: false,
    reason: `Invalid workflow transition "${from} -> ${to}". Strict sequence required: Draft -> Review -> Approved -> Published -> Archived.`,
  };
}
