import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  Layers,
  MonitorSmartphone,
  ServerCog,
  ShieldCheck,
} from "lucide-react";
import { INTERACTION_ENGINES } from "@/data/catalog";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Discover the 3D Digital Hospital + 2D Accessible View, deterministic AIVA co-intern, five interactive engines, and server-side scoring.",
};

export default function HowItWorksPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-[var(--brand-grey)]/60 py-14 sm:py-18">
        <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">Learning Architecture</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-5xl">
            How AVEERANEX Digital White Coat Works
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
            From your first login in the Central Digital Hospital Lobby to your
            verifiable Digital White Coat crest, every step is deterministic,
            accessible, and server-verified.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        {/* 3 Core System Mechanics */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <MonitorSmartphone className="h-6 w-6 text-[var(--brand-maroon)]" />
              <CardTitle className="pt-2">
                3D Hospital + 2D Accessible Parity
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-slate-600">
              Navigate five custom-themed hospital rooms in desktop 3D immersion
              or switch anytime via the HUD toggle to Battery Saver 3D or full
              keyboard/screen-reader 2D Accessible View.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Bot className="h-6 w-6 text-blue-700" />
              <CardTitle className="pt-2">
                Deterministic AIVA State Machine
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-slate-600">
              AIVA guides you at each station with four visual states
              (neutral, hinting, alert, celebrating) driven strictly by
              pre-authored knowledge-base dialogue—zero runtime LLMs.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <ServerCog className="h-6 w-6 text-teal-700" />
              <CardTitle className="pt-2">
                Server-Side Grading &amp; Safety Gate
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-slate-600">
              Answer rubrics never leave the server. Each level has 10 stations
              (10 pts each, 100 total). You need &ge;80/100 and a mandatory safety
              challenge pass to earn that level&apos;s badge.
            </CardContent>
          </Card>
        </div>

        {/* 5 Reusable Deterministic Engines */}
        <div className="space-y-6">
          <div className="space-y-2">
            <Badge variant="outline">50 Challenges &middot; 5 Engines</Badge>
            <h2 className="text-2xl font-extrabold text-[var(--brand-slate)] sm:text-3xl">
              Five Deterministic Interactive Challenge Types
            </h2>
            <p className="max-w-3xl text-sm text-slate-600 sm:text-base">
              All 50 challenges across Levels 1–5 map to five purpose-built,
              transparent interaction engines.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {INTERACTION_ENGINES.map((engine) => (
              <Card key={engine.type} className="border-slate-200">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="maroonSoft">{engine.stationMechanism}</Badge>
                    <Layers className="h-4 w-4 text-slate-400" />
                  </div>
                  <CardTitle className="pt-2 text-lg">{engine.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-600">
                  <p className="leading-relaxed">{engine.summary}</p>
                  <div className="rounded-xl bg-[var(--brand-grey)] p-3 text-xs">
                    <span className="font-bold text-[var(--brand-slate)]">
                      Example Skill:
                    </span>{" "}
                    {engine.exampleSkill}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Earning Credentials */}
        <div className="rounded-3xl border border-slate-200 bg-[var(--brand-grey)]/75 p-6 sm:p-8">
          <div className="grid items-center gap-6 md:grid-cols-12">
            <div className="space-y-3 md:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--brand-maroon)] uppercase">
                <Award className="h-4 w-4" />
                Verifiable Digital Badges &amp; White Coat
              </div>
              <h3 className="text-2xl font-extrabold text-[var(--brand-slate)]">
                Exportable Crests, A4 Certificates &amp; QR Verification
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Every earned level crest and the final AVEERANEX Digital White
                Coat includes a unique credential ID, QR verification endpoint,
                high-resolution SVG/PNG/PDF exports, and explicit non-clinical
                educational scope text.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 md:col-span-4">
              <Button asChild size="lg">
                <Link href="/register">
                  Create Student Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/pricing">
                  <ShieldCheck className="h-4 w-4" />
                  See INR Pricing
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
