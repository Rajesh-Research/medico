import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  Unlock,
} from "lucide-react";
import { resolveCurrentAdminActor } from "@/lib/admin/auth";
import { isAssignedAdminRole, isSuperAdminRole } from "@/lib/admin/rbac";
import { isSuperadminGateUnlocked } from "@/lib/admin/security";
import { getAdminRepository } from "@/lib/admin/store";
import { generateQrDataUrl } from "@/lib/badges/qr";
import type { LevelBadgeCode } from "@/lib/badges/specs";
import { getCredentialRepository } from "@/lib/credentials/store";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";
import { BadgeExportBar } from "@/components/badges/BadgeExportBar";
import { BadgeRenderer } from "@/components/badges/BadgeRenderer";
import { MedallionShowcase } from "@/components/badges/MedallionShowcase";
import { WhiteCoatCrest } from "@/components/badges/WhiteCoatCrest";
import { SuperAdminDashboardPanel } from "@/components/dashboard/SuperAdminDashboardPanel";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { PassportPrivacyControls } from "@/components/passport/PassportPrivacyControls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard & Credentials",
  description:
    "View your individual five-level AI literacy progression, interactive 3D metallic medallions, SVG/PNG/PDF exports, AI-Ready Medico 2030 crest, and Digital Skills Passport.",
};

export default async function DashboardPage() {
  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    redirect("/login?next=/dashboard");
  }

  const summary = await getCredentialRepository().getDashboardSummary(
    actor.userId
  );
  const adminActor = await resolveCurrentAdminActor();
  const isSuperAdmin = Boolean(adminActor && isSuperAdminRole(adminActor.role));
  const isAssignedAdmin = Boolean(
    adminActor && isAssignedAdminRole(adminActor.role)
  );
  const superAdminSnapshot =
    isSuperAdmin && adminActor
      ? await getAdminRepository().getConsoleSnapshot(adminActor)
      : null;
  const superAdminGateUnlocked =
    isSuperAdmin && adminActor
      ? await isSuperadminGateUnlocked(adminActor)
      : false;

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
    <section className="bg-[#222629] py-10 text-[#FFFFFF] sm:py-12">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Individual Learner Header */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#474B4F] bg-[#2A2E32] p-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft">Individual Learning Journey</Badge>
              {isAssignedAdmin ? (
                <Badge
                  variant="outline"
                  className="border-amber-400/60 bg-[#2E2616] text-amber-200"
                >
                  Admin · All 5 Levels Unlocked
                </Badge>
              ) : null}
              <Badge variant="outline">
                Passport:{" "}
                <span className="ml-1 font-semibold text-[#86C232] capitalize">
                  {summary.profile.passportVisibility}
                </span>
              </Badge>
              {summary.profile.isSandbox ? (
                <Badge
                  variant="outline"
                  className="border-[#5E4221] bg-[#251C14] text-[#FCD34D]"
                >
                  Sandbox Portfolio Active
                </Badge>
              ) : null}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
              {summary.profile.fullName}
            </h1>
            <p className="text-sm text-[#D4D7D9]">
              {summary.profile.institutionName || "AVEERANEX Medical Learner"},{" "}
              {summary.profile.studyYear}. Private progression with zero
              rankings or leaderboards.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {isSuperAdmin ? (
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin">
                  <ShieldCheck className="h-4 w-4 text-[#86C232]" />
                  Super Admin
                </Link>
              </Button>
            ) : null}
            <Button asChild size="sm">
              <Link href="/hospital">
                Enter 3D Hospital
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="#passport">Digital Skills Passport</Link>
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
              <p className="text-xs font-bold uppercase tracking-wide text-[#9FA3A6]">
                Levels Unlocked
              </p>
              <p className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                {summary.unlockedLevelsCount} / 5
              </p>
              <p className="mt-1 text-xs text-[#D4D7D9]">
                One-time room access
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-[#9FA3A6]">
                Levels Mastered
              </p>
              <p className="mt-1 text-2xl font-bold text-[#86C232]">
                {summary.masteredLevelsCount} / 5
              </p>
              <p className="mt-1 text-xs text-[#D4D7D9]">
                80/100 score + safety pass
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-[#9FA3A6]">
                AI Skills Badges
              </p>
              <p className="mt-1 text-2xl font-bold text-[#86C232]">
                {summary.earnedLevelBadgesCount} / 5
              </p>
              <p className="mt-1 text-xs text-[#D4D7D9]">
                SVG, 2x PNG &amp; A4 PDF exports
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-[#9FA3A6]">
                AI-Ready Medico 2030
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-lg font-bold text-[#FFFFFF]">
                {summary.whiteCoat ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-[#86C232]" />
                    Issued
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 text-[#86C232]" />
                    {summary.earnedLevelBadgesCount}/5 Earned
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-[#D4D7D9]">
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

        {/* Final AI-Ready Medico 2030 Crest Section */}
        <Card className="overflow-hidden border-[#61892F] bg-[#2A2E32]">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#61892F] via-[#86C232] to-[#61892F]" />
          <CardHeader className="border-b border-[#34383C] pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge variant="maroonSoft" className="gap-1">
                  <Award className="h-3.5 w-3.5" />
                  Final Capstone Credential
                </Badge>
                <CardTitle className="mt-1.5 text-xl text-[#FFFFFF]">
                  AVEERANEX AI-Ready Medico 2030 Crest &amp; Certificate
                </CardTitle>
              </div>
              {summary.whiteCoat ? (
                <Badge
                  variant="outline"
                  className="border-[#61892F] bg-[#26321D] text-[#86C232]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  QR Verified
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
              <p className="text-sm leading-relaxed text-[#D4D7D9]">
                Your Pearl White and Maroon AI-Ready Medico 2030 crest brings all
                five AI Skills Badges together: awareness, prompting, fact-checking,
                privacy, and human oversight.
              </p>

              {summary.whiteCoat ? (
                <>
                  <div className="space-y-1.5 rounded-xl border border-[#474B4F] bg-[#1B1E21] p-4 text-xs text-[#D4D7D9]">
                    <p>
                      <strong className="text-[#FFFFFF]">Credential ID:</strong>{" "}
                      <code className="font-mono font-bold text-[#86C232]">
                        {summary.whiteCoat.credentialId}
                      </code>
                    </p>
                    <p>
                      <strong className="text-[#FFFFFF]">
                        Average Score Across L1 to L5:
                      </strong>{" "}
                      {summary.whiteCoat.scoreSnapshot ?? 100}%
                    </p>
                    <p>
                      <strong className="text-[#FFFFFF]">
                        Public Verify Link:
                      </strong>{" "}
                      <Link
                        href={`/verify/${encodeURIComponent(summary.whiteCoat.credentialId)}`}
                        className="font-semibold text-[#86C232] underline"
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
                <div className="space-y-2 rounded-xl border border-[#474B4F] bg-[#1B1E21] p-4 text-xs text-[#D4D7D9]">
                  <p className="font-semibold text-[#FFFFFF]">
                    Complete all 5 level badges ({summary.earnedLevelBadgesCount}{" "}
                    / 5 earned) to unlock your AI-Ready Medico 2030 crest, A4 PDF
                    certificate, and QR link.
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
            <Sparkles className="h-5 w-5 text-[#86C232]" />
            <h2 className="text-xl font-bold text-[#FFFFFF]">
              Five-Level Progress &amp; AI Skills Badges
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
                  className="flex flex-col justify-between overflow-hidden border-[#474B4F] bg-[#2A2E32]"
                >
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: lvl.accentHex }}
                  />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                        style={{ backgroundColor: lvl.accentHex }}
                      >
                        {lvl.levelCode}: {lvl.title}
                      </span>
                      {lvl.earnedBadge ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#86C232]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Earned
                        </span>
                      ) : lvl.unlocked ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#86C232]">
                          <Unlock className="h-3.5 w-3.5" />
                          Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#86C232]">
                          <Lock className="h-3.5 w-3.5" />
                          Locked
                        </span>
                      )}
                    </div>
                    <CardTitle className="pt-1 text-base text-[#FFFFFF]">
                      {lvl.roomName}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-2">
                    <div className="flex justify-center rounded-xl border border-[#474B4F] bg-[#1B1E21] py-3">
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

                    <div className="space-y-1 text-xs text-[#D4D7D9]">
                      <p>
                        <strong className="text-[#FFFFFF]">
                          Stations Completed:
                        </strong>{" "}
                        {lvl.completedChallengesCount} / 10
                      </p>
                      <p>
                        <strong className="text-[#FFFFFF]">Best Score:</strong>{" "}
                        {lvl.bestScore} / 100,{" "}
                        <strong className="text-[#FFFFFF]">
                          Safety Check:
                        </strong>{" "}
                        {lvl.safetyPassed ? "Passed" : "Pending"}
                      </p>
                    </div>

                    {lvl.earnedBadge ? (
                      <div className="space-y-2">
                        <BadgeExportBar credential={lvl.earnedBadge} />
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="w-full"
                        >
                          <a
                            href={`/api/resources/${lvl.levelCode}/pdf`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <FileText className="h-3.5 w-3.5 text-[#86C232]" />
                            {lvl.levelCode} Study Material (PDF)
                          </a>
                        </Button>
                      </div>
                    ) : lvl.unlocked ? (
                      <div className="space-y-2">
                        <Button asChild size="sm" className="w-full">
                          <Link href="/hospital">
                            Play {lvl.levelCode} Stations
                          </Link>
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="w-full"
                        >
                          <a
                            href={`/api/resources/${lvl.levelCode}/pdf`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <FileText className="h-3.5 w-3.5 text-[#86C232]" />
                            {lvl.levelCode} Study Material (PDF)
                          </a>
                        </Button>
                      </div>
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

        {/* Super Admin Registered Candidates, Payments & Role Control Panel */}
        {superAdminSnapshot && adminActor ? (
          <SuperAdminDashboardPanel
            initialCandidates={superAdminSnapshot.students}
            initialSuccessfulPayments={superAdminSnapshot.transactions.filter(
              (t) => t.orderStatus === "paid"
            )}
            actorEmail={adminActor.email}
            actorUserId={adminActor.userId}
            initiallyGateUnlocked={superAdminGateUnlocked}
          />
        ) : null}

        {/* Digital Skills Passport & Privacy Controls (Integrated at End of Dashboard) */}
        <Card
          id="passport"
          data-testid="dashboard-passport-section"
          className="scroll-mt-24 border-[#474B4F] bg-[#2A2E32]"
        >
          <CardHeader className="border-b border-[#34383C] pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="maroonSoft">Private By Default</Badge>
                  <Badge variant="outline" className="gap-1 capitalize">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#86C232]" />
                    Current: {summary.profile.passportVisibility}
                  </Badge>
                </div>
                <CardTitle className="mt-2 text-xl text-[#FFFFFF]">
                  Digital Skills Passport &amp; Privacy Controls
                </CardTitle>
                <p className="mt-1 text-sm text-[#D4D7D9]">
                  Choose whether others can view your earned AI badges and
                  AI-Ready Medico 2030 link. Your email, phone, address, and
                  payment history always stay private.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <PassportPrivacyControls
              initialVisibility={summary.profile.passportVisibility}
              initialSlug={summary.profile.passportSlug}
            />
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
