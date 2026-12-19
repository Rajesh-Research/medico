"use client";

import * as React from "react";
import {
  getRoomById,
  getStationsByRoom,
  HOSPITAL_ROOMS,
  HOSPITAL_STATIONS,
  LOBBY_PORTALS,
  LOBBY_RADIUS,
  type LevelRoomId,
} from "@/data/hospital-layout";
import type { AivaMood } from "@/lib/supabase/database.types";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { getHospitalSceneTheme } from "@/components/hospital/scene/hospitalTheme";

type Vec3 = [number, number, number];

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface DrawItem {
  depth: number;
  draw: () => void;
}

interface HitTarget {
  kind: "portal" | "station";
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  depth: number;
}

const LEVEL_COLORS = ["#2563EB", "#0D9488", "#7C3AED", "#D97706", "#BE123C"];

const AIVA_MOOD_COLOR: Record<AivaMood, string> = {
  neutral: "#38BDF8",
  hinting: "#2DD4BF",
  alert: "#F59E0B",
  celebrating: "#86C232",
};

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize3(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(out: Vec3, target: Vec3, t: number): void {
  out[0] = lerp(out[0], target[0], t);
  out[1] = lerp(out[1], target[1], t);
  out[2] = lerp(out[2], target[2], t);
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(255,255,255,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function rotateLocal(local: Vec3, origin: Vec3, rotY: number): Vec3 {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const x = local[0] * cos + local[2] * sin;
  const z = -local[0] * sin + local[2] * cos;
  return [origin[0] + x, origin[1] + local[1], origin[2] + z];
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: (ProjectedPoint | null)[],
  fill?: string,
  stroke?: string,
  lineWidth = 1
): void {
  if (pts.some((p) => p === null)) return;
  const valid = pts as ProjectedPoint[];
  ctx.beginPath();
  ctx.moveTo(valid[0].x, valid[0].y);
  for (let i = 1; i < valid.length; i++) {
    ctx.lineTo(valid[i].x, valid[i].y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawPillLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  bg: string,
  border: string,
  textColor: string,
  fontSize = 11
): void {
  ctx.save();
  ctx.font = `700 ${fontSize}px Arial, sans-serif`;
  const metrics = ctx.measureText(text);
  const padX = 8;
  const h = fontSize + 8;
  const w = metrics.width + padX * 2;
  const left = x - w / 2;
  const top = y - h / 2;
  const r = h / 2;

  ctx.beginPath();
  ctx.moveTo(left + r, top);
  ctx.arcTo(left + w, top, left + w, top + h, r);
  ctx.arcTo(left + w, top + h, left, top + h, r);
  ctx.arcTo(left, top + h, left, top, r);
  ctx.arcTo(left, top, left + w, top, r);
  ctx.closePath();

  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

export function HospitalSoftware3DCanvas() {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = Math.max(container.clientWidth, 320);
    let height = Math.max(container.clientHeight, 320);
    let lastDrawTime = 0;
    let lastFrameTime = performance.now();

    const initState = useHospital3DStore.getState();
    const camPos: Vec3 = [...initState.cameraPosition];
    const camTarget: Vec3 = [...initState.cameraTarget];
    const aivaPos: Vec3 = [...initState.aivaTargetPosition];
    let lastTransitionNonce = initState.cameraTransitionNonce;

    let orbitYaw = 0;
    let orbitPitch = 0;
    let zoomScale = 1;
    const walkOffset: [number, number] = [0, 0];

    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let dragMoved = false;

    const pressedKeys = new Set<string>();
    let hitTargets: HitTarget[] = [];
    let hoveredTarget: HitTarget | null = null;
    let waypointPulseStart = 0;
    let lastWaypointKey = "";

    const resize = () => {
      const mode = useHospital3DStore.getState().graphicsMode;
      const maxDpr = mode === "battery_saver_3d" ? 1 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      width = Math.max(container.clientWidth, 320);
      height = Math.max(container.clientHeight, 320);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(container);
    }
    window.addEventListener("resize", resize);

    const getCameraBasis = () => {
      const baseDir = sub3(camPos, camTarget);
      const baseDist = Math.max(Math.hypot(baseDir[0], baseDir[1], baseDir[2]), 1);
      const radius = baseDist * zoomScale;
      const baseYaw = Math.atan2(baseDir[0], baseDir[2]);
      const basePitch = Math.asin(
        Math.max(-0.85, Math.min(0.85, baseDir[1] / baseDist))
      );

      const finalYaw = baseYaw + orbitYaw;
      const finalPitch = Math.max(0.12, Math.min(1.18, basePitch + orbitPitch));
      const horiz = Math.cos(finalPitch) * radius;

      const target: Vec3 = [
        camTarget[0] + walkOffset[0],
        camTarget[1],
        camTarget[2] + walkOffset[1],
      ];
      const eye: Vec3 = [
        target[0] + Math.sin(finalYaw) * horiz,
        Math.max(1.2, target[1] + Math.sin(finalPitch) * radius),
        target[2] + Math.cos(finalYaw) * horiz,
      ];

      const forward = normalize3(sub3(target, eye));
      const right = normalize3(cross3(forward, [0, 1, 0]));
      const up = cross3(right, forward);
      const focal = (height * 0.5) / Math.tan((48 * Math.PI) / 360);

      return { eye, forward, right, up, focal };
    };

    const hitTestScreen = (mx: number, my: number): HitTarget | null => {
      let best: HitTarget | null = null;
      for (const t of hitTargets) {
        const dx = (mx - t.cx) / t.rx;
        const dy = (my - t.cy) / t.ry;
        if (dx * dx + dy * dy <= 1.05) {
          if (!best || t.depth < best.depth) {
            best = t;
          }
        }
      }
      return best;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      canvas.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 5) {
          dragMoved = true;
        }
        orbitYaw -= dx * 0.0055;
        orbitPitch = Math.max(-0.45, Math.min(0.65, orbitPitch + dy * 0.0045));
        return;
      }

      const found = hitTestScreen(mx, my);
      const prevKind = hoveredTarget?.kind;
      const prevId = hoveredTarget?.id;
      hoveredTarget = found;
      canvas.style.cursor = found ? "pointer" : "grab";

      if (found?.kind !== prevKind || found?.id !== prevId) {
        const store = useHospital3DStore.getState();
        if (found?.kind === "portal") {
          store.setHoveredPortal(found.id as LevelRoomId);
          store.setHoveredStation(null);
        } else if (found?.kind === "station") {
          store.setHoveredStation(found.id);
          store.setHoveredPortal(null);
        } else {
          store.setHoveredPortal(null);
          store.setHoveredStation(null);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      canvas.style.cursor = hoveredTarget ? "pointer" : "grab";
      if (dragMoved) return;

      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const store = useHospital3DStore.getState();
      const hit = hitTestScreen(mx, my);

      if (hit?.kind === "portal") {
        store.enterRoom(hit.id as LevelRoomId);
        return;
      }
      if (hit?.kind === "station") {
        store.focusStation(hit.id);
        return;
      }

      // Ground-plane click-to-move waypoint raycast
      const { eye, forward, right, up, focal } = getCameraBasis();
      const nx = (mx - width * 0.5) / focal;
      const ny = (height * 0.5 - my) / focal;
      const rayDir = normalize3([
        forward[0] + right[0] * nx + up[0] * ny,
        forward[1] + right[1] * nx + up[1] * ny,
        forward[2] + right[2] * nx + up[2] * ny,
      ]);

      if (rayDir[1] < -0.03) {
        const tHit = -eye[1] / rayDir[1];
        if (tHit > 0 && tHit < 75) {
          const hx = eye[0] + rayDir[0] * tHit;
          const hz = eye[2] + rayDir[2] * tHit;
          const maxR =
            store.activeRoom === "lobby"
              ? LOBBY_RADIUS - 1.5
              : HOSPITAL_ROOMS[store.activeRoom].walkRadius - 1.0;
          if (Math.hypot(hx, hz) <= maxR + 1.5) {
            store.setWaypoint([hx, 0, hz]);
            waypointPulseStart = performance.now();
          }
        }
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoveredTarget = null;
      canvas.style.cursor = "grab";
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomScale = Math.max(0.62, Math.min(1.48, zoomScale + e.deltaY * 0.0007));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      pressedKeys.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    let lastGraphicsMode = initState.graphicsMode;

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      const state = useHospital3DStore.getState();

      if (state.graphicsMode !== lastGraphicsMode) {
        lastGraphicsMode = state.graphicsMode;
        resize();
      }

      const isBatterySaver = state.graphicsMode === "battery_saver_3d";
      if (isBatterySaver && now - lastDrawTime < 32) {
        return;
      }
      lastDrawTime = now;

      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;
      const t = now * 0.001;

      if (state.cameraTransitionNonce !== lastTransitionNonce) {
        lastTransitionNonce = state.cameraTransitionNonce;
        orbitYaw *= 0.35;
        orbitPitch *= 0.35;
        zoomScale = 1;
        walkOffset[0] = 0;
        walkOffset[1] = 0;
      }

      const camSmooth = Math.min(1, dt * 5.2);
      lerpVec3(camPos, state.cameraPosition, camSmooth);
      lerpVec3(camTarget, state.cameraTarget, camSmooth);
      lerpVec3(aivaPos, state.aivaTargetPosition, Math.min(1, dt * 4.2));

      // WASD / Arrow smooth floor walking
      let moveFwd = 0;
      let moveRight = 0;
      if (pressedKeys.has("KeyW") || pressedKeys.has("ArrowUp")) moveFwd += 1;
      if (pressedKeys.has("KeyS") || pressedKeys.has("ArrowDown")) moveFwd -= 1;
      if (pressedKeys.has("KeyD") || pressedKeys.has("ArrowRight")) moveRight += 1;
      if (pressedKeys.has("KeyA") || pressedKeys.has("ArrowLeft")) moveRight -= 1;

      if (moveFwd !== 0 || moveRight !== 0) {
        const speed = 7.5 * dt;
        const { forward, right } = getCameraBasis();
        const flatFwd = normalize3([forward[0], 0, forward[2]]);
        const flatRight = normalize3([right[0], 0, right[2]]);
        const nx =
          walkOffset[0] + (flatFwd[0] * moveFwd + flatRight[0] * moveRight) * speed;
        const nz =
          walkOffset[1] + (flatFwd[2] * moveFwd + flatRight[2] * moveRight) * speed;
        const maxR =
          state.activeRoom === "lobby"
            ? LOBBY_RADIUS - 3.5
            : HOSPITAL_ROOMS[state.activeRoom].walkRadius - 2.5;
        const dist = Math.hypot(camTarget[0] + nx, camTarget[2] + nz);
        if (dist <= maxR) {
          walkOffset[0] = nx;
          walkOffset[1] = nz;
        }
      }

      if (state.waypointTarget) {
        const key = state.waypointTarget.join(",");
        if (key !== lastWaypointKey) {
          lastWaypointKey = key;
          waypointPulseStart = now;
        }
      }

      const { eye, forward, right, up, focal } = getCameraBasis();
      const project = (p: Vec3): ProjectedPoint | null => {
        const d = sub3(p, eye);
        const cz = dot3(d, forward);
        if (cz <= 0.35) return null;
        const cx = dot3(d, right);
        const cy = dot3(d, up);
        const scale = focal / cz;
        return {
          x: width * 0.5 + cx * scale,
          y: height * 0.5 - cy * scale,
          z: cz,
          scale,
        };
      };

      const palette = getHospitalSceneTheme(state.sceneTheme, state.activeRoom);
      const isLobby = state.activeRoom === "lobby";
      const activeRoomSpec =
        state.activeRoom === "lobby" ? null : getRoomById(state.activeRoom);
      const accentHex = activeRoomSpec ? activeRoomSpec.accentHex : "#86C232";
      const floorRadius = activeRoomSpec
        ? activeRoomSpec.walkRadius
        : LOBBY_RADIUS;

      // 1. Sky / Ambient Backdrop
      const skyGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.36,
        30,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      if (state.sceneTheme === "clinical_white") {
        skyGrad.addColorStop(0, "#FFFFFF");
        skyGrad.addColorStop(1, palette.backgroundHex);
      } else {
        skyGrad.addColorStop(0, hexToRgba(accentHex, 0.14));
        skyGrad.addColorStop(0.55, palette.backgroundHex);
        skyGrad.addColorStop(1, "#0B0E12");
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Circular 3D Floor Disc + Architectural Rings
      const floorSegs = 64;
      const floorOuter: (ProjectedPoint | null)[] = [];
      for (let i = 0; i < floorSegs; i++) {
        const a = (i / floorSegs) * Math.PI * 2;
        floorOuter.push(
          project([Math.cos(a) * floorRadius, 0, Math.sin(a) * floorRadius])
        );
      }
      const centerFloor = project([0, 0, 0]);
      if (floorOuter.every((p) => p !== null)) {
        const validFloor = floorOuter as ProjectedPoint[];
        ctx.beginPath();
        ctx.moveTo(validFloor[0].x, validFloor[0].y);
        for (let i = 1; i < validFloor.length; i++) {
          ctx.lineTo(validFloor[i].x, validFloor[i].y);
        }
        ctx.closePath();

        if (centerFloor) {
          const floorGrad = ctx.createRadialGradient(
            centerFloor.x,
            centerFloor.y,
            12,
            centerFloor.x,
            centerFloor.y,
            Math.max(width * 0.48, 220)
          );
          if (state.sceneTheme === "carbon_dark") {
            floorGrad.addColorStop(0, hexToRgba(accentHex, 0.18));
            floorGrad.addColorStop(0.45, palette.floorColor);
            floorGrad.addColorStop(1, "#121519");
          } else {
            floorGrad.addColorStop(0, palette.floorColor);
            floorGrad.addColorStop(1, palette.floorColor);
          }
          ctx.fillStyle = floorGrad;
        } else {
          ctx.fillStyle = palette.floorColor;
        }
        ctx.fill();
        ctx.strokeStyle = hexToRgba(accentHex, 0.72);
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Concentric floor rings
      for (const ratio of [0.34, 0.64, 0.92]) {
        const r = floorRadius * ratio;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= floorSegs; i++) {
          const a = (i / floorSegs) * Math.PI * 2;
          const p = project([Math.cos(a) * r, 0.02, Math.sin(a) * r]);
          if (!p) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.strokeStyle =
          ratio === 0.92
            ? hexToRgba(accentHex, 0.35)
            : hexToRgba(palette.floorGridHex, 0.52);
        ctx.lineWidth = ratio === 0.64 ? 1.8 : 1.1;
        ctx.stroke();
      }

      // Waypoint ripple ring on floor
      if (state.waypointTarget) {
        const [wx, , wz] = state.waypointTarget;
        const age = ((now - waypointPulseStart) % 1600) / 1600;
        const wr = 0.45 + age * 1.1;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          const p = project([wx + Math.cos(a) * wr, 0.05, wz + Math.sin(a) * wr]);
          if (!p) continue;
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.strokeStyle = hexToRgba(accentHex, Math.max(0.15, 0.9 - age * 0.75));
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // 3. Floor Conduits
      if (isLobby) {
        for (const portal of LOBBY_PORTALS) {
          const isUnlocked = state.unlockedRooms.includes(portal.roomId);
          const pLen = Math.hypot(portal.position[0], portal.position[2]) || 1;
          const sx = (portal.position[0] / pLen) * 2.45;
          const sz = (portal.position[2] / pLen) * 2.45;
          const p0 = project([sx, 0.04, sz]);
          const p1 = project([
            portal.position[0] * 0.92,
            0.04,
            portal.position[2] * 0.92,
          ]);
          if (p0 && p1) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = hexToRgba(
              portal.accentHex,
              isUnlocked ? 0.85 : 0.42
            );
            ctx.lineWidth = isUnlocked ? 2.6 : 1.6;
            if (!isBatterySaver && isUnlocked) {
              ctx.shadowColor = portal.accentHex;
              ctx.shadowBlur = 8;
            }
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (activeRoomSpec) {
        const roomStations = getStationsByRoom(activeRoomSpec.roomId);
        // Perimeter conduit linking stations sequentially
        for (let i = 0; i < roomStations.length - 1; i++) {
          const a = roomStations[i].position;
          const b = roomStations[i + 1].position;
          const mid: Vec3 = [
            (a[0] + b[0]) * 0.52,
            0.04,
            (a[2] + b[2]) * 0.52,
          ];
          const p0 = project([a[0], 0.04, a[2]]);
          const pm = project(mid);
          const p1 = project([b[0], 0.04, b[2]]);
          if (p0 && pm && p1) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.quadraticCurveTo(pm.x, pm.y, p1.x, p1.y);
            ctx.strokeStyle = hexToRgba(activeRoomSpec.accentHex, 0.82);
            ctx.lineWidth = 2.4;
            if (!isBatterySaver) {
              ctx.shadowColor = activeRoomSpec.accentHex;
              ctx.shadowBlur = 7;
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        // Subtle radial hub conduits
        for (const st of roomStations) {
          const pLen = Math.hypot(st.position[0], st.position[2]) || 1;
          const p0 = project([
            (st.position[0] / pLen) * 2.5,
            0.03,
            (st.position[2] / pLen) * 2.5,
          ]);
          const p1 = project([st.position[0] * 0.88, 0.03, st.position[2] * 0.88]);
          if (p0 && p1) {
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = hexToRgba(activeRoomSpec.accentHex, 0.28);
            ctx.lineWidth = 1.25;
            ctx.stroke();
          }
        }
      }

      // 4. Depth-Sorted 3D Render Queue
      const queue: DrawItem[] = [];
      const nextHits: HitTarget[] = [];

      const enqueueRingSegments = (
        radius: number,
        y: number,
        segments: number,
        color: string,
        lineWidthBase: number,
        glow = false
      ) => {
        for (let i = 0; i < segments; i++) {
          const a0 = (i / segments) * Math.PI * 2;
          const a1 = ((i + 1) / segments) * Math.PI * 2;
          const p0 = project([Math.cos(a0) * radius, y, Math.sin(a0) * radius]);
          const p1 = project([Math.cos(a1) * radius, y, Math.sin(a1) * radius]);
          if (!p0 || !p1) continue;
          const depth = (p0.z + p1.z) * 0.5;
          queue.push({
            depth,
            draw: () => {
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.strokeStyle = color;
              ctx.lineWidth = Math.max(
                2,
                lineWidthBase * ((p0.scale + p1.scale) * 0.008)
              );
              ctx.lineCap = "round";
              if (glow && !isBatterySaver) {
                ctx.shadowColor = color;
                ctx.shadowBlur = 10;
              }
              ctx.stroke();
              ctx.restore();
            },
          });
        }
      };

      if (isLobby) {
        // 8 Outer Atrium Columns & Radial Roof Beams
        const colCount = 8;
        for (let i = 0; i < colCount; i++) {
          const a = (i / colCount) * Math.PI * 2 + Math.PI / 8;
          const cx = Math.cos(a) * 14.9;
          const cz = Math.sin(a) * 14.9;
          const bot = project([cx, 0, cz]);
          const plinthTop = project([cx, 0.55, cz]);
          const top = project([cx, 8.2, cz]);
          const beamEnd = project([Math.cos(a) * 9.5, 8.1, Math.sin(a) * 9.5]);
          if (!bot || !top) continue;
          const depth = (bot.z + top.z) * 0.5;
          queue.push({
            depth,
            draw: () => {
              const colW = Math.max(4, bot.scale * 0.52);
              ctx.beginPath();
              ctx.moveTo(bot.x, bot.y);
              ctx.lineTo(top.x, top.y);
              ctx.strokeStyle = palette.columnColor;
              ctx.lineWidth = colW;
              ctx.lineCap = "butt";
              ctx.stroke();

              if (plinthTop) {
                ctx.beginPath();
                ctx.moveTo(bot.x, bot.y);
                ctx.lineTo(plinthTop.x, plinthTop.y);
                ctx.strokeStyle = palette.columnTrimColor;
                ctx.lineWidth = colW * 1.45;
                ctx.stroke();
              }

              if (beamEnd) {
                ctx.beginPath();
                ctx.moveTo(top.x, top.y);
                ctx.lineTo(beamEnd.x, beamEnd.y);
                ctx.strokeStyle = palette.beamColor;
                ctx.lineWidth = Math.max(3, top.scale * 0.34);
                ctx.stroke();
              }
            },
          });
        }

        // Overhead AVEERANEX Maroon Crown & Olive-Lime Inner Ring
        enqueueRingSegments(14.2, 8.3, 40, palette.crownPrimaryColor, 12, false);
        enqueueRingSegments(9.3, 8.05, 36, palette.crownAccentColor, 5.5, true);

        // Central Pedestal
        const pedBasePts: (ProjectedPoint | null)[] = [];
        const pedTopPts: (ProjectedPoint | null)[] = [];
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          pedBasePts.push(project([Math.cos(a) * 2.55, 0.04, Math.sin(a) * 2.55]));
          pedTopPts.push(project([Math.cos(a) * 2.25, 0.44, Math.sin(a) * 2.25]));
        }
        const pedCenter = project([0, 0.25, 0]);
        if (pedCenter) {
          queue.push({
            depth: pedCenter.z + 0.6,
            draw: () => {
              drawPolygon(
                ctx,
                pedBasePts,
                palette.pedestalBaseColor,
                "#86C232",
                2
              );
              drawPolygon(ctx, pedTopPts, "#7A1C24", "#86C232", 2.2);
            },
          });
        }

        // Rotating 50-Node 3D Neural-DNA Double Helix
        const completedSet = new Set(state.completedStations);
        const pairs = 25;
        for (let i = 0; i < pairs; i++) {
          const frac = i / (pairs - 1);
          const y = 0.72 + frac * 5.85;
          const angle = frac * Math.PI * 3.4 + t * 0.55;
          const r = 1.05;
          const ax = Math.cos(angle) * r;
          const az = Math.sin(angle) * r;
          const bx = Math.cos(angle + Math.PI) * r;
          const bz = Math.sin(angle + Math.PI) * r;

          const pA = project([ax, y, az]);
          const pB = project([bx, y, bz]);
          if (!pA || !pB) continue;

          const stA = HOSPITAL_STATIONS[i * 2];
          const stB = HOSPITAL_STATIONS[i * 2 + 1];
          const bandIdx = Math.min(4, Math.floor((i * 2) / 10));
          const color = LEVEL_COLORS[bandIdx];
          const doneA = stA ? completedSet.has(stA.id) : false;
          const doneB = stB ? completedSet.has(stB.id) : false;

          queue.push({
            depth: (pA.z + pB.z) * 0.5,
            draw: () => {
              ctx.beginPath();
              ctx.moveTo(pA.x, pA.y);
              ctx.lineTo(pB.x, pB.y);
              ctx.strokeStyle =
                doneA || doneB ? "#86C232" : "rgba(203, 213, 225, 0.45)";
              ctx.lineWidth = Math.max(1.2, (pA.scale + pB.scale) * 0.004);
              ctx.stroke();

              for (const [pt, done] of [
                [pA, doneA],
                [pB, doneB],
              ] as const) {
                const rad = Math.max(2.6, pt.scale * (done ? 0.145 : 0.115));
                ctx.save();
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
                ctx.fillStyle = done ? "#86C232" : color;
                if (!isBatterySaver && (done || i % 2 === 0)) {
                  ctx.shadowColor = done ? "#86C232" : color;
                  ctx.shadowBlur = done ? 10 : 5;
                }
                ctx.fill();
                ctx.strokeStyle = "rgba(255,255,255,0.45)";
                ctx.lineWidth = 0.8;
                ctx.stroke();
                ctx.restore();
              }
            },
          });
        }

        // 5 Interactive Recessed 3D Room Portals
        for (const portal of LOBBY_PORTALS) {
          const isUnlocked = state.unlockedRooms.includes(portal.roomId);
          const isHovered =
            hoveredTarget?.kind === "portal" && hoveredTarget.id === portal.roomId;

          const portalOrigin = portal.position;
          const rot = portal.rotationY;
          const pt = (lx: number, ly: number, lz: number) =>
            project(rotateLocal([lx, ly, lz], portalOrigin, rot));

          const centerProj = pt(0, 2.25, 0);
          if (!centerProj) continue;

          const fl = pt(-1.68, 0, 0.15);
          const fr = pt(1.68, 0, 0.15);
          const tl = pt(-1.68, 4.45, 0.15);
          const tr = pt(1.68, 4.45, 0.15);

          const ilB = pt(-1.26, 0.18, 0.08);
          const irB = pt(1.26, 0.18, 0.08);
          const ilT = pt(-1.26, 3.92, 0.08);
          const irT = pt(1.26, 3.92, 0.08);

          const backLB = pt(-1.12, 0.26, -1.4);
          const backRB = pt(1.12, 0.26, -1.4);
          const backLT = pt(-1.12, 3.62, -1.4);
          const backRT = pt(1.12, 3.62, -1.4);

          const orbProj = pt(0, 4.82, 0.05);
          const emblemCenter = pt(0, 2.05, -0.68);
          const lintelLabelProj = pt(0, 4.3, 0.25);

          if (fl && fr && tl && tr) {
            const minX = Math.min(fl.x, fr.x, tl.x, tr.x);
            const maxX = Math.max(fl.x, fr.x, tl.x, tr.x);
            const minY = Math.min(fl.y, fr.y, tl.y, tr.y);
            const maxY = Math.max(fl.y, fr.y, tl.y, tr.y);
            nextHits.push({
              kind: "portal",
              id: portal.roomId,
              cx: (minX + maxX) * 0.5,
              cy: (minY + maxY) * 0.5,
              rx: Math.max(24, (maxX - minX) * 0.55),
              ry: Math.max(36, (maxY - minY) * 0.52),
              depth: centerProj.z,
            });
          }

          queue.push({
            depth: centerProj.z,
            draw: () => {
              drawPolygon(
                ctx,
                [fl, fr, tr, tl],
                palette.portalFrameColor,
                isHovered ? "#86C232" : palette.portalLintelColor,
                isHovered ? 3 : 2
              );

              drawPolygon(
                ctx,
                [ilB, irB, irT, ilT],
                hexToRgba(portal.accentHex, 0.22),
                portal.accentHex,
                isHovered ? 3 : 2
              );
              drawPolygon(
                ctx,
                [backLB, backRB, backRT, backLT],
                hexToRgba(portal.accentHex, 0.36),
                hexToRgba(portal.accentHex, 0.6),
                1.2
              );
              drawPolygon(
                ctx,
                [ilB, backLB, backLT, ilT],
                hexToRgba(palette.portalPreviewBgHex, 0.85)
              );
              drawPolygon(
                ctx,
                [irB, backRB, backRT, irT],
                hexToRgba(palette.portalPreviewBgHex, 0.85)
              );
              drawPolygon(
                ctx,
                [ilB, irB, backRB, backLB],
                hexToRgba(palette.portalPreviewFloorHex, 0.92),
                portal.accentHex,
                1.4
              );

              const lintelBL = pt(-1.78, 4.02, 0.2);
              const lintelBR = pt(1.78, 4.02, 0.2);
              const lintelTR = pt(1.78, 4.55, 0.2);
              const lintelTL = pt(-1.78, 4.55, 0.2);
              drawPolygon(
                ctx,
                [lintelBL, lintelBR, lintelTR, lintelTL],
                palette.portalLintelColor,
                isHovered ? "#86C232" : hexToRgba(portal.accentHex, 0.55),
                1.5
              );

              const thrL = pt(-1.55, 0.04, 0.32);
              const thrR = pt(1.55, 0.04, 0.32);
              const thrTR = pt(1.55, 0.24, 0.2);
              const thrTL = pt(-1.55, 0.24, 0.2);
              drawPolygon(ctx, [thrL, thrR, thrTR, thrTL], portal.accentHex);

              if (emblemCenter) {
                const s = Math.max(10, emblemCenter.scale * 0.45);
                ctx.save();
                ctx.translate(
                  emblemCenter.x,
                  emblemCenter.y + Math.sin(t * 2 + portal.levelNumber) * 4
                );
                ctx.strokeStyle = portal.accentHex;
                ctx.fillStyle = hexToRgba(portal.accentHex, 0.28);
                ctx.lineWidth = 2;
                if (!isBatterySaver) {
                  ctx.shadowColor = portal.accentHex;
                  ctx.shadowBlur = 10;
                }
                if (portal.roomId === "L1") {
                  const spin = Math.cos(t * 1.4) * s * 0.65;
                  ctx.beginPath();
                  ctx.moveTo(0, -s);
                  ctx.lineTo(s * 0.78, 0);
                  ctx.lineTo(0, s);
                  ctx.lineTo(-s * 0.78, 0);
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.moveTo(0, -s);
                  ctx.lineTo(spin, 0);
                  ctx.lineTo(0, s);
                  ctx.moveTo(-s * 0.78, 0);
                  ctx.lineTo(s * 0.78, 0);
                  ctx.stroke();
                } else if (portal.roomId === "L2") {
                  ctx.rotate(t * 0.8);
                  ctx.beginPath();
                  ctx.ellipse(0, 0, s * 0.85, s * 0.42, 0.4, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.ellipse(0, 0, s * 0.85, s * 0.42, -0.7, 0, Math.PI * 2);
                  ctx.stroke();
                } else if (portal.roomId === "L3") {
                  for (let k = -1; k <= 1; k++) {
                    const oy = k * s * 0.45 + Math.sin(t * 2 + k) * 2.5;
                    ctx.fillRect(-s * 0.62, oy - 4, s * 1.24, 7);
                    ctx.strokeRect(-s * 0.62, oy - 4, s * 1.24, 7);
                  }
                } else if (portal.roomId === "L4") {
                  ctx.beginPath();
                  for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2 + t * 0.5;
                    const px = Math.cos(a) * s * 0.78;
                    const py = Math.sin(a) * s * 0.78;
                    if (k === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  }
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();
                } else {
                  ctx.beginPath();
                  ctx.ellipse(
                    0,
                    0,
                    s * 0.9,
                    s * 0.36,
                    -0.35 + Math.sin(t) * 0.15,
                    0,
                    Math.PI * 2
                  );
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.restore();
              }

              if (orbProj) {
                const orbR = Math.max(4, orbProj.scale * 0.22);
                ctx.save();
                ctx.beginPath();
                ctx.arc(orbProj.x, orbProj.y, orbR, 0, Math.PI * 2);
                ctx.fillStyle = isUnlocked ? "#86C232" : "#F59E0B";
                if (!isBatterySaver) {
                  ctx.shadowColor = isUnlocked ? "#86C232" : "#F59E0B";
                  ctx.shadowBlur = 10;
                }
                ctx.fill();
                ctx.restore();
              }

              if (isHovered && orbProj) {
                drawPillLabel(
                  ctx,
                  `${portal.roomId} · ${portal.roomName}`,
                  orbProj.x,
                  orbProj.y - 22,
                  "rgba(24,27,30,0.94)",
                  portal.accentHex,
                  "#FFFFFF",
                  11
                );
              } else if (lintelLabelProj) {
                drawPillLabel(
                  ctx,
                  portal.roomId,
                  lintelLabelProj.x,
                  lintelLabelProj.y,
                  "rgba(24,27,30,0.88)",
                  portal.accentHex,
                  "#F8FAFC",
                  10
                );
              }
            },
          });
        }
      } else if (activeRoomSpec) {
        // Room Overhead Accent Halo Ring
        enqueueRingSegments(9.8, 7.2, 44, activeRoomSpec.accentHex, 9, true);

        // Room Centerpiece Hub at [0, 0, 0]
        const hubBase: (ProjectedPoint | null)[] = [];
        const hubTop: (ProjectedPoint | null)[] = [];
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          hubBase.push(project([Math.cos(a) * 2.5, 0.05, Math.sin(a) * 2.5]));
          hubTop.push(project([Math.cos(a) * 2.15, 0.95, Math.sin(a) * 2.15]));
        }
        const hubCenter = project([0, 1.5, 0]);
        if (hubCenter) {
          queue.push({
            depth: hubCenter.z + 0.4,
            draw: () => {
              drawPolygon(
                ctx,
                hubBase,
                "#181B1E",
                hexToRgba(activeRoomSpec.accentHex, 0.7),
                2
              );
              drawPolygon(
                ctx,
                hubTop,
                hexToRgba(activeRoomSpec.accentHex, 0.55),
                activeRoomSpec.secondaryHex,
                2
              );

              const nodeCount = activeRoomSpec.roomId === "L1" ? 16 : 10;
              for (let k = 0; k < nodeCount; k++) {
                const ang = (k / nodeCount) * Math.PI * 2 + t * 0.65;
                const rad = 1.15 + (k % 2) * 0.45;
                const ny = 1.65 + (k % 3) * 0.55 + Math.sin(t * 2 + k) * 0.14;
                const np = project([
                  Math.cos(ang) * rad,
                  ny,
                  Math.sin(ang) * rad,
                ]);
                if (!np) continue;
                const nr = Math.max(2.5, np.scale * 0.13);
                ctx.save();
                ctx.beginPath();
                ctx.arc(np.x, np.y, nr, 0, Math.PI * 2);
                ctx.fillStyle = activeRoomSpec.secondaryHex;
                if (!isBatterySaver) {
                  ctx.shadowColor = activeRoomSpec.accentHex;
                  ctx.shadowBlur = 8;
                }
                ctx.fill();
                ctx.restore();
              }
            },
          });
        }

        // 10 Interactive 3D Workstations
        const roomStations = getStationsByRoom(activeRoomSpec.roomId);
        const completedSet = new Set(state.completedStations);

        for (const station of roomStations) {
          const [sx, , sz] = station.position;
          const isDone = completedSet.has(station.id);
          const isFocused = state.activeStationId === station.id;
          const isHovered =
            hoveredTarget?.kind === "station" && hoveredTarget.id === station.id;
          const isAlert =
            state.visualAlertActive && state.visualAlertStationId === station.id;

          const ringColor = isAlert
            ? "#F43F5E"
            : isDone
              ? "#10B981"
              : station.isMandatorySafety
                ? "#F59E0B"
                : activeRoomSpec.accentHex;

          const baseCenter = project([sx, 0.05, sz]);
          const topCenter = project([sx, 1.15, sz]);
          const screenCenter = project([sx, 2.02, sz]);
          if (!baseCenter || !topCenter || !screenCenter) continue;

          const hitR = Math.max(22, topCenter.scale * 0.95);
          nextHits.push({
            kind: "station",
            id: station.id,
            cx: topCenter.x,
            cy: (topCenter.y + screenCenter.y) * 0.5,
            rx: hitR,
            ry: hitR * 1.15,
            depth: topCenter.z,
          });

          const padRing: (ProjectedPoint | null)[] = [];
          const pedTopRing: (ProjectedPoint | null)[] = [];
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2;
            padRing.push(
              project([sx + Math.cos(a) * 1.08, 0.05, sz + Math.sin(a) * 1.08])
            );
            pedTopRing.push(
              project([sx + Math.cos(a) * 0.62, 1.12, sz + Math.sin(a) * 0.62])
            );
          }

          const sBL = project(
            rotateLocal([-0.68, 1.32, 0], station.position, station.rotationY)
          );
          const sBR = project(
            rotateLocal([0.68, 1.32, 0], station.position, station.rotationY)
          );
          const sTR = project(
            rotateLocal([0.68, 2.38, -0.14], station.position, station.rotationY)
          );
          const sTL = project(
            rotateLocal([-0.68, 2.38, -0.14], station.position, station.rotationY)
          );

          queue.push({
            depth: topCenter.z,
            draw: () => {
              drawPolygon(
                ctx,
                padRing,
                hexToRgba(ringColor, isFocused || isHovered ? 0.28 : 0.14),
                ringColor,
                isFocused || isHovered ? 3 : 2
              );

              const shaftW = Math.max(8, topCenter.scale * 0.95);
              ctx.beginPath();
              ctx.moveTo(baseCenter.x, baseCenter.y);
              ctx.lineTo(topCenter.x, topCenter.y);
              ctx.strokeStyle = "#1E2226";
              ctx.lineWidth = shaftW;
              ctx.lineCap = "round";
              ctx.stroke();

              drawPolygon(
                ctx,
                pedTopRing,
                "#7A1C24",
                isFocused ? "#86C232" : ringColor,
                1.8
              );

              drawPolygon(
                ctx,
                [sBL, sBR, sTR, sTL],
                hexToRgba(ringColor, isFocused || isHovered ? 0.85 : 0.62),
                isFocused || isHovered ? "#FFFFFF" : activeRoomSpec.secondaryHex,
                isFocused || isHovered ? 2.4 : 1.6
              );

              const shortCode = `S${String(station.stationNumber).padStart(2, "0")}`;
              if (isHovered || isFocused) {
                drawPillLabel(
                  ctx,
                  `${shortCode} · ${station.title}`,
                  screenCenter.x,
                  screenCenter.y - Math.max(24, screenCenter.scale * 0.62),
                  "rgba(24,27,30,0.95)",
                  ringColor,
                  "#FFFFFF",
                  11
                );
              } else {
                drawPillLabel(
                  ctx,
                  shortCode,
                  screenCenter.x,
                  screenCenter.y - Math.max(16, screenCenter.scale * 0.44),
                  "rgba(24,27,30,0.84)",
                  hexToRgba(ringColor, 0.8),
                  "#F8FAFC",
                  10
                );
              }
            },
          });
        }
      }

      // 5. Animated AIVA 3D Drone
      const aivaHoverY = aivaPos[1] + Math.sin(t * 2.5) * 0.16;
      const aivaProj = project([aivaPos[0], aivaHoverY, aivaPos[2]]);
      if (aivaProj) {
        const moodColor = AIVA_MOOD_COLOR[state.aivaMood];
        queue.push({
          depth: aivaProj.z - 0.15,
          draw: () => {
            const bodyR = Math.max(11, aivaProj.scale * 0.44);
            ctx.save();
            ctx.translate(aivaProj.x, aivaProj.y);

            ctx.beginPath();
            ctx.ellipse(0, 0, bodyR * 1.48, bodyR * 1.48, 0, 0, Math.PI * 2);
            ctx.strokeStyle = moodColor;
            ctx.lineWidth = 2.4;
            if (!isBatterySaver) {
              ctx.shadowColor = moodColor;
              ctx.shadowBlur = 12;
            }
            ctx.stroke();

            ctx.save();
            ctx.rotate(t * 1.6);
            ctx.beginPath();
            ctx.ellipse(0, 0, bodyR * 1.32, bodyR * 0.34, 0.55, 0, Math.PI * 2);
            ctx.strokeStyle = "#7A1C24";
            ctx.lineWidth = 2.6;
            ctx.stroke();
            ctx.restore();

            const grad = ctx.createRadialGradient(
              -bodyR * 0.3,
              -bodyR * 0.35,
              bodyR * 0.15,
              0,
              0,
              bodyR
            );
            grad.addColorStop(0, "#FFFFFF");
            grad.addColorStop(0.7, "#D8DEE6");
            grad.addColorStop(1, "#64748B");
            ctx.beginPath();
            ctx.arc(0, 0, bodyR, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();

            ctx.fillStyle = "#7A1C24";
            ctx.fillRect(
              -bodyR * 0.96,
              -bodyR * 0.18,
              bodyR * 1.92,
              bodyR * 0.46
            );
            ctx.fillStyle = "#0F172A";
            ctx.fillRect(
              -bodyR * 0.64,
              -bodyR * 0.12,
              bodyR * 1.28,
              bodyR * 0.34
            );

            ctx.fillStyle = moodColor;
            ctx.beginPath();
            ctx.arc(
              -bodyR * 0.24,
              bodyR * 0.05,
              Math.max(2, bodyR * 0.11),
              0,
              Math.PI * 2
            );
            ctx.arc(
              bodyR * 0.24,
              bodyR * 0.05,
              Math.max(2, bodyR * 0.11),
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.restore();
          },
        });
      }

      // Sort farthest-to-nearest (painter's algorithm) and draw
      queue.sort((a, b) => b.depth - a.depth);
      for (const item of queue) {
        item.draw();
      }

      hitTargets = nextHits;

      // Subtle Interactive Controls Hint
      const hintText = isLobby
        ? "Drag to orbit · Scroll to zoom · Click portal or floor · WASD to walk"
        : "Drag to orbit · Scroll to zoom · Click any station (S01–S10) · WASD to walk";
      ctx.save();
      ctx.font = "600 11px Arial, sans-serif";
      ctx.textAlign = "right";
      ctx.fillStyle =
        state.sceneTheme === "clinical_white"
          ? "rgba(30, 41, 59, 0.78)"
          : "rgba(212, 215, 217, 0.68)";
      ctx.fillText(hintText, width - 18, 92);
      ctx.restore();
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full select-none">
      <canvas
        ref={canvasRef}
        data-testid="hospital-software-3d-canvas"
        data-engine="software-3d"
        aria-label="Interactive 3D Digital Hospital (Compatibility 3D Engine)"
        className="block h-full w-full cursor-grab touch-none"
      />
    </div>
  );
}
