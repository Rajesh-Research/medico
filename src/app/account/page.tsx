import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LogOut, ShieldCheck, UserCircle2 } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { isAssignedAdminRole, isSuperAdminRole } from "@/lib/admin/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Account & Profile",
  description:
    "Manage your AVEERANEX AI-Ready Medico 2030 profile, accessibility preference, and private-by-default Skills Passport.",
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
      "email, full_name, phone, institution_name, study_year, address, city, state, country, pin_code, graphics_preference, passport_visibility, passport_slug"
    )
    .eq("id", user.id)
    .maybeSingle();

  const metadataFields = user.user_metadata ?? {};
  const adminActor = await resolveCurrentAdminActor();
  const isSuperAdmin = Boolean(adminActor && isSuperAdminRole(adminActor.role));
  const isAssignedAdmin = Boolean(
    adminActor && isAssignedAdminRole(adminActor.role)
  );

  return (
    <section className="bg-[#222629] py-12 text-[#FFFFFF]">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#474B4F] bg-[#2A2E32] p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#61892F] bg-[#26321D] text-[#86C232]">
              <UserCircle2 className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-[#FFFFFF]">
                  {profile?.full_name || "Medical Learner"}
                </h1>
                <Badge variant="maroonSoft">
                  {isSuperAdmin
                    ? "Super Admin"
                    : isAssignedAdmin
                      ? "Admin · All 5 Levels Unlocked"
                      : "Individual Account"}
                </Badge>
              </div>
              <p className="text-sm text-[#D4D7D9]">
                {profile?.email ?? user.email}, Passport:{" "}
                <span className="font-semibold text-[#86C232] capitalize">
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
              <CardHeader className="border-b border-[#34383C] pb-4">
                <CardTitle>Profile &amp; Learning Preferences</CardTitle>
                <p className="text-sm text-[#D4D7D9]">
                  Update your college profile, contact address, 3D/2D display
                  preference, and Skills Passport privacy.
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
                    phone:
                      profile?.phone ||
                      (typeof metadataFields.phone === "string"
                        ? metadataFields.phone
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
                        : "MBBS Year 3"),
                    address:
                      profile?.address ||
                      (typeof metadataFields.address === "string"
                        ? metadataFields.address
                        : ""),
                    city:
                      profile?.city ||
                      (typeof metadataFields.city === "string"
                        ? metadataFields.city
                        : ""),
                    state:
                      profile?.state ||
                      (typeof metadataFields.state === "string"
                        ? metadataFields.state
                        : ""),
                    country:
                      profile?.country ||
                      (typeof metadataFields.country === "string" &&
                      metadataFields.country.trim()
                        ? metadataFields.country
                        : "India"),
                    pinCode:
                      profile?.pin_code ||
                      (typeof metadataFields.pin_code === "string"
                        ? metadataFields.pin_code
                        : ""),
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
                <p className="text-xs text-[#D4D7D9]">
                  Passport ID: <code>{profile?.passport_slug ?? "Pending"}</code>
                </p>
                {isSuperAdmin ? (
                  <Button size="sm" asChild className="w-full">
                    <Link href="/admin">Open Super Admin Console</Link>
                  </Button>
                ) : null}
                <Button size="sm" variant={isSuperAdmin ? "outline" : "default"} asChild className="w-full">
                  <Link href="/dashboard">Dashboard &amp; Badges</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/dashboard#passport">Digital Skills Passport</Link>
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
