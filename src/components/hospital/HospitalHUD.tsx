"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Receipt,
  RotateCw,
  ShieldAlert,
  Sparkles,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const MOOD_TAG: Record<AivaMood, { label: string; className: string }> = {
  neutral: {
    label: "Neutral",
    className: "bg-sky-500/20 text-sky-200 border-sky-400/40",
  },
  hinting: {
    label: "Hinting",
    className: "bg-teal-500/20 text-teal-200 border-teal-400/40",
  },
  alert: {
    label: "Safety Alert",
    className: "bg-amber-500/25 text-amber-200 border-amber-400/50",
  },
  celebrating: {
    label: "Celebrating",
    className: "bg-emerald-500/25 text-emerald-200 border-emerald-400/50",
  },
};

interface HospitalHUDProps {
  publicChallenges?: Record<string, PublicChallengePayload>;
}

export function HospitalHUD({ publicChallenges = {} }: HospitalHUDProps) {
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

  const focusedIdx = focusedStation
    ? roomStations.findIndex((s) => s.id === focusedStation.id)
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
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between gap-2 p-3 sm:p-4">
      {/* Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-slate-700/70 bg-slate-950/85 px-3.5 py-2 text-white shadow-lg backdrop-blur-md">
          {activeRoom !== "lobby" ? (
            <button
              type="button"
              onClick={goToLobby}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Lobby
            </button>
          ) : null}

          <div className="flex items-center gap-2">
            {activeRoomSpec ? (
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeRoomSpec.accentHex }}
              />
            ) : (
              <Sparkles className="h-4 w-4 text-rose-300" />
            )}
            <span className="text-xs font-extrabold tracking-wide sm:text-sm">
              {activeRoomSpec
                ? `${activeRoomSpec.roomId} · ${activeRoomSpec.roomName}`
                : "Central Digital Hospital Lobby"}
            </span>
          </div>

          <span className="hidden h-4 w-px bg-slate-700 sm:inline-block" />

          <span className="rounded-full bg-[var(--brand-maroon)] px-2.5 py-0.5 text-[11px] font-bold text-white">
            {completedStations.length} / {HOSPITAL_STATIONS.length} Inspected
          </span>

          {activeRoomSpec ? (
            <span
              className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold text-white"
              style={{
                borderColor: `${activeRoomSpec.accentHex}80`,
                backgroundColor: `${activeRoomSpec.accentHex}33`,
              }}
            >
              {activeRoomSpec.roomId} Score: {roomScore}/100 &middot; Safety:{" "}
              {roomSafetyPassed ? "Passed" : "Pending"}
            </span>
          ) : null}

          {activeRoom === "L5" ? (
            <span className="rounded-full border border-rose-300/40 bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-bold text-rose-100">
              2040 Bridge: {l5CleanCount}/10 Clean
              {l5AlertCount > 0 ? ` · ${l5AlertCount} Alert` : ""}
            </span>
          ) : null}
        </div>

        {/* Graphics Mode + Audio Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-slate-700/70 bg-slate-950/85 p-1.5 text-white shadow-lg backdrop-blur-md">
          <div
            role="group"
            aria-label="3D and 2D graphics mode"
            className="flex items-center gap-1"
          >
            {modeOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={graphicsMode === opt.id}
                onClick={() => setGraphicsMode(opt.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  graphicsMode === opt.id
                    ? "bg-[var(--brand-maroon)] text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={audioEnabled}
            onClick={toggleAudio}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              audioEnabled
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-100"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-white/10"
            }`}
          >
            {audioEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                Audio On
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                Audio Off
              </>
            )}
          </button>

          <Link
            href="/payments"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10"
          >
            <Receipt className="h-3.5 w-3.5" />
            Payments
          </Link>
        </div>
      </div>

      {/* Middle Row: Scrollable Interactive Station Panel */}
      <div className="flex min-h-0 flex-1 items-center justify-end">
        {focusedStation && activeRoomSpec ? (
          <div className="pointer-events-auto flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/95 text-[var(--brand-slate)] shadow-2xl backdrop-blur-md">
            {/* Fixed Drawer Header */}
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 px-4 py-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white"
                    style={{ backgroundColor: activeRoomSpec.accentHex }}
                  >
                    {focusedStation.id}
                  </span>
                  <Badge variant="outline" className="text-[11px]">
                    {focusedStation.interactionType}
                  </Badge>
                  {focusedStation.isMandatorySafety ? (
                    <Badge
                      variant="outline"
                      className="border-amber-300 bg-amber-50 text-[11px] text-amber-900"
                    >
                      <ShieldAlert className="h-3 w-3" />
                      Safety Gate
                    </Badge>
                  ) : null}
                </div>
                <h2 className="text-sm font-extrabold leading-snug sm:text-base">
                  {focusedStation.title}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={focusedIdx <= 0}
                  aria-label="Previous station"
                  className="h-7 w-7 p-0"
                  onClick={() => {
                    if (focusedIdx > 0) {
                      focusStation(roomStations[focusedIdx - 1].id);
                    }
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={
                    focusedIdx < 0 || focusedIdx >= roomStations.length - 1
                  }
                  aria-label="Next station"
                  className="h-7 w-7 p-0"
                  onClick={() => {
                    if (
                      focusedIdx >= 0 &&
                      focusedIdx < roomStations.length - 1
                    ) {
                      focusStation(roomStations[focusedIdx + 1].id);
                    }
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <button
                  type="button"
                  onClick={clearStationFocus}
                  aria-label="Close station focus"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Interactive Challenge Body */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <StationChallengePanel
                station={focusedStation}
                accentHex={activeRoomSpec.accentHex}
                challenge={focusedChallenge}
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Bottom Area: AIVA Dialogue + Quick-Jump Rail */}
      <div className="flex shrink-0 flex-col gap-2.5">
        <div
          className={`pointer-events-auto max-w-2xl rounded-2xl border p-3 text-white shadow-xl backdrop-blur-md transition-colors ${
            visualAlertActive
              ? "border-rose-400/90 bg-rose-950/92"
              : "border-slate-700/75 bg-slate-950/88"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${
                visualAlertActive ? "bg-rose-600" : "bg-[var(--brand-maroon)]"
              }`}
            >
              {visualAlertActive ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <Bot className="h-5 w-5" />
              )}
            </div>
            <div aria-live="polite" className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold tracking-wider text-rose-200 uppercase">
                    AIVA Co-Intern
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${MOOD_TAG[aivaMood].className}`}
                  >
                    {MOOD_TAG[aivaMood].label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={replayAivaSpeech}
                  className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-white/20"
                >
                  <RotateCw className="h-3 w-3" />
                  Replay
                </button>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200 sm:text-sm">
                {aivaMessage}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Quick-Jump Rail */}
        <div className="pointer-events-auto overflow-x-auto rounded-2xl border border-slate-700/75 bg-slate-950/88 p-2 text-white shadow-xl backdrop-blur-md">
          {activeRoom === "lobby" ? (
            <div className="flex items-stretch gap-2">
              {LOBBY_PORTALS.map((portal) => {
                const isUnlocked = unlockedRooms.includes(portal.roomId);
                return (
                  <button
                    key={portal.roomId}
                    type="button"
                    onClick={() => enterRoom(portal.roomId)}
                    className="flex min-w-[180px] flex-1 items-center justify-between gap-2.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-left transition-all hover:border-white/40 hover:bg-slate-800"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                        style={{ backgroundColor: portal.accentHex }}
                      >
                        {portal.roomId}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-white">
                          {portal.roomName}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {isUnlocked
                            ? `${portal.title} · Unlocked`
                            : `Locked · ${portal.priceLabel}`}
                        </p>
                      </div>
                    </div>
                    {isUnlocked ? (
                      <Unlock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              {roomStations.map((station) => {
                const isFocused = activeStationId === station.id;
                const isDone = completedStations.includes(station.id);
                const grade = stationGrades[station.id];
                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => focusStation(station.id)}
                    className={`flex min-w-[92px] flex-1 flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-all ${
                      isFocused
                        ? "border-white bg-white text-slate-950"
                        : "border-slate-700 bg-slate-900/90 text-slate-200 hover:border-slate-500 hover:bg-slate-800"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between text-[10px] font-extrabold">
                      <span>S{String(station.stationNumber).padStart(2, "0")}</span>
                      {isDone ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : grade ? (
                        <span className="text-[9px] text-amber-400">
                          {grade.scoreAwarded}/10
                        </span>
                      ) : station.isMandatorySafety ? (
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                      ) : null}
                    </div>
                    <span className="mt-0.5 line-clamp-1 text-[11px] font-semibold">
                      {station.title}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
