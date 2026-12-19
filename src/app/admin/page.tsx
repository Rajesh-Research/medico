import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { isAdminRole } from "@/lib/admin/rbac";
import { getAdminRepository } from "@/lib/admin/store";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { SandboxRoleSwitcher } from "@/components/admin/SandboxRoleSwitcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Governance Console",
  description:
    "Role-based administration for AVEERANEX AI-Ready Medico 2030 curriculum workflow, pricing, refunds, badge revocation, aggregated analytics, and audit logs.",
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

  if (!isAdminRole(actor.role)) {
    return (
      <section className="bg-[var(--brand-grey)]/55 py-16">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <Card
            data-testid="admin-forbidden-card"
            className="border-2 border-rose-200 text-center"
          >
            <CardContent className="space-y-4 p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="border-rose-300 text-rose-900">
                HTTP 403 · Insufficient Role Permissions
              </Badge>
              <h1 className="text-xl font-extrabold text-[var(--brand-slate)]">
                Admin Access Restricted
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                Your active role (<strong>{actor.roleLabel}</strong>) does not
                hold permission to access the AVEERANEX /admin governance
                console.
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

  const snapshot = await getAdminRepository().getConsoleSnapshot(actor);
  return (
    <AdminConsoleClient
      initialSnapshot={snapshot}
      initialTab={resolvedSearchParams.tab}
      initialStationId={resolvedSearchParams.station}
    />
  );
}
