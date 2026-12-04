import type { Metadata } from "next";
import Link from "next/link";
import { Award, ShieldCheck } from "lucide-react";
import { COMPANY_INFO } from "@/data/catalog";
import { LevelsExplorer } from "@/components/marketing/LevelsExplorer";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Explore Five Levels",
  description:
    "Explore all five Digital Hospital wings, 50 deterministic stations, level colors, emblem geometry, and the AVEERANEX Digital White Coat.",
};

export default function LevelsPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-[var(--brand-grey)]/60 py-14 sm:py-18">
        <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">Five-Wing Digital Hospital</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-5xl">
            Explore the Five Levels
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {COMPANY_INFO.taglines.supporting} Select each level below to
            inspect its hospital room, station themes, deterministic assessment
            engine, badge crest geometry, and transparent INR unlock fee.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <LevelsExplorer />

        {/* Final Digital White Coat Culmination Card */}
        <Card className="overflow-hidden border-2 border-[var(--brand-maroon)] bg-[var(--brand-maroon-soft)]/50">
          <CardContent className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--brand-maroon)] uppercase">
                <Award className="h-4 w-4" />
                Final Milestone &middot; Pearl White &amp; Maroon Lapel Crest
              </div>
              <h2 className="text-2xl font-extrabold text-[var(--brand-slate)]">
                Unlock Your AVEERANEX Digital White Coat
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                Once you earn all five individual crests (L1 AI Aware, L2 AI
                Communicator, L3 AI Verifier, L4 AI Guardian, and L5 Responsible
                AI Integrator), the orbital ring completes around your Digital
                White Coat credential—complete with a QR verification link,
                SVG/PNG downloads, A4 PDF certificate, and non-clinical scope
                statement.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[var(--brand-maroon)]" />
                  50 Total Stations
                </span>
                <span>&ge;80/100 Per Level</span>
                <span>5 Mandatory Safety Passes</span>
              </div>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-4">
              <Button size="lg" asChild>
                <Link href="/hospital">Enter 3D Digital Hospital</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/pricing">Compare Level Pricing</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <NonClinicalNotice includeSyntheticNotice />
      </section>
    </div>
  );
}
