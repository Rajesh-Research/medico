import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/auth/LoginForm";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Student Sign In",
  description: "Sign in to your AVEERANEX Digital White Coat student account.",
};

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
    notice?: string;
    error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const supabaseConfigured = isSupabaseConfigured();

  let noticeMessage: string | undefined;
  if (params.notice === "supabase_unconfigured") {
    noticeMessage =
      "Protected account pages require a connected Supabase project in .env.local.";
  } else if (params.error === "auth_callback_failed") {
    noticeMessage =
      "Email verification could not be completed. Please try signing in or requesting a fresh link.";
  } else if (params.error === "missing_auth_code") {
    noticeMessage = "The confirmation link was incomplete. Please sign in below.";
  }

  return (
    <section className="hospital-grid-bg bg-[var(--brand-grey)]/55 py-12 sm:py-16">
      <div className="mx-auto max-w-md space-y-6 px-4 sm:px-6">
        <div className="space-y-2 text-center">
          <Badge variant="maroonSoft">Student Access</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)]">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-600">
            Sign in to view your Digital Skills Passport preferences and
            learning profile.
          </p>
        </div>

        <Card className="border-slate-200 shadow-md">
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lock className="h-4 w-4 text-[var(--brand-maroon)]" />
              Sign In with Email
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <LoginForm
              supabaseConfigured={supabaseConfigured}
              nextPath={params.next ?? "/account"}
              noticeMessage={noticeMessage}
            />
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
