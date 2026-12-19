import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY_INFO } from "@/data/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `INR & Razorpay refund eligibility, duplicate payment resolution, and GST invoicing policy for ${COMPANY_INFO.productName}.`,
};

export default function RefundPolicyPage() {
  return (
    <article className="bg-white py-14">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <header className="space-y-3 border-b border-slate-200 pb-6">
          <Badge variant="maroonSoft">INR Billing &amp; Refunds</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-4xl">
            Refund Policy
          </h1>
          <p className="text-sm text-slate-500">
            Last Updated: November 24, 2026 &middot; {COMPANY_INFO.legalName}
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Eligible Refund Scenarios
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm leading-relaxed text-slate-600">
              <p>
                <strong>Duplicate or Failed Charges:</strong> Any duplicate
                Razorpay payment or debited amount where a level failed to
                unlock is refunded 100% including GST.
              </p>
              <p>
                <strong>Unattempted Level Window:</strong> Requests submitted
                within 7 calendar days of purchase for an unlocked level where no
                assessment station has been submitted are eligible for a full
                refund.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Non-Refundable Scenarios
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm leading-relaxed text-slate-600">
              <p>
                Once a learner begins submitting assessment stations within an
                unlocked level or after a level badge credential has been
                issued, the digital unlock fee is generally non-refundable,
                except where mandated by applicable Indian consumer law or
                verified platform outage.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              1. Processing Timelines &amp; Original Payment Method
            </h2>
            <p>
              Approved refunds are initiated via Razorpay back to your original
              UPI ID, bank account, or card within 2 business days of approval
              and typically settle within 5–7 business days depending on your
              issuing bank.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              2. Itemized 18% GST Adjustment
            </h2>
            <p>
              All purchases and refunds are recorded with itemized base price
              plus 18% GST in Indian Rupees (INR). When a full refund is
              approved, both the base amount and corresponding GST amount are
              credited back together.
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border border-slate-200 bg-[var(--brand-grey)] p-6">
            <h2 className="text-lg font-bold text-[var(--brand-slate)]">
              How to Request a Refund
            </h2>
            <p className="text-sm text-slate-600">
              Submit your Razorpay Order ID or payment receipt email via our
              support form under the <strong>Refund Request</strong> category.
              Remember never to attach real patient records.
            </p>
            <Button asChild>
              <Link href="/contact">Submit Refund Inquiry</Link>
            </Button>
          </section>
        </div>
      </div>
    </article>
  );
}
