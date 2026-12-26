"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Download,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { COMPANY_INFO, LEVELS_CATALOG } from "@/data/catalog";
import {
  PROMPT_COURSE_LEVELS,
  PROMPT_COURSE_META,
} from "@/data/courses/prompt-engineering/catalog";
import { AveeranexLogo } from "@/components/layout/AveeranexLogo";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Button } from "@/components/ui/button";

const ORBITAL_NODES = [
  { code: "L1", color: "#2563EB", angleDeg: -90 },
  { code: "L2", color: "#0D9488", angleDeg: -18 },
  { code: "L3", color: "#7C3AED", angleDeg: 54 },
  { code: "L4", color: "#D97706", angleDeg: 126 },
  { code: "L5", color: "#BE123C", angleDeg: 198 },
] as const;

const PATHWAY_STEPS = [
  {
    label: "EXPLORE",
    title: "Step inside 5 Digital Hospital rooms",
    description:
      "Start from the Central Atrium and inspect 50 deterministic stations in 3D or 2D Accessible View.",
  },
  {
    label: "PRACTICE",
    title: "Verify claims & protect privacy",
    description:
      "Use error checks, prompt builders, fact-check walls, and privacy gates with guided AIVA feedback.",
  },
  {
    label: "VERIFY",
    title: "Earn badges & AI-Ready Medico 2030",
    description:
      "Score at least 80/100 plus each level safety pass to earn downloadable crests and QR verification.",
  },
] as const;

type FeatureGraphicKind = "hospital" | "levels" | "aiva" | "badges";

interface FeatureCardItem {
  href: string;
  tag: string;
  title: string;
  description: string;
  linkText: string;
  accent: "lime" | "silver";
  graphic: FeatureGraphicKind;
}

const FEATURE_CARDS: readonly FeatureCardItem[] = [
  {
    href: "/hospital",
    tag: "3D & 2D PARITY",
    title: "3D Digital Hospital & 2D View",
    description:
      "Explore five specialized rooms and 50 stations in High 3D, Battery Saver 3D, or full-keyboard 2D Mode.",
    linkText: "Enter 3D Hospital",
    accent: "lime",
    graphic: "hospital",
  },
  {
    href: "/levels",
    tag: "FIVE LEVELS",
    title: "AI Aware to Responsible Integrator",
    description:
      "Master AI mechanics (L1), prompting (L2), fact-checking (L3), privacy (L4), and oversight (L5).",
    linkText: "Explore Five Levels",
    accent: "silver",
    graphic: "levels",
  },
  {
    href: "/how-it-works",
    tag: "GUIDED CO-INTERN",
    title: "Guided AIVA Co-Intern",
    description:
      "Structured educator-authored teaching rules with clear step-by-step feedback and transparent grading.",
    linkText: "See How It Works",
    accent: "lime",
    graphic: "aiva",
  },
  {
    href: "/dashboard",
    tag: "QR CREDENTIALS",
    title: "Badges & Digital Skills Passport",
    description:
      "Export SVG, Retina PNG, and A4 PDF certificates and control who views your Passport links.",
    linkText: "Open Dashboard",
    accent: "silver",
    graphic: "badges",
  },
];

function FeatureWireframeGraphic({
  kind,
  stroke,
}: {
  kind: FeatureGraphicKind;
  stroke: string;
}) {
  switch (kind) {
    case "hospital":
      return (
        <svg viewBox="0 0 180 78" className="h-[74px] w-full" fill="none" aria-hidden="true">
          <path d="M22 64 H158" stroke="#474B4F" strokeWidth="1.2" />
          <rect x="44" y="22" width="38" height="42" rx="2" stroke={stroke} strokeWidth="1.8" />
          <rect x="92" y="14" width="44" height="50" rx="2" stroke={stroke} strokeWidth="1.8" />
          <path d="M63 34 V46 M57 40 H69" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M104 28 H124 M104 38 H124 M104 48 H118" stroke="#D4D7D9" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="146" cy="24" r="6" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case "levels":
      return (
        <svg viewBox="0 0 180 78" className="h-[74px] w-full" fill="none" aria-hidden="true">
          <path d="M24 62 H156" stroke="#474B4F" strokeWidth="1.2" />
          <path d="M30 56 L62 46 L94 34 L126 24 L154 14" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          {[30, 62, 94, 126, 154].map((x, idx) => (
            <circle
              key={x}
              cx={x}
              cy={[56, 46, 34, 24, 14][idx]}
              r="4.5"
              fill="#2A2E32"
              stroke={stroke}
              strokeWidth="1.8"
            />
          ))}
        </svg>
      );
    case "aiva":
      return (
        <svg viewBox="0 0 180 78" className="h-[74px] w-full" fill="none" aria-hidden="true">
          <circle cx="44" cy="39" r="14" stroke={stroke} strokeWidth="1.8" />
          <circle cx="136" cy="24" r="11" stroke={stroke} strokeWidth="1.8" />
          <circle cx="136" cy="56" r="11" stroke={stroke} strokeWidth="1.8" />
          <path d="M58 35 L125 24 M58 43 L125 56" stroke="#D4D7D9" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="44" cy="39" r="4" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case "badges":
      return (
        <svg viewBox="0 0 180 78" className="h-[74px] w-full" fill="none" aria-hidden="true">
          <path
            d="M90 12 L116 21 V40 C116 54 104 63 90 68 C76 63 64 54 64 40 V21 L90 12 Z"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <path d="M81 39 L87 45 L100 32" stroke="#86C232" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="40" cy="39" r="8" stroke="#474B4F" strokeWidth="1.5" />
          <circle cx="140" cy="39" r="8" stroke="#474B4F" strokeWidth="1.5" />
        </svg>
      );
  }
}

export function HomeCoatShowcase() {
  const featuresRef = React.useRef<HTMLElement | null>(null);
  const [highlighted, setHighlighted] = React.useState(false);
  const [selectedLevelCode, setSelectedLevelCode] = React.useState<string>("L1");

  const activeLevel =
    LEVELS_CATALOG.find((lvl) => lvl.code === selectedLevelCode) ??
    LEVELS_CATALOG[0];

  const handleCoatClick = () => {
    setHighlighted(true);
    featuresRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => setHighlighted(false), 1800);
  };

  return (
    <div className="bg-[#222629] text-[#FFFFFF]">
      {/* Asymmetric Editorial 2-Column Hero with Subtle Geometric Mesh */}
      <section className="hospital-grid-bg relative overflow-hidden border-b border-[#474B4F]/70">
        {/* Atmospheric Geometric Constellation Ring (Carbon + Steel + Olive) */}
        <svg
          viewBox="0 0 900 520"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[960px] -translate-x-1/2 -translate-y-1/2 opacity-30"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="450" cy="260" r="210" stroke="#474B4F" strokeWidth="1" strokeDasharray="4 6" />
          <polygon
            points="450,40 640,120 675,320 535,468 320,455 215,285 270,115"
            stroke="#6B6E70"
            strokeWidth="1"
          />
          <polygon
            points="450,90 595,165 615,310 495,418 355,395 275,265 325,140"
            stroke="#61892F"
            strokeWidth="1"
          />
          <path
            d="M450 40 L450 90 M640 120 L595 165 M675 320 L615 310 M535 468 L495 418 M320 455 L355 395 M215 285 L275 265 M270 115 L325 140"
            stroke="#474B4F"
            strokeWidth="0.9"
          />
          {[
            [450, 40],
            [640, 120],
            [675, 320],
            [535, 468],
            [320, 455],
            [215, 285],
            [270, 115],
            [450, 90],
            [595, 165],
            [615, 310],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.5" fill="#86C232" />
          ))}
        </svg>

        <div
          className="hero-ambient-glow pointer-events-none absolute -top-20 right-0 h-[440px] w-[440px] rounded-full"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-[1320px] items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-20">
          {/* Left Editorial Column */}
          <div className="relative z-10 lg:col-span-6">
            <AveeranexLogo variant="dark" className="mb-5 h-10 w-auto sm:h-12" />

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#86C232]" aria-hidden="true" />
                A Product by AVEERANEX
              </span>
            </div>

            <h1 className="mt-5 text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-[#FFFFFF] sm:text-[48px] lg:text-[54px]">
              AI-Ready Medico{" "}
              <span className="text-[#86C232]">2030</span>
            </h1>

            <p className="mt-4 text-base font-bold text-[#86C232] sm:text-lg">
              {COMPANY_INFO.taglines.caption}
            </p>

            <p className="mt-2.5 text-base font-semibold text-[#FFFFFF] sm:text-lg">
              {COMPANY_INFO.taglines.supporting}
            </p>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#D4D7D9] sm:text-base">
              {COMPANY_INFO.taglines.futureReadiness}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Button size="lg" asChild>
                <Link href="/hospital">
                  Enter 3D Hospital
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <button
                type="button"
                onClick={handleCoatClick}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:text-[#86C232]"
              >
                Explore features &amp; levels
                <ArrowDown className="h-4 w-4 text-[#86C232]" />
              </button>
            </div>

            <p className="mt-6 text-xs text-[#D4D7D9]">
              Self-paced &bull; 3D &amp; 2D accessible &bull; Guided AIVA coaching
              &bull; Private progression
            </p>
          </div>

          {/* Right Interactive Studio Card: Animated Clickable Crest */}
          <div className="relative z-10 lg:col-span-6">
            <div className="rounded-xl border border-[#474B4F] bg-[#2A2E32] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#86C232]"
                      aria-hidden="true"
                    />
                    Interactive Showcase
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#FFFFFF]">
                    AI-Ready Medico 2030
                  </h2>
                  <p className="mt-0.5 text-xs text-[#D4D7D9]">
                    Click AI-Ready Medico 2030 to open all features, wings,
                    and curriculum.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCoatClick}
                  className="shrink-0 rounded-lg border border-[#474B4F] bg-[#1B1E21] px-2.5 py-1.5 text-[11px] font-semibold text-[#86C232] transition-colors hover:border-[#86C232]"
                >
                  All features &darr;
                </button>
              </div>

              {/* Recessed Viewport */}
              <div className="relative mt-4 flex flex-col items-center justify-center overflow-hidden rounded-xl border border-[#474B4F]/70 bg-[#1B1E21] px-4 py-6">
                <span
                  className="animate-scan-beam pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[#86C232]/55 to-transparent"
                  aria-hidden="true"
                />

                <button
                  type="button"
                  onClick={handleCoatClick}
                  aria-label="Explore AI-Ready Medico 2030 features and information"
                  data-testid="digital-white-coat-trigger"
                  className="group relative flex h-56 w-56 items-center justify-center rounded-full border border-[#474B4F] bg-[#222629] transition-all duration-200 hover:scale-[1.03] hover:border-[#86C232] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86C232] sm:h-60 sm:w-60"
                >
                  {/* Olive/Lime Ambient Halo */}
                  <span
                    className="animate-coat-halo pointer-events-none absolute inset-3 rounded-full bg-gradient-to-br from-[#86C232]/16 via-[#61892F]/14 to-[#474B4F]/20"
                    aria-hidden="true"
                  />

                  {/* Rotating Orbital Ring of L1-L5 Nodes */}
                  <span
                    className="animate-orbit-slow pointer-events-none absolute inset-3 rounded-full border border-dashed border-[#6B6E70]"
                    aria-hidden="true"
                  >
                    {ORBITAL_NODES.map((node) => {
                      const rad = (node.angleDeg * Math.PI) / 180;
                      const xPct = 50 + Math.cos(rad) * 49;
                      const yPct = 50 + Math.sin(rad) * 49;
                      return (
                        <span
                          key={node.code}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                          style={{ left: `${xPct}%`, top: `${yPct}%` }}
                        >
                          <span
                            className="animate-orbit-reverse flex h-6 w-6 items-center justify-center rounded-full border border-white/80 text-[9px] font-bold text-white"
                            style={{ backgroundColor: node.color }}
                          >
                            {node.code}
                          </span>
                        </span>
                      );
                    })}
                  </span>

                  {/* Floating Precision Digital White Coat SVG */}
                  <span className="animate-coat-float relative z-10 flex items-center justify-center">
                    <svg
                      viewBox="0 0 220 245"
                      className="h-40 w-36 sm:h-44 sm:w-40"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      {/* Tailored Pearl-White Coat Body */}
                      <path
                        d="M72 34 L42 52 L18 118 L40 128 L56 84 L52 212 C52 217 56 220 62 220 H158 C164 220 168 217 168 212 L164 84 L180 128 L202 118 L178 52 L148 34 L132 24 H88 L72 34 Z"
                        fill="#FFFFFF"
                        stroke="#86C232"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                      {/* Collar & V-Neckline */}
                      <path
                        d="M84 26 L110 74 L136 26"
                        fill="#F1F5F9"
                        stroke="#61892F"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                      {/* Left & Right Tailored Olive/Lime Trimmed Lapels */}
                      <path
                        d="M74 36 L108 104 L92 108 L64 62 Z"
                        fill="#ECFCCB"
                        stroke="#61892F"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M146 36 L112 104 L128 108 L156 62 Z"
                        fill="#ECFCCB"
                        stroke="#61892F"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                      {/* Center Seam & Coat Buttons */}
                      <line
                        x1="110"
                        y1="104"
                        x2="110"
                        y2="218"
                        stroke="#9FA3A6"
                        strokeWidth="1.8"
                      />
                      <circle cx="110" cy="126" r="3.2" fill="#61892F" />
                      <circle cx="110" cy="154" r="3.2" fill="#61892F" />
                      <circle cx="110" cy="182" r="3.2" fill="#61892F" />

                      {/* Chest Shield Crest (AVEERANEX Maroon Reserve Accent) */}
                      <path
                        d="M126 106 H154 V126 C154 134 140 139 140 139 C140 139 126 134 126 126 V106 Z"
                        fill="#7A1C24"
                      />
                      <path
                        d="M140 114 V128 M133 121 H147"
                        stroke="#FFFFFF"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />

                      {/* Digital Telemetry Traces */}
                      <path
                        d="M66 156 H86 V190"
                        stroke="#61892F"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="66" cy="156" r="3" fill="#61892F" />
                      <circle cx="86" cy="190" r="3" fill="#86C232" />

                      <path
                        d="M154 166 H134 V196"
                        stroke="#0D8BC2"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="154" cy="166" r="3" fill="#0D8BC2" />
                      <circle cx="134" cy="196" r="3" fill="#86C232" />
                    </svg>
                  </span>
                </button>

                <p className="mt-4 text-[11px] font-semibold text-[#D4D7D9]">
                  Click AI-Ready Medico 2030 to jump to all features
                </p>
              </div>

              {/* Interactive L1-L5 Preview Bar */}
              <div className="mt-4 grid grid-cols-5 gap-1.5" role="tablist" aria-label="Preview hospital levels">
                {LEVELS_CATALOG.map((level) => {
                  const selected = level.code === activeLevel.code;
                  return (
                    <button
                      key={level.code}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setSelectedLevelCode(level.code)}
                      className={`rounded-md border px-2 py-1.5 text-xs font-bold transition-colors ${
                        selected
                          ? "border-[#86C232] bg-[#26321D] text-[#86C232]"
                          : "border-[#474B4F] bg-[#222629] text-[#D4D7D9] hover:border-[#6B6E70] hover:text-[#FFFFFF]"
                      }`}
                    >
                      {level.code}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 border-l-2 border-[#86C232] bg-[#222629] px-3.5 py-2.5 text-xs leading-relaxed text-[#D4D7D9]">
                <strong className="text-[#FFFFFF]">
                  {activeLevel.code} &middot; {activeLevel.roomName}:
                </strong>{" "}
                {activeLevel.description}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleCoatClick}
                  className="font-semibold text-[#86C232] hover:underline"
                >
                  + Open all features &amp; 5 wings &darr;
                </button>
                <Link
                  href="/levels"
                  className="font-semibold text-[#D4D7D9] hover:text-[#FFFFFF]"
                >
                  Full curriculum &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Olive-Glow Highlights Strip */}
      <div className="olive-ribbon-glow border-b border-[#474B4F]/70 py-6">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 rounded-xl border border-[#474B4F] bg-[#262A2E] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold tracking-wider text-[#86C232] uppercase">
                Platform Snapshot
              </span>
              <span className="text-sm font-bold text-[#FFFFFF]">
                Explore what&apos;s inside
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                "5 Hospital Rooms",
                "50 Deterministic Stations",
                "3D & 2D Mode",
                "QR Verified Crests",
              ].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-[#474B4F] bg-[#1B1E21] px-3 py-1 text-xs font-semibold text-[#D4D7D9]"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Features, Pathway & Five Wings Hub */}
      <section
        id="platform-features"
        ref={featuresRef}
        className="scroll-mt-20 bg-[#222629] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1320px] space-y-16 px-4 sm:px-6 lg:px-8">
          {/* 3-Step Pathway Header & Row */}
          <div
            className={`space-y-8 rounded-2xl border p-6 transition-colors duration-300 sm:p-8 ${
              highlighted
                ? "border-[#86C232] bg-[#2A2E32]"
                : "border-[#474B4F] bg-[#262A2E]"
            }`}
          >
            <div className="max-w-2xl space-y-2">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                How You Progress
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
                Choose your learning path.
              </h2>
              <p className="text-sm leading-relaxed text-[#D4D7D9] sm:text-base">
                Clear, practical scenarios. Move step by step from AI awareness
                to responsible hospital workflows.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {PATHWAY_STEPS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#474B4F] bg-[#2A2E32] p-6"
                >
                  <p className="text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                    {item.label}
                  </p>
                  <h3 className="mt-2.5 text-lg font-bold text-[#FFFFFF]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D4D7D9]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Architectural Wireframe Feature Cards */}
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                  All Platform Features &amp; Information
                </p>
                <h2 className="text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
                  Built for clinical-education precision.
                </h2>
              </div>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#86C232] hover:underline"
              >
                Explore full architecture
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {FEATURE_CARDS.map((card) => {
                const strokeColor =
                  card.accent === "lime" ? "#86C232" : "#D4D7D9";
                return (
                  <div
                    key={card.title}
                    className="card-interactive flex flex-col justify-between rounded-xl border border-[#474B4F] bg-[#2A2E32] p-6 hover:border-[#6B6E70]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[10px] font-bold tracking-[0.14em] uppercase"
                          style={{
                            color: card.accent === "lime" ? "#86C232" : "#D4D7D9",
                          }}
                        >
                          {card.tag}
                        </span>
                      </div>

                      <div className="my-4 rounded-lg border border-[#474B4F]/60 bg-[#1B1E21] px-4 py-2">
                        <FeatureWireframeGraphic
                          kind={card.graphic}
                          stroke={strokeColor}
                        />
                      </div>

                      <h3 className="text-lg font-bold text-[#FFFFFF]">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#D4D7D9]">
                        {card.description}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#34383C] pt-4">
                      <Link
                        href={card.href}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#86C232] hover:text-[#A3DA54] hover:underline"
                      >
                        {card.linkText}
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Five Digital Hospital Rooms */}
          <div className="space-y-6 rounded-2xl border border-[#474B4F] bg-[#2A2E32] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                  Five Progressive Badges
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                  Five Digital Hospital Rooms (50 Stations)
                </h2>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/levels">
                  View Curriculum
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-5">
              {LEVELS_CATALOG.map((level) => (
                <Link
                  key={level.code}
                  href="/levels"
                  className="group overflow-hidden rounded-xl border border-[#474B4F] bg-[#222629] transition-colors hover:border-[#86C232]"
                >
                  <div
                    className="h-1 w-full"
                    style={{ backgroundColor: level.accentHex }}
                  />
                  <div className="p-4">
                    <span
                      className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: level.accentHex }}
                    >
                      {level.code}
                    </span>
                    <p className="mt-2.5 text-sm font-bold text-[#FFFFFF]">
                      {level.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#D4D7D9]">
                      {level.roomName}
                    </p>
                    <p className="mt-3 text-[11px] font-semibold text-[#86C232] group-hover:underline">
                      Inspect room &rarr;
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Featured Course Spotlight: Prompt Engineering for Medicos */}
          <div
            id="courses"
            data-testid="home-courses-section"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#61892F] bg-[#1B1E21]"
          >
            <div
              className="h-1.5 w-full"
              style={{
                background:
                  "linear-gradient(90deg, #2563EB 0%, #0D9488 34%, #7C3AED 68%, #D97706 100%)",
              }}
            />
            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div className="max-w-3xl space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#61892F] bg-[#26321D] px-3 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#BEF264] uppercase">
                      <GraduationCap className="h-3.5 w-3.5" />
                      Courses &middot; AVEERANEX
                    </span>
                    <span className="rounded-full border border-[#474B4F] bg-[#222629] px-3 py-0.5 text-[10px] font-bold tracking-[0.1em] text-[#D4D7D9] uppercase">
                      Mod 1 Free &middot; Mod 2 ₹49 &middot; Sample AI Responses &middot; Direct PDFs
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
                    {PROMPT_COURSE_META.title}
                  </h2>
                  <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#86C232] sm:text-base">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    {PROMPT_COURSE_META.tagline}{" "}
                    <span className="font-semibold text-[#D4D7D9]">
                      {PROMPT_COURSE_META.byline}
                    </span>
                  </p>
                  <p className="text-sm leading-relaxed text-[#D4D7D9]">
                    Six progressive modules, 150 worked prompt cases, and 48
                    guided practice labs organized into four focused tracks from
                    MBBS beginners to clinicians and postgraduate researchers.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button size="lg" asChild>
                    <Link href="/courses/prompt-engineering/basics">
                      Start Module 1 Free
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="secondary" asChild>
                    <Link href="/courses/prompt-engineering">
                      Explore Course &amp; Index
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {PROMPT_COURSE_LEVELS.map((lvl) => (
                  <Link
                    key={lvl.code}
                    href={`/courses/prompt-engineering/${lvl.slug}`}
                    className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#474B4F] bg-[#222629] transition-colors hover:border-[#86C232]"
                  >
                    <div>
                      <div
                        className="h-1 w-full"
                        style={{ backgroundColor: lvl.accentHex }}
                      />
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                            style={{ backgroundColor: lvl.accentHex }}
                          >
                            Level {lvl.levelNumber}
                          </span>
                          <span
                            className={
                              lvl.freeModuleNumbers.length > 0
                                ? "rounded-full border border-[#61892F] bg-[#26321D] px-2 py-0.5 text-[10px] font-bold text-[#BEF264]"
                                : "text-sm font-bold text-[#FFFFFF]"
                            }
                          >
                            {lvl.priceLabel}
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm font-bold text-[#FFFFFF]">
                          {lvl.shortTitle}
                        </p>
                        <p className="mt-1 text-xs leading-snug text-[#D4D7D9]">
                          {lvl.audience}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#34383C] bg-[#1B1E21]/60 px-4 py-2.5 text-[11px] font-semibold">
                      <span className="text-[#D4D7D9]">
                        {lvl.caseCount} cases &middot; {lvl.labCount} labs
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#86C232] group-hover:underline">
                        {lvl.freeModuleNumbers.length > 0 ? (
                          <>
                            <Download className="h-3 w-3" />
                            Mod 1 Free PDF
                          </>
                        ) : (
                          "Open →"
                        )}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Closing Action Banner */}
          <div className="rounded-2xl border border-[#61892F] bg-gradient-to-r from-[#25311E] via-[#2A2E32] to-[#262B2E] p-7 sm:p-9">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#86C232] uppercase">
                  <ShieldCheck className="h-4 w-4" />
                  5 Rooms &bull; 50 Stations &bull; Private Progress
                </span>
                <h2 className="text-2xl font-bold text-[#FFFFFF]">
                  Ready to Become an AI-Ready Medico 2030?
                </h2>
                <p className="text-sm text-[#D4D7D9]">
                  Create your account in under a minute or explore Level 1 in 3D
                  or 2D Accessible View.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" asChild>
                  <Link href="/hospital">
                    Enter 3D Hospital
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/register">Create Account</Link>
                </Button>
              </div>
            </div>
          </div>

          <NonClinicalNotice includeSyntheticNotice />
        </div>
      </section>
    </div>
  );
}
