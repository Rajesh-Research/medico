import { NextResponse } from "next/server";
import { renderCertificatePdfBuffer } from "@/lib/badges/pdf-certificate";
import { generateQrDataUrl } from "@/lib/badges/qr";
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
        message: "PDF export is disabled for revoked credentials.",
      },
      { status: 403 }
    );
  }

  const qrDataUrl = await generateQrDataUrl(credential.verifyUrl);
  const pdfBuffer = await renderCertificatePdfBuffer({
    credential,
    qrDataUrl,
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="AVEERANEX-${credential.credentialId}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
