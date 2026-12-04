import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Mail, ShieldAlert } from "lucide-react";
import { COMPANY_INFO } from "@/data/catalog";
import { ContactForm } from "@/components/marketing/ContactForm";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact Support",
  description: `Contact ${COMPANY_INFO.legalName} for student support, accessibility assistance, INR billing/GST invoices, refunds, or medical college inquiries.`,
};

export default function ContactPage() {
  return (
    <div className="bg-[var(--brand-grey)]/55 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="space-y-3">
          <Badge variant="maroonSoft">Support &amp; Inquiries</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-4xl">
            Contact AVEERANEX Support
          </h1>
          <p className="max-w-2xl text-base text-slate-600">
            Questions about your student account, 2D/3D accessibility modes,
            Razorpay INR receipts, or institutional orientation? Send us a
            message below.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4 text-[var(--brand-maroon)]" />
                  Organization Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-600">
                <p className="font-bold text-[var(--brand-slate)]">
                  {COMPANY_INFO.legalName}
                </p>
                <p>Product: {COMPANY_INFO.productName}</p>
                <p className="flex items-center gap-2 pt-1">
                  <Mail className="h-4 w-4 text-[var(--brand-maroon)]" />
                  <a
                    href={`mailto:${COMPANY_INFO.supportEmail}`}
                    className="font-semibold text-[var(--brand-maroon)] hover:underline"
                  >
                    {COMPANY_INFO.supportEmail}
                  </a>
                </p>
              </CardContent>
            </Card>

            <Card className="border-amber-200 bg-amber-50/60">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base text-amber-950">
                  <ShieldAlert className="h-4 w-4 text-amber-700" />
                  Synthetic Data Reminder
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs leading-relaxed text-amber-950">
                Please include only order receipts, station codes (e.g., L1-S01),
                or browser details. Never share real patient names, records, or
                diagnostic images.
              </CardContent>
            </Card>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 space-y-2">
              <p className="font-bold text-[var(--brand-slate)]">
                Quick Policy Links
              </p>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <Link
                    href="/faq"
                    className="font-semibold text-[var(--brand-maroon)] hover:underline"
                  >
                    Read Frequently Asked Questions &rarr;
                  </Link>
                </li>
                <li>
                  <Link
                    href="/refund-policy"
                    className="font-semibold text-[var(--brand-maroon)] hover:underline"
                  >
                    Review INR &amp; Razorpay Refund Policy &rarr;
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="font-semibold text-[var(--brand-maroon)] hover:underline"
                  >
                    Read Privacy &amp; Synthetic Data Policy &rarr;
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card className="shadow-md">
              <CardHeader className="border-b border-slate-100 pb-4">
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
