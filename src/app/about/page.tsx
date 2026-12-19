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
  title: "About AVEERANEX AI-Ready Medico 2030",
  description: `Learn about ${COMPANY_INFO.legalName}, our Healthcare 2030 vision, guided learning design, and strict non-clinical scope.`,
};

export default function AboutPage() {
  return (
    <div className="bg-[#222629] text-[#FFFFFF]">
      <section className="border-b border-[#474B4F] bg-[#1E2225] py-14 sm:py-16">
        <div className="mx-auto max-w-5xl space-y-5 px-4 sm:px-6 lg:px-8">
          <Badge variant="maroonSoft">{COMPANY_INFO.legalName}</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-5xl">
            Doctors in the Age of AI
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-[#D4D7D9]">
            {COMPANY_INFO.taglines.futureReadiness} AVEERANEX AI-Ready Medico 2030
            gives MBBS and Postgraduate (PG) learners a practical space to build
            AI literacy, verification habits, and privacy awareness before
            graduation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#61892F] bg-[#26321D] text-[#86C232]">
                <Compass className="h-5 w-5" />
              </div>
              <CardTitle>Our Educational Mission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-[#D4D7D9]">
              <p>
                Future doctors will work beside triage systems, research tools,
                and connected hospital software, yet most courses rarely teach
                medicos how AI tools fail or leak data.
              </p>
              <p>
                AVEERANEX bridges that gap with five structured rooms that turn
                curiosity into safe, practical habits.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#61892F] bg-[#26321D] text-[#86C232]">
                <Cpu className="h-5 w-5" />
              </div>
              <CardTitle>Rule-Based Design (Zero Live LLMs)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-[#D4D7D9]">
              <p>
                We never put unpredictable generative AI inside assessments.
                AIVA follows fixed, reviewer-approved scenarios and branching
                guidance rules.
              </p>
              <p>
                Every prompt check, fact-check comparison, privacy step, and
                score is transparent and auditable.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#61892F] bg-[#26321D] text-[#86C232]">
                <UserCheck className="h-5 w-5" />
              </div>
              <CardTitle>Individual Progress Only</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-[#D4D7D9]">
              <p>
                We never display college leaderboards or public
                rankings. Building digital judgment is personal growth, not a
                competition.
              </p>
              <p>
                Your Digital Skills Passport stays private by default until you
                choose to share a verification link.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#5E4221] bg-[#251C14] text-[#FCD34D]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <CardTitle>Clear Ethical &amp; Legal Boundaries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-[#D4D7D9]">
              <p>
                All cases, notes, and labs use synthetic practice examples only.
                Real patient records are never requested or stored.
              </p>
              <p>
                We evaluate AI literacy and digital responsibility, never
                medical competence, diagnosis, or clinical licensing.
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
