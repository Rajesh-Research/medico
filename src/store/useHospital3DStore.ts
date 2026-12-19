import { create } from "zustand";
import {
  getRoomById,
  getStationById,
  HOSPITAL_ROOMS,
  LOBBY_CAMERA,
  LOBBY_RADIUS,
  LOBBY_WELCOME_MESSAGE,
  type HospitalRoomId,
  type LevelRoomId,
} from "@/data/hospital-layout";
import type { GradeResult } from "@/data/kb/types";
import type { AivaMood, GraphicsPreference } from "@/lib/supabase/database.types";

export type CameraTransitionMode =
  | "lobby_overview"
  | "portal_entry"
  | "room_overview"
  | "station_focus"
  | "waypoint";

export type HospitalSceneTheme = "carbon_dark" | "mixed" | "clinical_white";

export interface StationGradeRecord {
  scoreAwarded: number;
  maxPoints: number;
  passed: boolean;
  isMandatorySafety: boolean;
  feedbackSummary: string;
}

export interface AivaHistoryEntry {
  id: string;
  mood: AivaMood;
  text: string;
  stationId: string | null;
}

export interface Hospital3DState {
  activeRoom: HospitalRoomId;
  activeStationId: string | null;
  hoveredStationId: string | null;
  hoveredPortalRoom: LevelRoomId | null;
  cameraTransitionMode: CameraTransitionMode;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  cameraTransitionNonce: number;
  waypointTarget: [number, number, number] | null;
  aivaMood: AivaMood;
  aivaMessage: string;
  aivaTargetPosition: [number, number, number];
  aivaSpeechNonce: number;
  aivaHistory: AivaHistoryEntry[];
  visualAlertActive: boolean;
  visualAlertStationId: string | null;
  audioEnabled: boolean;
  graphicsMode: GraphicsPreference;
  sceneTheme: HospitalSceneTheme;
  completedStations: string[];
  stationGrades: Record<string, StationGradeRecord>;
  level5StoryFlags: Record<string, "clean" | "compromised">;
  unlockedRooms: LevelRoomId[];
  lockedRoomPrompt: LevelRoomId | null;
  hydrated: boolean;

  goToLobby: () => void;
  enterRoom: (roomId: LevelRoomId) => void;
  openLockedRoomPrompt: (roomId: LevelRoomId) => void;
  closeLockedRoomPrompt: () => void;
  focusStation: (stationId: string) => void;
  clearStationFocus: () => void;
  setWaypoint: (point: [number, number, number]) => void;
  setGraphicsMode: (mode: GraphicsPreference) => void;
  setSceneTheme: (theme: HospitalSceneTheme) => void;
  toggleAudio: () => void;
  setAivaState: (mood: AivaMood, message: string, stationId?: string | null) => void;
  replayAivaSpeech: () => void;
  triggerVisualAlert: (stationId: string | null) => void;
  clearVisualAlert: () => void;
  recordStationGrade: (grade: GradeResult, storyFlagKey?: string) => void;
  toggleStationPreviewComplete: (stationId: string) => void;
  setHoveredStation: (stationId: string | null) => void;
  setHoveredPortal: (roomId: LevelRoomId | null) => void;
  hydrateFromProfile: (prefs: {
    graphicsMode?: GraphicsPreference;
    unlockedRooms?: LevelRoomId[];
    completedStations?: string[];
  }) => void;
}

function appendHistory(
  history: AivaHistoryEntry[],
  mood: AivaMood,
  text: string,
  stationId: string | null
): AivaHistoryEntry[] {
  const entry: AivaHistoryEntry = {
    id: `${Date.now()}-${history.length}`,
    mood,
    text,
    stationId,
  };
  return [...history, entry].slice(-12);
}

function clampToRoomBounds(
  point: [number, number, number],
  activeRoom: HospitalRoomId
): [number, number, number] {
  const maxRadius =
    activeRoom === "lobby"
      ? LOBBY_RADIUS - 2.2
      : HOSPITAL_ROOMS[activeRoom].walkRadius - 1.5;

  const [x, , z] = point;
  const dist = Math.hypot(x, z);
  if (dist <= maxRadius || dist === 0) {
    return [Number(x.toFixed(2)), 0, Number(z.toFixed(2))];
  }

  const scale = maxRadius / dist;
  return [
    Number((x * scale).toFixed(2)),
    0,
    Number((z * scale).toFixed(2)),
  ];
}

export const useHospital3DStore = create<Hospital3DState>((set, get) => ({
  activeRoom: "lobby",
  activeStationId: null,
  hoveredStationId: null,
  hoveredPortalRoom: null,
  cameraTransitionMode: "lobby_overview",
  cameraPosition: LOBBY_CAMERA.position,
  cameraTarget: LOBBY_CAMERA.target,
  cameraTransitionNonce: 0,
  waypointTarget: null,
  aivaMood: "neutral",
  aivaMessage: LOBBY_WELCOME_MESSAGE,
  aivaTargetPosition: [2.8, 2.45, 2.6],
  aivaSpeechNonce: 0,
  aivaHistory: [
    {
      id: "init-lobby",
      mood: "neutral",
      text: LOBBY_WELCOME_MESSAGE,
      stationId: null,
    },
  ],
  visualAlertActive: false,
  visualAlertStationId: null,
  audioEnabled: false,
  graphicsMode: "high_3d",
  sceneTheme: "carbon_dark",
  completedStations: [],
  stationGrades: {},
  level5StoryFlags: {},
  unlockedRooms: [],
  lockedRoomPrompt: null,
  hydrated: false,

  goToLobby: () =>
    set((state) => ({
      activeRoom: "lobby",
      activeStationId: null,
      hoveredStationId: null,
      hoveredPortalRoom: null,
      lockedRoomPrompt: null,
      cameraTransitionMode: "lobby_overview",
      cameraPosition: LOBBY_CAMERA.position,
      cameraTarget: LOBBY_CAMERA.target,
      cameraTransitionNonce: state.cameraTransitionNonce + 1,
      waypointTarget: null,
      aivaMood: "neutral",
      aivaMessage: LOBBY_WELCOME_MESSAGE,
      aivaTargetPosition: [2.8, 2.45, 2.6],
      aivaSpeechNonce: state.aivaSpeechNonce + 1,
      aivaHistory: appendHistory(
        state.aivaHistory,
        "neutral",
        LOBBY_WELCOME_MESSAGE,
        null
      ),
      visualAlertActive: false,
      visualAlertStationId: null,
    })),

  enterRoom: (roomId) => {
    const room = getRoomById(roomId);
    if (!get().unlockedRooms.includes(roomId)) {
      const lockMsg = `${room.roomId} (${room.roomName}) is locked. Complete one-time INR Razorpay checkout to unlock all 10 deterministic stations in this wing.`;
      set((state) => ({
        hoveredPortalRoom: null,
        lockedRoomPrompt: roomId,
        aivaMood: "hinting",
        aivaMessage: lockMsg,
        aivaSpeechNonce: state.aivaSpeechNonce + 1,
        aivaHistory: appendHistory(state.aivaHistory, "hinting", lockMsg, null),
      }));
      return;
    }

    set((state) => ({
      activeRoom: roomId,
      activeStationId: null,
      hoveredStationId: null,
      hoveredPortalRoom: null,
      lockedRoomPrompt: null,
      cameraTransitionMode: "room_overview",
      cameraPosition: room.overviewCamera.position,
      cameraTarget: room.overviewCamera.target,
      cameraTransitionNonce: state.cameraTransitionNonce + 1,
      waypointTarget: null,
      aivaMood: room.welcomeMood,
      aivaMessage: room.welcomeDialogue,
      aivaTargetPosition: [0, 2.75, 5.2],
      aivaSpeechNonce: state.aivaSpeechNonce + 1,
      aivaHistory: appendHistory(
        state.aivaHistory,
        room.welcomeMood,
        room.welcomeDialogue,
        null
      ),
      visualAlertActive: false,
      visualAlertStationId: null,
    }));
  },

  openLockedRoomPrompt: (roomId) => set({ lockedRoomPrompt: roomId }),

  closeLockedRoomPrompt: () => set({ lockedRoomPrompt: null }),

  focusStation: (stationId) => {
    const station = getStationById(stationId);
    if (!station) return;

    if (!get().unlockedRooms.includes(station.roomId)) {
      get().openLockedRoomPrompt(station.roomId);
      return;
    }

    const [sx, sy, sz] = station.position;
    const [dx, dy, dz] = station.aivaOffset;

    set((state) => ({
      activeRoom: station.roomId,
      activeStationId: station.id,
      hoveredStationId: null,
      hoveredPortalRoom: null,
      cameraTransitionMode: "station_focus",
      cameraPosition: station.cameraPosition,
      cameraTarget: station.cameraTarget,
      cameraTransitionNonce: state.cameraTransitionNonce + 1,
      waypointTarget: null,
      aivaMood: station.aivaMood,
      aivaMessage: station.aivaDialogue,
      aivaTargetPosition: [
        Number((sx + dx).toFixed(2)),
        Number((sy + dy).toFixed(2)),
        Number((sz + dz).toFixed(2)),
      ],
      aivaSpeechNonce: state.aivaSpeechNonce + 1,
      aivaHistory: appendHistory(
        state.aivaHistory,
        station.aivaMood,
        station.aivaDialogue,
        station.id
      ),
      visualAlertActive: false,
      visualAlertStationId: null,
    }));
  },

  clearStationFocus: () => {
    const { activeRoom } = get();
    if (activeRoom === "lobby") {
      get().goToLobby();
      return;
    }

    const room = getRoomById(activeRoom);
    set((state) => ({
      activeStationId: null,
      cameraTransitionMode: "room_overview",
      cameraPosition: room.overviewCamera.position,
      cameraTarget: room.overviewCamera.target,
      cameraTransitionNonce: state.cameraTransitionNonce + 1,
      aivaMood: room.welcomeMood,
      aivaMessage: room.welcomeDialogue,
      aivaTargetPosition: [0, 2.75, 5.2],
      aivaSpeechNonce: state.aivaSpeechNonce + 1,
      visualAlertActive: false,
      visualAlertStationId: null,
    }));
  },

  setWaypoint: (point) => {
    const { activeRoom } = get();
    const clamped = clampToRoomBounds(point, activeRoom);
    const [wx, , wz] = clamped;

    const dist = Math.hypot(wx, wz) || 1;
    const camDistOffset = 4.6;
    const camX = Number((wx + (wx / dist) * camDistOffset).toFixed(2));
    const camZ = Number((wz + (wz / dist) * camDistOffset).toFixed(2));

    set((state) => ({
      activeStationId: null,
      cameraTransitionMode: "waypoint",
      waypointTarget: clamped,
      cameraPosition: [camX, 3.2, camZ],
      cameraTarget: [wx, 1.3, wz],
      cameraTransitionNonce: state.cameraTransitionNonce + 1,
      aivaTargetPosition: [
        Number((wx + 1.2).toFixed(2)),
        2.3,
        Number((wz + 1.2).toFixed(2)),
      ],
    }));
  },

  setGraphicsMode: (mode) => set({ graphicsMode: mode }),

  setSceneTheme: (theme) => set({ sceneTheme: theme }),

  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),

  setAivaState: (mood, message, stationId = null) =>
    set((state) => ({
      aivaMood: mood,
      aivaMessage: message,
      aivaSpeechNonce: state.aivaSpeechNonce + 1,
      aivaHistory: appendHistory(state.aivaHistory, mood, message, stationId),
    })),

  replayAivaSpeech: () =>
    set((state) => ({
      aivaSpeechNonce: state.aivaSpeechNonce + 1,
    })),

  triggerVisualAlert: (stationId) =>
    set({
      visualAlertActive: true,
      visualAlertStationId: stationId,
    }),

  clearVisualAlert: () =>
    set({
      visualAlertActive: false,
      visualAlertStationId: null,
    }),

  recordStationGrade: (grade, storyFlagKey) =>
    set((state) => {
      const nextCompleted = grade.passed
        ? Array.from(new Set([...state.completedStations, grade.stationId]))
        : state.completedStations.filter((id) => id !== grade.stationId);

      const resolvedFlagKey =
        storyFlagKey ??
        (grade.stationId.startsWith("L5-S") ? grade.stationId : undefined);
      const nextLevel5Flags = resolvedFlagKey
        ? {
            ...state.level5StoryFlags,
            [resolvedFlagKey]:
              grade.passed && !grade.triggersVisualAlert
                ? ("clean" as const)
                : ("compromised" as const),
          }
        : state.level5StoryFlags;

      return {
        completedStations: nextCompleted,
        stationGrades: {
          ...state.stationGrades,
          [grade.stationId]: {
            scoreAwarded: grade.scoreAwarded,
            maxPoints: grade.maxPoints,
            passed: grade.passed,
            isMandatorySafety: grade.isMandatorySafety,
            feedbackSummary: grade.feedbackSummary,
          },
        },
        level5StoryFlags: nextLevel5Flags,
        aivaMood: grade.aivaMood,
        aivaMessage: grade.aivaReaction,
        aivaSpeechNonce: state.aivaSpeechNonce + 1,
        aivaHistory: appendHistory(
          state.aivaHistory,
          grade.aivaMood,
          grade.aivaReaction,
          grade.stationId
        ),
        visualAlertActive: grade.triggersVisualAlert,
        visualAlertStationId: grade.triggersVisualAlert ? grade.stationId : null,
      };
    }),

  toggleStationPreviewComplete: (stationId) => {
    const station = getStationById(stationId);
    if (!station) return;

    set((state) => {
      const exists = state.completedStations.includes(stationId);
      const nextCompleted = exists
        ? state.completedStations.filter((id) => id !== stationId)
        : [...state.completedStations, stationId];
      const nextMood = exists ? station.aivaMood : "celebrating";
      const nextMessage = exists
        ? `Station ${station.id} reset to pending inspection.`
        : `Well done! ${station.id} (${station.title}) marked inspected. Watch the floor conduit and Lobby Neural-DNA helix illuminate!`;

      return {
        completedStations: nextCompleted,
        aivaMood: nextMood,
        aivaMessage: nextMessage,
        aivaSpeechNonce: state.aivaSpeechNonce + 1,
        aivaHistory: appendHistory(
          state.aivaHistory,
          nextMood,
          nextMessage,
          station.id
        ),
        visualAlertActive: false,
        visualAlertStationId: null,
      };
    });
  },

  setHoveredStation: (stationId) => set({ hoveredStationId: stationId }),

  setHoveredPortal: (roomId) => set({ hoveredPortalRoom: roomId }),

  hydrateFromProfile: (prefs) =>
    set((state) => {
      const nextUnlocked =
        prefs.unlockedRooms !== undefined
          ? prefs.unlockedRooms
          : state.unlockedRooms;

      const activeStillAllowed =
        state.activeRoom === "lobby" || nextUnlocked.includes(state.activeRoom);

      return {
        hydrated: true,
        graphicsMode: !state.hydrated
          ? (prefs.graphicsMode ?? state.graphicsMode)
          : state.graphicsMode,
        unlockedRooms: nextUnlocked,
        completedStations: !state.hydrated
          ? (prefs.completedStations ?? state.completedStations)
          : state.completedStations,
        activeRoom: activeStillAllowed ? state.activeRoom : "lobby",
        activeStationId: activeStillAllowed ? state.activeStationId : null,
      };
    }),
}));
