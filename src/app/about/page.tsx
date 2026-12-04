import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Cpu,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { COMPANY_INFO } from "@/data/catalog";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About AVEERANEX Digital White Coat",
  description: `Learn about ${COMPANY_INFO.legalName}, our Healthcare 2040 vision, deterministic architecture, and strict non-clinical educational boundaries.`,
};

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-[var(--brand-grey)]/60 py-14 sm:py-18">
        <div className="mx-auto max-w-5xl space-y-5 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">{COMPANY_INFO.legalName}</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-5xl">
            Why Should Techies Have All the Fun?
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-slate-600">
            {COMPANY_INFO.taglines.futureReadiness} AVEERANEX Digital White Coat
            gives medical students an interactive, structured environment to build
            practical AI literacy, critical verification habits, and digital
            responsibility before graduation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-maroon-soft)] text-[var(--brand-maroon)]">
                <Compass className="h-5 w-5" />
              </div>
              <CardTitle>Our Educational Mission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-slate-600">
              <p>
                Future doctors will work alongside algorithmic triage tools,
                automated literature summarizers, and connected hospital systems.
                Yet medical curricula rarely teach students how probabilistic AI
                models fail, hallucinate, or leak sensitive data.
              </p>
              <p>
                AVEERANEX bridges that gap through five graduated learning
                wings—transforming passive curiosity into verifiable,
                safety-first digital habits.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Cpu className="h-5 w-5" />
              </div>
              <CardTitle>Zero Runtime LLMs — Deterministic Design</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-slate-600">
              <p>
                We never place an unpredictable generative model inside student
                assessments. AIVA, our co-intern drone, runs purely as a
                deterministic state machine driven by pre-authored,
                reviewer-approved knowledge-base nodes and branching rules.
              </p>
              <p>
                Every prompt check, evidence comparison, privacy gate, and score
                calculation is deterministic and auditable.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <UserCheck className="h-5 w-5" />
              </div>
              <CardTitle>Individual Progression Only</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-slate-600">
              <p>
                We intentionally exclude college leaderboards, public student
                rankings, and competitive scoreboards. Learning responsible AI
                judgment is personal mastery—not a race.
              </p>
              <p>
                Your Digital Skills Passport stays private by default, with full
                student control over verification sharing.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <CardTitle>Strict Ethical &amp; Legal Boundaries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-slate-600">
              <p>
                All cases, labs, and dialogues inside the platform use 100%
                synthetic educational data. We never request or store real
                patient records.
              </p>
              <p>
                We assess AI literacy and digital responsibility—never medical
                competence, clinical diagnosis, or physician licensing.
              </p>
            </CardContent>
          </Card>
        </div>

        <NonClinicalNotice includeSyntheticNotice />

        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href="/levels">
              Explore the Five Levels
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/how-it-works">See How It Works</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
