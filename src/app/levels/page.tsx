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
    "Explore all five Digital Hospital rooms, 50 practice stations, badge crests, and AVEERANEX AI-Ready Medico 2030.",
};

export default function LevelsPage() {
  return (
    <div className="bg-[#222629] text-[#FFFFFF]">
      <section className="border-b border-[#474B4F] bg-[#1E2225] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">Five Hospital Rooms</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-5xl">
            Explore the Five Levels
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#D4D7D9] sm:text-lg">
            {COMPANY_INFO.taglines.supporting} Choose a level below to view its
            room, station topics, learning skills, and badge crest.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <LevelsExplorer />

        {/* Final AI-Ready Medico 2030 Culmination Card */}
        <Card className="overflow-hidden border-[#61892F] bg-gradient-to-r from-[#26321D] via-[#2A2E32] to-[#262B2E]">
          <CardContent className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#86C232] uppercase">
                <Award className="h-4 w-4" />
                Final Milestone &bull; Pearl White &amp; Maroon Crest
              </div>
              <h2 className="text-2xl font-bold text-[#FFFFFF]">
                Earn Your AVEERANEX AI-Ready Medico 2030 Crest
              </h2>
              <p className="text-sm leading-relaxed text-[#D4D7D9]">
                Earn all five level badges (L1 AI Aware, L2 AI Communicator, L3 AI
                Verifier, L4 AI Guardian, and L5 Responsible AI Integrator) to unlock
                your AI-Ready Medico 2030 crest with QR verification and downloadable A4 PDF,
                SVG, and PNG exports.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-[#E6E9EB]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#86C232]" />
                  50 Total Stations
                </span>
                <span>80/100 Pass Score</span>
                <span>5 Safety Checks</span>
              </div>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-4">
              <Button size="lg" asChild>
                <Link href="/hospital">Enter 3D Digital Hospital</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/how-it-works">How It Works</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <NonClinicalNotice includeSyntheticNotice />
      </section>
    </div>
  );
}
