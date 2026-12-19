"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Compass,
  Lock,
  Monitor,
  RotateCw,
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
  neutral: "bg-sky-100 text-sky-900 border-sky-200",
  hinting: "bg-teal-100 text-teal-900 border-teal-200",
  alert: "bg-amber-100 text-amber-950 border-amber-300",
  celebrating: "bg-emerald-100 text-emerald-950 border-emerald-300",
};

interface Hospital2DAccessibleViewProps {
  webglFallbackNotice?: boolean;
  webglErrorReason?: string | null;
  onRetry3D?: (mode?: GraphicsPreference) => void;
  publicChallenges?: Record<string, PublicChallengePayload>;
  adminQa?: HospitalAdminQaInfo;
}

export function Hospital2DAccessibleView({
  webglFallbackNotice = false,
  webglErrorReason = null,
  onRetry3D,
  publicChallenges = {},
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
  const roomStations =
    activeRoom === "lobby" ? [] : getStationsByRoom(activeRoom);
  const focusedStation = activeStationId
    ? getStationById(activeStationId) ?? null
    : null;
  const focusedChallenge = focusedStation
    ? publicChallenges[focusedStation.id]
    : undefined;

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
      className="min-h-[calc(100vh-4.5rem)] bg-[var(--brand-grey)]/75 py-6"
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
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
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
            <span className="text-sm font-bold text-[var(--brand-slate)]">
              {completedStations.length} / {HOSPITAL_STATIONS.length} Stations
              Inspected
            </span>
            {activeRoomSpec ? (
              <Badge
                variant="outline"
                style={{
                  borderColor: activeRoomSpec.accentHex,
                  color: activeRoomSpec.accentHex,
                }}
              >
                {activeRoomSpec.roomId} Score: {roomScore}/100 &middot; Safety:{" "}
                {roomSafetyPassed ? "Passed" : "Pending"}
              </Badge>
            ) : null}
            {activeRoom === "L5" ? (
              <Badge
                variant="outline"
                className="border-rose-300 bg-rose-50 text-rose-900"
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
              className="inline-flex rounded-lg border border-slate-200 bg-[var(--brand-grey)] p-1"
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
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    graphicsMode === opt.id
                      ? "bg-[var(--brand-maroon)] text-white shadow-2xs"
                      : "text-slate-700 hover:bg-white"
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
                  className="border-emerald-300 bg-emerald-50 text-emerald-900"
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
          className={`border-l-4 ${
            visualAlertActive
              ? "border-l-rose-600 bg-rose-50/70"
              : "border-l-[var(--brand-maroon)]"
          }`}
        >
          <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${
                  visualAlertActive ? "bg-rose-600" : "bg-[var(--brand-maroon)]"
                }`}
              >
                <Bot className="h-5 w-5" />
              </div>
              <div aria-live="polite" className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold tracking-wider text-[var(--brand-maroon)] uppercase">
                    AIVA Co-Intern (Deterministic State Machine)
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${MOOD_BADGE_STYLE[aivaMood]}`}
                  >
                    {MOOD_LABEL[aivaMood]}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--brand-slate)]">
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
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-[var(--brand-maroon)]" />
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
                          backgroundColor: done ? "#10b981" : room.accentHex,
                          opacity: done ? 1 : 0.28,
                        }}
                      />
                    );
                  })}
                </div>
                <p className="text-xs text-slate-600">
                  Every station across Levels 1–5 lights up as you pass
                  assessments and inspect hospital wings.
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
                    className="flex flex-col justify-between overflow-hidden border-slate-200"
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
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                          {isUnlocked ? (
                            <>
                              <Unlock className="h-3.5 w-3.5 text-emerald-600" />
                              Unlocked
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5 text-amber-600" />
                              Locked ({portal.priceLabel})
                            </>
                          )}
                        </span>
                      </div>
                      <CardTitle className="pt-2 text-lg">
                        {portal.roomName}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-xs leading-relaxed text-slate-600">
                        {getRoomById(portal.roomId).subtitle}
                      </p>
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>10 Interactive Stations</span>
                        <span>{doneInWing} / 10 Passed</span>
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
                            <Lock className="h-4 w-4 text-amber-600" />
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
            <Card className="lg:col-span-6">
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                      style={{ backgroundColor: activeRoomSpec.accentHex }}
                    >
                      {activeRoomSpec.roomId} &middot; {activeRoomSpec.title}
                    </span>
                    <CardTitle className="mt-2 text-xl">
                      {activeRoomSpec.roomName} — Connected Conduit Map
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-5">
                <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-4.5 before:top-4 before:w-0.5 before:bg-slate-200">
                  {roomStations.map((station) => {
                    const isSelected = activeStationId === station.id;
                    const isDone = completedStations.includes(station.id);
                    const grade = stationGrades[station.id];

                    return (
                      <li key={station.id} className="relative pl-11">
                        <span
                          className="absolute left-2 top-3.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-[10px] font-extrabold text-white shadow-2xs"
                          style={{
                            backgroundColor: isDone
                              ? "#10b981"
                              : station.isMandatorySafety
                                ? "#f59e0b"
                                : activeRoomSpec.accentHex,
                          }}
                          aria-hidden="true"
                        >
                          {station.stationNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => focusStation(station.id)}
                          aria-current={isSelected ? "step" : undefined}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                            isSelected
                              ? "border-[var(--brand-maroon)] bg-[var(--brand-maroon-soft)]/70 shadow-2xs"
                              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-extrabold text-slate-500">
                                {station.id}
                              </span>
                              <span className="text-sm font-bold text-[var(--brand-slate)]">
                                {station.title}
                              </span>
                              {station.isMandatorySafety ? (
                                <Badge
                                  variant="outline"
                                  className="border-amber-300 bg-amber-50 text-[10px] text-amber-900"
                                >
                                  Mandatory Safety
                                </Badge>
                              ) : null}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600">
                              {station.subtitle}
                            </p>
                          </div>
                          <div className="shrink-0">
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                {grade ? `${grade.scoreAwarded}/10` : ""}
                              </span>
                            ) : (
                              <Badge variant="secondary" className="text-[10px]">
                                {station.interactionType}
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
            <div className="lg:col-span-6">
              {focusedStation ? (
                <Card className="border-2 border-[var(--brand-maroon)]/25">
                  <CardHeader className="border-b border-slate-100 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="maroonSoft">{focusedStation.id}</Badge>
                        <Badge variant="outline">
                          {focusedStation.interactionType}
                        </Badge>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={clearStationFocus}
                      >
                        Room Overview
                      </Button>
                    </div>
                    <CardTitle className="pt-2 text-lg">
                      {focusedStation.title}
                    </CardTitle>
                    <p className="text-sm text-slate-600">
                      {focusedStation.subtitle}
                    </p>
                  </CardHeader>
                  <CardContent className="pt-5">
                    <StationChallengePanel
                      station={focusedStation}
                      accentHex={activeRoomSpec.accentHex}
                      challenge={focusedChallenge}
                      adminPreview={Boolean(adminQa?.active)}
                    />
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      Select Any Workstation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-relaxed text-slate-600">
                    Choose any of the 10 connected workstations on the left to
                    launch its interactive deterministic challenge and receive
                    server-verified scoring and AIVA feedback.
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
