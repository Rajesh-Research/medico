"use client";

import * as React from "react";

export interface AssetSlotProps {
  assetKey: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  children: React.ReactNode;
}

/**
 * Clean procedural wrapper slot allowing future .glb drop-in replacements
 * keyed by `assetKey` without changing scene layout or interaction logic.
 */
export function AssetSlot({
  assetKey,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  children,
}: AssetSlotProps) {
  return (
    <group
      name={`asset-slot:${assetKey}`}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      {children}
    </group>
  );
}
