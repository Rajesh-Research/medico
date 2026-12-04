import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { COMPANY_INFO } from "@/data/catalog";
import { getCanonicalAppUrl } from "@/lib/app-url";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getCanonicalAppUrl()),
  title: {
    default: `${COMPANY_INFO.productName} | ${COMPANY_INFO.taglines.primary}`,
    template: `%s | ${COMPANY_INFO.productName}`,
  },
  description: `${COMPANY_INFO.taglines.supporting} ${COMPANY_INFO.taglines.futureReadiness}`,
  openGraph: {
    type: "website",
    siteName: COMPANY_INFO.productName,
    title: `${COMPANY_INFO.productName} | ${COMPANY_INFO.taglines.primary}`,
    description: `${COMPANY_INFO.taglines.supporting} ${COMPANY_INFO.taglines.futureReadiness}`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${inter.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-white text-[var(--brand-slate)] antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
