"use client";

import * as React from "react";
import Link from "next/link";
import { Download, ExternalLink, FileText, Image as ImageIcon } from "lucide-react";
import { downloadRetinaPngFromSvg } from "@/lib/badges/export-client";
import type { LevelBadgeCode } from "@/lib/badges/specs";
import {
  buildLevelBadgeSvgString,
  buildWhiteCoatSvgString,
} from "@/lib/badges/svg-generator";
import type { CredentialIssuanceRecord } from "@/lib/credentials/types";
import { Button } from "@/components/ui/button";

export interface BadgeExportBarProps {
  credential: CredentialIssuanceRecord;
  qrDataUrl?: string;
}

export function BadgeExportBar({
  credential,
  qrDataUrl,
}: BadgeExportBarProps) {
  const [pngStatus, setPngStatus] = React.useState<string | null>(null);
  const [exportError, setExportError] = React.useState<string | null>(null);
  const [isExportingPng, setIsExportingPng] = React.useState(false);

  const issuedDate = new Date(credential.issuedAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const handleDownloadPng = async () => {
    setIsExportingPng(true);
    setExportError(null);
    try {
      const isWhiteCoat = credential.badgeCode === "DIGITAL_WHITE_COAT";
      const svgMarkup = isWhiteCoat
        ? buildWhiteCoatSvgString({
            recipientName: credential.recipientName,
            institutionName: credential.institutionName,
            credentialId: credential.credentialId,
            issuedDate,
            averageScore: credential.scoreSnapshot,
            qrDataUrl,
          })
        : buildLevelBadgeSvgString({
            badgeCode: credential.badgeCode as LevelBadgeCode,
            recipientName: credential.recipientName,
            credentialId: credential.credentialId,
            issuedDate,
            score: credential.scoreSnapshot,
            locked: false,
          });

      const res = await downloadRetinaPngFromSvg({
        svgMarkup,
        width: isWhiteCoat ? 640 : 400,
        height: isWhiteCoat ? 760 : 460,
        scale: 2,
        background: isWhiteCoat ? "#FFFFFF" : null,
        filename: `AVEERANEX-${credential.credentialId}-2x.png`,
      });
      setPngStatus(`2x PNG exported (${res.widthPx}×${res.heightPx})`);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : "Failed to export 2x PNG."
      );
    } finally {
      setIsExportingPng(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <a
            href={`/api/credentials/${encodeURIComponent(credential.credentialId)}/badge.svg`}
            download={`AVEERANEX-${credential.credentialId}.svg`}
          >
            <Download className="h-3.5 w-3.5" />
            Download SVG
          </a>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isExportingPng}
          onClick={handleDownloadPng}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          {isExportingPng ? "Rendering 2x PNG..." : "Download 2x PNG"}
        </Button>

        <Button variant="outline" size="sm" asChild>
          <a
            href={`/api/credentials/${encodeURIComponent(credential.credentialId)}/certificate`}
            download={`AVEERANEX-${credential.credentialId}.pdf`}
          >
            <FileText className="h-3.5 w-3.5" />
            Download A4 PDF
          </a>
        </Button>

        <Button variant="ghost" size="sm" asChild>
          <Link href={`/verify/${encodeURIComponent(credential.credentialId)}`}>
            <ExternalLink className="h-3.5 w-3.5" />
            Verify
          </Link>
        </Button>
      </div>

      {pngStatus ? (
        <p
          data-testid="png-export-status"
          className="text-[11px] font-semibold text-emerald-700"
        >
          {pngStatus}
        </p>
      ) : null}
      {exportError ? (
        <p className="text-[11px] font-semibold text-rose-700">{exportError}</p>
      ) : null}
    </div>
  );
}
