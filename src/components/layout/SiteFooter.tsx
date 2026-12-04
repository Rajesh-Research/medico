import Link from "next/link";
import { COMPANY_INFO, NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import { BrandMark } from "@/components/layout/BrandMark";

const PROGRAM_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About AVEERANEX" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/hospital", label: "3D Digital Hospital" },
  { href: "/levels", label: "Explore Five Levels" },
  { href: "/pricing", label: "Pricing & GST" },
  { href: "/payments", label: "Payment History" },
  { href: "/faq", label: "FAQ" },
] as const;

const ACCOUNT_AND_LEGAL_LINKS = [
  { href: "/dashboard", label: "Student Dashboard" },
  { href: "/passport", label: "Digital Skills Passport" },
  { href: "/admin", label: "Admin Console" },
  { href: "/register", label: "Student Registration" },
  { href: "/login", label: "Student Sign In" },
  { href: "/account", label: "Student Profile" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/contact", label: "Contact Support" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-800 bg-[var(--brand-slate)] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark className="h-10 w-10" />
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-rose-200 uppercase">
                  {COMPANY_INFO.legalName}
                </p>
                <p className="text-lg font-extrabold text-white">
                  {COMPANY_INFO.productName}
                </p>
              </div>
            </div>
            <p className="text-sm font-medium text-rose-100">
              {COMPANY_INFO.taglines.supporting}
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              {COMPANY_INFO.taglines.futureReadiness}
            </p>
          </div>

          {/* Program Sitemap */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Program
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PROGRAM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account & Legal Sitemap */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Account, Legal &amp; Support
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
              {ACCOUNT_AND_LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={
                      item.href === "/account" || item.href === "/admin"
                        ? false
                        : undefined
                    }
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Non-clinical Disclaimer Banner */}
        <div className="mt-10 rounded-xl border border-slate-700 bg-slate-900/70 p-4 text-xs leading-relaxed text-slate-300">
          <p className="font-semibold text-white">
            Non-Clinical Educational Scope &amp; Synthetic Data Policy
          </p>
          <p className="mt-1">{NON_CLINICAL_DISCLAIMER}</p>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_INFO.legalName}. All rights
            reserved.
          </p>
          <p>
            Deterministic Knowledge-Base Architecture &middot; Zero Runtime LLMs
            &middot; Individual Progression Only
          </p>
        </div>
      </div>
    </footer>
  );
}
