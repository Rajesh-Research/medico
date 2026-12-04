import type { Metadata } from "next";
import { COMPANY_INFO, SYNTHETIC_DATA_NOTICE } from "@/data/catalog";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${COMPANY_INFO.productName} operated by ${COMPANY_INFO.legalName}.`,
};

export default function PrivacyPage() {
  return (
    <article className="bg-white py-14">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <header className="space-y-3 border-b border-slate-200 pb-6">
          <Badge variant="maroonSoft">Privacy &amp; Data Protection</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-500">
            Effective Date: November 24, 2026 &middot; Data Fiduciary:{" "}
            {COMPANY_INFO.legalName}
          </p>
        </header>

        <NonClinicalNotice includeSyntheticNotice />

        <div className="space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              1. Synthetic Data Only — Zero Patient Records
            </h2>
            <p>{SYNTHETIC_DATA_NOTICE}</p>
            <p>
              AVEERANEX Digital White Coat is an academic AI literacy simulation.
              Students must never submit real patient names, hospital numbers,
              lab reports, scans, or identifiable clinical records into any form,
              station, or support inquiry.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              2. Information We Collect
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Account &amp; Profile Details:</strong> Full name, email
                address, medical college/institution name, stage of study, and
                optional city/state used to personalize your Digital Skills
                Passport and earned badge crests.
              </li>
              <li>
                <strong>Accessibility &amp; Learning Telemetry:</strong>{" "}
                Preferred display mode (High 3D, Battery Saver 3D, or 2D
                Accessible View), station attempts, deterministic rubric scores,
                and safety-gate completion records.
              </li>
              <li>
                <strong>Payment Metadata:</strong> INR transaction identifiers,
                itemized 18% GST totals, and Razorpay verification signatures.
                Card, UPI, and netbanking credentials are entered directly on
                Razorpay and never stored on AVEERANEX servers.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              3. Private-by-Default Digital Skills Passport &amp; No Leaderboards
            </h2>
            <p>
              Every student account defaults to <code>private</code> Digital
              Skills Passport visibility. We do not publish student rankings,
              score comparisons, or college leaderboards. Public verification at{" "}
              <code>/verify/[credentialId]</code> exposes only the credential
              status, recipient name snapshot, institution snapshot, badge
              title, issue date, and mandatory non-clinical disclaimer when a
              unique credential ID is queried.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              4. Row-Level Security &amp; Zero Runtime LLM Data Sharing
            </h2>
            <p>
              All student data is stored in Supabase PostgreSQL protected by
              Row-Level Security (RLS) policies isolating each student&apos;s
              profile, assessment responses, orders, and badge records. Because
              the platform runs zero runtime LLMs, student inputs are never sent
              to external generative AI APIs.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-bold text-[var(--brand-slate)]">
              5. Your Rights &amp; Contact
            </h2>
            <p>
              You may review or update your profile and passport visibility
              anytime from your account dashboard, or request correction or
              account deletion by emailing{" "}
              <a
                href={`mailto:${COMPANY_INFO.privacyEmail}`}
                className="font-semibold text-[var(--brand-maroon)] underline"
              >
                {COMPANY_INFO.privacyEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
