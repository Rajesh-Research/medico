"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Box, Loader2, Lock, Pause, Play, ShieldCheck, Sparkles } from "lucide-react";
import {
  BADGE_SPECS,
  LEVEL_BADGE_SPECS,
  type BadgeCode,
  type LevelBadgeCode,
} from "@/lib/badges/specs";
import type { CredentialIssuanceRecord } from "@/lib/credentials/types";
import { BadgeExportBar } from "@/components/badges/BadgeExportBar";
import { BadgeRenderer } from "@/components/badges/BadgeRenderer";
import { WhiteCoatCrest } from "@/components/badges/WhiteCoatCrest";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const MedallionCanvas3D = dynamic(
  () => import("@/components/badges/MedallionCanvas3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-950 text-white">
        <Loader2 className="h-7 w-7 animate-spin text-rose-400" />
        <p className="text-xs font-semibold">Loading 3D Metallic Medallion...</p>
      </div>
    ),
  }
);

interface MedallionShowcaseProps {
  recipientName: string;
  institutionName?: string;
  credentials: CredentialIssuanceRecord[];
  qrDataUrlsByCredentialId?: Record<string, string>;
}

const ORDERED_SELECTOR_CODES: BadgeCode[] = [
  ...LEVEL_BADGE_SPECS.map((s) => s.code),
  "DIGITAL_WHITE_COAT",
];

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

export function MedallionShowcase({
  recipientName,
  institutionName,
  credentials,
  qrDataUrlsByCredentialId = {},
}: MedallionShowcaseProps) {
  const defaultCode: BadgeCode = credentials.some(
    (c) => c.badgeCode === "DIGITAL_WHITE_COAT"
  )
    ? "DIGITAL_WHITE_COAT"
    : "BADGE_L1";

  const [selectedCode, setSelectedCode] =
    React.useState<BadgeCode>(defaultCode);
  const [viewMode, setViewMode] = React.useState<"3d" | "2d">("3d");
  const [webglAvailable, setWebglAvailable] = React.useState(true);
  const [autoSpin, setAutoSpin] = React.useState(true);

  React.useEffect(() => {
    const hasWebgl = detectWebGLSupport();
    setWebglAvailable(hasWebgl);
    if (!hasWebgl) {
      setViewMode("2d");
    }
  }, []);

  const spec = BADGE_SPECS[selectedCode];
  const matchedCredential =
    credentials.find(
      (c) => c.badgeCode === selectedCode && c.status === "active"
    ) ?? null;
  const qrDataUrl = matchedCredential
    ? qrDataUrlsByCredentialId[matchedCredential.credentialId]
    : undefined;

  const earnedLevelCodes = credentials
    .filter((c) => c.badgeType === "level_badge" && c.levelCode)
    .map((c) => c.levelCode!);

  const issuedDate = matchedCredential
    ? new Date(matchedCredential.issuedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : undefined;

  return (
    <Card className="overflow-hidden border-2 border-slate-200">
      <CardHeader className="border-b border-slate-100 bg-[var(--brand-grey)]/60 pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft" className="gap-1">
                <Sparkles className="h-3 w-3" />
                Interactive 3D Metallic Medallion Showcase
              </Badge>
            </div>
            <CardTitle className="mt-1.5 text-lg">
              Spin &amp; Inspect Your Digital Crests
            </CardTitle>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Medallion display mode"
              className="inline-flex rounded-lg border border-slate-200 bg-white p-1"
            >
              <button
                type="button"
                disabled={!webglAvailable}
                aria-pressed={viewMode === "3d"}
                onClick={() => setViewMode("3d")}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  viewMode === "3d"
                    ? "bg-[var(--brand-maroon)] text-white"
                    : "text-slate-600 hover:bg-slate-100 disabled:opacity-45"
                }`}
              >
                <Box className="mr-1 inline h-3.5 w-3.5" />
                3D Metallic
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "2d"}
                onClick={() => setViewMode("2d")}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  viewMode === "2d"
                    ? "bg-[var(--brand-maroon)] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                2D Vector
              </button>
            </div>

            {viewMode === "3d" ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-pressed={autoSpin}
                onClick={() => setAutoSpin((prev) => !prev)}
              >
                {autoSpin ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause Spin
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Auto-Spin
                  </>
                )}
              </Button>
            ) : null}
          </div>
        </div>

        {/* Selector Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ORDERED_SELECTOR_CODES.map((code) => {
            const itemSpec = BADGE_SPECS[code];
            const isSelected = selectedCode === code;
            const isEarned = credentials.some((c) => c.badgeCode === code);
            const label = itemSpec.levelCode
              ? `${itemSpec.levelCode}: ${itemSpec.title}`
              : "AI-Ready Medico 2030";

            return (
              <button
                key={code}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCode(code)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all ${
                  isSelected
                    ? "border-[var(--brand-maroon)] bg-[var(--brand-maroon)] text-white shadow-2xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: itemSpec.accentHex }}
                />
                {label}
                {!isEarned ? <Lock className="h-3 w-3 opacity-60" /> : null}
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="grid gap-6 p-5 lg:grid-cols-12">
        {/* Interactive Canvas / Vector Stage */}
        <div className="lg:col-span-6">
          {viewMode === "3d" && webglAvailable ? (
            <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
              <MedallionCanvas3D
                badgeCode={selectedCode}
                credential={matchedCredential}
                recipientName={recipientName}
                institutionName={institutionName}
                qrDataUrl={qrDataUrl}
                autoSpin={autoSpin}
              />
              <span className="pointer-events-none absolute bottom-2.5 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
                Drag to rotate medallion · Scroll to zoom
              </span>
            </div>
          ) : (
            <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-slate-200 bg-[var(--brand-grey)]/60 p-4">
              {selectedCode === "DIGITAL_WHITE_COAT" ? (
                <WhiteCoatCrest
                  recipientName={matchedCredential?.recipientName ?? recipientName}
                  institutionName={
                    matchedCredential?.institutionName ?? institutionName
                  }
                  credentialId={
                    matchedCredential?.credentialId ?? "EARN ALL 5 BADGES"
                  }
                  issuedDate={issuedDate ?? "PENDING"}
                  averageScore={matchedCredential?.scoreSnapshot ?? null}
                  qrDataUrl={qrDataUrl}
                  earnedLevelCodes={earnedLevelCodes}
                  className="w-full max-w-[300px]"
                />
              ) : (
                <BadgeRenderer
                  badgeCode={selectedCode as LevelBadgeCode}
                  recipientName={matchedCredential?.recipientName ?? recipientName}
                  credentialId={matchedCredential?.credentialId}
                  issuedDate={issuedDate}
                  score={matchedCredential?.scoreSnapshot ?? null}
                  locked={!matchedCredential}
                  className="w-full max-w-[260px]"
                />
              )}
            </div>
          )}
        </div>

        {/* Metadata & Export Controls */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-3 py-0.5 text-xs font-extrabold text-white"
                style={{ backgroundColor: spec.accentHex }}
              >
                {spec.levelCode ?? "CAPSTONE"}
              </span>
              {matchedCredential ? (
                <Badge
                  variant="outline"
                  className="border-emerald-300 bg-emerald-50 text-emerald-900"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Active Credential
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="border-amber-300 bg-amber-50 text-amber-900"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Locked Preview
                </Badge>
              )}
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-[var(--brand-slate)]">
                {spec.title}
              </h3>
              <p className="text-xs font-medium text-slate-500">
                Emblem: {spec.emblemName}
              </p>
            </div>

            {matchedCredential ? (
              <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)]/75 p-3.5 text-xs space-y-1.5">
                <p>
                  <strong>Recipient:</strong> {matchedCredential.recipientName}
                </p>
                <p>
                  <strong>Credential ID:</strong>{" "}
                  <code className="font-mono font-bold text-[var(--brand-maroon)]">
                    {matchedCredential.credentialId}
                  </code>
                </p>
                <p>
                  <strong>Issued:</strong> {issuedDate}
                  {matchedCredential.scoreSnapshot !== null
                    ? ` · Score: ${matchedCredential.scoreSnapshot}/100`
                    : ""}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)]/75 p-3.5 text-xs text-slate-600 space-y-2">
                <p>
                  {selectedCode === "DIGITAL_WHITE_COAT"
                    ? "Earn all five AI Skills Badges (L1–L5) inside the Digital Hospital to mint your personal AVEERANEX AI-Ready Medico 2030 crest."
                    : `Score >=80/100 and pass the mandatory safety gate in ${spec.levelCode} inside /hospital to unlock exports for this crest.`}
                </p>
                <Button size="sm" asChild>
                  <Link href="/hospital">Open 3D Digital Hospital</Link>
                </Button>
              </div>
            )}

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Assessed Outcomes
              </p>
              <ul className="space-y-1 text-xs text-slate-600">
                {spec.assessedOutcomes.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>

          {matchedCredential ? (
            <div className="border-t border-slate-200 pt-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Export &amp; Public Verification
              </p>
              <BadgeExportBar
                credential={matchedCredential}
                qrDataUrl={qrDataUrl}
              />
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
