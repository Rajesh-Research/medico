"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Contrast,
  FileText,
  Lock,
  Moon,
  Receipt,
  RotateCw,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Sun,
  Unlock,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  getRoomById,
  getStationById,
  getStationsByRoom,
  HOSPITAL_STATIONS,
  LOBBY_PORTALS,
} from "@/data/hospital-layout";
import { getInteractionTypeLabel } from "@/data/kb/helpers";
import type { PublicChallengePayload } from "@/data/kb/types";
import { getRandomizedRoomStations } from "@/lib/assessment/randomize";
import type { AivaMood, GraphicsPreference } from "@/lib/supabase/database.types";
import {
  useHospital3DStore,
  type HospitalSceneTheme,
} from "@/store/useHospital3DStore";
import { StationChallengePanel } from "@/components/assessment/StationChallengePanel";
import type { HospitalAdminQaInfo } from "@/components/hospital/HospitalShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const MOOD_TAG: Record<AivaMood, { label: string; className: string }> = {
  neutral: {
    label: "Neutral",
    className: "bg-sky-500/25 text-sky-100 border-sky-400/50",
  },
  hinting: {
    label: "Hinting",
    className: "bg-teal-500/25 text-teal-100 border-teal-400/50",
  },
  alert: {
    label: "Safety Alert",
    className: "bg-amber-500/25 text-amber-100 border-amber-400/50",
  },
  celebrating: {
    label: "Celebrating",
    className: "bg-[#86C232]/25 text-[#D9F99D] border-[#86C232]/60",
  },
};

interface HospitalHUDProps {
  publicChallenges?: Record<string, PublicChallengePayload>;
  questionOrderSeed?: string | null;
  adminQa?: HospitalAdminQaInfo;
  renderEngine?: "webgl" | "software_3d";
  webglDiagnostic?: string | null;
  onRetryWebGL?: () => void;
}

export function HospitalHUD({
  publicChallenges = {},
  questionOrderSeed = null,
  adminQa,
  renderEngine = "webgl",
  webglDiagnostic = null,
  onRetryWebGL,
}: HospitalHUDProps) {
  const activeRoom = useHospital3DStore((s) => s.activeRoom);
  const activeStationId = useHospital3DStore((s) => s.activeStationId);
  const aivaMood = useHospital3DStore((s) => s.aivaMood);
  const aivaMessage = useHospital3DStore((s) => s.aivaMessage);
  const visualAlertActive = useHospital3DStore((s) => s.visualAlertActive);
  const audioEnabled = useHospital3DStore((s) => s.audioEnabled);
  const graphicsMode = useHospital3DStore((s) => s.graphicsMode);
  const sceneTheme = useHospital3DStore((s) => s.sceneTheme);
  const completedStations = useHospital3DStore((s) => s.completedStations);
  const stationGrades = useHospital3DStore((s) => s.stationGrades);
  const level5StoryFlags = useHospital3DStore((s) => s.level5StoryFlags);
  const unlockedRooms = useHospital3DStore((s) => s.unlockedRooms);

  const goToLobby = useHospital3DStore((s) => s.goToLobby);
  const enterRoom = useHospital3DStore((s) => s.enterRoom);
  const focusStation = useHospital3DStore((s) => s.focusStation);
  const clearStationFocus = useHospital3DStore((s) => s.clearStationFocus);
  const setGraphicsMode = useHospital3DStore((s) => s.setGraphicsMode);
  const setSceneTheme = useHospital3DStore((s) => s.setSceneTheme);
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

  const [dismissedFullScreen, setDismissedFullScreen] = React.useState(false);
  const dismissedFullScreenRef = React.useRef(false);

  // Reset dismissal whenever the user switches rooms or returns to lobby
  React.useEffect(() => {
    dismissedFullScreenRef.current = false;
    setDismissedFullScreen(false);
  }, [activeRoom]);

  // Open Question 1 full-screen automatically on launching an unlocked level
  React.useEffect(() => {
    if (
      activeRoom !== "lobby" &&
      !activeStationId &&
      !dismissedFullScreen &&
      !dismissedFullScreenRef.current &&
      orderedRoomStations.length > 0
    ) {
      focusStation(orderedRoomStations[0].id);
    }
  }, [
    activeRoom,
    activeStationId,
    dismissedFullScreen,
    orderedRoomStations,
    focusStation,
  ]);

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

  const themeOptions: {
    id: HospitalSceneTheme;
    label: string;
    Icon: typeof Moon;
  }[] = [
    { id: "carbon_dark", label: "Dark", Icon: Moon },
    { id: "mixed", label: "Mixed", Icon: Contrast },
    { id: "clinical_white", label: "White", Icon: Sun },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between gap-2 p-3 sm:p-4">
      {/* Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-[#5A6066] bg-[#16191D]/95 px-3.5 py-2 text-white shadow-lg">
          {activeRoom !== "lobby" ? (
            <button
              type="button"
              onClick={goToLobby}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#5A6066] bg-[#222629] px-2.5 py-1 text-xs font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232] hover:text-[#86C232]"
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
              <Sparkles className="h-4 w-4 text-[#86C232]" />
            )}
            <span className="text-xs font-bold tracking-wide text-[#FFFFFF] sm:text-sm">
              {activeRoomSpec
                ? `${activeRoomSpec.roomId} · ${activeRoomSpec.roomName}`
                : "Central Digital Hospital Lobby"}
            </span>
          </div>

          <span className="hidden h-4 w-px bg-[#474B4F] sm:inline-block" />

          <span className="rounded-full bg-[#61892F] px-2.5 py-0.5 text-[11px] font-bold text-white">
            {completedStations.length} / {HOSPITAL_STATIONS.length} Inspected
          </span>

          {activeRoomSpec ? (
            <>
              <span
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold text-white"
                style={{
                  borderColor: `${activeRoomSpec.accentHex}AA`,
                  backgroundColor: `${activeRoomSpec.accentHex}40`,
                }}
              >
                {activeRoomSpec.roomId} Score: {roomScore}/100 &middot; Safety:{" "}
                {roomSafetyPassed ? "Passed" : "Pending"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#61892F] bg-[#24301C] px-2.5 py-0.5 text-[11px] font-bold text-[#BEF264]">
                <Shuffle className="h-3 w-3" />
                {questionOrderSeed ? "Randomized Order" : "QA Canonical Order"}
              </span>
              <a
                href={`/api/resources/${activeRoomSpec.roomId}/pdf`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hud-study-resource-pdf"
                className="inline-flex items-center gap-1 rounded-full border border-[#86C232]/70 bg-[#1B1E21] px-2.5 py-0.5 text-[11px] font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232] hover:bg-[#24301C] hover:text-[#BEF264]"
              >
                <FileText className="h-3 w-3 text-[#86C232]" />
                {activeRoomSpec.roomId} Resource PDF
              </a>
            </>
          ) : null}

          {activeRoom === "L5" ? (
            <span className="rounded-full border border-rose-400/50 bg-rose-900/50 px-2.5 py-0.5 text-[11px] font-bold text-rose-100">
              2030 Bridge: {l5CleanCount}/10 Clean
              {l5AlertCount > 0 ? ` · ${l5AlertCount} Alert` : ""}
            </span>
          ) : null}
        </div>

        {/* Graphics Mode + Background Theme Slicer + Audio Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-[#5A6066] bg-[#16191D]/95 p-1.5 text-white shadow-lg">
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
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  graphicsMode === opt.id
                    ? "bg-[#86C232] text-[#181B1E]"
                    : "text-[#E6E9EB] hover:bg-[#2A2E32] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="hidden h-5 w-px bg-[#474B4F] sm:inline-block" />

          <div
            role="group"
            aria-label="3D hospital background theme"
            data-testid="hospital-theme-slicer"
            className="flex items-center gap-1 rounded-xl border border-[#474B4F] bg-[#222629] p-0.5"
          >
            {themeOptions.map(({ id, label, Icon }) => {
              const active = sceneTheme === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSceneTheme(id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                    active
                      ? "bg-[#86C232] text-[#181B1E]"
                      : "text-[#E6E9EB] hover:bg-[#2A2E32] hover:text-white"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={audioEnabled}
            onClick={toggleAudio}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
              audioEnabled
                ? "border-[#86C232] bg-[#26321D] text-[#BEF264]"
                : "border-[#5A6066] bg-[#222629] text-[#E6E9EB] hover:bg-[#2A2E32]"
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
            className="inline-flex items-center gap-1 rounded-lg border border-[#5A6066] bg-[#222629] px-2.5 py-1.5 text-xs font-bold text-[#E6E9EB] transition-colors hover:border-[#86C232] hover:text-white"
          >
            <Receipt className="h-3.5 w-3.5" />
            Payments
          </Link>

          {renderEngine === "software_3d" ? (
            <div
              data-testid="software-3d-pill"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-sky-900/40 px-2.5 py-1 text-xs font-bold text-sky-100"
              title={
                webglDiagnostic
                  ? `${webglDiagnostic} To restore GPU WebGL, restart all Chrome/Edge windows or enable Graphics Acceleration in browser settings.`
                  : "Running on Zero-WebGL 3D Compatibility Engine. Restart all Chrome/Edge windows or enable Graphics Acceleration to restore GPU WebGL."
              }
            >
              <span>3D Compatibility</span>
              {onRetryWebGL ? (
                <button
                  type="button"
                  onClick={onRetryWebGL}
                  className="inline-flex items-center gap-1 rounded bg-sky-500/30 px-1.5 py-0.5 text-[11px] font-bold text-white transition-colors hover:bg-sky-500/50"
                >
                  <RotateCw className="h-3 w-3" />
                  Retry GPU WebGL
                </button>
              ) : null}
            </div>
          ) : null}

          {adminQa?.active ? (
            <>
              <span
                data-testid="hospital-qa-active-badge"
                className="inline-flex items-center gap-1 rounded-lg border border-[#86C232]/70 bg-[#26321D] px-2.5 py-1.5 text-xs font-bold text-[#BEF264]"
              >
                {adminQa.roleLabel ?? "Super Admin"} QA · All 50 Unlocked
              </span>
              <Link
                href={`/admin?tab=challenges${activeStationId ? `&station=${activeStationId}` : ""}`}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/50 bg-[#2E2616] px-2.5 py-1.5 text-xs font-bold text-amber-100 transition-colors hover:bg-[#3A301C]"
              >
                Inspect in /admin
              </Link>
              <Link
                href="/hospital"
                className="inline-flex items-center gap-1 rounded-lg border border-[#5A6066] bg-[#222629] px-2.5 py-1.5 text-xs font-bold text-[#E6E9EB] transition-colors hover:bg-[#2A2E32]"
              >
                Exit QA
              </Link>
            </>
          ) : adminQa?.allowed ? (
            <Link
              href="/hospital?adminPreview=1"
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/50 bg-[#2E2616] px-2.5 py-1.5 text-xs font-bold text-amber-100 transition-colors hover:bg-[#3A301C]"
            >
              Super Admin QA
            </Link>
          ) : null}
        </div>
      </div>

      {/* Full-Screen Clean Question View (portaled above SiteHeader stacking context) */}
      {focusedStation && activeRoomSpec && typeof document !== "undefined"
        ? createPortal(
            <div
              data-testid="fullscreen-question-view"
              className="pointer-events-auto fixed inset-0 z-50 flex flex-col bg-[#14171A] text-[#FFFFFF]"
            >
          {/* Clean Top Bar */}
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#34383C] bg-[#16191D] px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={goToLobby}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#5A6066] bg-[#222629] px-3 py-1.5 text-xs font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232] hover:text-[#86C232]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Lobby
              </button>
              <span
                className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-white"
                style={{ backgroundColor: activeRoomSpec.accentHex }}
              >
                {activeRoomSpec.roomId} · {activeRoomSpec.title}
              </span>
              {focusedIdx >= 0 ? (
                <span className="rounded-full bg-[#86C232] px-3 py-1 text-xs font-bold text-[#181B1E]">
                  Question {focusedIdx + 1} of {orderedRoomStations.length}
                </span>
              ) : null}
              <span className="rounded-full border border-[#5A6066] bg-[#222629] px-3 py-1 text-xs font-bold text-[#E6E9EB]">
                Score: {roomScore}/100 · Safety:{" "}
                {roomSafetyPassed ? "Passed" : "Pending"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/resources/${activeRoomSpec.roomId}/pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#61892F] bg-[#1B1E21] px-3 py-1.5 text-xs font-bold text-[#BEF264] transition-colors hover:border-[#86C232] hover:bg-[#24301C] hover:text-[#FFFFFF]"
              >
                <FileText className="h-3.5 w-3.5" />
                Study Material PDF
              </a>
              <button
                type="button"
                aria-pressed={audioEnabled}
                onClick={toggleAudio}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  audioEnabled
                    ? "border-[#86C232] bg-[#26321D] text-[#BEF264]"
                    : "border-[#5A6066] bg-[#222629] text-[#E6E9EB] hover:bg-[#2A2E32]"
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
              <button
                type="button"
                onClick={() => {
                  dismissedFullScreenRef.current = true;
                  setDismissedFullScreen(true);
                  clearStationFocus();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#5A6066] bg-[#222629] px-3 py-1.5 text-xs font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232] hover:text-[#86C232]"
              >
                <Box className="h-3.5 w-3.5" />
                3D Room View
              </button>
            </div>
          </header>

          {/* Centered Spacious Reading Area */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-8 sm:py-8">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                    style={{ backgroundColor: activeRoomSpec.accentHex }}
                  >
                    {focusedStation.id}
                  </span>
                  <Badge
                    variant="outline"
                    className="border-[#5A6066] bg-[#222629] text-xs font-bold text-[#E6E9EB]"
                  >
                    {getInteractionTypeLabel(focusedStation.interactionType)}
                  </Badge>
                  {focusedStation.isMandatorySafety ? (
                    <Badge
                      variant="outline"
                      className="border-amber-400/60 bg-[#2E2616] text-xs font-bold text-amber-200"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Mandatory Safety Gate
                    </Badge>
                  ) : null}
                </div>
                <h2 className="text-xl font-bold leading-tight text-[#FFFFFF] sm:text-2xl">
                  {focusedStation.title}
                </h2>
              </div>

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
                    dismissedFullScreenRef.current = false;
                    setDismissedFullScreen(false);
                    focusStation(orderedRoomStations[focusedIdx + 1].id);
                  }
                }}
              />
            </div>
          </div>

          {/* Clean Bottom Question Navigation Footer */}
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#34383C] bg-[#16191D] px-4 py-3 sm:px-6">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={focusedIdx <= 0}
              aria-label="Previous question"
              onClick={() => {
                if (focusedIdx > 0) {
                  dismissedFullScreenRef.current = false;
                  setDismissedFullScreen(false);
                  focusStation(orderedRoomStations[focusedIdx - 1].id);
                }
              }}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {orderedRoomStations.map((st, idx) => {
                const isActive = st.id === focusedStation.id;
                const isDone = completedStations.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => {
                      dismissedFullScreenRef.current = false;
                      setDismissedFullScreen(false);
                      focusStation(st.id);
                    }}
                    className={`inline-flex h-8 min-w-[2.5rem] items-center justify-center gap-1 rounded-lg border px-2 text-xs font-bold transition-colors ${
                      isActive
                        ? "border-[#86C232] bg-[#86C232] text-[#181B1E]"
                        : isDone
                          ? "border-[#61892F] bg-[#24301C] text-[#BEF264] hover:border-[#86C232]"
                          : st.isMandatorySafety
                            ? "border-amber-400/60 bg-[#2E2616] text-amber-200 hover:border-amber-300"
                            : "border-[#5A6066] bg-[#222629] text-[#E6E9EB] hover:border-[#86C232]/70"
                    }`}
                  >
                    Q{idx + 1}
                    {isDone && !isActive ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={
                focusedIdx < 0 ||
                focusedIdx >= orderedRoomStations.length - 1
              }
              aria-label="Next question"
              onClick={() => {
                if (
                  focusedIdx >= 0 &&
                  focusedIdx < orderedRoomStations.length - 1
                ) {
                  dismissedFullScreenRef.current = false;
                  setDismissedFullScreen(false);
                  focusStation(orderedRoomStations[focusedIdx + 1].id);
                }
              }}
            >
              Next Question
              <ChevronRight className="h-4 w-4" />
            </Button>
          </footer>
            </div>,
            document.body
          )
        : null}

      {/* Spacer keeping AIVA & Bottom Rail docked when viewing 3D scene */}
      <div className="min-h-0 flex-1" />

      {/* Bottom Area: AIVA Dialogue + Quick-Jump Rail */}
      <div className="flex shrink-0 flex-col gap-2.5">
        <div
          className={`pointer-events-auto max-w-2xl rounded-2xl border p-3 text-white shadow-xl transition-colors duration-150 ${
            visualAlertActive
              ? "border-rose-400/90 bg-rose-950/95"
              : "border-[#5A6066] bg-[#16191D]/95"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${
                visualAlertActive ? "bg-rose-600" : "bg-[#61892F]"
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
                  <span className="text-xs font-bold tracking-wider text-[#A3DA54] uppercase">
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
                  className="inline-flex items-center gap-1 rounded-md border border-[#5A6066] bg-[#222629] px-2 py-0.5 text-[10px] font-bold text-[#FFFFFF] hover:border-[#86C232] hover:text-[#86C232]"
                >
                  <RotateCw className="h-3 w-3" />
                  Replay
                </button>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#F1F5F9] sm:text-sm">
                {aivaMessage}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Quick-Jump Rail */}
        <div className="pointer-events-auto overflow-x-auto rounded-2xl border border-[#5A6066] bg-[#16191D]/95 p-2 text-white shadow-xl">
          {activeRoom === "lobby" ? (
            <div className="flex items-stretch gap-2">
              {LOBBY_PORTALS.map((portal) => {
                const isUnlocked = unlockedRooms.includes(portal.roomId);
                return (
                  <button
                    key={portal.roomId}
                    type="button"
                    onClick={() => enterRoom(portal.roomId)}
                    className="flex min-w-[185px] flex-1 items-center justify-between gap-2.5 rounded-xl border border-[#5A6066] bg-[#222629] px-3 py-2 text-left transition-colors duration-150 hover:border-[#86C232] hover:bg-[#2A2E32]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                        style={{ backgroundColor: portal.accentHex }}
                      >
                        {portal.roomId}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#FFFFFF]">
                          {portal.roomName}
                        </p>
                        <p className="text-[11px] font-medium text-[#D4D7D9]">
                          {isUnlocked
                            ? `${portal.title} · Unlocked`
                            : `Locked · ${portal.priceLabel}`}
                        </p>
                      </div>
                    </div>
                    {isUnlocked ? (
                      <Unlock className="h-3.5 w-3.5 shrink-0 text-[#86C232]" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              {orderedRoomStations.map((station, idx) => {
                const isFocused = activeStationId === station.id;
                const isDone = completedStations.includes(station.id);
                const grade = stationGrades[station.id];
                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => {
                      dismissedFullScreenRef.current = false;
                      setDismissedFullScreen(false);
                      focusStation(station.id);
                    }}
                    className={`flex min-w-[106px] flex-1 flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-colors duration-150 ${
                      isFocused
                        ? "border-[#86C232] bg-[#86C232] text-[#181B1E]"
                        : "border-[#5A6066] bg-[#222629] text-[#FFFFFF] hover:border-[#86C232]/70 hover:bg-[#2A2E32]"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between text-[11px] font-bold">
                      <span>
                        Q{idx + 1} · {station.id}
                      </span>
                      {isDone ? (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 ${isFocused ? "text-[#181B1E]" : "text-[#86C232]"}`}
                        />
                      ) : grade ? (
                        <span
                          className={`text-[10px] font-bold ${isFocused ? "text-[#181B1E]" : "text-amber-300"}`}
                        >
                          {grade.scoreAwarded}/10
                        </span>
                      ) : station.isMandatorySafety ? (
                        <ShieldAlert
                          className={`h-3.5 w-3.5 ${isFocused ? "text-[#181B1E]" : "text-amber-300"}`}
                        />
                      ) : null}
                    </div>
                    <span
                      className={`mt-0.5 line-clamp-1 text-[11px] font-semibold ${
                        isFocused ? "text-[#181B1E]" : "text-[#E6E9EB]"
                      }`}
                    >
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
