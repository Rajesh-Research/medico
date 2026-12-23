import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "@/components/auth/LoginForm";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your AVEERANEX AI-Ready Medico 2030 account.",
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

  let noticeTitle: string | undefined;
  let noticeMessage: string | undefined;
  let noticeVariant: "maroon" | "success" = "maroon";
  if (params.notice === "supabase_unconfigured") {
    noticeTitle = "Authentication Notice";
    noticeMessage =
      "Account sign-in is currently unavailable. Please try again shortly or contact AVEERANEX Support.";
  } else if (params.notice === "email_link_used") {
    noticeTitle = "Verification Link Used or Expired";
    noticeMessage =
      "Your verification link was already used or expired. If you just clicked your verification email, your account is likely already confirmed — try signing in below.";
    noticeVariant = "maroon";
  } else if (params.notice === "email_confirmed") {
    noticeTitle = "Email Verified";
    noticeMessage =
      "Your email address is verified. Sign in below to continue.";
    noticeVariant = "success";
  } else if (params.notice === "password_updated") {
    noticeTitle = "Password Updated";
    noticeMessage =
      "Your password has been updated. Sign in with your new password below.";
    noticeVariant = "success";
  } else if (params.error === "recovery_link_expired") {
    noticeTitle = "Password Reset Link Expired or Invalid";
    noticeMessage =
      "Your password reset link could not be verified or has expired. Click 'Forgot password?' below to request a fresh reset link.";
    noticeVariant = "maroon";
  } else if (params.error === "auth_callback_failed") {
    noticeTitle = "Authentication Notice";
    noticeMessage =
      "Email verification could not be completed. Please try signing in or requesting a fresh link.";
  } else if (params.error === "missing_auth_code") {
    noticeTitle = "Authentication Notice";
    noticeMessage = "The confirmation link was incomplete. Please sign in below.";
  }

  return (
    <section className="hospital-grid-bg bg-[#222629] py-12 text-[#FFFFFF] sm:py-16">
      <div className="mx-auto max-w-md space-y-6 px-4 sm:px-6">
        <div className="space-y-2 text-center">
          <Badge variant="maroonSoft">Account Access</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Welcome Back
          </h1>
          <p className="text-sm text-[#D4D7D9]">
            Sign in to view your Dashboard, Badges, and Digital Skills Passport.
          </p>
        </div>

        <Card className="border-[#474B4F] bg-[#2A2E32]">
          <CardHeader className="border-b border-[#34383C] pb-4">
            <CardTitle className="flex items-center gap-2 text-lg text-[#FFFFFF]">
              <Lock className="h-4 w-4 text-[#86C232]" />
              Sign In with Email
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <LoginForm
              supabaseConfigured={supabaseConfigured}
              nextPath={params.next ?? "/account"}
              noticeTitle={noticeTitle}
              noticeMessage={noticeMessage}
              noticeVariant={noticeVariant}
            />
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
