import QRCode from "qrcode";
import { getCanonicalAppUrl } from "@/lib/app-url";

export function getVerificationUrl(
  credentialId: string,
  baseUrl?: string
): string {
  const origin = (baseUrl ?? getCanonicalAppUrl()).replace(/\/+$/, "");

  return `${origin}/verify/${encodeURIComponent(credentialId)}`;
}

export interface QrVectorMatrix {
  size: number;
  darkCells: Array<{ row: number; col: number }>;
}

export function generateQrMatrix(url: string): QrVectorMatrix {
  const qr = QRCode.create(url, { errorCorrectionLevel: "M" });
  const { size } = qr.modules;
  const darkCells: Array<{ row: number; col: number }> = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (qr.modules.get(row, col)) {
        darkCells.push({ row, col });
      }
    }
  }
  return { size, darkCells };
}

export async function generateQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 220,
    margin: 1,
    errorCorrectionLevel: "M",
    color: {
      dark: "#1E293B",
      light: "#FFFFFF",
    },
  });
}
