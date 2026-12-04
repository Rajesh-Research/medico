"use client";

import * as React from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Cpu,
  Eye,
  LockKeyhole,
  MessageSquareText,
  SearchCheck,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { LEVELS_CATALOG, type LevelCatalogItem } from "@/data/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function LevelEmblemIcon({
  levelNumber,
  color,
}: {
  levelNumber: LevelCatalogItem["levelNumber"];
  color: string;
}) {
  const props = { className: "h-5 w-5", style: { color } };
  switch (levelNumber) {
    case 1:
      return <Eye {...props} />;
    case 2:
      return <MessageSquareText {...props} />;
    case 3:
      return <SearchCheck {...props} />;
    case 4:
      return <LockKeyhole {...props} />;
    case 5:
      return <Sparkles {...props} />;
  }
}

export function LevelsExplorer() {
  return (
    <Tabs defaultValue="L1" className="w-full">
      <div className="overflow-x-auto pb-2">
        <TabsList aria-label="Select level to inspect" className="w-full justify-start sm:w-auto">
          {LEVELS_CATALOG.map((level) => (
            <TabsTrigger
              key={level.code}
              value={level.code}
              className="min-w-[130px]"
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: level.accentHex }}
                aria-hidden="true"
              />
              <span>
                {level.code}: {level.title}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {LEVELS_CATALOG.map((level) => (
        <TabsContent key={level.code} value={level.code}>
          <Card className="overflow-hidden border-slate-200 shadow-sm">
            <div
              className="h-2 w-full"
              style={{ backgroundColor: level.accentHex }}
              aria-hidden="true"
            />
            <CardHeader className="border-b border-slate-100 bg-white pb-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white"
                      style={{ backgroundColor: level.accentHex }}
                    >
                      Level {level.levelNumber} &middot; {level.code}
                    </span>
                    <Badge variant="secondary">{level.roomName}</Badge>
                    <Badge variant="outline">
                      10 Interactive Stations &middot; 100 Points
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl font-extrabold sm:text-3xl">
                    {level.title}
                  </CardTitle>
                  <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    {level.description}
                  </p>
                </div>

                <div className="shrink-0 rounded-2xl border border-slate-200 bg-[var(--brand-grey)] p-4 text-left sm:min-w-[210px] sm:text-right">
                  <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Single-Level Unlock
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[var(--brand-slate)]">
                    {level.price.formattedBase}{" "}
                    <span className="text-xs font-semibold text-slate-500">
                      + 18% GST
                    </span>
                  </p>
                  <p className="text-xs font-semibold text-slate-600">
                    Total Payable: {level.price.formattedTotal} INR
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="grid gap-8 pt-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-bold tracking-wider text-slate-500 uppercase">
                    <Cpu className="h-4 w-4 text-[var(--brand-maroon)]" />
                    Key Hospital Wing Stations (10 Total)
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {level.keyStations.map((station) => (
                      <li
                        key={station}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-[var(--brand-slate)]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: level.accentHex }}
                        />
                        <span>{station}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-bold tracking-wider text-slate-500 uppercase">
                    Verified Literacy Outcomes
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700">
                    {level.learningOutcomes.map((outcome) => (
                      <li key={outcome} className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: level.accentHex }}
                        />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-[var(--brand-grey)]/75 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-2xs">
                      <LevelEmblemIcon
                        levelNumber={level.levelNumber}
                        color={level.accentHex}
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                        Earned Digital Crest
                      </p>
                      <p className="text-base font-bold text-[var(--brand-slate)]">
                        {level.badgeName}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[var(--brand-slate)]">
                    Emblem Geometry: {level.emblemName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {level.emblemDescription}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--brand-slate)]">
                    <ShieldAlert className="h-4 w-4 text-[var(--brand-maroon)]" />
                    Server-Graded Assessment Rules
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Minimum score of <strong>{level.passScore}/{level.maxScore}</strong>{" "}
                    across 10 deterministic stations (10 pts each) plus a{" "}
                    <strong>mandatory safety challenge pass</strong>.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {level.interactionTypes.map((type) => (
                      <Badge key={type} variant="secondary" className="text-[11px]">
                        {type}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Button asChild className="flex-1">
                    <Link href="/register">Register to Start</Link>
                  </Button>
                  <Button variant="outline" asChild className="flex-1">
                    <Link href="/pricing">
                      <Award className="h-4 w-4" />
                      View GST Breakdown
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  );
}
