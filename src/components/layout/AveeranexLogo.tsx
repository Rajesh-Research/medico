"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface AveeranexLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
}

export function AveeranexLogo({
  variant = "light",
  showTagline = true,
  className,
}: AveeranexLogoProps) {
  const gradId = React.useId();
  const primaryColor = variant === "dark" ? "#FFFFFF" : "#0E172A";
  const taglineColor = variant === "dark" ? "#CBD5E1" : "#1E293B";
  const viewBox = showTagline ? "0 0 460 112" : "0 0 460 80";

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={
        showTagline
          ? "AVEERANEX — Research, Technology, Innovation"
          : "AVEERANEX"
      }
      className={cn("h-10 w-auto shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1="306"
          y1="0"
          x2="448"
          y2="0"
        >
          <stop offset="0%" stopColor="#2D3F9E" />
          <stop offset="36%" stopColor="#0D8BC2" />
          <stop offset="68%" stopColor="#0CA79B" />
          <stop offset="100%" stopColor="#5DB62F" />
        </linearGradient>
      </defs>

      {/* AVEERA (Navy on light, White on dark) */}
      <g
        stroke={primaryColor}
        strokeWidth="5.2"
        strokeLinecap="butt"
        strokeLinejoin="round"
      >
        {/* A (open chevron, no crossbar) */}
        <path d="M 18 62 L 36 20 L 54 62" />
        {/* V */}
        <path d="M 64 20 L 82 62 L 100 20" />
        {/* E (3 parallel bars) */}
        <path d="M 114 23 H 148 M 114 41 H 148 M 114 59 H 148" />
        {/* E (3 parallel bars) */}
        <path d="M 162 23 H 196 M 162 41 H 196 M 162 59 H 196" />
        {/* R */}
        <path d="M 212 62 V 20 H 231 C 242 20 245 26 245 31.5 C 245 37 242 43 231 43 H 212" />
        <path d="M 230 43 L 246 62" />
        {/* A (open chevron, no crossbar) */}
        <path d="M 256 62 L 274 20 L 292 62" />
      </g>

      {/* NEX (Continuous Indigo -> Blue -> Teal -> Green Gradient) */}
      <g
        stroke={`url(#${gradId})`}
        strokeWidth="5.2"
        strokeLinecap="butt"
        strokeLinejoin="round"
      >
        {/* N */}
        <path d="M 308 62 V 20 L 342 62 V 20" />
        {/* E (3 parallel bars) */}
        <path d="M 358 23 H 392 M 358 41 H 392 M 358 59 H 392" />
        {/* X */}
        <path d="M 408 20 L 444 62 M 444 20 L 408 62" />
      </g>

      {showTagline ? (
        <text
          x="231"
          y="94"
          textAnchor="middle"
          fill={taglineColor}
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="11.5"
          fontWeight="400"
          letterSpacing="2.8"
        >
          <tspan>RESEARCH</tspan>
          <tspan dx="8" dy="-0.5" fill="#1392C9" fontSize="11" letterSpacing="0">
            &#9679;
          </tspan>
          <tspan dx="10" dy="0.5">
            TECHNOLOGY
          </tspan>
          <tspan dx="8" dy="-0.5" fill="#64B831" fontSize="11" letterSpacing="0">
            &#9679;
          </tspan>
          <tspan dx="10" dy="0.5">
            INNOVATION
          </tspan>
        </text>
      ) : null}
    </svg>
  );
}
