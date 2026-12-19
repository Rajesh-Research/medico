import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  SearchX,
  ShieldCheck,
} from "lucide-react";
import { generateQrDataUrl } from "@/lib/badges/qr";
import type { LevelBadgeCode } from "@/lib/badges/specs";
import { getCredentialRepository } from "@/lib/credentials/store";
import { BadgeRenderer } from "@/components/badges/BadgeRenderer";
import { WhiteCoatCrest } from "@/components/badges/WhiteCoatCrest";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Credential Verification",
  description:
    "Official AVEERANEX AI-Ready Medico 2030 QR credential verification portal.",
};

export default async function VerifyCredentialPage({
  params,
}: {
  params: Promise<{ credentialId: string }>;
}) {
  const { credentialId } = await params;
  const decodedId = decodeURIComponent(credentialId).trim();
  const verification =
    await getCredentialRepository().verifyCredentialPublic(decodedId);

  const verifiedAtStr = new Date(verification.verifiedAt).toLocaleString(
    "en-IN",
    { dateStyle: "medium", timeStyle: "short" }
  );

  if (verification.result === "not_found" || !verification.credential) {
    return (
      <section className="bg-[var(--brand-grey)]/55 py-16">
        <div className="mx-auto max-w-2xl space-y-6 px-4 sm:px-6">
          <Card
            data-testid="verify-not-found-banner"
            className="border-2 border-slate-200 text-center"
          >
            <CardContent className="space-y-4 p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <SearchX className="h-6 w-6" />
              </div>
              <Badge variant="outline">Verification Result: Not Found</Badge>
              <h1 className="text-2xl font-extrabold text-[var(--brand-slate)]">
                Credential Not Found
              </h1>
              <p className="text-sm text-slate-600">
                No credential matching{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-bold">
                  {decodedId}
                </code>{" "}
                exists in the AVEERANEX AI-Ready Medico 2030 registry. Checked at{" "}
                {verifiedAtStr}.
              </p>
              <div className="pt-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/">Return Home</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <NonClinicalNotice />
        </div>
      </section>
    );
  }

  const cred = verification.credential;
  const issuedDateStr = new Date(cred.issuedAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (verification.result === "revoked") {
    return (
      <section className="bg-[var(--brand-grey)]/55 py-14">
        <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6">
          <Alert
            variant="destructive"
            data-testid="verify-revoked-banner"
            className="border-2 border-rose-300 bg-rose-50"
          >
            <AlertTriangle className="h-5 w-5" />
            <AlertTitle className="text-base font-extrabold">
              Credential Revoked — Not Currently Active
            </AlertTitle>
            <AlertDescription className="mt-1 space-y-1">
              <p>
                Credential{" "}
                <code className="font-mono font-bold">{cred.credentialId}</code>{" "}
                ({cred.badgeTitle}) was revoked
                {cred.revokedAt
                  ? ` on ${new Date(cred.revokedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`
                  : ""}
                .
              </p>
              {cred.revocationReason ? (
                <p>
                  <strong>Audit Reason:</strong> {cred.revocationReason}
                </p>
              ) : null}
            </AlertDescription>
          </Alert>

          <Card>
            <CardContent className="space-y-3 p-6 text-sm text-slate-600">
              <p>
                <strong>Recipient Snapshot:</strong> {cred.recipientName}
              </p>
              <p>
                <strong>Originally Issued:</strong> {issuedDateStr}
              </p>
              <p>
                <strong>Verification Audit Timestamp:</strong> {verifiedAtStr}
              </p>
            </CardContent>
          </Card>

          <NonClinicalNotice />
        </div>
      </section>
    );
  }

  const qrDataUrl = await generateQrDataUrl(cred.verifyUrl);

  return (
    <section className="bg-[var(--brand-grey)]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
        <Alert
          variant="success"
          data-testid="verify-valid-banner"
          className="border-2 border-emerald-400 bg-emerald-50"
        >
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <AlertTitle className="text-base font-extrabold text-emerald-950">
            Verified Active Credential
          </AlertTitle>
          <AlertDescription className="text-emerald-900">
            Authentic AVEERANEX AI-Ready Medico 2030 credential issued to{" "}
            <strong>{cred.recipientName}</strong>. Verified at {verifiedAtStr}.
          </AlertDescription>
        </Alert>

        <Card className="overflow-hidden border-2 border-slate-200 bg-white">
          <div
            className="h-2.5 w-full"
            style={{ backgroundColor: cred.accentHex }}
          />
          <CardContent className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-5">
              {cred.badgeType === "digital_white_coat" ? (
                <WhiteCoatCrest
                  recipientName={cred.recipientName}
                  institutionName={cred.institutionName}
                  credentialId={cred.credentialId}
                  issuedDate={issuedDateStr}
                  averageScore={cred.scoreSnapshot}
                  qrDataUrl={qrDataUrl}
                  className="w-full max-w-[340px]"
                />
              ) : (
                <BadgeRenderer
                  badgeCode={cred.badgeCode as LevelBadgeCode}
                  recipientName={cred.recipientName}
                  credentialId={cred.credentialId}
                  issuedDate={issuedDateStr}
                  score={cred.scoreSnapshot}
                  className="w-full max-w-[280px]"
                />
              )}
            </div>

            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-1">
                <Badge variant="maroonSoft">AVEERANEX (OPC) PRIVATE LIMITED</Badge>
                <h1 className="pt-1 text-2xl font-extrabold text-[var(--brand-slate)]">
                  {cred.badgeTitle}
                </h1>
                <p className="text-sm text-slate-600">{cred.badgeSubtitle}</p>
              </div>

              <div className="grid gap-3 rounded-xl border border-slate-200 bg-[var(--brand-grey)]/75 p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="font-bold uppercase text-slate-500">Recipient</p>
                  <p className="mt-0.5 text-sm font-bold text-[var(--brand-slate)]">
                    {cred.recipientName}
                  </p>
                  {cred.institutionName ? (
                    <p className="text-slate-600">{cred.institutionName}</p>
                  ) : null}
                </div>
                <div>
                  <p className="font-bold uppercase text-slate-500">
                    Credential Record
                  </p>
                  <p className="mt-0.5 font-mono font-bold text-[var(--brand-maroon)]">
                    {cred.credentialId}
                  </p>
                  <p className="text-slate-600">
                    Issued: {issuedDateStr}
                    {cred.scoreSnapshot !== null
                      ? ` · Score: ${cred.scoreSnapshot}/100`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Assessed AI Literacy Outcomes
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {cred.assessedOutcomes.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-4">
                <div className="rounded-lg border border-slate-200 bg-white p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt={`Verification QR code for ${cred.credentialId}`}
                    width={84}
                    height={84}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={`/api/credentials/${encodeURIComponent(cred.credentialId)}/certificate`}
                      download={`AVEERANEX-${cred.credentialId}.pdf`}
                    >
                      <FileText className="h-4 w-4" />
                      Download Verified A4 PDF
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={`/api/credentials/${encodeURIComponent(cred.credentialId)}/badge.svg`}
                      download={`AVEERANEX-${cred.credentialId}.svg`}
                    >
                      <Download className="h-4 w-4" />
                      Download SVG Crest
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
