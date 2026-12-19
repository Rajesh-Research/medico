"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Cpu,
  Eye,
  LockKeyhole,
  MessageSquareText,
  SearchCheck,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  INTERACTION_DISPLAY_LABELS,
  LEVELS_CATALOG,
  type LevelCatalogItem,
} from "@/data/catalog";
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
          <Card className="overflow-hidden border-[#474B4F] bg-[#2A2E32]">
            <div
              className="h-1.5 w-full"
              style={{ backgroundColor: level.accentHex }}
              aria-hidden="true"
            />
            <CardHeader className="border-b border-[#34383C] bg-[#2A2E32] pb-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white"
                      style={{ backgroundColor: level.accentHex }}
                    >
                      Level {level.levelNumber} ({level.code})
                    </span>
                    <Badge variant="secondary">{level.roomName}</Badge>
                    <Badge variant="outline">
                      10 Stations &bull; 100 Points
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl font-bold text-[#FFFFFF] sm:text-3xl">
                    {level.title}
                  </CardTitle>
                  <p className="max-w-3xl text-sm leading-relaxed text-[#D4D7D9] sm:text-base">
                    {level.description}
                  </p>
                </div>

                <div className="shrink-0 rounded-xl border border-[#474B4F] bg-[#1B1E21] p-4 text-left sm:min-w-[200px] sm:text-right">
                  <p className="text-xs font-semibold tracking-wide text-[#9FA3A6] uppercase">
                    Pass Requirement
                  </p>
                  <p className="mt-1 text-xl font-bold text-[#86C232]">
                    {level.passScore} / {level.maxScore} Score
                  </p>
                  <p className="text-xs font-medium text-[#D4D7D9]">
                    Plus Safety Check Pass
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="grid gap-8 pt-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#86C232] uppercase">
                    <Cpu className="h-4 w-4" />
                    Key Practice Stations (10 Total)
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {level.keyStations.map((station) => (
                      <li
                        key={station}
                        className="flex items-start gap-2.5 rounded-xl border border-[#474B4F] bg-[#222629] px-4 py-3 text-sm font-medium text-[#FFFFFF]"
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
                  <h4 className="text-xs font-bold tracking-wide text-[#86C232] uppercase">
                    Skills You Practice
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-[#E6E9EB]">
                    {level.learningOutcomes.map((outcome) => (
                      <li key={outcome} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: level.accentHex }}
                        />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-xl border border-[#474B4F] bg-[#1B1E21] p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#474B4F] bg-[#2A2E32]">
                      <LevelEmblemIcon
                        levelNumber={level.levelNumber}
                        color={level.accentHex}
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-[#9FA3A6] uppercase">
                        Earned Crest
                      </p>
                      <p className="text-base font-bold text-[#FFFFFF]">
                        {level.badgeName}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#86C232]">
                    Emblem: {level.emblemName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#D4D7D9]">
                    {level.emblemDescription}
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-[#474B4F] bg-[#222629] p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#FFFFFF]">
                    <ShieldAlert className="h-4 w-4 text-[#86C232]" />
                    Scoring Rules
                  </div>
                  <p className="text-xs leading-relaxed text-[#D4D7D9]">
                    Score at least{" "}
                    <strong className="text-[#FFFFFF]">
                      {level.passScore} out of {level.maxScore}
                    </strong>{" "}
                    across 10 stations (10 pts each) and pass the{" "}
                    <strong className="text-[#FFFFFF]">
                      mandatory safety check
                    </strong>
                    .
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {level.interactionTypes.map((type) => (
                      <Badge key={type} variant="secondary" className="text-[11px]">
                        {INTERACTION_DISPLAY_LABELS[type]}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Button asChild className="flex-1">
                    <Link href="/register">Register to Start</Link>
                  </Button>
                  <Button variant="outline" asChild className="flex-1">
                    <Link href="/hospital">
                      <Building2 className="h-4 w-4" />
                      Enter 3D Room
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
