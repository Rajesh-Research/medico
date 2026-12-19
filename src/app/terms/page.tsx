import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY_INFO, NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service for ${COMPANY_INFO.productName} by ${COMPANY_INFO.legalName}.`,
};

export default function TermsPage() {
  return (
    <article className="bg-white py-14">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <header className="space-y-3 border-b border-slate-200 pb-6">
          <Badge variant="maroonSoft">Legal Agreement</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-4xl">
            Terms of Service
          </h1>
          <p className="text-sm text-slate-500">
            Last Updated: November 24, 2026 &middot; {COMPANY_INFO.legalName}
          </p>
        </header>

        <NonClinicalNotice includeSyntheticNotice />

        <div className="space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              1. Educational Scope &amp; Non-Clinical Disclaimer
            </h2>
            <p>{NON_CLINICAL_DISCLAIMER}</p>
            <p>
              Earned badges and the AI-Ready Medico 2030 crest must never be represented
              as clinical authorization, diagnostic permission, or medical
              licensure. Misrepresentation of any credential is grounds for
              immediate revocation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              2. Eligibility &amp; Individual Accounts
            </h2>
            <p>
              Accounts are issued to individual learners for personal
              educational progression. Account sharing, automated scraping of
              knowledge-base scenarios, or attempts to bypass server-side
              grading rubrics are strictly prohibited.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              3. Pay-Per-Level INR Pricing &amp; GST
            </h2>
            <p>
              Level unlocks are priced in Indian Rupees (INR) on a one-time,
              pay-per-level basis (L1 ₹12, L2 ₹61, L3 ₹123, L4 ₹371, L5 ₹990, or
              All-5 Package ₹1,555, inclusive of 18% itemized GST). Access is
              granted after server-side Razorpay
              signature verification. Refunds are governed by our{" "}
              <Link
                href="/refund-policy"
                className="font-semibold text-[var(--brand-maroon)] underline"
              >
                Refund Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              4. Intellectual Property &amp; Credential Revocation
            </h2>
            <p>
              All 3D hospital architecture, AIVA deterministic scripts,
              knowledge-base scenarios, geometric badge crests, and software are
              the intellectual property of {COMPANY_INFO.legalName}. AVEERANEX
              reserves the right to revoke issued badges in cases of verified
              academic dishonesty, chargeback fraud, or credential
              misrepresentation, with status reflected publicly at{" "}
              <code>/verify/[credentialId]</code>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              5. Governing Law
            </h2>
            <p>
              These Terms are governed by the laws of India. Questions regarding
              these Terms may be submitted through our{" "}
              <Link
                href="/contact"
                className="font-semibold text-[var(--brand-maroon)] underline"
              >
                Support Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
