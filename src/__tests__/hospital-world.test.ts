import { beforeEach, describe, expect, it } from "vitest";
import {
  getRoomById,
  getStationsByRoom,
  HOSPITAL_STATIONS,
  LOBBY_PORTALS,
  type LevelRoomId,
} from "@/data/hospital-layout";
import { useHospital3DStore } from "@/store/useHospital3DStore";

describe("50-Station Digital Hospital World & Spatial Layout", () => {
  it("defines 5 Lobby portals with exact brand level colors", () => {
    expect(LOBBY_PORTALS).toHaveLength(5);
    const hexByRoom = Object.fromEntries(
      LOBBY_PORTALS.map((p) => [p.roomId, p.accentHex])
    );
    expect(hexByRoom).toEqual({
      L1: "#2563EB",
      L2: "#0D9488",
      L3: "#7C3AED",
      L4: "#D97706",
      L5: "#BE123C",
    });
  });

  it("defines 50 unique stations (10 per room) with a mandatory safety station per wing", () => {
    expect(HOSPITAL_STATIONS).toHaveLength(50);

    const rooms: LevelRoomId[] = ["L1", "L2", "L3", "L4", "L5"];
    const uniqueIds = new Set(HOSPITAL_STATIONS.map((s) => s.id));
    expect(uniqueIds.size).toBe(50);

    for (const roomId of rooms) {
      const room = getRoomById(roomId);
      expect(room.roomName.length).toBeGreaterThan(3);

      const stations = getStationsByRoom(roomId);
      expect(stations).toHaveLength(10);
      expect(stations.filter((s) => s.isMandatorySafety)).toHaveLength(1);

      // Verify station positions do not overlap each other
      for (let i = 0; i < stations.length; i++) {
        for (let j = i + 1; j < stations.length; j++) {
          const dist = Math.hypot(
            stations[i].position[0] - stations[j].position[0],
            stations[i].position[2] - stations[j].position[2]
          );
          expect(dist).toBeGreaterThan(2.5);
        }
      }
    }
  });
});

describe("useHospital3DStore Deterministic State Machine", () => {
  beforeEach(() => {
    useHospital3DStore.setState({
      activeRoom: "lobby",
      activeStationId: null,
      completedStations: [],
      audioEnabled: false,
      graphicsMode: "high_3d",
      waypointTarget: null,
      unlockedRooms: ["L1"],
      lockedRoomPrompt: null,
    });
    useHospital3DStore.getState().goToLobby();
  });

  it("opens locked-room checkout prompt instead of entering a locked wing", () => {
    const store = useHospital3DStore.getState();
    store.enterRoom("L2");

    const state = useHospital3DStore.getState();
    expect(state.activeRoom).toBe("lobby");
    expect(state.lockedRoomPrompt).toBe("L2");
  });

  it("transitions smoothly from Lobby -> Room Overview -> Station Focus -> Room Overview", () => {
    const store = useHospital3DStore.getState();

    store.enterRoom("L1");
    expect(useHospital3DStore.getState().activeRoom).toBe("L1");
    expect(useHospital3DStore.getState().activeStationId).toBeNull();
    expect(useHospital3DStore.getState().aivaMessage).toContain(
      "Level 1 AI Discovery Lab"
    );

    store.focusStation("L1-S10");
    const focusedState = useHospital3DStore.getState();
    expect(focusedState.activeStationId).toBe("L1-S10");
    expect(focusedState.aivaMood).toBe("alert");
    expect(focusedState.cameraTransitionMode).toBe("station_focus");

    store.toggleStationPreviewComplete("L1-S10");
    expect(useHospital3DStore.getState().completedStations).toContain("L1-S10");
    expect(useHospital3DStore.getState().aivaMood).toBe("celebrating");

    store.clearStationFocus();
    expect(useHospital3DStore.getState().activeStationId).toBeNull();
    expect(useHospital3DStore.getState().activeRoom).toBe("L1");
  });

  it("clamps walkable floor waypoints and toggles graphics/audio modes", () => {
    const store = useHospital3DStore.getState();

    store.setWaypoint([100, 0, 100]);
    const waypoint = useHospital3DStore.getState().waypointTarget;
    expect(waypoint).not.toBeNull();
    if (waypoint) {
      expect(Math.hypot(waypoint[0], waypoint[2])).toBeLessThanOrEqual(14);
    }

    store.setGraphicsMode("accessible_2d");
    expect(useHospital3DStore.getState().graphicsMode).toBe("accessible_2d");

    store.toggleAudio();
    expect(useHospital3DStore.getState().audioEnabled).toBe(true);
  });

  it("defaults 3D scene theme to carbon_dark and switches cleanly across Dark, Mixed, and White", () => {
    const store = useHospital3DStore.getState();
    expect(store.sceneTheme).toBe("carbon_dark");

    store.setSceneTheme("mixed");
    expect(useHospital3DStore.getState().sceneTheme).toBe("mixed");

    store.setSceneTheme("clinical_white");
    expect(useHospital3DStore.getState().sceneTheme).toBe("clinical_white");

    store.setSceneTheme("carbon_dark");
    expect(useHospital3DStore.getState().sceneTheme).toBe("carbon_dark");
  });
});
