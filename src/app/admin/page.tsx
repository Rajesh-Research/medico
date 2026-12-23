import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { isSuperAdminRole } from "@/lib/admin/rbac";
import { isSuperadminGateUnlocked } from "@/lib/admin/security";
import { getAdminRepository } from "@/lib/admin/store";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { SandboxRoleSwitcher } from "@/components/admin/SandboxRoleSwitcher";
import { SuperAdminUnlockGate } from "@/components/admin/SuperAdminUnlockGate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Super Admin Governance Console",
  description:
    "Super Admin governance for AVEERANEX AI-Ready Medico 2030 curriculum workflow, pricing, user role management, security password configuration, and audit logs.",
};

export default async function AdminConsolePage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string; station?: string }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const actor = await resolveCurrentAdminActor();
  if (!actor) {
    redirect("/login?next=/admin");
  }

  if (!isSuperAdminRole(actor.role)) {
    return (
      <section className="bg-[#222629] py-16 text-[#FFFFFF]">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <Card
            data-testid="admin-forbidden-card"
            className="border border-rose-400/50 bg-[#2A2E32] text-center"
          >
            <CardContent className="space-y-4 p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/50 bg-[#3B1D24] text-rose-300">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <Badge
                variant="outline"
                className="border-rose-400/50 bg-[#3B1D24] text-rose-200"
              >
                HTTP 403 · Super Admin Only
              </Badge>
              <h1 className="text-xl font-bold text-[#FFFFFF]">
                Super Admin Access Restricted
              </h1>
              <p className="text-sm leading-relaxed text-[#D4D7D9]">
                Your active role (
                <strong className="text-[#FFFFFF]">{actor.roleLabel}</strong>)
                does not hold access to the governance console. Only the three
                authorized Super Admin accounts can open <code>/admin</code>.
                Admin accounts have complimentary access to all 5 levels (L1–L5)
                and study materials to examine and earn certification (without{" "}
                <code>/admin</code> console permissions).
              </p>
              {actor.isSandbox ? (
                <div className="flex justify-center pt-1">
                  <SandboxRoleSwitcher currentRole={actor.role} />
                </div>
              ) : null}
              <div className="pt-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard">Return to Dashboard</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  const gateUnlocked = await isSuperadminGateUnlocked(actor);
  if (!gateUnlocked) {
    return <SuperAdminUnlockGate email={actor.email} />;
  }

  const snapshot = await getAdminRepository().getConsoleSnapshot(actor);
  return (
    <AdminConsoleClient
      initialSnapshot={snapshot}
      initialTab={resolvedSearchParams.tab}
      initialStationId={resolvedSearchParams.station}
    />
  );
}
