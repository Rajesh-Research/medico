import Link from "next/link";
import { COMPANY_INFO, NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import { AveeranexLogo } from "@/components/layout/AveeranexLogo";

const PROGRAM_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About AVEERANEX" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/hospital", label: "3D Digital Hospital" },
  { href: "/courses/prompt-engineering", label: "Courses: Prompt Engineering" },
  { href: "/levels", label: "Explore Five Levels" },
  { href: "/pricing", label: "Pricing" },
  { href: "/payments", label: "Payment History" },
  { href: "/faq", label: "FAQ" },
] as const;

const ACCOUNT_AND_LEGAL_LINKS = [
  { href: "/dashboard", label: "Dashboard & Passport" },
  { href: "/admin", label: "Admin Console" },
  { href: "/register", label: "Create Account" },
  { href: "/login", label: "Sign In" },
  { href: "/account", label: "Account Profile" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/contact", label: "Contact Support" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-[#474B4F]/70 bg-[#181B1E] text-[#FFFFFF]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-5">
            <AveeranexLogo variant="dark" className="h-10 w-auto" />
            <div>
              <p className="text-sm font-bold text-[#FFFFFF]">
                {COMPANY_INFO.productName}
              </p>
              <p className="text-xs font-medium text-[#86C232]">
                {COMPANY_INFO.taglines.caption}
              </p>
              <p className="mt-0.5 text-xs text-[#9FA3A6]">
                {COMPANY_INFO.legalName}
              </p>
            </div>
            <p className="text-sm font-semibold text-[#86C232]">
              {COMPANY_INFO.taglines.supporting}
            </p>
            <p className="text-sm leading-relaxed text-[#D4D7D9]">
              {COMPANY_INFO.taglines.futureReadiness}
            </p>
          </div>

          {/* Program Sitemap */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-bold tracking-wider text-[#86C232] uppercase">
              Program
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PROGRAM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#D4D7D9] transition-colors hover:text-[#FFFFFF]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account & Legal Sitemap */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-bold tracking-wider text-[#86C232] uppercase">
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
                    className="text-[#D4D7D9] transition-colors hover:text-[#FFFFFF]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Non-clinical Disclaimer Banner */}
        <div className="mt-10 rounded-xl border border-[#474B4F]/80 bg-[#222629] p-4 text-xs leading-relaxed text-[#D4D7D9]">
          <p className="font-semibold text-[#FFFFFF]">
            Educational Scope &amp; Synthetic Data Policy
          </p>
          <p className="mt-1 text-[#D4D7D9]">{NON_CLINICAL_DISCLAIMER}</p>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#34383C] pt-6 text-xs text-[#9FA3A6] sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_INFO.legalName}. All rights
            reserved.
          </p>
          <p>
            Rule-based simulation platform with private, individual progress.
          </p>
        </div>
      </div>
    </footer>
  );
}
