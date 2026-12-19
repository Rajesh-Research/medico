import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import {
  formatInrFromPaise,
  FULL_PACKAGE_CATALOG,
  LEVELS_CATALOG,
} from "@/data/catalog";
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
              <span className="text-xs font-semibold text-[#9FA3A6]">
                One-time unlocks &bull; Incl. 18% GST
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#474B4F] bg-[#1B1E21] text-xs font-bold tracking-wide text-[#9FA3A6] uppercase">
                    <th className="px-6 py-3.5">Level &amp; Room</th>
                    <th className="px-5 py-3.5 text-right">Price</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#34383C]">
                  {LEVELS_CATALOG.map((level) => (
                    <tr
                      key={level.code}
                      className="transition-colors duration-150 hover:bg-[#31363B]/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                            style={{ backgroundColor: level.accentHex }}
                          >
                            {level.code}
                          </span>
                          <div>
                            <p className="font-bold text-[#FFFFFF]">
                              {level.title}
                            </p>
                            <p className="text-xs text-[#D4D7D9]">
                              {level.roomName}, 10 stations
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right text-base font-bold text-[#FFFFFF]">
                        {level.price.formattedTotal}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button size="sm" asChild>
                          <Link href={`/checkout?level=${level.code}`}>
                            Unlock {level.code}
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#1B1E21] font-bold text-[#FFFFFF]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#61892F] text-[10px] font-bold text-white">
                          ALL
                        </span>
                        <div>
                          <p className="font-bold text-[#FFFFFF]">
                            {FULL_PACKAGE_CATALOG.title}
                          </p>
                          <p className="text-xs font-normal text-[#D4D7D9]">
                            {FULL_PACKAGE_CATALOG.roomName} &middot; One-time
                            payment
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right text-base font-bold text-[#86C232]">
                      {formatInrFromPaise(
                        FULL_PACKAGE_CATALOG.price.totalPaise
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button size="sm" asChild>
                        <Link href="/checkout?level=ALL">
                          Unlock Entire Package
                        </Link>
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </section>
    </div>
  );
}
