import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Sparkles,
  Unlock,
} from "lucide-react";
import { generateQrDataUrl } from "@/lib/badges/qr";
import type { LevelBadgeCode } from "@/lib/badges/specs";
import { getCredentialRepository } from "@/lib/credentials/store";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";
import { BadgeExportBar } from "@/components/badges/BadgeExportBar";
import { BadgeRenderer } from "@/components/badges/BadgeRenderer";
import { MedallionShowcase } from "@/components/badges/MedallionShowcase";
import { WhiteCoatCrest } from "@/components/badges/WhiteCoatCrest";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Student Dashboard & Credentials",
  description:
    "View your individual five-level AI literacy progression, interactive 3D metallic medallions, SVG/PNG/PDF exports, and Digital White Coat crest.",
};

export default async function StudentDashboardPage() {
  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    redirect("/login?next=/dashboard");
  }

  const summary = await getCredentialRepository().getDashboardSummary(
    actor.userId
  );

  const qrPairs = await Promise.all(
    summary.credentials.map(async (cred) => [
      cred.credentialId,
      await generateQrDataUrl(cred.verifyUrl),
    ])
  );
  const qrDataUrlsByCredentialId = Object.fromEntries(qrPairs) as Record<
    string,
    string
  >;

  const earnedLevelCodes = summary.levels
    .filter((lvl) => lvl.earnedBadge !== null)
    .map((lvl) => lvl.levelCode);

  const whiteCoatQrDataUrl = summary.whiteCoat
    ? qrDataUrlsByCredentialId[summary.whiteCoat.credentialId]
    : undefined;

  return (
    <section className="bg-[var(--brand-grey)]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Individual Learner Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft">Individual Learning Journey</Badge>
              <Badge variant="outline">
                Passport:{" "}
                <span className="ml-1 capitalize font-bold">
                  {summary.profile.passportVisibility}
                </span>
              </Badge>
              {summary.profile.isSandbox ? (
                <Badge
                  variant="outline"
                  className="border-amber-300 bg-amber-50 text-amber-900"
                >
                  Sandbox Portfolio Active
                </Badge>
              ) : null}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-3xl">
              {summary.profile.fullName} — Digital White Coat Dashboard
            </h1>
            <p className="text-sm text-slate-600">
              {summary.profile.institutionName || "AVEERANEX Medical Learner"} ·{" "}
              {summary.profile.studyYear} · Private progression with zero
              rankings or leaderboards.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href="/hospital">
                Enter 3D Hospital
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/passport">Digital Skills Passport</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/payments">
                <CreditCard className="h-4 w-4" />
                Payments
              </Link>
            </Button>
          </div>
        </div>

        {/* 4 Individual KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Levels Unlocked
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--brand-slate)]">
                {summary.unlockedLevelsCount} / 5
              </p>
              <p className="mt-1 text-xs text-slate-600">
                One-time INR wing access
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Levels Mastered
              </p>
              <p className="mt-1 text-2xl font-extrabold text-teal-700">
                {summary.masteredLevelsCount} / 5
              </p>
              <p className="mt-1 text-xs text-slate-600">
                &ge;80/100 + safety gate pass
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                AI Skills Badges
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--brand-maroon)]">
                {summary.earnedLevelBadgesCount} / 5
              </p>
              <p className="mt-1 text-xs text-slate-600">
                SVG, 2x PNG &amp; A4 PDF exports
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Digital White Coat
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-[var(--brand-slate)]">
                {summary.whiteCoat ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Issued
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 text-amber-600" />
                    {summary.earnedLevelBadgesCount}/5 Earned
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {summary.whiteCoat
                  ? summary.whiteCoat.credentialId
                  : "Complete all 5 levels"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Interactive 3D Metallic Medallion Showcase */}
        <MedallionShowcase
          recipientName={summary.profile.fullName}
          institutionName={summary.profile.institutionName}
          credentials={summary.credentials}
          qrDataUrlsByCredentialId={qrDataUrlsByCredentialId}
        />

        {/* Final Digital White Coat Section */}
        <Card className="overflow-hidden border-2 border-[var(--brand-maroon)]/25 bg-white">
          <div className="h-2.5 w-full bg-[var(--brand-maroon)]" />
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge variant="maroonSoft" className="gap-1">
                  <Award className="h-3.5 w-3.5" />
                  Final Capstone Credential
                </Badge>
                <CardTitle className="mt-1.5 text-xl">
                  AVEERANEX Digital White Coat Crest &amp; Certificate
                </CardTitle>
              </div>
              {summary.whiteCoat ? (
                <Badge
                  variant="outline"
                  className="border-emerald-300 bg-emerald-50 text-emerald-900"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  QR Verifiable · Active
                </Badge>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="grid items-center gap-6 p-6 lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-5">
              <WhiteCoatCrest
                recipientName={
                  summary.whiteCoat?.recipientName ?? summary.profile.fullName
                }
                institutionName={
                  summary.whiteCoat?.institutionName ??
                  summary.profile.institutionName
                }
                credentialId={
                  summary.whiteCoat?.credentialId ?? "PENDING-FIVE-BADGES"
                }
                issuedDate={
                  summary.whiteCoat
                    ? new Date(summary.whiteCoat.issuedAt).toLocaleDateString(
                        "en-IN",
                        { day: "2-digit", month: "short", year: "numeric" }
                      )
                    : "PENDING"
                }
                averageScore={summary.whiteCoat?.scoreSnapshot ?? null}
                qrDataUrl={whiteCoatQrDataUrl}
                earnedLevelCodes={earnedLevelCodes}
                className="w-full max-w-[360px]"
              />
            </div>

            <div className="space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed text-slate-600">
                Pearl White and AVEERANEX Maroon lapel crest encircled by all
                five AI Skills Badges—recognizing mastery across probabilistic
                awareness, structured prompting, primary source verification,
                synthetic privacy protection, and 2040 human oversight.
              </p>

              {summary.whiteCoat ? (
                <>
                  <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)]/75 p-4 text-xs space-y-1.5">
                    <p>
                      <strong>Credential ID:</strong>{" "}
                      <code className="font-mono font-bold text-[var(--brand-maroon)]">
                        {summary.whiteCoat.credentialId}
                      </code>
                    </p>
                    <p>
                      <strong>Average Score Across L1–L5:</strong>{" "}
                      {summary.whiteCoat.scoreSnapshot ?? 100}%
                    </p>
                    <p>
                      <strong>Public Verify Link:</strong>{" "}
                      <Link
                        href={`/verify/${encodeURIComponent(summary.whiteCoat.credentialId)}`}
                        className="font-semibold text-[var(--brand-maroon)] underline"
                      >
                        /verify/{summary.whiteCoat.credentialId}
                      </Link>
                    </p>
                  </div>

                  <BadgeExportBar
                    credential={summary.whiteCoat}
                    qrDataUrl={whiteCoatQrDataUrl}
                  />
                </>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 space-y-2">
                  <p className="font-bold">
                    Complete all 5 level badges ({summary.earnedLevelBadgesCount}{" "}
                    / 5 earned) to unlock your final Digital White Coat crest,
                    A4 PDF certificate, and QR verification link.
                  </p>
                  <Button asChild size="sm">
                    <Link href="/hospital">Continue in 3D Digital Hospital</Link>
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Five Levels Progression & Individual Badges Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--brand-maroon)]" />
            <h2 className="text-xl font-extrabold text-[var(--brand-slate)]">
              Five-Level Progression &amp; AI Skills Badges
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {summary.levels.map((lvl) => {
              const issuedDate = lvl.earnedBadge
                ? new Date(lvl.earnedBadge.issuedAt).toLocaleDateString(
                    "en-IN",
                    { day: "2-digit", month: "short", year: "numeric" }
                  )
                : undefined;

              return (
                <Card
                  key={lvl.levelCode}
                  className="flex flex-col justify-between overflow-hidden border-slate-200"
                >
                  <div
                    className="h-2 w-full"
                    style={{ backgroundColor: lvl.accentHex }}
                  />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white"
                        style={{ backgroundColor: lvl.accentHex }}
                      >
                        {lvl.levelCode} · {lvl.title}
                      </span>
                      {lvl.earnedBadge ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Earned
                        </span>
                      ) : lvl.unlocked ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
                          <Unlock className="h-3.5 w-3.5" />
                          Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <Lock className="h-3.5 w-3.5" />
                          Locked
                        </span>
                      )}
                    </div>
                    <CardTitle className="pt-1 text-base">
                      {lvl.roomName}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-2">
                    <div className="flex justify-center rounded-xl border border-slate-100 bg-slate-50/75 py-3">
                      <BadgeRenderer
                        badgeCode={lvl.badgeSpec.code as LevelBadgeCode}
                        recipientName={
                          lvl.earnedBadge?.recipientName ??
                          summary.profile.fullName
                        }
                        credentialId={lvl.earnedBadge?.credentialId}
                        issuedDate={issuedDate}
                        score={
                          lvl.earnedBadge?.scoreSnapshot ??
                          (lvl.bestScore > 0 ? lvl.bestScore : null)
                        }
                        locked={!lvl.earnedBadge}
                        className="w-40"
                      />
                    </div>

                    <div className="space-y-1 text-xs text-slate-600">
                      <p>
                        <strong>Stations Completed:</strong>{" "}
                        {lvl.completedChallengesCount} / 10
                      </p>
                      <p>
                        <strong>Best Score:</strong> {lvl.bestScore} / 100 ·{" "}
                        <strong>Safety Gate:</strong>{" "}
                        {lvl.safetyPassed ? "Passed" : "Pending"}
                      </p>
                    </div>

                    {lvl.earnedBadge ? (
                      <BadgeExportBar credential={lvl.earnedBadge} />
                    ) : lvl.unlocked ? (
                      <Button asChild size="sm" className="w-full">
                        <Link href="/hospital">
                          Play {lvl.levelCode} Stations
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="w-full"
                      >
                        <Link href={`/checkout?level=${lvl.levelCode}`}>
                          Unlock {lvl.levelCode}
                        </Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
