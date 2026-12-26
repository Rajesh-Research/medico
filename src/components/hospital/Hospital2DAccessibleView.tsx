"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Compass,
  FileText,
  Lock,
  Monitor,
  RotateCw,
  Shuffle,
  Sparkles,
  Unlock,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LEVELS_CATALOG } from "@/data/catalog";
import {
  getRoomById,
  getStationById,
  getStationsByRoom,
  HOSPITAL_STATIONS,
  LOBBY_PORTALS,
} from "@/data/hospital-layout";
import type { PublicChallengePayload } from "@/data/kb/types";
import { getInteractionTypeLabel } from "@/data/kb/helpers";
import { getRandomizedRoomStations } from "@/lib/assessment/randomize";
import type { AivaMood, GraphicsPreference } from "@/lib/supabase/database.types";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { StationChallengePanel } from "@/components/assessment/StationChallengePanel";
import type { HospitalAdminQaInfo } from "@/components/hospital/HospitalShell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const MOOD_LABEL: Record<AivaMood, string> = {
  neutral: "Neutral Guidance",
  hinting: "Hinting Mode",
  alert: "Safety Alert",
  celebrating: "Station Complete",
};

const MOOD_BADGE_STYLE: Record<AivaMood, string> = {
  neutral: "bg-sky-500/20 text-sky-100 border-sky-400/50",
  hinting: "bg-teal-500/20 text-teal-100 border-teal-400/50",
  alert: "bg-amber-500/25 text-amber-100 border-amber-400/50",
  celebrating: "bg-[#86C232]/20 text-[#D9F99D] border-[#86C232]/60",
};

interface Hospital2DAccessibleViewProps {
  webglFallbackNotice?: boolean;
  webglErrorReason?: string | null;
  onRetry3D?: (mode?: GraphicsPreference) => void;
  publicChallenges?: Record<string, PublicChallengePayload>;
  questionOrderSeed?: string | null;
  adminQa?: HospitalAdminQaInfo;
}

export function Hospital2DAccessibleView({
  webglFallbackNotice = false,
  webglErrorReason = null,
  onRetry3D,
  publicChallenges = {},
  questionOrderSeed = null,
  adminQa,
}: Hospital2DAccessibleViewProps) {
  const activeRoom = useHospital3DStore((s) => s.activeRoom);
  const activeStationId = useHospital3DStore((s) => s.activeStationId);
  const aivaMood = useHospital3DStore((s) => s.aivaMood);
  const aivaMessage = useHospital3DStore((s) => s.aivaMessage);
  const visualAlertActive = useHospital3DStore((s) => s.visualAlertActive);
  const audioEnabled = useHospital3DStore((s) => s.audioEnabled);
  const graphicsMode = useHospital3DStore((s) => s.graphicsMode);
  const completedStations = useHospital3DStore((s) => s.completedStations);
  const stationGrades = useHospital3DStore((s) => s.stationGrades);
  const level5StoryFlags = useHospital3DStore((s) => s.level5StoryFlags);
  const unlockedRooms = useHospital3DStore((s) => s.unlockedRooms);

  const goToLobby = useHospital3DStore((s) => s.goToLobby);
  const enterRoom = useHospital3DStore((s) => s.enterRoom);
  const focusStation = useHospital3DStore((s) => s.focusStation);
  const clearStationFocus = useHospital3DStore((s) => s.clearStationFocus);
  const setGraphicsMode = useHospital3DStore((s) => s.setGraphicsMode);
  const toggleAudio = useHospital3DStore((s) => s.toggleAudio);
  const replayAivaSpeech = useHospital3DStore((s) => s.replayAivaSpeech);

  const activeRoomSpec =
    activeRoom === "lobby" ? null : getRoomById(activeRoom);

  const orderedRoomStations = React.useMemo(() => {
    if (activeRoom === "lobby") return [];
    return getRandomizedRoomStations(
      getStationsByRoom(activeRoom),
      activeRoom,
      questionOrderSeed
    );
  }, [activeRoom, questionOrderSeed]);

  const focusedStation = activeStationId
    ? getStationById(activeStationId) ?? null
    : null;
  const focusedChallenge = focusedStation
    ? publicChallenges[focusedStation.id]
    : undefined;
  const focusedIdx = focusedStation
    ? orderedRoomStations.findIndex((s) => s.id === focusedStation.id)
    : -1;

  const roomEntries = activeRoomSpec
    ? Object.entries(stationGrades).filter(([id]) =>
        id.startsWith(`${activeRoomSpec.roomId}-S`)
      )
    : [];
  const roomScore = roomEntries.reduce(
    (sum, [, r]) => sum + r.scoreAwarded,
    0
  );
  const roomSafetyPassed = activeRoomSpec
    ? Boolean(stationGrades[`${activeRoomSpec.roomId}-S10`]?.passed)
    : false;
  const l5CleanCount = Object.values(level5StoryFlags).filter(
    (v) => v === "clean"
  ).length;
  const l5AlertCount = Object.values(level5StoryFlags).filter(
    (v) => v === "compromised"
  ).length;

  const modeOptions: { id: GraphicsPreference; label: string }[] = [
    { id: "high_3d", label: "High 3D" },
    { id: "battery_saver_3d", label: "Battery Saver 3D" },
    { id: "accessible_2d", label: "2D Accessible" },
  ];

  return (
    <section
      aria-label="2D Accessible Digital Hospital View"
      className="min-h-[calc(100vh-4.5rem)] bg-[#222629] py-6 text-[#FFFFFF]"
    >
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {webglFallbackNotice ? (
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <AlertTitle>Switched to 2D Accessible View</AlertTitle>
                <AlertDescription>
                  WebGL 3D rendering is unavailable on this device or browser
                  context. You have full parity access to every room, AIVA
                  briefing, and all 50 workstations below.
                  {webglErrorReason ? (
                    <span className="mt-1 block text-xs opacity-90">
                      Details: {webglErrorReason}
                    </span>
                  ) : null}
                </AlertDescription>
              </div>
              {onRetry3D ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onRetry3D("high_3d")}
                  className="shrink-0"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Retry 3D View
                </Button>
              ) : null}
            </div>
          </Alert>
        ) : null}

        {/* Top Control Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#474B4F] bg-[#2A2E32] p-4 shadow-2xs lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            {activeRoom !== "lobby" ? (
              <Button variant="outline" size="sm" onClick={goToLobby}>
                <ArrowLeft className="h-4 w-4" />
                Return to Lobby
              </Button>
            ) : (
              <Badge variant="maroonSoft" className="gap-1.5 px-3 py-1">
                <Compass className="h-3.5 w-3.5" />
                Central Digital Hospital Lobby
              </Badge>
            )}
            <span className="text-sm font-bold text-[#FFFFFF]">
              {completedStations.length} / {HOSPITAL_STATIONS.length} Stations
              Inspected
            </span>
            {activeRoomSpec ? (
              <>
                <span
                  className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold text-white"
                  style={{
                    borderColor: `${activeRoomSpec.accentHex}AA`,
                    backgroundColor: `${activeRoomSpec.accentHex}38`,
                  }}
                >
                  {activeRoomSpec.roomId} Score: {roomScore}/100 &middot; Safety:{" "}
                  {roomSafetyPassed ? "Passed" : "Pending"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#61892F] bg-[#24301C] px-2.5 py-0.5 text-xs font-bold text-[#BEF264]">
                  <Shuffle className="h-3 w-3" />
                  {questionOrderSeed ? "Randomized Order" : "QA Canonical Order"}
                </span>
                <a
                  href={`/api/resources/${activeRoomSpec.roomId}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="hospital-2d-study-resource-pdf"
                  className="inline-flex items-center gap-1 rounded-full border border-[#86C232]/70 bg-[#1B1E21] px-2.5 py-0.5 text-xs font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232] hover:bg-[#24301C] hover:text-[#BEF264]"
                >
                  <FileText className="h-3 w-3 text-[#86C232]" />
                  {activeRoomSpec.roomId} Study Material (PDF)
                </a>
              </>
            ) : null}
            {activeRoom === "L5" ? (
              <Badge
                variant="outline"
                className="border-rose-400/50 bg-[#3B1D24] text-rose-100"
              >
                2030 Bridge: {l5CleanCount}/10 Clean
                {l5AlertCount > 0 ? ` · ${l5AlertCount} Alert` : ""}
              </Badge>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Hospital display mode"
              className="inline-flex rounded-lg border border-[#474B4F] bg-[#1B1E21] p-1"
            >
              {modeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={graphicsMode === opt.id}
                  onClick={() => {
                    if (opt.id !== "accessible_2d" && onRetry3D) {
                      onRetry3D(opt.id);
                    } else {
                      setGraphicsMode(opt.id);
                    }
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                    graphicsMode === opt.id
                      ? "bg-[#86C232] text-[#181B1E]"
                      : "text-[#E6E9EB] hover:bg-[#2A2E32] hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Button
              type="button"
              size="sm"
              variant={audioEnabled ? "default" : "outline"}
              aria-pressed={audioEnabled}
              onClick={toggleAudio}
            >
              {audioEnabled ? (
                <>
                  <Volume2 className="h-4 w-4" />
                  AIVA Voice On
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4" />
                  AIVA Voice Off
                </>
              )}
            </Button>

            {adminQa?.active ? (
              <>
                <Badge
                  data-testid="hospital-qa-active-badge"
                  variant="outline"
                  className="border-[#61892F] bg-[#24301C] text-[#BEF264]"
                >
                  {adminQa.roleLabel ?? "Super Admin"} QA · All 50 Unlocked
                </Badge>
                <Button size="sm" variant="outline" asChild>
                  <Link
                    href={`/admin?tab=challenges${activeStationId ? `&station=${activeStationId}` : ""}`}
                  >
                    Inspect in /admin
                  </Link>
                </Button>
                <Button size="sm" variant="ghost" asChild>
                  <Link href="/hospital">Exit QA</Link>
                </Button>
              </>
            ) : adminQa?.allowed ? (
              <Button size="sm" variant="outline" asChild>
                <Link href="/hospital?adminPreview=1">Super Admin QA</Link>
              </Button>
            ) : null}
          </div>
        </div>

        {/* Deterministic AIVA Co-Intern Panel */}
        <Card
          className={`border border-[#474B4F] border-l-4 ${
            visualAlertActive
              ? "border-l-rose-500 bg-[#2E1B1F]"
              : "border-l-[#86C232] bg-[#262A2E]"
          }`}
        >
          <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${
                  visualAlertActive ? "bg-rose-600" : "bg-[#61892F]"
                }`}
              >
                <Bot className="h-5 w-5" />
              </div>
              <div aria-live="polite" className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
                    AIVA Co-Intern (Deterministic State Machine)
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${MOOD_BADGE_STYLE[aivaMood]}`}
                  >
                    {MOOD_LABEL[aivaMood]}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#F1F5F9]">
                  {aivaMessage}
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={replayAivaSpeech}
              className="shrink-0"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Replay
            </Button>
          </CardContent>
        </Card>

        {activeRoom === "lobby" ? (
          <div className="space-y-6">
            <Card className="border-[#474B4F] bg-[#2A2E32]">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base text-[#FFFFFF]">
                  <Sparkles className="h-4 w-4 text-[#86C232]" />
                  Neural-DNA Progress Helix (50 Deterministic Stations)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div
                  className="grid grid-cols-[repeat(10,minmax(0,1fr))] gap-1 sm:grid-cols-[repeat(25,minmax(0,1fr))] lg:grid-cols-[repeat(50,minmax(0,1fr))]"
                  aria-label="50 station completion bar"
                >
                  {HOSPITAL_STATIONS.map((st) => {
                    const done = completedStations.includes(st.id);
                    const room = getRoomById(st.roomId);
                    return (
                      <span
                        key={st.id}
                        title={`${st.id}: ${st.title}`}
                        className="h-3 rounded-xs transition-opacity"
                        style={{
                          backgroundColor: done ? "#86C232" : room.accentHex,
                          opacity: done ? 1 : 0.4,
                        }}
                      />
                    );
                  })}
                </div>
                <p className="text-xs text-[#D4D7D9]">
                  Every station across Levels 1–5 lights up as you pass
                  assessments and inspect hospital wings. Questions are shuffled
                  uniquely for each learner.
                </p>
              </CardContent>
            </Card>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {LOBBY_PORTALS.map((portal) => {
                const isUnlocked = unlockedRooms.includes(portal.roomId);
                const levelCatalog = LEVELS_CATALOG.find(
                  (lvl) => lvl.code === portal.roomId
                );
                const doneInWing = getStationsByRoom(portal.roomId).filter((s) =>
                  completedStations.includes(s.id)
                ).length;

                return (
                  <Card
                    key={portal.roomId}
                    className="flex flex-col justify-between overflow-hidden border-[#474B4F] bg-[#2A2E32]"
                  >
                    <div
                      className="h-2 w-full"
                      style={{ backgroundColor: portal.accentHex }}
                    />
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-full px-3 py-0.5 text-xs font-bold text-white"
                          style={{ backgroundColor: portal.accentHex }}
                        >
                          {portal.roomId} &middot; {portal.title}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E6E9EB]">
                          {isUnlocked ? (
                            <>
                              <Unlock className="h-3.5 w-3.5 text-[#86C232]" />
                              Unlocked
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5 text-amber-300" />
                              Locked ({portal.priceLabel})
                            </>
                          )}
                        </span>
                      </div>
                      <CardTitle className="pt-2 text-lg text-[#FFFFFF]">
                        {portal.roomName}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-xs leading-relaxed text-[#D4D7D9]">
                        {getRoomById(portal.roomId).subtitle}
                      </p>
                      <div className="flex items-center justify-between text-xs font-semibold text-[#E6E9EB]">
                        <span>10 Interactive Questions</span>
                        <span className="text-[#86C232]">
                          {doneInWing} / 10 Passed
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant={isUnlocked ? "default" : "outline"}
                        className="w-full"
                        onClick={() => enterRoom(portal.roomId)}
                      >
                        {isUnlocked ? (
                          <>
                            <Monitor className="h-4 w-4" />
                            Enter {portal.roomName}
                          </>
                        ) : (
                          <>
                            <Lock className="h-4 w-4 text-amber-300" />
                            Unlock {portal.roomName} (
                            {levelCatalog?.price.formattedTotal ??
                              portal.priceLabel}
                            )
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : activeRoomSpec ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Connected Floor Conduit Station Map */}
            <Card className="border-[#474B4F] bg-[#2A2E32] lg:col-span-5">
              <CardHeader className="border-b border-[#34383C] pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                      style={{ backgroundColor: activeRoomSpec.accentHex }}
                    >
                      {activeRoomSpec.roomId} &middot; {activeRoomSpec.title}
                    </span>
                    <CardTitle className="mt-2 text-lg text-[#FFFFFF] sm:text-xl">
                      {activeRoomSpec.roomName} — Connected Conduit Map
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-5">
                <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-4.5 before:top-4 before:w-0.5 before:bg-[#474B4F]">
                  {orderedRoomStations.map((station, idx) => {
                    const isSelected = activeStationId === station.id;
                    const isDone = completedStations.includes(station.id);
                    const grade = stationGrades[station.id];

                    return (
                      <li key={station.id} className="relative pl-11">
                        <span
                          className="absolute left-1.5 top-3.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#181B1E] text-[10px] font-bold text-white shadow-2xs"
                          style={{
                            backgroundColor: isDone
                              ? "#61892F"
                              : station.isMandatorySafety
                                ? "#D97706"
                                : activeRoomSpec.accentHex,
                          }}
                          aria-hidden="true"
                        >
                          {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => focusStation(station.id)}
                          aria-current={isSelected ? "step" : undefined}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                            isSelected
                              ? "border-[#86C232] bg-[#24301C] shadow-2xs"
                              : "border-[#474B4F] bg-[#1E2226] hover:border-[#86C232]/60 hover:bg-[#262A2E]"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-[#31363B] px-1.5 py-0.5 text-[10px] font-bold text-[#BEF264]">
                                Q{idx + 1}
                              </span>
                              <span className="text-xs font-bold text-[#D4D7D9]">
                                {station.id}
                              </span>
                              <span className="text-sm font-bold text-[#FFFFFF]">
                                {station.title}
                              </span>
                              {station.isMandatorySafety ? (
                                <Badge
                                  variant="outline"
                                  className="border-amber-400/60 bg-[#2E2616] text-[10px] font-bold text-amber-200"
                                >
                                  Mandatory Safety
                                </Badge>
                              ) : null}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#D4D7D9]">
                              {station.subtitle}
                            </p>
                          </div>
                          <div className="shrink-0">
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A3DA54]">
                                <CheckCircle2 className="h-4 w-4 text-[#86C232]" />
                                {grade ? `${grade.scoreAwarded}/10` : ""}
                              </span>
                            ) : (
                              <Badge
                                variant="secondary"
                                className="border-[#5A6066] bg-[#31363B] text-[10px] font-bold text-[#E6E9EB]"
                              >
                                {getInteractionTypeLabel(station.interactionType)}
                              </Badge>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </CardContent>
            </Card>

            {/* Focused Workstation Details & Interactive Challenge */}
            <div className="lg:col-span-7">
              {focusedStation ? (
                <Card className="border-2 border-[#61892F] bg-[#1C2024]">
                  <CardHeader className="border-b border-[#34383C] bg-[#14171A] pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {focusedIdx >= 0 ? (
                          <span className="rounded-full bg-[#86C232] px-2.5 py-0.5 text-xs font-bold text-[#181B1E]">
                            Q{focusedIdx + 1} of {orderedRoomStations.length}
                          </span>
                        ) : null}
                        <Badge variant="maroonSoft">{focusedStation.id}</Badge>
                        <Badge
                          variant="outline"
                          className="border-[#5A6066] bg-[#222629] font-bold text-[#E6E9EB]"
                        >
                          {getInteractionTypeLabel(focusedStation.interactionType)}
                        </Badge>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={clearStationFocus}
                      >
                        Room Overview
                      </Button>
                    </div>
                    <CardTitle className="pt-2 text-xl text-[#FFFFFF]">
                      {focusedStation.title}
                    </CardTitle>
                    <p className="text-sm text-[#D4D7D9]">
                      {focusedStation.subtitle}
                    </p>
                  </CardHeader>
                  <CardContent className="pt-5">
                    <StationChallengePanel
                      station={focusedStation}
                      accentHex={activeRoomSpec.accentHex}
                      challenge={focusedChallenge}
                      questionOrderSeed={questionOrderSeed}
                      adminPreview={Boolean(adminQa?.active)}
                      hasNextQuestion={
                        focusedIdx >= 0 &&
                        focusedIdx < orderedRoomStations.length - 1
                      }
                      onNextQuestion={() => {
                        if (
                          focusedIdx >= 0 &&
                          focusedIdx < orderedRoomStations.length - 1
                        ) {
                          focusStation(orderedRoomStations[focusedIdx + 1].id);
                        }
                      }}
                    />
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-[#474B4F] bg-[#2A2E32]">
                  <CardHeader>
                    <CardTitle className="text-base text-[#FFFFFF]">
                      Select Any Question Station
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-relaxed text-[#D4D7D9]">
                    Choose any of the 10 connected stations on the left to
                    launch its interactive deterministic challenge and receive
                    server-verified scoring and AIVA feedback. Questions are
                    randomized uniquely per learner inside each level.
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
