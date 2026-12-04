import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  Building2,
  CheckCircle2,
  Cpu,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { COMPANY_INFO, LEVELS_CATALOG } from "@/data/catalog";
import { MotionSection } from "@/components/marketing/MotionSection";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: `${COMPANY_INFO.productName} | ${COMPANY_INFO.taglines.primary}`,
  description: `${COMPANY_INFO.taglines.campaign} ${COMPANY_INFO.taglines.supporting} ${COMPANY_INFO.taglines.futureReadiness}`,
};

const CORE_PILLARS = [
  {
    icon: Bot,
    title: "Deterministic AIVA Co-Intern",
    description:
      "Zero runtime LLMs. AIVA is a deterministic state machine powered strictly by pre-authored, reviewer-approved dialogue and branching rules.",
    accent: "text-[var(--brand-maroon)] bg-[var(--brand-maroon-soft)]",
  },
  {
    icon: Cpu,
    title: "50 Interactive Hospital Stations",
    description:
      "Five distinct wings with 10 deterministic stations each—accessible in High 3D, Battery Saver 3D, or full-parity 2D Accessible View.",
    accent: "text-blue-700 bg-blue-50",
  },
  {
    icon: LockKeyhole,
    title: "100% Synthetic Data Only",
    description:
      "Every scenario uses strictly synthetic educational briefs. Real patient records are never requested, accepted, or stored.",
    accent: "text-amber-700 bg-amber-50",
  },
  {
    icon: UserCheck,
    title: "Individual Mastery (No Rankings)",
    description:
      "Zero college leaderboards or public student rankings. Your Digital Skills Passport stays private by default until you share a verification link.",
    accent: "text-teal-700 bg-teal-50",
  },
] as const;

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Register & Enter the Lobby",
    description:
      "Create your private student account and unlock Level 1 (AI Aware) for just ₹9 + 18% GST—no recurring subscription required.",
  },
  {
    step: "02",
    title: "Master 10 Stations per Wing",
    description:
      "Use Node Inspect, Prompt Builder, Evidence Match, Privacy Gate, and Triage Router terminals with deterministic AIVA guidance. Score >=80/100 and pass the mandatory safety check.",
  },
  {
    step: "03",
    title: "Earn Badges & Your Digital White Coat",
    description:
      "Collect all five geometric skill crests across Levels 1–5 to unlock your QR-verified AVEERANEX Digital White Coat credential.",
  },
] as const;

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="hospital-grid-bg relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[var(--brand-maroon)]/8 blur-3xl"
          aria-hidden="true"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft" className="px-3.5 py-1 text-xs font-extrabold tracking-wider">
                {COMPANY_INFO.taglines.campaign}
              </Badge>
              <Badge variant="outline" className="text-xs">
                Zero Runtime LLMs &middot; Synthetic Data Only
              </Badge>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-5xl lg:text-6xl">
              {COMPANY_INFO.taglines.primary}
            </h1>

            <p className="text-lg font-semibold text-[var(--brand-maroon)] sm:text-xl">
              {COMPANY_INFO.taglines.supporting}
            </p>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {COMPANY_INFO.taglines.futureReadiness} Step inside an interactive
              five-wing Digital Hospital built by{" "}
              <strong className="font-semibold text-[var(--brand-slate)]">
                {COMPANY_INFO.legalName}
              </strong>{" "}
              to test AI literacy, evidence verification, privacy gating, and
              human-in-the-loop judgment.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/hospital">
                  Enter 3D Hospital
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/register">Begin Level 1 at ₹9</Link>
              </Button>
              <Button size="lg" variant="ghost" asChild>
                <Link href="/levels">Explore Five Levels</Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-6 sm:max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-[var(--brand-slate)]">5</p>
                <p className="text-xs font-medium text-slate-600">
                  Hospital Wings &amp; Badges
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[var(--brand-slate)]">50</p>
                <p className="text-xs font-medium text-slate-600">
                  Deterministic Stations
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[var(--brand-maroon)]">
                  ₹9–₹799
                </p>
                <p className="text-xs font-medium text-slate-600">
                  Pay-Per-Level (+18% GST)
                </p>
              </div>
            </div>
          </div>

          {/* Architectural 5-Wing Digital Hospital Atrium Preview */}
          <div className="lg:col-span-5">
            <Card className="overflow-hidden border-slate-200 shadow-lg">
              <div className="bg-[var(--brand-maroon)] px-6 py-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-rose-200" />
                    <span className="text-xs font-bold tracking-wider uppercase">
                      Digital Hospital Atrium Map
                    </span>
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                    3D + 2D Parity
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-rose-100">
                  Central Lobby &rarr; 5 Specialized Portals &rarr; Digital White Coat
                </p>
              </div>
              <CardContent className="space-y-3 bg-[var(--brand-grey)]/50 p-5">
                {LEVELS_CATALOG.map((level) => (
                  <Link
                    key={level.code}
                    href="/levels"
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition-all hover:border-slate-300 hover:shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                        style={{ backgroundColor: level.accentHex }}
                      >
                        {level.code}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[var(--brand-slate)]">
                          {level.roomName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {level.title} &middot; 10 Stations
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[var(--brand-slate)]">
                      {level.price.formattedBase}
                    </span>
                  </Link>
                ))}

                <div className="rounded-xl border border-[var(--brand-maroon)]/25 bg-[var(--brand-maroon-soft)] px-4 py-3 text-xs text-[var(--brand-slate)]">
                  <div className="flex items-center gap-2 font-bold text-[var(--brand-maroon)]">
                    <Sparkles className="h-4 w-4" />
                    AIVA State-Machine Co-Intern Active
                  </div>
                  <p className="mt-1 text-slate-700">
                    Pre-authored guidance and deterministic alerts across every
                    station—never an unverified generative model.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Architectural Pillars */}
      <section className="bg-[var(--brand-grey)]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionSection className="mx-auto max-w-2xl text-center">
            <Badge variant="maroonSoft">Built for Medical Education Integrity</Badge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-4xl">
              Deterministic Rigor Meets Immersive Design
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every scenario, dialogue node, and scoring rubric is authored by
              humans and audited before publication.
            </p>
          </MotionSection>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} className="h-full border-slate-200">
                  <CardHeader className="pb-3">
                    <div
                      className={`mb-2 inline-flex h-11 w-11 items-center justify-center rounded-xl ${pillar.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">{pillar.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Five Levels Grid */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="outline">Five Progressive Badges</Badge>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-4xl">
                Explore the Five Digital Hospital Wings
              </h2>
            </div>
            <Button variant="outline" asChild>
              <Link href="/levels">
                Detailed Curriculum
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {LEVELS_CATALOG.map((level) => (
              <Card
                key={level.code}
                className="flex flex-col overflow-hidden border-slate-200 transition-shadow hover:shadow-md"
              >
                <div
                  className="h-1.5 w-full"
                  style={{ backgroundColor: level.accentHex }}
                />
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full px-3 py-0.5 text-xs font-bold text-white"
                      style={{ backgroundColor: level.accentHex }}
                    >
                      Level {level.levelNumber} &middot; {level.code}
                    </span>
                    <span className="text-sm font-extrabold text-[var(--brand-slate)]">
                      {level.price.formattedBase}{" "}
                      <span className="text-xs font-medium text-slate-500">
                        + GST
                      </span>
                    </span>
                  </div>
                  <CardTitle className="pt-2 text-xl">{level.title}</CardTitle>
                  <p className="text-xs font-semibold text-slate-500">
                    Wing: {level.roomName}
                  </p>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-4">
                  <p className="text-sm leading-relaxed text-slate-600">
                    {level.description}
                  </p>
                  <div className="rounded-xl bg-[var(--brand-grey)] p-3 text-xs">
                    <span className="font-bold text-[var(--brand-slate)]">
                      Crest Emblem:
                    </span>{" "}
                    <span className="text-slate-600">{level.emblemName}</span>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* 6th Card: Final Digital White Coat */}
            <Card className="flex flex-col justify-between overflow-hidden border-2 border-[var(--brand-maroon)] bg-[var(--brand-maroon-soft)]/50">
              <div className="h-1.5 w-full bg-[var(--brand-maroon)]" />
              <CardHeader>
                <Badge variant="default" className="w-fit">
                  Culmination Credential
                </Badge>
                <CardTitle className="pt-2 text-xl text-[var(--brand-maroon)]">
                  AVEERANEX Digital White Coat
                </CardTitle>
                <p className="text-xs font-semibold text-slate-600">
                  Pearl White &amp; Maroon Lapel Crest
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-slate-700">
                  Complete all five levels (&ge;80/100 and mandatory safety checks)
                  to unite all five orbital emblems around your verifiable
                  Digital White Coat credential and A4 certificate.
                </p>
                <Button asChild className="w-full">
                  <Link href="/register">
                    <Award className="h-4 w-4" />
                    Start Your Journey
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 3-Step Progression Overview */}
      <section className="border-y border-slate-200 bg-[var(--brand-grey)]/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)]">
              How Progression Works
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Clear rules, server-side evaluation, and pay-as-you-advance INR
              unlocks.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {JOURNEY_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-maroon)] text-sm font-extrabold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-[var(--brand-slate)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Pricing Strip */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[var(--brand-slate)] p-8 text-white sm:p-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-rose-200 uppercase">
                  <ShieldCheck className="h-4 w-4" />
                  Transparent INR Pay-Per-Level Pricing
                </span>
                <h2 className="text-2xl font-extrabold sm:text-3xl">
                  Start with Level 1 for ₹9 (+ 18% GST)
                </h2>
                <p className="max-w-2xl text-sm text-slate-300">
                  No subscriptions. Unlock levels individually as you advance:
                  L1 ₹9 &middot; L2 ₹49 &middot; L3 ₹99 &middot; L4 ₹299
                  &middot; L5 ₹799 (plus itemized 18% GST).
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/pricing">View Full GST Table</Link>
                </Button>
                <Button
                  size="lg"
                  className="bg-[var(--brand-maroon)] text-white hover:bg-[var(--brand-maroon-dark)]"
                  asChild
                >
                  <Link href="/register">Create Account</Link>
                </Button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {LEVELS_CATALOG.map((level) => (
                <div
                  key={level.code}
                  className="rounded-xl border border-slate-700 bg-slate-900/70 p-3.5"
                >
                  <p className="text-xs font-bold text-slate-400">
                    {level.code} &middot; {level.title}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-white">
                    {level.price.formattedBase}
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Total {level.price.formattedTotal} incl. GST
                  </p>
                </div>
              ))}
            </div>
          </div>

          <NonClinicalNotice includeSyntheticNotice />

          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              No Clinical Competency Claims
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              No Public Leaderboards
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              Row-Level Data Isolation
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
