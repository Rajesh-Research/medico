import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, GraduationCap, Sparkles } from "lucide-react";
import {
  PROMPT_COURSE_ALL_PACKAGE,
  PROMPT_COURSE_LEVELS,
  PROMPT_COURSE_META,
} from "@/data/courses/prompt-engineering";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Courses | AVEERANEX",
  description:
    "Explore AVEERANEX medical AI courses including Prompt Engineering for Medicos (4 progressive levels, Level 1 free, static standard LLM responses, direct PDF workbooks).",
};

export default function CoursesHubPage() {
  return (
    <section className="min-h-screen bg-[#222629] py-14 text-[#FFFFFF]">
      <div className="mx-auto max-w-[1200px] space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#61892F] bg-[#26321D] px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-[#BEF264] uppercase">
            <GraduationCap className="h-3.5 w-3.5" />
            AVEERANEX Courses
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
            Structured AI Learning Courses
          </h1>
          <p className="max-w-2xl text-sm text-[#D4D7D9] sm:text-base">
            Focused, self-paced courses built with deterministic educational
            examples and downloadable watermarked practice materials.
          </p>
        </div>

        {/* Main Featured Course Card */}
        <div className="overflow-hidden rounded-2xl border border-[#61892F] bg-[#1B1E21]">
          <div
            className="h-1.5 w-full"
            style={{
              background:
                "linear-gradient(90deg, #2563EB 0%, #0D9488 34%, #7C3AED 68%, #D97706 100%)",
            }}
          />
          <div className="space-y-6 p-6 sm:p-8">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#86C232]">
                <Sparkles className="h-4 w-4" />
                {PROMPT_COURSE_META.tagline} {PROMPT_COURSE_META.byline}
              </p>
              <h2 className="text-2xl font-bold text-[#FFFFFF] sm:text-3xl">
                {PROMPT_COURSE_META.title}
              </h2>
              <p className="text-sm text-[#D4D7D9]">
                {PROMPT_COURSE_META.edition}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PROMPT_COURSE_LEVELS.map((lvl) => (
                <Link
                  key={lvl.code}
                  href={`/courses/prompt-engineering/${lvl.slug}`}
                  className="rounded-xl border border-[#474B4F] bg-[#222629] p-4 transition-colors hover:border-[#86C232]"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span
                      className="rounded px-2 py-0.5 text-white"
                      style={{ backgroundColor: lvl.accentHex }}
                    >
                      Level {lvl.levelNumber}
                    </span>
                    <span
                      className={
                        lvl.freeModuleNumbers.length > 0
                          ? "text-[11px] text-[#BEF264]"
                          : "text-white"
                      }
                    >
                      {lvl.priceLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-[#FFFFFF]">
                    {lvl.shortTitle}
                  </p>
                  <p className="mt-1 text-xs text-[#D4D7D9]">
                    {lvl.caseCount} cases &middot; {lvl.labCount} labs
                  </p>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#61892F]/80 bg-[#1B2416] px-4 py-3 text-xs">
              <p className="font-semibold text-[#E6E9EB]">
                <strong className="text-[#BEF264]">
                  {PROMPT_COURSE_ALL_PACKAGE.title}:
                </strong>{" "}
                All 4 levels (PE1 Mod 2 – PE4), 6 modules, 150 cases &amp; PDFs
                — <strong className="text-white">₹{PROMPT_COURSE_ALL_PACKAGE.priceRupees}</strong>{" "}
                <span className="text-[#A3DA54]">
                  (Save ₹{PROMPT_COURSE_ALL_PACKAGE.savingsRupees})
                </span>
              </p>
              <Link
                href="/courses/prompt-engineering#levels"
                className="font-bold text-[#BEF264] hover:underline"
              >
                View Package &rarr;
              </Link>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/courses/prompt-engineering">
                  Open Full Course &amp; Index
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="/courses/prompt-engineering/basics">
                  Start Module 1 Free
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Companion Platform Card */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#474B4F] bg-[#1B1E21] p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-[10px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
              Interactive 3D Assessment Track
            </p>
            <h2 className="text-xl font-bold text-[#FFFFFF]">
              AI-Ready Medico 2030 — Five Digital Hospital Levels
            </h2>
            <p className="text-xs text-[#D4D7D9]">
              50 interactive station assessments across five hospital wings with
              QR-verified crests and 3D / 2D accessibility parity.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/levels">
              Explore Five Levels
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <NonClinicalNotice includeSyntheticNotice />
      </div>
    </section>
  );
}
