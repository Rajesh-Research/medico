import type { Metadata } from "next";
import { ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { COMPANY_INFO } from "@/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create your private AVEERANEX AI-Ready Medico 2030 learner account for MBBS (Year 3 onwards) and Postgraduate (PG) medical education.",
};

export default function RegisterPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <section className="hospital-grid-bg bg-[#222629] py-12 text-[#FFFFFF] sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-5">
          <Badge variant="maroonSoft">Learner Registration</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
            {COMPANY_INFO.taglines.primary}
          </h1>
          <p className="text-sm font-semibold text-[#86C232]">
            {COMPANY_INFO.taglines.caption}
          </p>
          <p className="text-base leading-relaxed text-[#D4D7D9]">
            Open to MBBS learners (Year 3 onwards), interns, and Postgraduate
            (PG) residents. Create your private profile to explore all five
            hospital rooms and earn verifiable AI skills badges.
          </p>

          <div className="space-y-3.5 rounded-xl border border-[#474B4F] bg-[#2A2E32] p-5">
            <div className="flex items-start gap-3">
              <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#86C232]" />
              <div>
                <p className="text-sm font-bold text-[#FFFFFF]">
                  Private by Default
                </p>
                <p className="text-xs leading-relaxed text-[#D4D7D9]">
                  Zero college leaderboards or public rankings. Your Digital
                  Skills Passport stays private unless you share it.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#86C232]" />
              <div>
                <p className="text-sm font-bold text-[#FFFFFF]">
                  Private Account Storage
                </p>
                <p className="text-xs leading-relaxed text-[#D4D7D9]">
                  Your profile, contact details, scores, and receipts are
                  strictly isolated to your own signed-in account.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#86C232]" />
              <div>
                <p className="text-sm font-bold text-[#FFFFFF]">
                  Guided Rules &amp; Synthetic Data
                </p>
                <p className="text-xs leading-relaxed text-[#D4D7D9]">
                  Every station runs pre-reviewed scenarios with synthetic cases
                  and zero live AI chatbots.
                </p>
              </div>
            </div>
          </div>

          <NonClinicalNotice />
        </div>

        <div className="lg:col-span-7">
          <Card className="border-[#474B4F] bg-[#2A2E32]">
            <CardHeader className="border-b border-[#34383C] pb-5">
              <CardTitle className="text-xl text-[#FFFFFF]">
                Create Account
              </CardTitle>
              <p className="text-sm text-[#D4D7D9]">
                Your name and college appear on earned badges once you pass
                level assessments.
              </p>
            </CardHeader>
            <CardContent className="pt-6">
              <RegisterForm supabaseConfigured={supabaseConfigured} />
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
