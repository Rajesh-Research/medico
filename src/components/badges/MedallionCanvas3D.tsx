"use client";

import * as React from "react";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BADGE_SPECS, type BadgeCode, type LevelBadgeCode } from "@/lib/badges/specs";
import {
  buildLevelBadgeSvgString,
  buildWhiteCoatSvgString,
} from "@/lib/badges/svg-generator";
import type { CredentialIssuanceRecord } from "@/lib/credentials/types";

interface MedallionCanvas3DProps {
  badgeCode: BadgeCode;
  credential: CredentialIssuanceRecord | null;
  recipientName: string;
  institutionName?: string;
  qrDataUrl?: string;
  autoSpin: boolean;
}

const ORBIT_COLORS = ["#2563EB", "#0D9488", "#7C3AED", "#D97706", "#BE123C"];

function MedallionMesh({
  badgeCode,
  credential,
  recipientName,
  institutionName,
  qrDataUrl,
  autoSpin,
}: MedallionCanvas3DProps) {
  const groupRef = React.useRef<THREE.Group>(null);
  const spec = BADGE_SPECS[badgeCode];
  const isWhiteCoat = badgeCode === "DIGITAL_WHITE_COAT";
  const accentColor = credential
    ? spec.accentHex
    : isWhiteCoat
      ? "#7A1C24"
      : spec.accentHex;

  const [faceTexture, setFaceTexture] =
    React.useState<THREE.CanvasTexture | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    let activeTexture: THREE.CanvasTexture | null = null;

    const issuedDate = credential
      ? new Date(credential.issuedAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : undefined;

    const svgMarkup = isWhiteCoat
      ? buildWhiteCoatSvgString({
          recipientName: credential?.recipientName ?? recipientName,
          institutionName: credential?.institutionName ?? institutionName,
          credentialId: credential?.credentialId ?? "DIGITAL-WHITE-COAT-PREVIEW",
          issuedDate: issuedDate ?? "PREVIEW",
          averageScore: credential?.scoreSnapshot ?? null,
          qrDataUrl,
        })
      : buildLevelBadgeSvgString({
          badgeCode: badgeCode as LevelBadgeCode,
          recipientName: credential?.recipientName ?? recipientName,
          credentialId: credential?.credentialId,
          issuedDate,
          score: credential?.scoreSnapshot ?? null,
          locked: !credential,
        });

    const svgBlob = new Blob([svgMarkup], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      if (cancelled) {
        URL.revokeObjectURL(url);
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = isWhiteCoat ? "#F8FAFC" : "#0F172A";
        ctx.fillRect(0, 0, 1024, 1024);

        const aspect = isWhiteCoat ? 640 / 760 : 400 / 460;
        const drawH = 820;
        const drawW = drawH * aspect;
        ctx.drawImage(
          img,
          (1024 - drawW) / 2,
          (1024 - drawH) / 2,
          drawW,
          drawH
        );

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        activeTexture = tex;
        setFaceTexture(tex);
      }
      URL.revokeObjectURL(url);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
    };

    img.src = url;

    return () => {
      cancelled = true;
      if (activeTexture) {
        activeTexture.dispose();
      }
    };
  }, [
    badgeCode,
    credential,
    institutionName,
    isWhiteCoat,
    qrDataUrl,
    recipientName,
  ]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (autoSpin) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.08, -0.25, 0]}>
      {/* Metallic Medallion Coin Core */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.48, 1.48, 0.16, 64]} />
        <meshStandardMaterial
          color={credential ? "#E2E8F0" : "#94A3B8"}
          metalness={0.86}
          roughness={0.22}
        />
      </mesh>

      {/* AVEERANEX Maroon Outer Chamfered Bezel */}
      <mesh castShadow>
        <torusGeometry args={[1.48, 0.095, 24, 64]} />
        <meshStandardMaterial
          color="#7A1C24"
          metalness={0.72}
          roughness={0.26}
        />
      </mesh>

      {/* Level Accent Inner Rim */}
      <mesh position={[0, 0, 0.085]}>
        <torusGeometry args={[1.36, 0.032, 16, 64]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={credential ? 0.65 : 0.2}
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>

      {/* Front Crest Face */}
      <mesh position={[0, 0, 0.09]}>
        <circleGeometry args={[1.34, 64]} />
        <meshStandardMaterial
          map={faceTexture ?? undefined}
          color={faceTexture ? "#FFFFFF" : isWhiteCoat ? "#F8FAFC" : "#1E293B"}
          metalness={0.22}
          roughness={0.34}
        />
      </mesh>

      {/* Embossed Rear Seal Plate */}
      <mesh position={[0, 0, -0.09]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[1.34, 64]} />
        <meshStandardMaterial color="#7A1C24" metalness={0.68} roughness={0.28} />
      </mesh>

      {/* 5 Orbital Level Nodes Around the Digital White Coat */}
      {isWhiteCoat
        ? ORBIT_COLORS.map((hex, idx) => {
            const angle = (idx / ORBIT_COLORS.length) * Math.PI * 2;
            const radius = 1.78;
            return (
              <mesh
                key={hex}
                position={[
                  Math.cos(angle) * radius,
                  Math.sin(angle) * radius,
                  0,
                ]}
              >
                <sphereGeometry args={[0.085, 16, 16]} />
                <meshStandardMaterial
                  color={hex}
                  emissive={hex}
                  emissiveIntensity={0.45}
                  metalness={0.55}
                  roughness={0.22}
                />
              </mesh>
            );
          })
        : null}
    </group>
  );
}

export default function MedallionCanvas3D(props: MedallionCanvas3DProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.15, 4.6], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={["#0F172A"]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 5]} intensity={1.7} />
      <pointLight position={[-4, -3, 4]} intensity={1.2} color="#FDE68A" />

      {/* Procedural environment with zero external HDRI network calls */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="ring"
          intensity={2.1}
          color="#FFFFFF"
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={8}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#FDE68A"
          position={[-5, 2, 4]}
          scale={[6, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#CBD5E1"
          position={[5, -2, -4]}
          scale={[6, 3, 1]}
        />
      </Environment>

      <MedallionMesh {...props} />
      <OrbitControls
        enablePan={false}
        minDistance={3.2}
        maxDistance={7.5}
      />
    </Canvas>
  );
}
