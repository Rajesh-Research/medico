import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your AVEERANEX AI-Ready Medico 2030 account.",
};

export default function ResetPasswordPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <section className="hospital-grid-bg bg-[#222629] py-12 text-[#FFFFFF] sm:py-16">
      <div className="mx-auto max-w-md space-y-6 px-4 sm:px-6">
        <div className="space-y-2 text-center">
          <Badge variant="maroonSoft">Account Recovery</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Choose a New Password
          </h1>
          <p className="text-sm text-[#D4D7D9]">
            Enter and confirm a new password for your AI-Ready Medico 2030 account.
          </p>
        </div>

        <Card className="border-[#474B4F] bg-[#2A2E32]">
          <CardHeader className="border-b border-[#34383C] pb-4">
            <CardTitle className="flex items-center gap-2 text-lg text-[#FFFFFF]">
              <KeyRound className="h-4 w-4 text-[#86C232]" />
              Reset Password
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <ResetPasswordForm supabaseConfigured={supabaseConfigured} />
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
