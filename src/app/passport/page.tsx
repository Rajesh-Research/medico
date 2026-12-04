import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { generateQrDataUrl } from "@/lib/badges/qr";
import type { LevelBadgeCode } from "@/lib/badges/specs";
import { getCredentialRepository } from "@/lib/credentials/store";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";
import { BadgeExportBar } from "@/components/badges/BadgeExportBar";
import { BadgeRenderer } from "@/components/badges/BadgeRenderer";
import { WhiteCoatCrest } from "@/components/badges/WhiteCoatCrest";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { PassportPrivacyControls } from "@/components/passport/PassportPrivacyControls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Skills Passport",
  description:
    "Manage your private-by-default AVEERANEX Digital Skills Passport visibility, QR-backed Digital White Coat crest, and earned badges.",
};

export default async function DigitalSkillsPassportPage() {
  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    redirect("/login?next=/passport");
  }

  const summary = await getCredentialRepository().getDashboardSummary(
    actor.userId
  );
  const whiteCoatQr = summary.whiteCoat
    ? await generateQrDataUrl(summary.whiteCoat.verifyUrl)
    : undefined;

  const earnedLevelCodes = summary.levels
    .filter((lvl) => lvl.earnedBadge !== null)
    .map((lvl) => lvl.levelCode);

  return (
    <section className="bg-[var(--brand-grey)]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft">Private By Default</Badge>
              <Badge variant="outline" className="gap-1 capitalize">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                Current: {summary.profile.passportVisibility}
              </Badge>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-3xl">
              Digital Skills Passport
            </h1>
            <p className="text-sm text-slate-600">
              You control whether external visitors can view your AI literacy
              badges and Digital White Coat link. Email addresses and payment
              records are never shown publicly.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              Back to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Privacy Controls */}
        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="text-lg">
              Privacy &amp; Public Share Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            <PassportPrivacyControls
              initialVisibility={summary.profile.passportVisibility}
              initialSlug={summary.profile.passportSlug}
            />
          </CardContent>
        </Card>

        {/* Owner Preview of Passport Portfolio */}
        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="text-lg">
              Passport Portfolio Preview ({summary.profile.fullName})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {summary.whiteCoat ? (
              <div className="grid items-center gap-6 rounded-2xl border border-slate-200 bg-[var(--brand-grey)]/55 p-6 lg:grid-cols-12">
                <div className="flex justify-center lg:col-span-5">
                  <WhiteCoatCrest
                    recipientName={summary.whiteCoat.recipientName}
                    institutionName={summary.whiteCoat.institutionName}
                    credentialId={summary.whiteCoat.credentialId}
                    issuedDate={new Date(
                      summary.whiteCoat.issuedAt
                    ).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                    averageScore={summary.whiteCoat.scoreSnapshot}
                    qrDataUrl={whiteCoatQr}
                    earnedLevelCodes={earnedLevelCodes}
                    className="w-full max-w-[330px]"
                  />
                </div>
                <div className="space-y-3 lg:col-span-7">
                  <Badge variant="maroonSoft">AVEERANEX Digital White Coat</Badge>
                  <h2 className="text-xl font-extrabold text-[var(--brand-slate)]">
                    {summary.whiteCoat.recipientName}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {summary.profile.institutionName} ·{" "}
                    {summary.profile.studyYear}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    Credential ID: {summary.whiteCoat.credentialId}
                  </p>
                  <BadgeExportBar
                    credential={summary.whiteCoat}
                    qrDataUrl={whiteCoatQr}
                  />
                </div>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {summary.levels.map((lvl) => (
                <div
                  key={lvl.levelCode}
                  className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-center"
                >
                  <BadgeRenderer
                    badgeCode={lvl.badgeSpec.code as LevelBadgeCode}
                    recipientName={summary.profile.fullName}
                    credentialId={lvl.earnedBadge?.credentialId}
                    score={lvl.earnedBadge?.scoreSnapshot ?? null}
                    locked={!lvl.earnedBadge}
                    className="w-36"
                  />
                  <p className="text-xs font-bold text-[var(--brand-slate)]">
                    {lvl.levelCode}: {lvl.title}
                  </p>
                  {lvl.earnedBadge ? (
                    <Link
                      href={`/verify/${encodeURIComponent(lvl.earnedBadge.credentialId)}`}
                      className="text-[11px] font-semibold text-[var(--brand-maroon)] underline"
                    >
                      Verify Credential
                    </Link>
                  ) : (
                    <span className="text-[11px] text-slate-400">Pending</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
