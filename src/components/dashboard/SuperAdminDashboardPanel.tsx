"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  KeyRound,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { formatInrFromPaise } from "@/data/catalog";
import {
  ADMIN_ROLE_LABELS,
  isAssignedAdminRole,
  isSuperAdminRole,
} from "@/lib/admin/rbac";
import type {
  AdminConsoleSnapshot,
  AdminStudentRow,
  AdminTransactionRow,
} from "@/lib/admin/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ALLOWLISTED_SUPERADMIN_EMAILS = new Set([
  "kvrkkumar@gmail.com",
  "info@aveeranex.com",
  "aveeranex@gmail.com",
]);

function roleBadgeStyle(roleSlug: string): string {
  if (isSuperAdminRole(roleSlug)) {
    return "border-[#86C232]/70 bg-[#26321D] text-[#A3DA54]";
  }
  if (isAssignedAdminRole(roleSlug)) {
    return "border-amber-400/60 bg-[#2E2616] text-amber-200";
  }
  return "border-[#5A6066] bg-[#1B1E21] text-[#D4D7D9]";
}

interface SuperAdminDashboardPanelProps {
  initialCandidates: AdminStudentRow[];
  initialSuccessfulPayments: AdminTransactionRow[];
  actorEmail: string;
  actorUserId: string;
  initiallyGateUnlocked: boolean;
}

export function SuperAdminDashboardPanel({
  initialCandidates,
  initialSuccessfulPayments,
  actorEmail,
  actorUserId,
  initiallyGateUnlocked,
}: SuperAdminDashboardPanelProps) {
  const [candidates, setCandidates] =
    React.useState<AdminStudentRow[]>(initialCandidates);
  const [payments, setPayments] = React.useState<AdminTransactionRow[]>(
    initialSuccessfulPayments
  );
  const [gateUnlocked, setGateUnlocked] = React.useState(initiallyGateUnlocked);
  const [search, setSearch] = React.useState("");
  const [unlockPassword, setUnlockPassword] = React.useState("");
  const [unlocking, setUnlocking] = React.useState(false);
  const [busyUserId, setBusyUserId] = React.useState<string | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const [notice, setNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredCandidates = candidates.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.institutionName.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q)
    );
  });

  const assignedAdminsCount = candidates.filter((c) =>
    isAssignedAdminRole(c.roleSlug)
  ).length;
  const totalRevenuePaise = payments.reduce(
    (sum, p) => sum + p.totalAmountPaise,
    0
  );

  const refreshData = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 403) {
        setGateUnlocked(false);
        return;
      }
      if (!res.ok) {
        throw new Error("Unable to refresh candidate & payment records.");
      }
      const next = (await res.json()) as AdminConsoleSnapshot;
      setCandidates(next.students);
      setPayments(next.transactions.filter((t) => t.orderStatus === "paid"));
      setGateUnlocked(true);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Refresh failed.",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleInlineUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setUnlocking(true);
    try {
      const res = await fetch("/api/admin/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: unlockPassword }),
      });
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        throw new Error(json.message ?? "Incorrect Super Admin password.");
      }
      setUnlockPassword("");
      setGateUnlocked(true);
      await refreshData();
      setNotice({
        type: "success",
        text: "Super Admin role controls unlocked.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Unlock failed.",
      });
    } finally {
      setUnlocking(false);
    }
  };

  const handleToggleRole = async (candidate: AdminStudentRow) => {
    const nextRole: "student" | "content_admin" = isAssignedAdminRole(
      candidate.roleSlug
    )
      ? "student"
      : "content_admin";

    setNotice(null);
    setBusyUserId(candidate.userId);
    try {
      const res = await fetch("/api/admin/students/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: candidate.userId,
          targetRole: nextRole,
          reason:
            nextRole === "content_admin"
              ? "Promoted to Admin via Super Admin Dashboard"
              : "Reverted to User via Super Admin Dashboard",
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        if (json.error === "SUPERADMIN_LOCKED") {
          setGateUnlocked(false);
        }
        throw new Error(json.message ?? "Unable to update user role.");
      }

      setCandidates((prev) =>
        prev.map((row) =>
          row.userId === candidate.userId
            ? { ...row, roleSlug: nextRole }
            : row
        )
      );
      setNotice({
        type: "success",
        text:
          nextRole === "content_admin"
            ? `${candidate.fullName} promoted to Admin — all 5 levels (L1–L5) unlocked for examination and certification.`
            : `${candidate.fullName} reverted to standard User account.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Role update failed.",
      });
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <Card
      id="superadmin-overview"
      data-testid="superadmin-dashboard-panel"
      className="overflow-hidden border-[#86C232]/70 bg-[#2A2E32]"
    >
      <div className="h-1.5 w-full bg-gradient-to-r from-[#61892F] via-[#86C232] to-[#0D8BC2]" />
      <CardHeader className="border-b border-[#34383C] bg-[#1E2226] pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft" className="gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                Super Admin Oversight
              </Badge>
              <Badge
                variant="outline"
                className="border-[#5A6066] bg-[#14171A] text-[11px] text-[#E6E9EB]"
              >
                {actorEmail}
              </Badge>
            </div>
            <CardTitle className="text-xl text-[#FFFFFF]">
              Registered Candidates, Paid Registrations &amp; Role Control
            </CardTitle>
            <p className="text-xs text-[#D4D7D9]">
              View registered candidates and successful payment registrations,
              and promote/demote Users &harr; Admins. Assigned Admins receive
              complimentary access to all 5 levels (L1–L5) and study materials
              for examination and certification.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {gateUnlocked ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={refreshing}
                onClick={refreshData}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
            ) : null}
            <Button size="sm" asChild>
              <Link href="/admin">
                Open Full /admin Console
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5 sm:p-6">
        {/* 4 Summary KPIs */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#474B4F] bg-[#1B1E21] p-4">
            <p className="text-[11px] font-bold tracking-wide text-[#9FA3A6] uppercase">
              Registered Candidates
            </p>
            <p className="mt-1 text-2xl font-bold text-[#FFFFFF]">
              {candidates.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#474B4F] bg-[#1B1E21] p-4">
            <p className="text-[11px] font-bold tracking-wide text-[#9FA3A6] uppercase">
              Assigned Admins
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-300">
              {assignedAdminsCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#474B4F] bg-[#1B1E21] p-4">
            <p className="text-[11px] font-bold tracking-wide text-[#9FA3A6] uppercase">
              Paid Registrations
            </p>
            <p className="mt-1 text-2xl font-bold text-[#86C232]">
              {payments.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#474B4F] bg-[#1B1E21] p-4">
            <p className="text-[11px] font-bold tracking-wide text-[#9FA3A6] uppercase">
              Verified INR Revenue
            </p>
            <p className="mt-1 text-2xl font-bold text-[#86C232]">
              {formatInrFromPaise(totalRevenuePaise)}
            </p>
          </div>
        </div>

        {/* Inline Password Unlock Bar if gate is currently locked */}
        {!gateUnlocked ? (
          <form
            onSubmit={handleInlineUnlock}
            className="flex flex-col gap-3 rounded-xl border border-amber-400/50 bg-[#2B2418] p-4 sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-start gap-2.5 text-xs text-amber-100">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-bold text-[#FFFFFF]">
                  Unlock Super Admin Password to Change Roles
                </p>
                <p className="mt-0.5 text-amber-100/90">
                  Candidate and payment tables are visible below. Enter your
                  Super Admin password to enable Make Admin / Make User actions.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="password"
                value={unlockPassword}
                onChange={(e) => setUnlockPassword(e.target.value)}
                placeholder="Super Admin password"
                aria-label="Super Admin password"
                className="h-9 w-48 bg-[#14171A] text-xs"
                required
              />
              <Button type="submit" size="sm" disabled={unlocking}>
                {unlocking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5" />
                )}
                Unlock
              </Button>
            </div>
          </form>
        ) : null}

        {notice ? (
          <Alert
            variant={notice.type === "success" ? "success" : "destructive"}
            data-testid="superadmin-dashboard-notice"
          >
            {notice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <AlertTitle>
              {notice.type === "success" ? "Updated" : "Action Notice"}
            </AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}

        <Tabs defaultValue="candidates" className="w-full">
          <TabsList>
            <TabsTrigger value="candidates">
              <Users className="h-4 w-4" />
              Registered Candidates ({candidates.length})
            </TabsTrigger>
            <TabsTrigger value="payments">
              <CreditCard className="h-4 w-4" />
              Successful Payments ({payments.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: REGISTERED CANDIDATES & ROLE CONTROL */}
          <TabsContent value="candidates" className="space-y-3">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p className="text-xs text-[#D4D7D9]">
                Showing {filteredCandidates.length} of {candidates.length}{" "}
                registered candidate account(s).
              </p>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone, college, city..."
                className="max-w-xs text-xs"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#474B4F] bg-[#1B1E21]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#474B4F] bg-[#14171A] text-[11px] font-bold tracking-wide text-[#9FA3A6] uppercase">
                    <th className="px-4 py-3">Candidate</th>
                    <th className="px-4 py-3">Contact &amp; Location</th>
                    <th className="px-4 py-3">Institution &amp; Stage</th>
                    <th className="px-4 py-3">Unlocked Levels</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3 text-right">Role Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#34383C]">
                  {filteredCandidates.map((c) => {
                    const isSelf = c.userId === actorUserId;
                    const isProtectedSuperAdmin =
                      ALLOWLISTED_SUPERADMIN_EMAILS.has(
                        c.email.trim().toLowerCase()
                      ) || isSuperAdminRole(c.roleSlug);
                    const isAdmin = isAssignedAdminRole(c.roleSlug);
                    const canToggle = !isSelf && !isProtectedSuperAdmin;

                    return (
                      <tr
                        key={c.userId}
                        className="hover:bg-[#262A2E]/70"
                      >
                        <td className="px-4 py-3 align-top">
                          <p className="font-bold text-[#FFFFFF]">
                            {c.fullName}
                          </p>
                          <p className="text-[11px] text-[#D4D7D9]">{c.email}</p>
                          <p className="mt-0.5 text-[10px] text-[#9FA3A6]">
                            Joined{" "}
                            {new Date(c.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-top text-[#E6E9EB]">
                          <p>{c.phone || "—"}</p>
                          <p className="mt-0.5 text-[11px] text-[#9FA3A6]">
                            {[c.city, c.state, c.pinCode]
                              .filter(Boolean)
                              .join(", ") || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-top text-[#E6E9EB]">
                          <p className="font-semibold">
                            {c.institutionName || "—"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#9FA3A6]">
                            {c.studyYear || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-top">
                          {isProtectedSuperAdmin || isAdmin ? (
                            <span className="inline-flex rounded-full border border-[#61892F] bg-[#24301C] px-2 py-0.5 text-[10px] font-bold text-[#BEF264]">
                              All 5 (L1–L5)
                            </span>
                          ) : c.unlockedLevels.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {c.unlockedLevels.map((lvl) => (
                                <span
                                  key={lvl}
                                  className="rounded border border-[#5A6066] bg-[#2A2E32] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFFFF]"
                                >
                                  {lvl}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#9FA3A6]">
                              None yet
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${roleBadgeStyle(c.roleSlug)}`}
                          >
                            {ADMIN_ROLE_LABELS[c.roleSlug]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right align-top">
                          {canToggle ? (
                            <Button
                              type="button"
                              size="sm"
                              variant={isAdmin ? "outline" : "default"}
                              disabled={
                                !gateUnlocked || busyUserId === c.userId
                              }
                              onClick={() => handleToggleRole(c)}
                              className="h-7 px-2.5 text-[11px]"
                            >
                              {busyUserId === c.userId ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : isAdmin ? (
                                "Make User"
                              ) : (
                                "Make Admin"
                              )}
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
                  {filteredCandidates.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-6 text-center text-xs text-[#9FA3A6]"
                      >
                        No registered candidates match your search.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* TAB 2: SUCCESSFUL PAID REGISTRATIONS */}
          <TabsContent value="payments" className="space-y-3">
            <div className="overflow-x-auto rounded-xl border border-[#474B4F] bg-[#1B1E21]">
              {payments.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-[#9FA3A6]">
                  No successful paid registrations recorded yet.
                </p>
              ) : (
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#474B4F] bg-[#14171A] text-[11px] font-bold tracking-wide text-[#9FA3A6] uppercase">
                      <th className="px-4 py-3">Receipt &amp; Date</th>
                      <th className="px-4 py-3">Candidate</th>
                      <th className="px-4 py-3">Level / Package</th>
                      <th className="px-4 py-3">Razorpay IDs</th>
                      <th className="px-4 py-3 text-right">Amount (Incl. GST)</th>
                      <th className="px-4 py-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#34383C]">
                    {payments.map((tx) => (
                      <tr
                        key={tx.orderId}
                        className="hover:bg-[#262A2E]/70"
                      >
                        <td className="px-4 py-3 align-top">
                          <p className="font-mono font-bold text-[#FFFFFF]">
                            {tx.receiptNumber}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#9FA3A6]">
                            {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-semibold text-[#FFFFFF]">
                            {tx.buyerName}
                          </p>
                          <p className="text-[11px] text-[#9FA3A6]">
                            {tx.buyerEmail || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span className="rounded border border-[#61892F] bg-[#24301C] px-2 py-0.5 text-[11px] font-bold text-[#BEF264]">
                            {tx.levelCode === "ALL"
                              ? "All 5 Levels"
                              : tx.levelCode}
                          </span>
                          {tx.method ? (
                            <p className="mt-1 text-[10px] text-[#9FA3A6] uppercase">
                              {tx.method}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 align-top font-mono text-[11px] text-[#E6E9EB]">
                          <p>{tx.razorpayOrderId}</p>
                          {tx.razorpayPaymentId ? (
                            <p className="text-[#9FA3A6]">
                              {tx.razorpayPaymentId}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-right align-top">
                          <p className="font-bold text-[#86C232]">
                            {formatInrFromPaise(tx.totalAmountPaise)}
                          </p>
                          <p className="text-[10px] text-[#9FA3A6]">
                            {formatInrFromPaise(tx.baseAmountPaise)} +{" "}
                            {formatInrFromPaise(tx.gstAmountPaise)} GST
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right align-top">
                          <Button variant="outline" size="sm" asChild className="h-7 px-2.5 text-[11px]">
                            <Link href={`/payments/receipt/${encodeURIComponent(tx.orderId)}`}>
                              View
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
