import type {
  PromptCourseCheckoutCode,
  PromptCourseLevelCode,
} from "@/data/courses/prompt-engineering/types";
import type { LevelRoomId } from "@/data/hospital-layout";
import type { BadgeCode } from "@/lib/badges/specs";
import type {
  CheckoutLevelCode,
  OrderStatus,
  PaymentStatus,
} from "@/lib/payments/types";
import type {
  ChallengeStatus,
  InteractionType,
  PassportVisibility,
  RoleSlug,
} from "@/lib/supabase/database.types";

export type AdminRoleSlug =
  | "super_admin"
  | "content_admin"
  | "medical_reviewer"
  | "finance_admin"
  | "support_admin";

export type AdminPermission =
  | "view_console"
  | "manage_students"
  | "manage_roles"
  | "manage_pricing"
  | "edit_content_draft"
  | "review_content"
  | "publish_content"
  | "manage_transactions_refunds"
  | "revoke_badges"
  | "view_analytics"
  | "view_audit_logs"
  | "manage_support";

export interface AdminActor {
  userId: string;
  email: string;
  fullName: string;
  role: RoleSlug;
  roleLabel: string;
  permissions: AdminPermission[];
  isSandbox: boolean;
}

export interface AdminStudentRow {
  userId: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  institutionName: string;
  studyYear: string;
  roleSlug: RoleSlug;
  unlockedLevels: LevelRoomId[];
  unlockedCourses: PromptCourseLevelCode[];
  courseUnlockSources: Partial<
    Record<
      PromptCourseLevelCode,
      "free" | "payment" | "admin_grant" | "scholarship" | "super_admin"
    >
  >;
  levelsPaidTotalPaise: number;
  coursesPaidTotalPaise: number;
  paidCourseOrdersCount: number;
  masteredLevelsCount: number;
  passportVisibility: PassportVisibility;
  createdAt: string;
}

export interface AdminCourseLevelSummary {
  courseSlug: string;
  courseTitle: string;
  levelCode: PromptCourseLevelCode;
  levelNumber: 1 | 2 | 3 | 4;
  slug: string;
  title: string;
  shortTitle: string;
  checkoutTitle: string;
  audience: string;
  sku: string;
  priceLabel: string;
  freeModuleNumbers: number[];
  paidModuleNumbers: number[];
  moduleNumbers: number[];
  caseCount: number;
  labCount: number;
  hasStatsAndGraphs: boolean;
  baseAmountPaise: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  unlockedStudentsCount: number;
  adminGrantedCount: number;
  paidUnlocksCount: number;
  paidOrdersCount: number;
  revenueTotalPaise: number;
}

export interface AdminCoursePackageSummary {
  courseSlug: string;
  courseTitle: string;
  code: "ALL";
  sku: string;
  title: string;
  priceRupees: number;
  individualSumRupees: number;
  savingsRupees: number;
  baseAmountPaise: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  paidOrdersCount: number;
  revenueTotalPaise: number;
}

export interface AdminCourseTransactionRow {
  orderId: string;
  userId: string;
  courseSlug: string;
  courseTitle: string;
  levelCode: PromptCourseCheckoutCode;
  levelTitle: string;
  sku: string;
  buyerName: string;
  buyerEmail: string;
  receiptNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  method: string | null;
  baseAmountPaise: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus | null;
  createdAt: string;
}

export interface AdminPriceRow {
  sku: string;
  levelCode: LevelRoomId | null;
  label: string;
  baseRupees: number;
  baseAmountPaise: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  isBundle: boolean;
  isActive: boolean;
}

export interface AdminChallengeReviewRow {
  id: string;
  reviewerId: string;
  reviewerName: string;
  fromStatus: string;
  toStatus: string;
  decision:
    | "submitted"
    | "approved"
    | "changes_requested"
    | "published"
    | "archived";
  reviewNotes: string;
  createdAt: string;
}

export interface AdminChallengeWorkflowItem {
  stationId: string;
  levelCode: LevelRoomId;
  challengeNumber: number;
  title: string;
  interactionType: InteractionType;
  isMandatorySafety: boolean;
  status: ChallengeStatus;
  versionNumber: number;
  scenarioBrief: string;
  learningObjective: string;
  updatedAt: string;
  reviews: AdminChallengeReviewRow[];
}

export interface AdminTransactionRow {
  orderId: string;
  userId: string;
  buyerName: string;
  buyerEmail: string;
  levelCode: CheckoutLevelCode;
  receiptNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  method: string | null;
  baseAmountPaise: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus | null;
  refundReason: string | null;
  createdAt: string;
}

export interface AdminBadgeIssuanceRow {
  credentialId: string;
  userId: string;
  recipientName: string;
  institutionName: string;
  badgeCode: BadgeCode;
  badgeTitle: string;
  levelCode: LevelRoomId | null;
  scoreSnapshot: number | null;
  status: "active" | "revoked";
  issuedAt: string;
  revokedAt: string | null;
  revocationReason: string | null;
}

export interface AdminLevelAggregate {
  levelCode: LevelRoomId;
  title: string;
  baseAmountPaise: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  unlockedStudentsCount: number;
  completedStudentsCount: number;
  averageBestScore: number | null;
  safetyPassCount: number;
  paidOrdersCount: number;
  revenueTotalPaise: number;
}

export interface AdminAggregatedAnalytics {
  totalStudents: number;
  totalActiveUnlocks: number;
  totalPaidRevenuePaise: number;
  totalCourseActiveUnlocks: number;
  totalCoursePaidOrders: number;
  totalCoursePaidRevenuePaise: number;
  totalCombinedPaidRevenuePaise: number;
  totalBadgesIssued: number;
  totalWhiteCoatsIssued: number;
  revokedBadgesCount: number;
  levelAggregates: AdminLevelAggregate[];
  courseAggregates: AdminCourseLevelSummary[];
  coursePackage: AdminCoursePackageSummary | null;
  leaderboardsDisabled: true;
}

export interface AdminAuditLogRow {
  id: string;
  actorId: string | null;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown> | null;
  createdAt: string;
}

export interface AdminConsoleSnapshot {
  actor: AdminActor;
  analytics: AdminAggregatedAnalytics | null;
  students: AdminStudentRow[];
  courses: AdminCourseLevelSummary[];
  coursePackage: AdminCoursePackageSummary | null;
  prices: AdminPriceRow[];
  challenges: AdminChallengeWorkflowItem[];
  transactions: AdminTransactionRow[];
  courseTransactions: AdminCourseTransactionRow[];
  badges: AdminBadgeIssuanceRow[];
  auditLogs: AdminAuditLogRow[];
}
