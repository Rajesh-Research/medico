import type { HospitalRoomId, LevelRoomId } from "@/data/hospital-layout";
import type { HospitalSceneTheme } from "@/store/useHospital3DStore";

export interface HospitalScenePalette {
  theme: HospitalSceneTheme;
  backgroundHex: string;
  fogHex: string;
  fogNear: number;
  fogFar: number;
  floorColor: string;
  floorGridHex: string;
  reflectorMixStrength: number;
  reflectorRoughness: number;
  reflectorMetalness: number;
  columnColor: string;
  columnTrimColor: string;
  beamColor: string;
  crownPrimaryColor: string;
  crownAccentColor: string;
  pedestalBaseColor: string;
  portalFrameColor: string;
  portalLintelColor: string;
  portalPreviewBgHex: string;
  portalPreviewFloorHex: string;
  ambientIntensity: number;
  keyLightIntensity: number;
  rimLightIntensity: number;
  pointLightIntensity: number;
  envOverheadIntensity: number;
  envSideIntensity: number;
}

const ROOM_FLOOR_BY_THEME: Record<
  HospitalSceneTheme,
  Record<LevelRoomId, { bg: string; floor: string }>
> = {
  carbon_dark: {
    L1: { bg: "#101622", floor: "#141F33" },
    L2: { bg: "#0E1A1C", floor: "#112527" },
    L3: { bg: "#151226", floor: "#1B1633" },
    L4: { bg: "#1A150E", floor: "#241B11" },
    L5: { bg: "#1A0F15", floor: "#24121A" },
  },
  mixed: {
    L1: { bg: "#141920", floor: "#DCE6F4" },
    L2: { bg: "#141920", floor: "#D7ECEA" },
    L3: { bg: "#141920", floor: "#E4DDF5" },
    L4: { bg: "#141920", floor: "#F2EAD9" },
    L5: { bg: "#141920", floor: "#F2DDE3" },
  },
  clinical_white: {
    L1: { bg: "#DCE5F2", floor: "#EEF4FC" },
    L2: { bg: "#D7EAE8", floor: "#EBF6F5" },
    L3: { bg: "#E3DCF2", floor: "#F2EEFA" },
    L4: { bg: "#EFE7D9", floor: "#F9F4EA" },
    L5: { bg: "#EEDCE2", floor: "#F9EFF2" },
  },
};

export function getHospitalSceneTheme(
  theme: HospitalSceneTheme,
  activeRoom: HospitalRoomId
): HospitalScenePalette {
  const isLobby = activeRoom === "lobby";

  if (theme === "carbon_dark") {
    const roomColors = isLobby ? null : ROOM_FLOOR_BY_THEME.carbon_dark[activeRoom];
    return {
      theme,
      backgroundHex: isLobby ? "#16191D" : roomColors!.bg,
      fogHex: isLobby ? "#16191D" : roomColors!.bg,
      fogNear: 24,
      fogFar: 62,
      floorColor: isLobby ? "#222629" : roomColors!.floor,
      floorGridHex: isLobby ? "#474B4F" : "#6B6E70",
      reflectorMixStrength: 1.45,
      reflectorRoughness: 0.36,
      reflectorMetalness: 0.32,
      columnColor: "#2A2E32",
      columnTrimColor: "#61892F",
      beamColor: "#474B4F",
      crownPrimaryColor: "#7A1C24",
      crownAccentColor: "#86C232",
      pedestalBaseColor: "#2A2E32",
      portalFrameColor: "#2A2E32",
      portalLintelColor: "#181B1E",
      portalPreviewBgHex: "#121519",
      portalPreviewFloorHex: "#222629",
      ambientIntensity: 0.58,
      keyLightIntensity: 1.45,
      rimLightIntensity: 0.68,
      pointLightIntensity: 20,
      envOverheadIntensity: 1.6,
      envSideIntensity: 1.15,
    };
  }

  if (theme === "mixed") {
    const roomColors = isLobby ? null : ROOM_FLOOR_BY_THEME.mixed[activeRoom];
    return {
      theme,
      backgroundHex: isLobby ? "#181C20" : roomColors!.bg,
      fogHex: isLobby ? "#181C20" : roomColors!.bg,
      fogNear: 25,
      fogFar: 62,
      floorColor: isLobby ? "#E8EDF3" : roomColors!.floor,
      floorGridHex: isLobby ? "#474B4F" : "#64748B",
      reflectorMixStrength: 0.72,
      reflectorRoughness: 0.44,
      reflectorMetalness: 0.08,
      columnColor: "#222629",
      columnTrimColor: "#7A1C24",
      beamColor: "#E2E8F0",
      crownPrimaryColor: "#7A1C24",
      crownAccentColor: "#86C232",
      pedestalBaseColor: "#F8FAFC",
      portalFrameColor: "#7A1C24",
      portalLintelColor: "#1E293B",
      portalPreviewBgHex: "#14181D",
      portalPreviewFloorHex: "#262C33",
      ambientIntensity: 0.66,
      keyLightIntensity: 1.42,
      rimLightIntensity: 0.62,
      pointLightIntensity: 18,
      envOverheadIntensity: 1.8,
      envSideIntensity: 1.25,
    };
  }

  const roomColors = isLobby ? null : ROOM_FLOOR_BY_THEME.clinical_white[activeRoom];
  return {
    theme,
    backgroundHex: isLobby ? "#DDE4EC" : roomColors!.bg,
    fogHex: isLobby ? "#DDE4EC" : roomColors!.bg,
    fogNear: 26,
    fogFar: 64,
    floorColor: isLobby ? "#EFF3F8" : roomColors!.floor,
    floorGridHex: "#94A3B8",
    reflectorMixStrength: 0.55,
    reflectorRoughness: 0.5,
    reflectorMetalness: 0.06,
    columnColor: "#7A1C24",
    columnTrimColor: "#2A2E32",
    beamColor: "#FFFFFF",
    crownPrimaryColor: "#7A1C24",
    crownAccentColor: "#2563EB",
    pedestalBaseColor: "#FFFFFF",
    portalFrameColor: "#7A1C24",
    portalLintelColor: "#1E293B",
    portalPreviewBgHex: "#18202C",
    portalPreviewFloorHex: "#293548",
    ambientIntensity: 0.72,
    keyLightIntensity: 1.32,
    rimLightIntensity: 0.52,
    pointLightIntensity: 16,
    envOverheadIntensity: 1.9,
    envSideIntensity: 1.3,
  };
}
