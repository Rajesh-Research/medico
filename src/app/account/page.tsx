import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LogOut, ShieldCheck, UserCircle2 } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Student Account & Profile",
  description:
    "Manage your AVEERANEX Digital White Coat profile, accessibility preference, and private-by-default Skills Passport.",
};

export default async function AccountPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login?notice=supabase_unconfigured");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?notice=supabase_unconfigured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "email, full_name, institution_name, study_year, city, state, graphics_preference, passport_visibility, passport_slug"
    )
    .eq("id", user.id)
    .maybeSingle();

  const metadataFields = user.user_metadata ?? {};

  return (
    <section className="bg-[var(--brand-grey)]/55 py-12">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-maroon-soft)] text-[var(--brand-maroon)]">
              <UserCircle2 className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-[var(--brand-slate)]">
                  {profile?.full_name || "Medical Student Learner"}
                </h1>
                <Badge variant="maroonSoft">Individual Account</Badge>
              </div>
              <p className="text-sm text-slate-600">
                {profile?.email ?? user.email} &middot; Passport:{" "}
                <span className="font-semibold capitalize">
                  {profile?.passport_visibility ?? "private"}
                </span>
              </p>
            </div>
          </div>

          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </form>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Card>
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle>Profile &amp; Learning Preferences</CardTitle>
                <p className="text-sm text-slate-600">
                  Update your institutional profile, 3D/2D accessibility mode,
                  and Skills Passport privacy controls.
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <ProfileForm
                  initialProfile={{
                    email: profile?.email ?? user.email ?? "",
                    fullName:
                      profile?.full_name ??
                      (typeof metadataFields.full_name === "string"
                        ? metadataFields.full_name
                        : ""),
                    institutionName:
                      profile?.institution_name ??
                      (typeof metadataFields.institution_name === "string"
                        ? metadataFields.institution_name
                        : ""),
                    studyYear:
                      profile?.study_year ??
                      (typeof metadataFields.study_year === "string"
                        ? metadataFields.study_year
                        : "MBBS Year 1"),
                    city: profile?.city ?? "",
                    state: profile?.state ?? "",
                    graphicsPreference:
                      profile?.graphics_preference ?? "high_3d",
                    passportVisibility:
                      profile?.passport_visibility ?? "private",
                  }}
                />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="h-4 w-4 text-[var(--brand-maroon)]" />
                  Foundation Active
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600">
                <p>
                  Your profile is stored securely in Supabase PostgreSQL with
                  strict Row-Level Security isolating your records.
                </p>
                <p className="text-xs text-slate-500">
                  Passport ID: <code>{profile?.passport_slug ?? "Pending"}</code>
                </p>
                <Button size="sm" asChild className="w-full">
                  <Link href="/dashboard">Student Dashboard &amp; Badges</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/passport">Digital Skills Passport</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/hospital">Enter 3D Digital Hospital</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/checkout">Unlock Levels (INR Checkout)</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/payments">Payment History &amp; GST Receipts</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/levels">Explore the Five Levels</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
