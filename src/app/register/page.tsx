import type { Metadata } from "next";
import { ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { COMPANY_INFO } from "@/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Student Registration",
  description:
    "Create your private AVEERANEX Digital White Coat student account.",
};

export default function RegisterPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <section className="hospital-grid-bg bg-[var(--brand-grey)]/55 py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-5">
          <Badge variant="maroonSoft">Individual Student Onboarding</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-4xl">
            {COMPANY_INFO.taglines.primary}
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Register your individual learner profile to prepare for the five
            Digital Hospital wings, deterministic AIVA co-intern guidance, and
            verifiable AI skills badges.
          </p>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start gap-3">
              <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-maroon)]" />
              <div>
                <p className="text-sm font-bold text-[var(--brand-slate)]">
                  Private by Default
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  No college leaderboards or public student rankings. Your Digital
                  Skills Passport defaults to Private.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--level-2)]" />
              <div>
                <p className="text-sm font-bold text-[var(--brand-slate)]">
                  Row-Level Isolated Data
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  Every assessment attempt, receipt, and badge record is isolated
                  to your authenticated account via PostgreSQL RLS.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[var(--level-1)]" />
              <div>
                <p className="text-sm font-bold text-[var(--brand-slate)]">
                  Zero Runtime LLMs &amp; Synthetic Data Only
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  All hospital stations run deterministic, reviewer-approved
                  scenarios using strictly synthetic educational data.
                </p>
              </div>
            </div>
          </div>

          <NonClinicalNotice />
        </div>

        <div className="lg:col-span-7">
          <Card className="border-slate-200 shadow-md">
            <CardHeader className="border-b border-slate-100 pb-5">
              <CardTitle className="text-xl">Create Student Account</CardTitle>
              <p className="text-sm text-slate-600">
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
