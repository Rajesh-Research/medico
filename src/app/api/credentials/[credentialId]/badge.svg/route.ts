import { NextResponse } from "next/server";
import { generateQrDataUrl } from "@/lib/badges/qr";
import type { LevelBadgeCode } from "@/lib/badges/specs";
import {
  buildLevelBadgeSvgString,
  buildWhiteCoatSvgString,
} from "@/lib/badges/svg-generator";
import { getCredentialRepository } from "@/lib/credentials/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ credentialId: string }> }
) {
  const { credentialId } = await params;
  const repo = getCredentialRepository();
  const credential = await repo.getCredentialById(credentialId);

  if (!credential) {
    return NextResponse.json(
      { error: "CREDENTIAL_NOT_FOUND", message: "Credential ID not found." },
      { status: 404 }
    );
  }

  if (credential.status === "revoked") {
    return NextResponse.json(
      {
        error: "CREDENTIAL_REVOKED",
        message: "SVG export is disabled for revoked credentials.",
      },
      { status: 403 }
    );
  }

  const issuedDate = new Date(credential.issuedAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  let svgMarkup: string;
  if (credential.badgeCode === "DIGITAL_WHITE_COAT") {
    const qrDataUrl = await generateQrDataUrl(credential.verifyUrl);
    svgMarkup = buildWhiteCoatSvgString({
      recipientName: credential.recipientName,
      institutionName: credential.institutionName,
      credentialId: credential.credentialId,
      issuedDate,
      averageScore: credential.scoreSnapshot,
      qrDataUrl,
    });
  } else {
    svgMarkup = buildLevelBadgeSvgString({
      badgeCode: credential.badgeCode as LevelBadgeCode,
      recipientName: credential.recipientName,
      credentialId: credential.credentialId,
      issuedDate,
      score: credential.scoreSnapshot,
      locked: false,
    });
  }

  return new NextResponse(svgMarkup, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="AVEERANEX-${credential.credentialId}.svg"`,
      "Cache-Control": "no-store",
    },
  });
}
