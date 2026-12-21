"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SuperAdminUnlockGateProps {
  email: string;
}

export function SuperAdminUnlockGate({ email }: SuperAdminUnlockGateProps) {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        throw new Error(json.message ?? "Unable to unlock Super Admin console.");
      }
      setPassword("");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Super Admin verification failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="hospital-grid-bg bg-[#222629] py-16 text-[#FFFFFF]">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <Card
          data-testid="superadmin-unlock-gate"
          className="border-[#474B4F] bg-[#2A2E32]"
        >
          <CardHeader className="space-y-3 border-b border-[#34383C] pb-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#61892F] bg-[#26321D] text-[#86C232]">
              <Lock className="h-6 w-6" />
            </div>
            <div className="flex justify-center">
              <Badge variant="maroonSoft" className="gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                Super Admin Verification Required
              </Badge>
            </div>
            <CardTitle className="text-xl text-[#FFFFFF]">
              Unlock Governance Console
            </CardTitle>
            <p className="text-xs leading-relaxed text-[#D4D7D9]">
              Signed in as <strong className="text-[#FFFFFF]">{email}</strong>.
              Enter the Super Admin console password to access governance,
              user role controls, and QA tools.
            </p>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleUnlock} className="space-y-4">
              {error ? (
                <Alert variant="destructive" data-testid="superadmin-unlock-error">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Verification Failed</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="superadmin-gate-password">
                  Super Admin Password
                </Label>
                <Input
                  id="superadmin-gate-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Super Admin password"
                  autoComplete="current-password"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    Unlock Super Admin Console
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-[#9FA3A6]">
                You can update this password anytime inside{" "}
                <strong className="text-[#D4D7D9]">Admin &rarr; Security</strong>.
              </p>

              <div className="pt-1 text-center">
                <Link
                  href="/dashboard"
                  className="text-xs font-semibold text-[#86C232] hover:underline"
                >
                  &larr; Return to Dashboard
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
