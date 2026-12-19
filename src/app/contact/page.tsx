import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Info, Mail } from "lucide-react";
import { COMPANY_INFO } from "@/data/catalog";
import { ContactForm } from "@/components/marketing/ContactForm";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact Support",
  description: `Contact ${COMPANY_INFO.legalName} for account help, accessibility support, INR invoices, or refund requests.`,
};

export default function ContactPage() {
  return (
    <div className="bg-[#222629] py-12 text-[#FFFFFF] sm:py-16">
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="space-y-3">
          <Badge variant="maroonSoft">Support &amp; Inquiries</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
            Contact AVEERANEX Support
          </h1>
          <p className="max-w-2xl text-base text-[#D4D7D9]">
            Need help with your account, 2D or 3D accessibility modes, or
            INR receipts? Send us a message below.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4 text-[#86C232]" />
                  Organization Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-[#D4D7D9]">
                <p className="font-bold text-[#FFFFFF]">
                  {COMPANY_INFO.legalName}
                </p>
                <p>{COMPANY_INFO.productName}</p>
                <p className="flex items-center gap-2 pt-1">
                  <Mail className="h-4 w-4 text-[#86C232]" />
                  <a
                    href={`mailto:${COMPANY_INFO.supportEmail}`}
                    className="font-semibold text-[#86C232] hover:underline"
                  >
                    {COMPANY_INFO.supportEmail}
                  </a>
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info className="h-4 w-4 text-[#86C232]" />
                  Synthetic Data Reminder
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs leading-relaxed text-[#D4D7D9]">
                Share only order IDs, station codes (such as L1-S01), or browser
                details. Never upload real patient records or personal health data.
              </CardContent>
            </Card>

            <div className="space-y-2 rounded-xl border border-[#474B4F] bg-[#2A2E32] p-5 text-sm text-[#D4D7D9]">
              <p className="font-bold text-[#FFFFFF]">Quick Links</p>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <Link
                    href="/faq"
                    className="font-semibold text-[#86C232] hover:underline"
                  >
                    Frequently Asked Questions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/refund-policy"
                    className="font-semibold text-[#86C232] hover:underline"
                  >
                    INR &amp; Razorpay Refund Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="font-semibold text-[#86C232] hover:underline"
                  >
                    Privacy &amp; Synthetic Data Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card>
              <CardHeader className="border-b border-[#34383C] pb-4">
                <CardTitle>Submit a Support Request</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <ContactForm />
              </CardContent>
            </Card>
          </div>
        </div>

        <NonClinicalNotice />
      </div>
    </div>
  );
}
