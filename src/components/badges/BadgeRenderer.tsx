import * as React from "react";
import { BADGE_SPECS, type LevelBadgeCode } from "@/lib/badges/specs";

export interface BadgeRendererProps {
  badgeCode: LevelBadgeCode;
  recipientName?: string;
  credentialId?: string;
  issuedDate?: string;
  score?: number | null;
  locked?: boolean;
  className?: string;
}

function truncateText(value: string, maxLen: number): string {
  const clean = value.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

function CrestEmblemSvg({
  badgeCode,
  accentHex,
}: {
  badgeCode: LevelBadgeCode;
  accentHex: string;
}) {
  switch (badgeCode) {
    case "BADGE_L1":
      return (
        <>
          <path
            d="M126 184 C154 142, 246 142, 274 184 C246 226, 154 226, 126 184 Z"
            fill="#0B1324"
            stroke="#FFFFFF"
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <circle
            cx="200"
            cy="184"
            r="30"
            fill={accentHex}
            fillOpacity={0.28}
            stroke={accentHex}
            strokeWidth={3}
          />
          <line x1="200" y1="163" x2="177" y2="201" stroke="#E2E8F0" strokeWidth={2.5} />
          <line x1="200" y1="163" x2="223" y2="201" stroke="#E2E8F0" strokeWidth={2.5} />
          <line x1="177" y1="201" x2="223" y2="201" stroke="#E2E8F0" strokeWidth={2.5} />
          <circle cx="200" cy="163" r="6" fill="#FFFFFF" stroke={accentHex} strokeWidth={2.5} />
          <circle cx="177" cy="201" r="6" fill="#FFFFFF" stroke={accentHex} strokeWidth={2.5} />
          <circle cx="223" cy="201" r="6" fill="#FFFFFF" stroke={accentHex} strokeWidth={2.5} />
          <circle cx="200" cy="186" r="4.5" fill="#93C5FD" />
        </>
      );
    case "BADGE_L2":
      return (
        <>
          <path d="M142 152 Q122 184 142 216" fill="none" stroke="#99F6E4" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M155 162 Q140 184 155 206" fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M258 152 Q278 184 258 216" fill="none" stroke="#99F6E4" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M245 162 Q260 184 245 206" fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
          <rect x="167" y="159" width="66" height="12" rx="6" fill={accentHex} stroke="#FFFFFF" strokeWidth={2} />
          <rect x="174" y="178" width="52" height="12" rx="6" fill="#FFFFFF" />
          <rect x="167" y="197" width="66" height="12" rx="6" fill={accentHex} stroke="#FFFFFF" strokeWidth={2} />
        </>
      );
    case "BADGE_L3":
      return (
        <>
          <circle cx="194" cy="178" r="38" fill="#1E1B4B" fillOpacity={0.72} stroke="#FFFFFF" strokeWidth={4} />
          <circle cx="194" cy="178" r="28" fill="none" stroke="#C4B5FD" strokeWidth={2} strokeDasharray="6 4" />
          <line x1="194" y1="133" x2="194" y2="147" stroke="#DDD6FE" strokeWidth={3} strokeLinecap="round" />
          <line x1="194" y1="209" x2="194" y2="223" stroke="#DDD6FE" strokeWidth={3} strokeLinecap="round" />
          <line x1="149" y1="178" x2="163" y2="178" stroke="#DDD6FE" strokeWidth={3} strokeLinecap="round" />
          <line x1="225" y1="178" x2="239" y2="178" stroke="#DDD6FE" strokeWidth={3} strokeLinecap="round" />
          <line x1="221" y1="205" x2="249" y2="233" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
          <line x1="221" y1="205" x2="249" y2="233" stroke={accentHex} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M179 178 L190 189 L211 166" fill="none" stroke="#34D399" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case "BADGE_L4":
      return (
        <>
          <polygon
            points="200,136 244,160 244,208 200,232 156,208 156,160"
            fill="#451A03"
            fillOpacity={0.78}
            stroke="#FFFFFF"
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <polygon
            points="200,147 234,166 234,202 200,221 166,202 166,166"
            fill="none"
            stroke="#FCD34D"
            strokeWidth={2}
          />
          <circle cx="200" cy="176" r="11" fill="#FFFFFF" stroke={accentHex} strokeWidth={2.5} />
          <path d="M194 185 L206 185 L209 205 L191 205 Z" fill="#FDE68A" stroke="#FFFFFF" strokeWidth={1.5} />
        </>
      );
    case "BADGE_L5":
      return (
        <>
          <polygon
            points="200,136 213,167 246,169 220,190 229,223 200,205 171,223 180,190 154,169 187,167"
            fill={accentHex}
            stroke="#FFFFFF"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <circle cx="200" cy="184" r="11" fill="#FFFFFF" stroke="#7A1C24" strokeWidth={2.5} />
          <circle cx="200" cy="136" r="4.5" fill="#FDE047" />
          <circle cx="246" cy="169" r="4.5" fill="#93C5FD" />
          <circle cx="229" cy="223" r="4.5" fill="#5EEAD4" />
          <circle cx="171" cy="223" r="4.5" fill="#C4B5FD" />
          <circle cx="154" cy="169" r="4.5" fill="#FCD347" />
        </>
      );
  }
}

export function BadgeRenderer({
  badgeCode,
  recipientName,
  credentialId,
  issuedDate,
  score,
  locked = false,
  className = "w-full max-w-[260px]",
}: BadgeRendererProps) {
  const reactId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const spec = BADGE_SPECS[badgeCode];
  const accent = locked ? "#64748B" : spec.accentHex;
  const accentDark = locked ? "#334155" : spec.accentDarkHex;

  const maroonGradId = `maroonFrame-${reactId}`;
  const metalGradId = `metalBevel-${reactId}`;
  const glowGradId = `coreGlow-${reactId}`;

  const titleText = spec.title.toUpperCase();
  const levelTag = `AI-READY MEDICO 2030 · LEVEL ${spec.levelNumber ?? 1}`;
  const recipientLine = recipientName
    ? truncateText(recipientName, 26)
    : "AVEERANEX LEARNER";
  const credentialLine = credentialId
    ? credentialId
    : locked
      ? "LOCKED CREST PREVIEW"
      : "EARNED DIGITAL CREST";
  const dateScoreLine =
    score !== null && score !== undefined
      ? `SCORE ${score}/100${issuedDate ? ` · ${issuedDate}` : ""}`
      : issuedDate
        ? `ISSUED ${issuedDate}`
        : locked
          ? "PASS >=80/100 + SAFETY GATE"
          : "VERIFIED AI LITERACY";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 460"
      role="img"
      aria-label={`${spec.title} Badge Crest`}
      className={className}
    >
      <defs>
        <linearGradient id={maroonGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9B232D" />
          <stop offset="50%" stopColor="#7A1C24" />
          <stop offset="100%" stopColor="#4A0D13" />
        </linearGradient>
        <linearGradient id={metalGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <radialGradient id={glowGradId} cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.55" />
          <stop offset="62%" stopColor={accentDark} stopOpacity="0.92" />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>
      </defs>

      <path
        d="M200 14 L368 58 C374 60 378 66 378 73 L378 242 C378 340 288 410 200 446 C112 410 22 340 22 242 L22 73 C22 66 26 60 32 58 Z"
        fill={`url(#${maroonGradId})`}
      />

      <path
        d="M200 28 L354 68 L354 240 C354 328 274 391 200 426 C126 391 46 328 46 240 L46 68 Z"
        fill={`url(#${metalGradId})`}
      />

      <path
        d="M200 37 L344 74 L344 238 C344 320 269 379 200 413 C131 379 56 320 56 238 L56 74 Z"
        fill={`url(#${glowGradId})`}
        stroke={accent}
        strokeWidth="2"
      />

      <rect
        x="72"
        y="76"
        width="256"
        height="24"
        rx="12"
        fill="#0F172A"
        fillOpacity="0.72"
        stroke="#E2E8F0"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      <text
        x="200"
        y="91.5"
        textAnchor="middle"
        fill="#F8FAFC"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="9.5"
        fontWeight="bold"
        letterSpacing="1.1"
      >
        {levelTag}
      </text>

      <circle
        cx="200"
        cy="184"
        r="68"
        fill="#0F172A"
        fillOpacity="0.48"
        stroke={`url(#${metalGradId})`}
        strokeWidth="4"
      />
      <circle
        cx="200"
        cy="184"
        r="60"
        fill="none"
        stroke={accent}
        strokeWidth="2"
        strokeOpacity="0.9"
      />

      <g opacity={locked ? 0.45 : 1}>
        <CrestEmblemSvg badgeCode={badgeCode} accentHex={accent} />
      </g>

      <rect
        x="40"
        y="264"
        width="320"
        height="44"
        rx="10"
        fill="#7A1C24"
        stroke="#F8FAFC"
        strokeWidth="2"
      />
      <text
        x="200"
        y="286"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="16"
        fontWeight="bold"
        letterSpacing="0.8"
      >
        {titleText}
      </text>
      <text
        x="200"
        y="301"
        textAnchor="middle"
        fill="#FDE68A"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="9.5"
        fontWeight="bold"
      >
        {spec.emblemName}
      </text>

      <text
        x="200"
        y="330"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="13"
        fontWeight="bold"
      >
        {recipientLine}
      </text>
      <text
        x="200"
        y="349"
        textAnchor="middle"
        fill="#E2E8F0"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="10.5"
      >
        {dateScoreLine}
      </text>
      <text
        x="200"
        y="367"
        textAnchor="middle"
        fill="#CBD5E1"
        fontFamily="monospace"
        fontSize="9.5"
      >
        {credentialLine}
      </text>

      <rect
        x="114"
        y="381"
        width="172"
        height="18"
        rx="9"
        fill="#FFFFFF"
        fillOpacity="0.14"
      />
      <text
        x="200"
        y="393.5"
        textAnchor="middle"
        fill="#F8FAFC"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="8.5"
        fontWeight="bold"
        letterSpacing="0.9"
      >
        AI LITERACY · NON-CLINICAL
      </text>
    </svg>
  );
}
