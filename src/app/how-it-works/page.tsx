import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  Layers,
  MonitorSmartphone,
  ServerCog,
} from "lucide-react";
import { INTERACTION_ENGINES } from "@/data/catalog";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "See how the 3D Hospital, 2D Accessible View, guided AIVA co-intern, five activity types, and server scoring work.",
};

export default function HowItWorksPage() {
  return (
    <div className="bg-[#222629] text-[#FFFFFF]">
      <section className="border-b border-[#474B4F] bg-[#1E2225] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">How You Learn</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-5xl">
            How AVEERANEX AI-Ready Medico 2030 Works
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#D4D7D9] sm:text-lg">
            Start in the Central Hospital Lobby and earn your AI-Ready Medico 2030 crest
            step by step. Every station is clear, accessible, and fairly scored.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        {/* 3 Core System Mechanics */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <MonitorSmartphone className="h-5 w-5 text-[#86C232]" />
              <CardTitle className="pt-2">
                3D Hospital and 2D Accessible View
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-[#D4D7D9]">
              Explore five rooms in full 3D on desktop, or switch anytime to
              Battery Saver 3D or full-keyboard 2D Accessible View.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Bot className="h-5 w-5 text-[#86C232]" />
              <CardTitle className="pt-2">
                Guided AIVA Co-Intern
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-[#D4D7D9]">
              AIVA helps you at every station with fixed, reviewer-approved tips
              and visual alerts, with zero live AI chatbots.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <ServerCog className="h-5 w-5 text-[#86C232]" />
              <CardTitle className="pt-2">
                Fair Scoring and Safety Checks
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-[#D4D7D9]">
              Each level has 10 stations (10 points each). Score at least 80 out
              of 100 and pass the safety check to earn that badge.
            </CardContent>
          </Card>
        </div>

        {/* 5 Reusable Deterministic Engines */}
        <div className="space-y-6">
          <div className="space-y-2">
            <Badge variant="outline">50 Stations &bull; 5 Activity Types</Badge>
            <h2 className="text-2xl font-bold text-[#FFFFFF] sm:text-3xl">
              Five Hands-On Activity Formats
            </h2>
            <p className="max-w-3xl text-sm text-[#D4D7D9] sm:text-base">
              All 50 challenges across Levels 1 to 5 use five practical,
              easy-to-use station tools.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {INTERACTION_ENGINES.map((engine) => (
              <Card key={engine.type}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="maroonSoft">{engine.stationMechanism}</Badge>
                    <Layers className="h-4 w-4 text-[#9FA3A6]" />
                  </div>
                  <CardTitle className="pt-2 text-lg">{engine.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-[#D4D7D9]">
                  <p className="leading-relaxed">{engine.summary}</p>
                  <div className="rounded-lg border border-[#474B4F] bg-[#1B1E21] p-3 text-xs">
                    <span className="font-semibold text-[#86C232]">
                      Skill Practiced:
                    </span>{" "}
                    {engine.exampleSkill}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Earning Credentials */}
        <div className="rounded-2xl border border-[#61892F] bg-gradient-to-r from-[#26321D] via-[#2A2E32] to-[#262B2E] p-6 sm:p-8">
          <div className="grid items-center gap-6 md:grid-cols-12">
            <div className="space-y-3 md:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#86C232] uppercase">
                <Award className="h-4 w-4" />
                AI-Ready Medico 2030 Badges
              </div>
              <h3 className="text-2xl font-bold text-[#FFFFFF]">
                Downloadable Crests, A4 PDFs &amp; QR Verification
              </h3>
              <p className="text-sm leading-relaxed text-[#D4D7D9]">
                Every earned badge and your final AVEERANEX AI-Ready Medico 2030 crest
                comes with a unique ID, QR verification link, SVG/PNG/PDF exports,
                and a clear non-clinical scope statement.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 md:col-span-4">
              <Button asChild size="lg">
                <Link href="/register">
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/levels">
                  <Layers className="h-4 w-4" />
                  Explore Five Levels
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <NonClinicalNotice includeSyntheticNotice />
      </section>
    </div>
  );
}
