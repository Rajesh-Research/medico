import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, CreditCard, Info, ShieldCheck } from "lucide-react";
import {
  formatInrFromPaise,
  LEVELS_CATALOG,
} from "@/data/catalog";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Pricing & Itemized 18% GST",
  description:
    "Pay-per-level INR pricing for AVEERANEX Digital White Coat (₹9 to ₹799) with transparent 18% GST calculation and zero recurring subscriptions.",
};

const INCLUDED_WITH_EVERY_LEVEL = [
  "10 deterministic scenario stations in 3D Hospital + 2D Accessible View",
  "Deterministic AIVA co-intern state-machine dialogue and guidance",
  "Server-side scoring against reviewer-approved rubrics",
  "Parametric SVG & Retina PNG badge crest + QR verification upon passing",
] as const;

export default function PricingPage() {
  const aggregateBasePaise = LEVELS_CATALOG.reduce(
    (sum, item) => sum + item.price.basePaise,
    0
  );
  const aggregateGstPaise = LEVELS_CATALOG.reduce(
    (sum, item) => sum + item.price.gstPaise,
    0
  );
  const aggregateTotalPaise = LEVELS_CATALOG.reduce(
    (sum, item) => sum + item.price.totalPaise,
    0
  );

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-[var(--brand-grey)]/60 py-14 sm:py-18">
        <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">Pay-Per-Level INR Pricing</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-5xl">
            Simple, One-Time Level Unlocks
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
            No subscriptions. No auto-renewals. Unlock each level individually in
            INR via Razorpay as you advance, with transparent 18% GST itemized
            before checkout.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Level Cards */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {LEVELS_CATALOG.map((level) => (
            <Card
              key={level.code}
              className="flex flex-col overflow-hidden border-slate-200"
            >
              <div
                className="h-2 w-full"
                style={{ backgroundColor: level.accentHex }}
              />
              <CardHeader className="pb-3">
                <span
                  className="w-fit rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                  style={{ backgroundColor: level.accentHex }}
                >
                  {level.code}
                </span>
                <CardTitle className="pt-2 text-lg">{level.title}</CardTitle>
                <p className="text-xs text-slate-500">{level.roomName}</p>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-3xl font-extrabold text-[var(--brand-slate)]">
                    {level.price.formattedBase}
                  </p>
                  <p className="text-xs text-slate-600">
                    + 18% GST ({level.price.formattedGst})
                  </p>
                  <p className="text-sm font-bold text-[var(--brand-maroon)]">
                    Total: {level.price.formattedTotal}
                  </p>
                </div>
                <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <p>10 interactive stations</p>
                  <p>Pass rule: &ge;80/100 + safety</p>
                </div>
                <Button size="sm" asChild className="w-full">
                  <Link href={`/checkout?level=${level.code}`}>
                    Unlock {level.code} ({level.price.formattedTotal})
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Itemized GST Table */}
        <Card className="overflow-hidden border-slate-200">
          <CardHeader className="border-b border-slate-100 bg-[var(--brand-grey)]/50">
            <CardTitle className="flex items-center gap-2 text-xl">
              <CreditCard className="h-5 w-5 text-[var(--brand-maroon)]" />
              Itemized INR &amp; 18% GST Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
                    <th className="px-6 py-3.5">Level</th>
                    <th className="px-6 py-3.5">Hospital Wing</th>
                    <th className="px-6 py-3.5 text-right">Base Price (INR)</th>
                    <th className="px-6 py-3.5 text-right">GST (18%)</th>
                    <th className="px-6 py-3.5 text-right">Total Payable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {LEVELS_CATALOG.map((level) => (
                    <tr key={level.code} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-bold text-[var(--brand-slate)]">
                        {level.code}: {level.title}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {level.roomName}
                      </td>
                      <td className="px-6 py-4 text-right font-medium">
                        {level.price.formattedBase}
                      </td>
                      <td className="px-6 py-4 text-right text-slate-600">
                        {level.price.formattedGst}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-[var(--brand-slate)]">
                        {level.price.formattedTotal}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[var(--brand-grey)] font-bold text-[var(--brand-slate)]">
                    <td className="px-6 py-4" colSpan={2}>
                      All 5 Levels (Individual Pay-As-You-Advance Sum)
                    </td>
                    <td className="px-6 py-4 text-right">
                      {formatInrFromPaise(aggregateBasePaise)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {formatInrFromPaise(aggregateGstPaise)}
                    </td>
                    <td className="px-6 py-4 text-right text-[var(--brand-maroon)]">
                      {formatInrFromPaise(aggregateTotalPaise)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Included & Policy Notes */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="h-5 w-5 text-teal-600" />
                Included in Every Unlocked Level
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-slate-600">
                {INCLUDED_WITH_EVERY_LEVEL.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Info className="h-5 w-5 text-[var(--brand-maroon)]" />
                Billing, Bundle &amp; Refund Clarity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-slate-600">
              <p>
                Payments are processed securely in INR via Razorpay with
                server-side order creation and HMAC-SHA256 verification. We do
                not offer recurring subscriptions, and multi-level bundles stay
                disabled unless explicitly enabled by an administrator.
              </p>
              <p>
                Need help with duplicate charges or GST invoices? Review your{" "}
                <Link
                  href="/payments"
                  className="font-semibold text-[var(--brand-maroon)] underline"
                >
                  Payment History &amp; GST Receipts
                </Link>
                , read our{" "}
                <Link
                  href="/refund-policy"
                  className="font-semibold text-[var(--brand-maroon)] underline"
                >
                  Refund Policy
                </Link>
                , or{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-[var(--brand-maroon)] underline"
                >
                  contact support
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </div>

        <NonClinicalNotice />
      </section>
    </div>
  );
}
