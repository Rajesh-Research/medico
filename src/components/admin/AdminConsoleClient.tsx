"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileClock,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Unlock,
  Users,
} from "lucide-react";
import { formatInrFromPaise } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";
import {
  ADMIN_ROLE_LABELS,
  canInspectCurriculum,
  hasAdminPermission,
  isAssignedAdminRole,
  isSuperAdminRole,
} from "@/lib/admin/rbac";
import type {
  AdminChallengeWorkflowItem,
  AdminConsoleSnapshot,
  AdminPermission,
  AdminPriceRow,
} from "@/lib/admin/types";
import type { ChallengeStatus } from "@/lib/supabase/database.types";
import { SandboxRoleSwitcher } from "@/components/admin/SandboxRoleSwitcher";
import { StationBlueprintInspector } from "@/components/admin/StationBlueprintInspector";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const STATUS_BADGE_CLASS: Record<ChallengeStatus, string> = {
  draft: "border-[#5A6066] bg-[#31363B] text-[#E6E9EB]",
  review: "border-amber-400/50 bg-[#2E2616] text-amber-200",
  approved: "border-sky-400/50 bg-[#162736] text-sky-200",
  published: "border-[#61892F] bg-[#24301C] text-[#BEF264]",
  archived: "border-rose-400/50 bg-[#3B1D24] text-rose-200",
};

const ROLE_BADGE_CLASS = (roleSlug: string) => {
  if (isSuperAdminRole(roleSlug)) {
    return "border-[#86C232]/70 bg-[#26321D] text-[#A3DA54]";
  }
  if (isAssignedAdminRole(roleSlug)) {
    return "border-amber-400/60 bg-[#2E2616] text-amber-200";
  }
  return "border-[#5A6066] bg-[#1B1E21] text-[#D4D7D9]";
};

const ALLOWLISTED_SUPERADMIN_EMAILS = new Set([
  "kvrkkumar@gmail.com",
  "info@aveeranex.com",
  "aveeranex@gmail.com",
]);

interface AdminConsoleClientProps {
  initialSnapshot: AdminConsoleSnapshot;
  initialTab?: string;
  initialStationId?: string;
}

export function AdminConsoleClient({
  initialSnapshot,
  initialTab,
  initialStationId,
}: AdminConsoleClientProps) {
  const [snapshot, setSnapshot] =
    React.useState<AdminConsoleSnapshot>(initialSnapshot);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [statusNotice, setStatusNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const actorRole = snapshot.actor.role;
  const can = React.useCallback(
    (perm: AdminPermission) => hasAdminPermission(actorRole, perm),
    [actorRole]
  );

  const defaultTab = can("view_analytics")
    ? "analytics"
    : can("edit_content_draft") || can("review_content") || can("publish_content")
      ? "challenges"
      : can("manage_pricing")
        ? "pricing"
        : "students";

  const isValidInitialTab =
    initialTab === "analytics"
      ? can("view_analytics")
      : initialTab === "students"
        ? can("manage_students")
        : initialTab === "pricing"
          ? can("manage_pricing")
          : initialTab === "challenges"
            ? can("edit_content_draft") ||
              can("review_content") ||
              can("publish_content")
            : initialTab === "transactions"
              ? can("manage_transactions_refunds")
              : initialTab === "badges"
                ? can("revoke_badges")
                : initialTab === "audit"
                  ? can("view_audit_logs")
                  : initialTab === "security"
                    ? can("manage_roles")
                    : false;

  const [activeTab, setActiveTab] = React.useState(
    isValidInitialTab && initialTab ? initialTab : defaultTab
  );

  // Users / Learners state
  const [studentSearch, setStudentSearch] = React.useState("");
  const [unlockTargetUserId, setUnlockTargetUserId] = React.useState(
    initialSnapshot.students[0]?.userId ?? ""
  );
  const [unlockLevel, setUnlockLevel] = React.useState<"ALL" | LevelRoomId>(
    "ALL"
  );
  const [unlockAction, setUnlockAction] = React.useState<"grant" | "revoke">(
    "grant"
  );
  const [unlockReason, setUnlockReason] = React.useState(
    "Institutional grant verified"
  );

  // User <-> Admin Role Management state
  const manageableStudents = initialSnapshot.students.filter(
    (st) =>
      st.userId !== initialSnapshot.actor.userId &&
      !ALLOWLISTED_SUPERADMIN_EMAILS.has(st.email.trim().toLowerCase())
  );
  const [roleTargetUserId, setRoleTargetUserId] = React.useState(
    manageableStudents[0]?.userId ?? ""
  );
  const [roleTargetSlug, setRoleTargetSlug] = React.useState<
    "student" | "content_admin"
  >("content_admin");
  const [roleReason, setRoleReason] = React.useState(
    "Assigned by Super Admin"
  );

  // Super Admin Password Config state
  const [currentAdminPassword, setCurrentAdminPassword] = React.useState("");
  const [newAdminPassword, setNewAdminPassword] = React.useState("");
  const [confirmAdminPassword, setConfirmAdminPassword] = React.useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = React.useState(false);

  // Pricing edits map keyed by SKU
  const [priceEdits, setPriceEdits] = React.useState<
    Record<string, { baseRupees: string; isActive: boolean }>
  >(() =>
    Object.fromEntries(
      initialSnapshot.prices.map((p) => [
        p.sku,
        { baseRupees: String(p.baseRupees), isActive: p.isActive },
      ])
    )
  );

  // Content workflow state
  const [levelFilter, setLevelFilter] = React.useState<"ALL" | LevelRoomId>(
    "ALL"
  );
  const [statusFilter, setStatusFilter] = React.useState<
    "ALL" | ChallengeStatus
  >("ALL");
  const normalizedInitialStation = initialStationId?.trim().toUpperCase();
  const matchedInitialStation = normalizedInitialStation
    ? initialSnapshot.challenges.find(
        (c) => c.stationId === normalizedInitialStation
      )?.stationId
    : undefined;

  const [selectedStationId, setSelectedStationId] = React.useState(
    matchedInitialStation ??
      initialSnapshot.challenges[0]?.stationId ??
      "L1-S01"
  );
  const selectedChallenge =
    snapshot.challenges.find((c) => c.stationId === selectedStationId) ??
    snapshot.challenges[0] ??
    null;

  const [draftTitle, setDraftTitle] = React.useState(
    selectedChallenge?.title ?? ""
  );
  const [draftBrief, setDraftBrief] = React.useState(
    selectedChallenge?.scenarioBrief ?? ""
  );
  const [draftObjective, setDraftObjective] = React.useState(
    selectedChallenge?.learningObjective ?? ""
  );
  const [reviewNotes, setReviewNotes] = React.useState("");

  React.useEffect(() => {
    if (selectedChallenge) {
      setDraftTitle(selectedChallenge.title);
      setDraftBrief(selectedChallenge.scenarioBrief);
      setDraftObjective(selectedChallenge.learningObjective);
    }
  }, [selectedChallenge]);

  // Transactions / Refund state
  const [refundOrderId, setRefundOrderId] = React.useState("");
  const [refundReason, setRefundReason] = React.useState(
    "Duplicate payment adjustment"
  );

  // Badge revocation state
  const [selectedCredId, setSelectedCredId] = React.useState(
    initialSnapshot.badges[0]?.credentialId ?? ""
  );
  const [badgeReason, setBadgeReason] = React.useState(
    "Audit compliance review"
  );

  const syncFormMaps = (nextSnap: AdminConsoleSnapshot) => {
    setPriceEdits(
      Object.fromEntries(
        nextSnap.prices.map((p) => [
          p.sku,
          { baseRupees: String(p.baseRupees), isActive: p.isActive },
        ])
      )
    );
    if (!unlockTargetUserId && nextSnap.students[0]) {
      setUnlockTargetUserId(nextSnap.students[0].userId);
    }
    if (!roleTargetUserId) {
      const firstManageable = nextSnap.students.find(
        (st) =>
          st.userId !== nextSnap.actor.userId &&
          !ALLOWLISTED_SUPERADMIN_EMAILS.has(st.email.trim().toLowerCase())
      );
      if (firstManageable) {
        setRoleTargetUserId(firstManageable.userId);
      }
    }
    if (!selectedCredId && nextSnap.badges[0]) {
      setSelectedCredId(nextSnap.badges[0].credentialId);
    }
  };

  const refreshSnapshot = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!res.ok) {
        const err = (await res.json()) as { message?: string };
        throw new Error(err.message || "Failed to refresh admin snapshot.");
      }
      const next = (await res.json()) as AdminConsoleSnapshot;
      setSnapshot(next);
      syncFormMaps(next);
    } catch (err) {
      setStatusNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Refresh failed.",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const runMutation = async (
    url: string,
    method: "POST" | "PATCH",
    body: unknown,
    successText: string
  ) => {
    setStatusNotice(null);
    setIsRefreshing(true);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        throw new Error(json.message || `Request failed (${res.status}).`);
      }
      await refreshSnapshot();
      setStatusNotice({ type: "success", text: successText });
    } catch (err) {
      setStatusNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Admin action failed.",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredStudents = snapshot.students.filter((st) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      st.fullName.toLowerCase().includes(q) ||
      st.email.toLowerCase().includes(q) ||
      st.institutionName.toLowerCase().includes(q)
    );
  });

  const filteredChallenges = snapshot.challenges.filter((ch) => {
    if (levelFilter !== "ALL" && ch.levelCode !== levelFilter) return false;
    if (statusFilter !== "ALL" && ch.status !== statusFilter) return false;
    return true;
  });

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNotice(null);
    setIsUpdatingPassword(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: currentAdminPassword,
          newPassword: newAdminPassword,
          confirmNewPassword: confirmAdminPassword,
        }),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        throw new Error(json.message ?? "Failed to update password.");
      }
      setCurrentAdminPassword("");
      setNewAdminPassword("");
      setConfirmAdminPassword("");
      await refreshSnapshot();
      setStatusNotice({
        type: "success",
        text: json.message ?? "Super Admin password updated.",
      });
    } catch (err) {
      setStatusNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unable to update Super Admin password.",
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleLockConsole = async () => {
    setStatusNotice(null);
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/lock", { method: "POST" });
      if (!res.ok) {
        throw new Error("Unable to lock console.");
      }
      if (typeof window !== "undefined") {
        window.location.reload();
      }
    } catch (err) {
      setStatusNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to lock console.",
      });
      setIsRefreshing(false);
    }
  };

  const selectedBadge =
    snapshot.badges.find((b) => b.credentialId === selectedCredId) ??
    snapshot.badges[0] ??
    null;

  const currentManageableUsers = snapshot.students.filter(
    (st) =>
      st.userId !== snapshot.actor.userId &&
      !ALLOWLISTED_SUPERADMIN_EMAILS.has(st.email.trim().toLowerCase())
  );

  return (
    <section className="bg-[#222629] py-10 text-[#FFFFFF] sm:py-12">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#474B4F] bg-[#2A2E32] p-6 shadow-2xs lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft">AVEERANEX Admin Console</Badge>
              <Badge
                variant="outline"
                data-testid="admin-active-role-badge"
                className="border-[#61892F] bg-[#24301C] font-bold text-[#BEF264]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {snapshot.actor.roleLabel}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
              Platform Governance &amp; Curriculum Operations
            </h1>
            <p className="text-xs text-[#D4D7D9]">
              Signed in as <strong className="text-[#FFFFFF]">{snapshot.actor.email}</strong> · Super Admin
              governance with append-only audit logs and zero rankings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canInspectCurriculum(actorRole) ? (
              <Button size="sm" asChild>
                <Link href="/hospital?adminPreview=1">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Launch Hospital QA (All 50 Stations)
                </Link>
              </Button>
            ) : null}
            {snapshot.actor.isSandbox ? (
              <SandboxRoleSwitcher currentRole={snapshot.actor.role} />
            ) : null}
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isRefreshing}
              onClick={handleLockConsole}
            >
              <Lock className="h-3.5 w-3.5" />
              Lock Console
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isRefreshing}
              onClick={refreshSnapshot}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Action Feedback Banner */}
        {statusNotice ? (
          <Alert
            variant={statusNotice.type === "success" ? "success" : "destructive"}
            data-testid="admin-status-alert"
          >
            {statusNotice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <AlertTitle>
              {statusNotice.type === "success"
                ? "Admin Action Recorded"
                : "Action Rejected"}
            </AlertTitle>
            <AlertDescription>{statusNotice.text}</AlertDescription>
          </Alert>
        ) : null}

        {/* Role-Scoped Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="analytics" disabled={!can("view_analytics")}>
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="students" disabled={!can("manage_students")}>
              <Users className="h-4 w-4" />
              Learners
            </TabsTrigger>
            <TabsTrigger value="pricing" disabled={!can("manage_pricing")}>
              <Tag className="h-4 w-4" />
              Pricing
            </TabsTrigger>
            <TabsTrigger
              value="challenges"
              disabled={
                !can("edit_content_draft") &&
                !can("review_content") &&
                !can("publish_content")
              }
            >
              <BookOpen className="h-4 w-4" />
              Content Workflow
            </TabsTrigger>
            <TabsTrigger
              value="transactions"
              disabled={!can("manage_transactions_refunds")}
            >
              <CreditCard className="h-4 w-4" />
              Transactions &amp; Refunds
            </TabsTrigger>
            <TabsTrigger value="badges" disabled={!can("revoke_badges")}>
              <Award className="h-4 w-4" />
              Badge Revocation
            </TabsTrigger>
            <TabsTrigger value="audit" disabled={!can("view_audit_logs")}>
              <FileClock className="h-4 w-4" />
              Audit Logs
            </TabsTrigger>
            <TabsTrigger value="security" disabled={!can("manage_roles")}>
              <KeyRound className="h-4 w-4" />
              Security
            </TabsTrigger>
          </TabsList>

          {/* 1. AGGREGATED ANALYTICS */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="rounded-xl border border-teal-400/40 bg-[#152829] px-4 py-3 text-xs text-teal-100">
              <strong className="font-bold text-[#FFFFFF]">Privacy &amp; Parity Guard:</strong>{" "}
              Analytics are strictly aggregated by curriculum level. College
              leaderboards and public rankings are permanently disabled
              per <code>AGENTS.md</code>.
            </div>

            {snapshot.analytics ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-bold uppercase text-slate-500">
                        Registered Learners
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-[var(--brand-slate)]">
                        {snapshot.analytics.totalStudents}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-bold uppercase text-slate-500">
                        Active Level Unlocks
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-[var(--brand-slate)]">
                        {snapshot.analytics.totalActiveUnlocks}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-bold uppercase text-slate-500">
                        Paid INR Revenue (Incl. GST)
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-[var(--brand-maroon)]">
                        {formatInrFromPaise(
                          snapshot.analytics.totalPaidRevenuePaise
                        )}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-bold uppercase text-slate-500">
                        Active Credentials
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                        {snapshot.analytics.totalBadgesIssued} Badges ·{" "}
                        {snapshot.analytics.totalWhiteCoatsIssued} Capstone Crests
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Revoked: {snapshot.analytics.revokedBadgesCount}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="overflow-hidden">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-base">
                      Level-by-Level Aggregated Metrics (L1–L5)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                            <th className="px-4 py-3">Level</th>
                            <th className="px-4 py-3 text-right">Unlocks</th>
                            <th className="px-4 py-3 text-right">Completed</th>
                            <th className="px-4 py-3 text-right">Avg Score</th>
                            <th className="px-4 py-3 text-right">
                              Safety Passes
                            </th>
                            <th className="px-4 py-3 text-right">Paid Orders</th>
                            <th className="px-4 py-3 text-right">
                              Revenue (INR)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {snapshot.analytics.levelAggregates.map((row) => (
                            <tr key={row.levelCode}>
                              <td className="px-4 py-3 font-bold">
                                {row.levelCode}: {row.title}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {row.unlockedStudentsCount}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {row.completedStudentsCount}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {row.averageBestScore !== null
                                  ? `${row.averageBestScore}/100`
                                  : "—"}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {row.safetyPassCount}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {row.paidOrdersCount}
                              </td>
                              <td className="px-4 py-3 text-right font-semibold">
                                {formatInrFromPaise(row.revenueTotalPaise)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : null}
          </TabsContent>

          {/* 2. LEARNER MANAGEMENT */}
          <TabsContent value="students" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-8">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <CardTitle className="text-base">
                      Learner Roster &amp; Level Unlocks
                    </CardTitle>
                    <Input
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Filter by name, email, or institution"
                      className="max-w-xs"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#474B4F] bg-[#1B1E21] text-[11px] font-bold uppercase text-[#9FA3A6]">
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3">Institution</th>
                          <th className="px-4 py-3">Unlocked Wings</th>
                          <th className="px-4 py-3">Passport</th>
                          <th className="px-4 py-3 text-right">Role Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#34383C] bg-[#2A2E32]">
                        {filteredStudents.map((st) => {
                          const isSelf = st.userId === snapshot.actor.userId;
                          const isProtectedSuperAdmin =
                            ALLOWLISTED_SUPERADMIN_EMAILS.has(
                              st.email.trim().toLowerCase()
                            ) || isSuperAdminRole(st.roleSlug);
                          const isAdmin = isAssignedAdminRole(st.roleSlug);
                          const hasAllLevels =
                            isProtectedSuperAdmin ||
                            isAdmin ||
                            st.unlockedLevels.length === 5;
                          const canToggleRole = !isSelf && !isProtectedSuperAdmin;

                          return (
                            <tr key={st.userId}>
                              <td className="px-4 py-3">
                                <p className="font-bold text-[#FFFFFF]">
                                  {st.fullName}
                                </p>
                                <p className="text-[11px] text-[#9FA3A6]">
                                  {st.email}
                                  {st.phone ? ` · ${st.phone}` : ""}
                                </p>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  data-testid={`user-role-badge-${st.userId}`}
                                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${ROLE_BADGE_CLASS(st.roleSlug)}`}
                                >
                                  {ADMIN_ROLE_LABELS[st.roleSlug]}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs text-[#D4D7D9]">
                                {st.institutionName || "—"} ({st.studyYear})
                                {st.city || st.state ? (
                                  <span className="block text-[11px] text-[#9FA3A6]">
                                    {[st.city, st.state, st.pinCode]
                                      .filter(Boolean)
                                      .join(", ")}
                                  </span>
                                ) : null}
                              </td>
                              <td className="px-4 py-3">
                                {hasAllLevels ? (
                                  <span className="inline-flex rounded-full border border-[#61892F] bg-[#24301C] px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#BEF264]">
                                    All 5 (L1–L5)
                                  </span>
                                ) : st.unlockedLevels.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {st.unlockedLevels.map((lvl) => (
                                      <Badge key={lvl} variant="outline">
                                        {lvl}
                                      </Badge>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-xs text-[#9FA3A6]">
                                    None unlocked
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs text-[#D4D7D9] capitalize">
                                {st.passportVisibility}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {canToggleRole ? (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={isAdmin ? "outline" : "default"}
                                    disabled={isRefreshing}
                                    onClick={() =>
                                      runMutation(
                                        "/api/admin/students/role",
                                        "POST",
                                        {
                                          targetUserId: st.userId,
                                          targetRole: isAdmin
                                            ? "student"
                                            : "content_admin",
                                          reason: isAdmin
                                            ? "Reverted to User from /admin roster"
                                            : "Promoted to Admin with all 5 levels unlocked",
                                        },
                                        isAdmin
                                          ? `Updated ${st.fullName} to User (paid unlocks preserved).`
                                          : `Updated ${st.fullName} to Admin (all 5 levels L1–L5 unlocked).`
                                      )
                                    }
                                    className="h-7 px-2.5 text-[11px] whitespace-nowrap"
                                  >
                                    {isAdmin ? "Make User" : "Make Admin"}
                                  </Button>
                                ) : (
                                  <span className="text-[10px] font-semibold text-[#9FA3A6]">
                                    Protected
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6 lg:col-span-4">
                <Card>
                  <CardHeader className="border-b border-[#34383C] pb-4">
                    <CardTitle className="text-base">
                      Change Role (User &harr; Admin)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-5 text-xs">
                    <p className="rounded-lg border border-amber-400/40 bg-[#2B2418] p-2.5 leading-relaxed text-amber-100">
                      Only the three allowlisted emails hold Super Admin access.
                      Assigned Admin accounts receive complimentary access to
                      all 5 levels (L1–L5) and study materials to examine and
                      earn certification (without /admin permissions).
                    </p>

                    <div className="space-y-1.5">
                      <Label htmlFor="admin-role-user-id">User Account</Label>
                      <select
                        id="admin-role-user-id"
                        value={roleTargetUserId}
                        onChange={(e) => setRoleTargetUserId(e.target.value)}
                        className="flex h-10 w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3 text-xs font-medium text-[#FFFFFF]"
                      >
                        {currentManageableUsers.length === 0 ? (
                          <option value="">No reassignable users found</option>
                        ) : (
                          currentManageableUsers.map((st) => (
                            <option key={st.userId} value={st.userId}>
                              {st.fullName} — {ADMIN_ROLE_LABELS[st.roleSlug]}
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="admin-role-target">Assigned Role</Label>
                      <select
                        id="admin-role-target"
                        value={roleTargetSlug}
                        onChange={(e) =>
                          setRoleTargetSlug(
                            e.target.value as "student" | "content_admin"
                          )
                        }
                        className="flex h-10 w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3 text-xs font-medium text-[#FFFFFF]"
                      >
                        <option value="content_admin">
                          Admin (All 5 Levels Unlocked for Exam &amp; Certification)
                        </option>
                        <option value="student">User (Standard Learner)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="admin-role-reason">Reason</Label>
                      <Input
                        id="admin-role-reason"
                        value={roleReason}
                        onChange={(e) => setRoleReason(e.target.value)}
                      />
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      className="w-full"
                      data-testid="admin-role-update-btn"
                      disabled={!roleTargetUserId || isRefreshing}
                      onClick={() =>
                        runMutation(
                          "/api/admin/students/role",
                          "POST",
                          {
                            targetUserId: roleTargetUserId,
                            targetRole: roleTargetSlug,
                            reason: roleReason,
                          },
                          `Updated user role to ${roleTargetSlug === "content_admin" ? "Admin" : "User"}.`
                        )
                      }
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Save Role Assignment
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="border-b border-[#34383C] pb-4">
                    <CardTitle className="text-base">
                      Grant or Revoke Level Unlock
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-5 text-xs">
                    <div className="space-y-1.5">
                      <Label htmlFor="admin-student-id">Learner Account</Label>
                      <select
                        id="admin-student-id"
                        value={unlockTargetUserId}
                        onChange={(e) => setUnlockTargetUserId(e.target.value)}
                        className="flex h-10 w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3 text-xs font-medium text-[#FFFFFF]"
                      >
                        {snapshot.students.map((st) => (
                          <option key={st.userId} value={st.userId}>
                            {st.fullName} ({st.email || st.userId})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="admin-unlock-level">Level</Label>
                        <select
                          id="admin-unlock-level"
                          value={unlockLevel}
                          onChange={(e) =>
                            setUnlockLevel(e.target.value as "ALL" | LevelRoomId)
                          }
                          className="flex h-10 w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3 text-xs font-medium text-[#FFFFFF]"
                        >
                          <option value="ALL">ALL (All Levels L1–L5)</option>
                          {(["L1", "L2", "L3", "L4", "L5"] as const).map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="admin-unlock-action">Action</Label>
                        <select
                          id="admin-unlock-action"
                          value={unlockAction}
                          onChange={(e) =>
                            setUnlockAction(e.target.value as "grant" | "revoke")
                          }
                          className="flex h-10 w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3 text-xs font-medium text-[#FFFFFF]"
                        >
                          <option value="grant">Grant Unlock</option>
                          <option value="revoke">Revoke Unlock</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="admin-unlock-reason">Audit Reason</Label>
                      <Input
                        id="admin-unlock-reason"
                        value={unlockReason}
                        onChange={(e) => setUnlockReason(e.target.value)}
                      />
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      className="w-full"
                      disabled={!unlockTargetUserId || isRefreshing}
                      onClick={() =>
                        runMutation(
                          "/api/admin/students/unlock",
                          "POST",
                          {
                            targetUserId: unlockTargetUserId,
                            levelCode: unlockLevel,
                            action: unlockAction,
                            reason: unlockReason,
                          },
                          `${unlockAction === "grant" ? "Granted" : "Revoked"} ${unlockLevel === "ALL" ? "all levels (L1–L5)" : unlockLevel} unlock.`
                        )
                      }
                    >
                      {unlockAction === "grant" ? (
                        <Unlock className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      Apply Level Access Update
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* 3. PRICING CONFIG */}
          <TabsContent value="pricing" className="space-y-4">
            <Card>
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle className="text-base">
                  Pay-Per-Level INR Pricing &amp; Bundle Controls (18% GST)
                </CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-slate-200 p-0">
                {snapshot.prices.map((row: AdminPriceRow) => {
                  const draft = priceEdits[row.sku] ?? {
                    baseRupees: String(row.baseRupees),
                    isActive: row.isActive,
                  };
                  const numBase = Number(draft.baseRupees) || 0;
                  const matchesSavedBase =
                    Math.abs(numBase - row.baseRupees) < 1e-6;
                  const estBasePaise = matchesSavedBase
                    ? row.baseAmountPaise
                    : Math.round(numBase * 100);
                  const estGstPaise = matchesSavedBase
                    ? row.gstAmountPaise
                    : Math.round(estBasePaise * 0.18);
                  const estTotalPaise = matchesSavedBase
                    ? row.totalAmountPaise
                    : estBasePaise + estGstPaise;

                  return (
                    <div
                      key={row.sku}
                      data-testid={`pricing-row-${row.sku}`}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="font-mono text-xs font-bold text-[var(--brand-maroon)]">
                            {row.sku}
                          </code>
                          {row.isBundle ? (
                            <Badge variant="outline">Optional Bundle</Badge>
                          ) : null}
                          <Badge
                            variant={draft.isActive ? "maroonSoft" : "outline"}
                          >
                            {draft.isActive ? "Active" : "Disabled"}
                          </Badge>
                        </div>
                        <p className="text-sm font-bold text-[var(--brand-slate)]">
                          {row.label}
                        </p>
                        <p className="text-xs text-slate-600">
                          Calculated: {formatInrFromPaise(estBasePaise)} + 18%
                          GST ({formatInrFromPaise(estGstPaise)}) ={" "}
                          <strong>{formatInrFromPaise(estTotalPaise)}</strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          <Label
                            htmlFor={`price-${row.sku}`}
                            className="text-xs"
                          >
                            Base INR ₹
                          </Label>
                          <Input
                            id={`price-${row.sku}`}
                            type="number"
                            min={1}
                            step="0.01"
                            value={draft.baseRupees}
                            onChange={(e) =>
                              setPriceEdits((prev) => ({
                                ...prev,
                                [row.sku]: {
                                  ...draft,
                                  baseRupees: e.target.value,
                                },
                              }))
                            }
                            className="w-24"
                          />
                        </div>

                        <label className="flex items-center gap-1.5 text-xs font-semibold">
                          <input
                            type="checkbox"
                            checked={draft.isActive}
                            onChange={(e) =>
                              setPriceEdits((prev) => ({
                                ...prev,
                                [row.sku]: {
                                  ...draft,
                                  isActive: e.target.checked,
                                },
                              }))
                            }
                          />
                          Active
                        </label>

                        <Button
                          type="button"
                          size="sm"
                          disabled={isRefreshing}
                          onClick={() =>
                            runMutation(
                              "/api/admin/pricing",
                              "PATCH",
                              {
                                sku: row.sku,
                                baseRupees: Number(draft.baseRupees),
                                isActive: draft.isActive,
                              },
                              `Updated ${row.sku} pricing to ₹${draft.baseRupees} + 18% GST (${draft.isActive ? "Active" : "Disabled"}).`
                            )
                          }
                        >
                          Save {row.sku}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 4. CONTENT & REVIEW WORKFLOW */}
          <TabsContent value="challenges" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left Station List */}
              <Card className="lg:col-span-5">
                <CardHeader className="space-y-3 border-b border-slate-100 pb-4">
                  <CardTitle className="text-base">
                    50 Deterministic Stations ({filteredChallenges.length})
                  </CardTitle>
                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label="Filter challenges by level"
                      value={levelFilter}
                      onChange={(e) =>
                        setLevelFilter(e.target.value as "ALL" | LevelRoomId)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="ALL">All Levels (L1–L5)</option>
                      {(["L1", "L2", "L3", "L4", "L5"] as const).map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl} Only
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Filter challenges by workflow status"
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(
                          e.target.value as "ALL" | ChallengeStatus
                        )
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="ALL">All States</option>
                      {(
                        [
                          "draft",
                          "review",
                          "approved",
                          "published",
                          "archived",
                        ] as const
                      ).map((st) => (
                        <option key={st} value={st}>
                          {st.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                </CardHeader>
                <CardContent className="max-h-[540px] divide-y divide-slate-100 overflow-y-auto p-0">
                  {filteredChallenges.map((ch: AdminChallengeWorkflowItem) => {
                    const selected = ch.stationId === selectedChallenge?.stationId;
                    return (
                      <button
                        key={ch.stationId}
                        type="button"
                        onClick={() => setSelectedStationId(ch.stationId)}
                        className={`flex w-full items-center justify-between gap-2 p-3 text-left transition-colors ${
                          selected
                            ? "bg-[var(--brand-maroon-soft)]/70"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[var(--brand-slate)]">
                            {ch.stationId} · v{ch.versionNumber}
                          </p>
                          <p className="truncate text-xs text-slate-600">
                            {ch.title}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE_CLASS[ch.status]}`}
                        >
                          {ch.status}
                        </span>
                      </button>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Right Editor, State Machine & Complete Station Blueprint */}
              <div className="space-y-6 lg:col-span-7">
                <Card>
                  {selectedChallenge ? (
                    <>
                      <CardHeader className="border-b border-slate-100 pb-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="maroonSoft">
                              {selectedChallenge.stationId}
                            </Badge>
                            <Badge variant="outline">
                              {selectedChallenge.interactionType}
                            </Badge>
                            <span
                              data-testid="admin-workflow-status-badge"
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${STATUS_BADGE_CLASS[selectedChallenge.status]}`}
                            >
                              {selectedChallenge.status} (v
                              {selectedChallenge.versionNumber})
                            </span>
                          </div>
                          {canInspectCurriculum(actorRole) ? (
                            <Button size="sm" variant="outline" asChild>
                              <Link
                                href={`/hospital?adminPreview=1&station=${encodeURIComponent(selectedChallenge.stationId)}`}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Test Live in Hospital
                              </Link>
                            </Button>
                          ) : null}
                        </div>
                        <p className="pt-1 text-xs text-slate-500">
                          Strict Governance Pipeline: Draft &rarr; Review &rarr;
                          Approved &rarr; Published &rarr; Archived
                        </p>
                      </CardHeader>

                    <CardContent className="space-y-4 pt-5 text-xs">
                      <div className="space-y-1.5">
                        <Label htmlFor="admin-draft-title">Station Title</Label>
                        <Input
                          id="admin-draft-title"
                          value={draftTitle}
                          disabled={!can("edit_content_draft")}
                          onChange={(e) => setDraftTitle(e.target.value)}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="admin-draft-brief">
                          Scenario Brief (Synthetic Educational Context)
                        </Label>
                        <Textarea
                          id="admin-draft-brief"
                          rows={3}
                          value={draftBrief}
                          disabled={!can("edit_content_draft")}
                          onChange={(e) => setDraftBrief(e.target.value)}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="admin-draft-objective">
                          Learning Objective
                        </Label>
                        <Input
                          id="admin-draft-objective"
                          value={draftObjective}
                          disabled={!can("edit_content_draft")}
                          onChange={(e) => setDraftObjective(e.target.value)}
                        />
                      </div>

                      {can("edit_content_draft") ? (
                        <Button
                          type="button"
                          size="sm"
                          data-testid="admin-draft-save-btn"
                          disabled={isRefreshing}
                          onClick={() =>
                            runMutation(
                              "/api/admin/challenges/draft",
                              "POST",
                              {
                                stationId: selectedChallenge.stationId,
                                title: draftTitle,
                                scenarioBrief: draftBrief,
                                learningObjective: draftObjective,
                              },
                              `Saved ${selectedChallenge.stationId} as Draft.`
                            )
                          }
                        >
                          Save New Draft Revision
                        </Button>
                      ) : null}

                      {/* Workflow Controls */}
                      <div className="space-y-3 rounded-xl border border-slate-200 bg-[var(--brand-grey)]/75 p-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="admin-review-notes">
                            Review / Publish Notes
                          </Label>
                          <Input
                            id="admin-review-notes"
                            data-testid="admin-review-notes"
                            value={reviewNotes}
                            onChange={(e) => setReviewNotes(e.target.value)}
                            placeholder="Optional audit note for transition"
                          />
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {selectedChallenge.status === "draft" ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={
                                !can("edit_content_draft") || isRefreshing
                              }
                              onClick={() =>
                                runMutation(
                                  "/api/admin/challenges/workflow",
                                  "POST",
                                  {
                                    stationId: selectedChallenge.stationId,
                                    targetStatus: "review",
                                    reviewNotes,
                                  },
                                  `${selectedChallenge.stationId} submitted for Medical Review.`
                                )
                              }
                            >
                              Submit for Review
                            </Button>
                          ) : null}

                          {selectedChallenge.status === "review" ? (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                disabled={!can("review_content") || isRefreshing}
                                onClick={() =>
                                  runMutation(
                                    "/api/admin/challenges/workflow",
                                    "POST",
                                    {
                                      stationId: selectedChallenge.stationId,
                                      targetStatus: "approved",
                                      reviewNotes,
                                    },
                                    `${selectedChallenge.stationId} approved by Reviewer.`
                                  )
                                }
                              >
                                Approve Content
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={!can("review_content") || isRefreshing}
                                onClick={() =>
                                  runMutation(
                                    "/api/admin/challenges/workflow",
                                    "POST",
                                    {
                                      stationId: selectedChallenge.stationId,
                                      targetStatus: "draft",
                                      reviewNotes,
                                    },
                                    `${selectedChallenge.stationId} returned to Draft.`
                                  )
                                }
                              >
                                Request Changes
                              </Button>
                            </>
                          ) : null}

                          {selectedChallenge.status === "approved" ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={!can("publish_content") || isRefreshing}
                              onClick={() =>
                                runMutation(
                                  "/api/admin/challenges/workflow",
                                  "POST",
                                  {
                                    stationId: selectedChallenge.stationId,
                                    targetStatus: "published",
                                    reviewNotes,
                                  },
                                  `${selectedChallenge.stationId} published live.`
                                )
                              }
                            >
                              Publish Live
                            </Button>
                          ) : null}

                          {selectedChallenge.status === "published" ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={!can("publish_content") || isRefreshing}
                              onClick={() =>
                                runMutation(
                                  "/api/admin/challenges/workflow",
                                  "POST",
                                  {
                                    stationId: selectedChallenge.stationId,
                                    targetStatus: "archived",
                                    reviewNotes,
                                  },
                                  `${selectedChallenge.stationId} archived.`
                                )
                              }
                            >
                              Archive Version
                            </Button>
                          ) : null}

                          {selectedChallenge.status === "archived" ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={
                                !can("edit_content_draft") || isRefreshing
                              }
                              onClick={() =>
                                runMutation(
                                  "/api/admin/challenges/workflow",
                                  "POST",
                                  {
                                    stationId: selectedChallenge.stationId,
                                    targetStatus: "draft",
                                    reviewNotes,
                                  },
                                  `${selectedChallenge.stationId} reopened in Draft.`
                                )
                              }
                            >
                              Reopen as Draft
                            </Button>
                          ) : null}
                        </div>
                      </div>

                      {selectedChallenge.reviews.length > 0 ? (
                        <div className="space-y-1.5">
                          <p className="font-bold uppercase text-slate-500">
                            Version Review Trail
                          </p>
                          <div className="space-y-1.5">
                            {selectedChallenge.reviews.map((rev) => (
                              <div
                                key={rev.id}
                                className="rounded-lg border border-slate-200 bg-white p-2.5"
                              >
                                <p className="font-bold text-[var(--brand-slate)]">
                                  {rev.fromStatus} &rarr; {rev.toStatus} (
                                  {rev.decision}) · {rev.reviewerName}
                                </p>
                                <p className="text-slate-600">
                                  {rev.reviewNotes}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </CardContent>
                  </>
                ) : null}
              </Card>

                {selectedChallenge && canInspectCurriculum(actorRole) ? (
                  <StationBlueprintInspector
                    stationId={selectedChallenge.stationId}
                  />
                ) : null}
              </div>
            </div>
          </TabsContent>

          {/* 5. TRANSACTIONS & REFUNDS */}
          <TabsContent value="transactions" className="space-y-6">
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle className="text-base">
                  Razorpay Orders &amp; Refund Governance
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {snapshot.transactions.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500">
                    No Razorpay transactions recorded in this session yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                          <th className="px-4 py-3">Receipt &amp; Buyer</th>
                          <th className="px-4 py-3">Level</th>
                          <th className="px-4 py-3">Razorpay IDs</th>
                          <th className="px-4 py-3 text-right">Total INR</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {snapshot.transactions.map((tx) => (
                          <tr key={tx.orderId}>
                            <td className="px-4 py-3">
                              <p className="font-mono font-bold">
                                {tx.receiptNumber}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {tx.buyerName} ({tx.buyerEmail})
                              </p>
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {tx.levelCode}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px]">
                              <p>{tx.razorpayOrderId}</p>
                              {tx.razorpayPaymentId ? (
                                <p className="text-slate-500">
                                  {tx.razorpayPaymentId}
                                </p>
                              ) : null}
                            </td>
                            <td className="px-4 py-3 text-right font-bold">
                              {formatInrFromPaise(tx.totalAmountPaise)}
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant="outline" className="uppercase">
                                {tx.orderStatus}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              {tx.orderStatus === "paid" ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setRefundOrderId(tx.orderId)}
                                >
                                  Select for Refund
                                </Button>
                              ) : tx.refundReason ? (
                                <span className="text-[11px] text-amber-800">
                                  {tx.refundReason}
                                </span>
                              ) : null}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {refundOrderId ? (
              <Card className="border-amber-400/50 bg-[#2B2418]">
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="admin-refund-reason">
                      Refund Reason for Order <code>{refundOrderId}</code>
                    </Label>
                    <Input
                      id="admin-refund-reason"
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isRefreshing}
                    onClick={async () => {
                      await runMutation(
                        "/api/admin/refunds",
                        "POST",
                        { orderId: refundOrderId, reason: refundReason },
                        `Refund processed and level unlock revoked for order ${refundOrderId}.`
                      );
                      setRefundOrderId("");
                    }}
                  >
                    Process Refund &amp; Revoke Unlock
                  </Button>
                </CardContent>
              </Card>
            ) : null}
          </TabsContent>

          {/* 6. BADGE REVOCATION */}
          <TabsContent value="badges" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-base">
                    Issued Badges &amp; AI-Ready Medico 2030 Crests
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-200">
                    {snapshot.badges.map((b) => (
                      <div
                        key={b.credentialId}
                        data-testid={`badge-row-${b.credentialId}`}
                        className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-xs"
                      >
                        <div>
                          <p className="font-mono font-bold text-[var(--brand-slate)]">
                            {b.credentialId}
                          </p>
                          <p className="text-slate-600">
                            {b.badgeTitle} · {b.recipientName} (
                            {b.scoreSnapshot ?? "—"}%)
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={
                              b.status === "active"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                : "border-rose-300 bg-rose-50 text-rose-900"
                            }
                          >
                            {b.status}
                          </Badge>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedCredId(b.credentialId)}
                          >
                            Manage
                          </Button>
                          <Button variant="ghost" size="sm" asChild>
                            <Link
                              href={`/verify/${encodeURIComponent(b.credentialId)}`}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-base">
                    Credential Revocation / Reinstatement
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-5 text-xs">
                  {selectedBadge ? (
                    <>
                      <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)] p-3 space-y-1">
                        <p className="font-mono font-bold text-[var(--brand-maroon)]">
                          {selectedBadge.credentialId}
                        </p>
                        <p className="font-semibold">
                          {selectedBadge.badgeTitle} —{" "}
                          {selectedBadge.recipientName}
                        </p>
                        <p>
                          Current Status:{" "}
                          <strong className="uppercase">
                            {selectedBadge.status}
                          </strong>
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="admin-badge-reason">
                          Mandatory Audit Reason
                        </Label>
                        <Input
                          id="admin-badge-reason"
                          value={badgeReason}
                          onChange={(e) => setBadgeReason(e.target.value)}
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="border-rose-300 text-rose-900 hover:bg-rose-50"
                          disabled={
                            selectedBadge.status === "revoked" || isRefreshing
                          }
                          onClick={() =>
                            runMutation(
                              "/api/admin/badges/revoke",
                              "POST",
                              {
                                credentialId: selectedBadge.credentialId,
                                action: "revoke",
                                reason: badgeReason,
                              },
                              `Revoked credential ${selectedBadge.credentialId}.`
                            )
                          }
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Revoke Credential
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          disabled={
                            selectedBadge.status === "active" || isRefreshing
                          }
                          onClick={() =>
                            runMutation(
                              "/api/admin/badges/revoke",
                              "POST",
                              {
                                credentialId: selectedBadge.credentialId,
                                action: "reinstate",
                                reason: badgeReason,
                              },
                              `Reinstated credential ${selectedBadge.credentialId}.`
                            )
                          }
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Reinstate Credential
                        </Button>
                      </div>
                    </>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 7. AUDIT LOGS */}
          <TabsContent value="audit">
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle className="text-base">
                  Append-Only Security &amp; Governance Audit Logs
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {snapshot.auditLogs.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500">
                    No administrative actions recorded yet in this session.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                          <th className="px-4 py-3">Timestamp</th>
                          <th className="px-4 py-3">Actor Role</th>
                          <th className="px-4 py-3">Action</th>
                          <th className="px-4 py-3">Entity</th>
                          <th className="px-4 py-3">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {snapshot.auditLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="px-4 py-2.5 whitespace-nowrap text-slate-500">
                              {new Date(log.createdAt).toLocaleString("en-IN", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </td>
                            <td className="px-4 py-2.5 font-bold">
                              {log.actorRole}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-[var(--brand-maroon)]">
                              {log.action}
                            </td>
                            <td className="px-4 py-2.5">
                              {log.entityType}:{log.entityId}
                            </td>
                            <td className="max-w-xs truncate px-4 py-2.5 font-mono text-[11px] text-slate-600">
                              {log.afterState
                                ? JSON.stringify(log.afterState)
                                : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 8. SUPER ADMIN SECURITY & PASSWORD CONFIG */}
          <TabsContent value="security" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader className="border-b border-[#34383C] pb-4">
                  <CardTitle className="flex items-center gap-2 text-base text-[#FFFFFF]">
                    <KeyRound className="h-4 w-4 text-[#86C232]" />
                    Configure Super Admin Console Password
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-5">
                  <form
                    onSubmit={handlePasswordUpdate}
                    className="space-y-4 text-xs"
                  >
                    <p className="leading-relaxed text-[#D4D7D9]">
                      Changing the Super Admin password immediately invalidates
                      previous unlock sessions across all browsers. Passwords
                      are stored using salted <code>scrypt</code> hashes on the
                      server.
                    </p>
                    <div className="space-y-1.5">
                      <Label htmlFor="sa-current-password">
                        Current Super Admin Password
                      </Label>
                      <Input
                        id="sa-current-password"
                        type="password"
                        value={currentAdminPassword}
                        onChange={(e) => setCurrentAdminPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="sa-new-password">
                          New Password (min. 8 characters)
                        </Label>
                        <Input
                          id="sa-new-password"
                          type="password"
                          value={newAdminPassword}
                          onChange={(e) => setNewAdminPassword(e.target.value)}
                          autoComplete="new-password"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="sa-confirm-password">
                          Confirm New Password
                        </Label>
                        <Input
                          id="sa-confirm-password"
                          type="password"
                          value={confirmAdminPassword}
                          onChange={(e) =>
                            setConfirmAdminPassword(e.target.value)
                          }
                          autoComplete="new-password"
                          required
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      size="sm"
                      data-testid="superadmin-password-save-btn"
                      disabled={isUpdatingPassword}
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      {isUpdatingPassword
                        ? "Updating Password..."
                        : "Update Super Admin Password"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader className="border-b border-[#34383C] pb-4">
                  <CardTitle className="flex items-center gap-2 text-base text-[#FFFFFF]">
                    <ShieldCheck className="h-4 w-4 text-[#86C232]" />
                    Authorized Super Admin Allowlist
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-5 text-xs">
                  <p className="text-[#D4D7D9]">
                    Only the three emails below can ever access Super Admin
                    governance tools:
                  </p>
                  <ul className="space-y-2">
                    {[
                      "kvrkkumar@gmail.com",
                      "info@aveeranex.com",
                      "aveeranex@gmail.com",
                    ].map((email) => (
                      <li
                        key={email}
                        className="flex items-center justify-between rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3 py-2 font-mono text-[12px] text-[#E6E9EB]"
                      >
                        <span>{email}</span>
                        <span className="rounded-full border border-[#61892F] bg-[#24301C] px-2 py-0.5 font-sans text-[10px] font-bold text-[#BEF264]">
                          Authorized
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="pt-1 leading-relaxed text-[#9FA3A6]">
                    All other accounts register strictly as Users. Super Admin
                    can promote a User to Admin or revert an Admin to User under
                    the <strong>Learners</strong> tab.
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
