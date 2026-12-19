import type { Metadata } from "next";
import { COMPANY_INFO } from "@/data/catalog";
import { getCanonicalAppUrl } from "@/lib/app-url";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getCanonicalAppUrl()),
  title: {
    default: `${COMPANY_INFO.productName} | ${COMPANY_INFO.taglines.caption}`,
    template: `%s | ${COMPANY_INFO.productName}`,
  },
  description: `${COMPANY_INFO.taglines.caption}. ${COMPANY_INFO.taglines.futureReadiness}`,
  openGraph: {
    type: "website",
    siteName: COMPANY_INFO.productName,
    title: `${COMPANY_INFO.productName} | ${COMPANY_INFO.taglines.caption}`,
    description: `${COMPANY_INFO.taglines.caption}. ${COMPANY_INFO.taglines.futureReadiness}`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="obsidian-site flex min-h-screen flex-col bg-[#222629] text-[#FFFFFF] antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
