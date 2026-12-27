import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import {
  formatInrFromPaise,
  FULL_PACKAGE_CATALOG,
  LEVELS_CATALOG,
} from "@/data/catalog";
import {
  PROMPT_COURSE_ALL_PACKAGE,
  PROMPT_COURSE_LEVELS,
  PROMPT_COURSE_META,
} from "@/data/courses/prompt-engineering";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Pay-per-level or full 5-level package INR pricing for AVEERANEX AI-Ready Medico 2030 with zero subscriptions.",
};

export default function PricingPage() {
  return (
    <div className="bg-[#222629] text-[#FFFFFF]">
      <section className="border-b border-[#474B4F] bg-[#1E2225] py-14 sm:py-16">
        <div className="mx-auto max-w-5xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">Pay-Per-Level INR Pricing</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-5xl">
            Simple, One-Time Level Unlocks
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#D4D7D9] sm:text-lg">
            No subscriptions or auto-renewals. Unlock each level once in INR via
            Razorpay as you progress.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <Card className="overflow-hidden border-[#474B4F] bg-[#2A2E32]">
          <CardHeader className="border-b border-[#34383C] bg-[#262A2E]">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <CardTitle className="flex items-center gap-2 text-lg text-[#FFFFFF] sm:text-xl">
                <CreditCard className="h-5 w-5 text-[#86C232]" />
                Level Pricing
              </CardTitle>
              <span className="text-xs font-semibold text-[#D4D7D9]">
                One-time unlocks &bull; Incl. 18% GST
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Desktop header row */}
            <div className="hidden grid-cols-[1fr_110px_210px] items-center gap-4 border-b border-[#474B4F] bg-[#1B1E21] px-6 py-3.5 text-xs font-bold tracking-wide text-[#B6BCC2] uppercase sm:grid">
              <span>Level &amp; Room</span>
              <span className="text-right">Price</span>
              <span className="text-right">Action</span>
            </div>

            <div className="divide-y divide-[#34383C]">
              {LEVELS_CATALOG.map((level) => (
                <div
                  key={level.code}
                  className="flex flex-col gap-3 px-4 py-4 transition-colors duration-150 hover:bg-[#31363B]/70 sm:grid sm:grid-cols-[1fr_110px_210px] sm:items-center sm:gap-4 sm:px-6"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: level.accentHex }}
                    >
                      {level.code}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-[#FFFFFF]">{level.title}</p>
                      <p className="text-xs text-[#D4D7D9]">
                        {level.roomName}, 10 stations
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:contents">
                    <span className="text-lg font-bold text-[#FFFFFF] sm:text-right sm:text-base">
                      {level.price.formattedTotal}
                    </span>
                    <div className="sm:flex sm:justify-end">
                      <Button size="sm" asChild className="w-auto">
                        <Link href={`/checkout?level=${level.code}`}>
                          Unlock {level.code}
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex flex-col gap-3 bg-[#1B1E21] px-4 py-5 font-bold text-[#FFFFFF] sm:grid sm:grid-cols-[1fr_110px_210px] sm:items-center sm:gap-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#61892F] text-[10px] font-bold text-white">
                    ALL
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-[#FFFFFF]">
                      {FULL_PACKAGE_CATALOG.title}
                    </p>
                    <p className="text-xs font-normal text-[#D4D7D9]">
                      {FULL_PACKAGE_CATALOG.roomName} &middot; One-time payment
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:contents">
                  <span className="text-lg font-bold text-[#86C232] sm:text-right sm:text-base">
                    {formatInrFromPaise(FULL_PACKAGE_CATALOG.price.totalPaise)}
                  </span>
                  <div className="sm:flex sm:justify-end">
                    <Button size="sm" asChild className="w-auto">
                      <Link href="/checkout?level=ALL">
                        Unlock Entire Package
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-[#61892F]/70 bg-[#2A2E32]">
          <CardHeader className="border-b border-[#34383C] bg-[#262A2E]">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <CardTitle className="flex items-center gap-2 text-lg text-[#FFFFFF] sm:text-xl">
                <CreditCard className="h-5 w-5 text-[#86C232]" />
                {PROMPT_COURSE_META.title} Pricing
              </CardTitle>
              <span className="text-xs font-semibold text-[#D4D7D9]">
                One-time unlocks &bull; Incl. 18% GST
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="hidden grid-cols-[1fr_130px_220px] items-center gap-4 border-b border-[#474B4F] bg-[#1B1E21] px-6 py-3.5 text-xs font-bold tracking-wide text-[#B6BCC2] uppercase sm:grid">
              <span>Course Level</span>
              <span className="text-right">Price</span>
              <span className="text-right">Action</span>
            </div>

            <div className="divide-y divide-[#34383C]">
              {PROMPT_COURSE_LEVELS.map((lvl) => (
                <div
                  key={lvl.code}
                  className="flex flex-col gap-3 px-4 py-4 transition-colors duration-150 hover:bg-[#31363B]/70 sm:grid sm:grid-cols-[1fr_130px_220px] sm:items-center sm:gap-4 sm:px-6"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: lvl.accentHex }}
                    >
                      {lvl.code}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-[#FFFFFF]">{lvl.title}</p>
                      <p className="text-xs text-[#D4D7D9]">
                        {lvl.caseCount} cases &middot; {lvl.labCount} labs
                        {lvl.freeModuleNumbers.length > 0
                          ? " · Mod 1 Free"
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:contents">
                    <span className="text-base font-bold text-[#FFFFFF] sm:text-right">
                      {lvl.priceLabel}
                    </span>
                    <div className="sm:flex sm:justify-end">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/courses/prompt-engineering/${lvl.slug}`}>
                          Open {lvl.code}
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex flex-col gap-3 bg-[#1B1E21] px-4 py-5 font-bold text-[#FFFFFF] sm:grid sm:grid-cols-[1fr_130px_220px] sm:items-center sm:gap-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#61892F] text-[10px] font-bold text-white">
                    ALL
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-[#FFFFFF]">
                      {PROMPT_COURSE_ALL_PACKAGE.title}
                    </p>
                    <p className="text-xs font-normal text-[#A3DA54]">
                      Save ₹{PROMPT_COURSE_ALL_PACKAGE.savingsRupees} vs ₹
                      {PROMPT_COURSE_ALL_PACKAGE.individualSumRupees} separate
                      &middot; All 4 levels &amp; PDFs
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:contents">
                  <span className="text-lg font-bold text-[#BEF264] sm:text-right">
                    ₹{PROMPT_COURSE_ALL_PACKAGE.priceRupees}
                  </span>
                  <div className="sm:flex sm:justify-end">
                    <Button size="sm" asChild>
                      <Link href="/courses/prompt-engineering#levels">
                        Unlock Entire Course (₹
                        {PROMPT_COURSE_ALL_PACKAGE.priceRupees})
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </section>
    </div>
  );
}
