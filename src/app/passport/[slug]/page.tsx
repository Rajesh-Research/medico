import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, CheckCircle2, ExternalLink, Lock, ShieldCheck } from "lucide-react";
import { generateQrDataUrl } from "@/lib/badges/qr";
import type { LevelBadgeCode } from "@/lib/badges/specs";
import { getCredentialRepository } from "@/lib/credentials/store";
import { BadgeRenderer } from "@/components/badges/BadgeRenderer";
import { WhiteCoatCrest } from "@/components/badges/WhiteCoatCrest";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Skills Passport Verification",
  description:
    "Public Digital Skills Passport profile displaying verified AI literacy badges and AI-Ready Medico 2030 credentials.",
};

export default async function PublicPassportSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lookup = await getCredentialRepository().getPublicPassportBySlug(slug);

  if (lookup.status === "not_found") {
    notFound();
  }

  if (lookup.status === "private") {
    return (
      <section className="bg-[var(--brand-grey)]/55 py-16">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <Card
            data-testid="passport-private-notice"
            className="border-2 border-slate-200 text-center"
          >
            <CardContent className="space-y-4 p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                <Lock className="h-6 w-6" />
              </div>
              <Badge variant="outline">Privacy Protected</Badge>
              <h1 className="text-xl font-extrabold text-[var(--brand-slate)]">
                This Digital Skills Passport is Private
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                The owner of this AVEERANEX Digital Skills Passport has set
                visibility to <strong>Private</strong>. Individual credential IDs
                can still be checked via direct QR verification links when
                shared.
              </p>
              <div className="pt-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/">Return Home</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  const whiteCoatQr = lookup.whiteCoat
    ? await generateQrDataUrl(lookup.whiteCoat.verifyUrl)
    : undefined;
  const earnedLevelCodes = lookup.credentials
    .filter((c) => c.levelCode !== null)
    .map((c) => c.levelCode!);

  return (
    <section className="bg-[var(--brand-grey)]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="maroonSoft" className="gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Digital Skills Passport
            </Badge>
            <Badge variant="outline" className="capitalize">
              {lookup.profile.passportVisibility}
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-[var(--brand-slate)] sm:text-3xl">
            {lookup.profile.fullName}
          </h1>
          <p className="text-sm text-slate-600">
            {lookup.profile.institutionName || "AVEERANEX Learner"}
            {lookup.profile.studyYear ? ` · ${lookup.profile.studyYear}` : ""}
            {lookup.profile.city || lookup.profile.state
              ? ` · ${[lookup.profile.city, lookup.profile.state].filter(Boolean).join(", ")}`
              : ""}
          </p>
        </div>

        {lookup.whiteCoat ? (
          <Card className="overflow-hidden border-2 border-[var(--brand-maroon)]/25">
            <div className="h-2.5 w-full bg-[var(--brand-maroon)]" />
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Award className="h-5 w-5 text-[var(--brand-maroon)]" />
                AVEERANEX AI-Ready Medico 2030 Crest
              </CardTitle>
            </CardHeader>
            <CardContent className="grid items-center gap-6 lg:grid-cols-12">
              <div className="flex justify-center lg:col-span-5">
                <WhiteCoatCrest
                  recipientName={lookup.whiteCoat.recipientName}
                  institutionName={lookup.whiteCoat.institutionName}
                  credentialId={lookup.whiteCoat.credentialId}
                  issuedDate={new Date(
                    lookup.whiteCoat.issuedAt
                  ).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                  averageScore={lookup.whiteCoat.scoreSnapshot}
                  qrDataUrl={whiteCoatQr}
                  earnedLevelCodes={earnedLevelCodes}
                  className="w-full max-w-[350px]"
                />
              </div>
              <div className="space-y-3 lg:col-span-7">
                <p className="text-sm text-slate-600">
                  Credential ID:{" "}
                  <code className="font-mono font-bold text-[var(--brand-maroon)]">
                    {lookup.whiteCoat.credentialId}
                  </code>
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {lookup.whiteCoat.assessedOutcomes.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Button asChild size="sm">
                  <Link
                    href={`/verify/${encodeURIComponent(lookup.whiteCoat.credentialId)}`}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Inspect Official Verification Record
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lookup.credentials.map((cred) => (
            <Card key={cred.credentialId} className="border-slate-200">
              <CardContent className="flex flex-col items-center gap-3 p-5 text-center">
                <BadgeRenderer
                  badgeCode={cred.badgeCode as LevelBadgeCode}
                  recipientName={cred.recipientName}
                  credentialId={cred.credentialId}
                  issuedDate={new Date(cred.issuedAt).toLocaleDateString(
                    "en-IN",
                    { day: "2-digit", month: "short", year: "numeric" }
                  )}
                  score={cred.scoreSnapshot}
                  className="w-44"
                />
                <p className="text-sm font-bold text-[var(--brand-slate)]">
                  {cred.levelCode}: {cred.badgeTitle}
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={`/verify/${encodeURIComponent(cred.credentialId)}`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Verify ({cred.credentialId})
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
