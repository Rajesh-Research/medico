import * as React from "react";
import type { LevelRoomId } from "@/data/hospital-layout";
import { LEVEL_BADGE_SPECS } from "@/lib/badges/specs";

export interface WhiteCoatCrestProps {
  recipientName: string;
  institutionName?: string;
  credentialId: string;
  issuedDate: string;
  averageScore?: number | null;
  qrDataUrl?: string;
  earnedLevelCodes?: LevelRoomId[];
  className?: string;
}

function truncateText(value: string, maxLen: number): string {
  const clean = value.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

function MiniOrbitalEmblem({
  levelCode,
}: {
  levelCode: LevelRoomId;
}) {
  switch (levelCode) {
    case "L1":
      return (
        <>
          <path
            d="M126 184 C154 142, 246 142, 274 184 C246 226, 154 226, 126 184 Z"
            fill="#0B1324"
            stroke="#FFFFFF"
            strokeWidth={8}
          />
          <circle cx="200" cy="184" r="24" fill="#FFFFFF" />
        </>
      );
    case "L2":
      return (
        <>
          <rect x="164" y="158" width="72" height="14" rx="7" fill="#FFFFFF" />
          <rect x="174" y="178" width="52" height="14" rx="7" fill="#CCFBF1" />
          <rect x="164" y="198" width="72" height="14" rx="7" fill="#FFFFFF" />
        </>
      );
    case "L3":
      return (
        <>
          <circle cx="194" cy="178" r="34" fill="none" stroke="#FFFFFF" strokeWidth={10} />
          <line x1="220" y1="204" x2="246" y2="230" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
          <path d="M178 178 L190 190 L212 166" fill="none" stroke="#34D399" strokeWidth={10} strokeLinecap="round" />
        </>
      );
    case "L4":
      return (
        <>
          <polygon
            points="200,140 242,162 242,206 200,228 158,206 158,162"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={10}
          />
          <circle cx="200" cy="180" r="14" fill="#FFFFFF" />
        </>
      );
    case "L5":
      return (
        <polygon
          points="200,136 213,167 246,169 220,190 229,223 200,205 171,223 180,190 154,169 187,167"
          fill="#FFFFFF"
        />
      );
  }
}

export function WhiteCoatCrest({
  recipientName,
  institutionName,
  credentialId,
  issuedDate,
  averageScore,
  qrDataUrl,
  earnedLevelCodes = ["L1", "L2", "L3", "L4", "L5"],
  className = "w-full max-w-[460px]",
}: WhiteCoatCrestProps) {
  const reactId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const pearlId = `wcPearlBg-${reactId}`;
  const maroonId = `wcMaroon-${reactId}`;
  const silverId = `wcSilver-${reactId}`;

  const earnedSet = new Set<LevelRoomId>(earnedLevelCodes);
  const orbitalAngles = [-90, -18, 54, 126, 198];

  const nameText = truncateText(recipientName, 34);
  const instText = truncateText(
    institutionName?.trim() || "AVEERANEX AI-Ready Medico 2030 Cohort",
    44
  );
  const scoreText =
    averageScore !== null && averageScore !== undefined
      ? `OVERALL MASTERY: ${averageScore}% AVG`
      : "ALL 5 LEVELS MASTERED";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 640 760"
      role="img"
      aria-label={`AVEERANEX AI-Ready Medico 2030 Crest for ${recipientName}`}
      className={className}
    >
      <defs>
        <linearGradient id={pearlId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
        <linearGradient id={maroonId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9B232D" />
          <stop offset="50%" stopColor="#7A1C24" />
          <stop offset="100%" stopColor="#4A0D13" />
        </linearGradient>
        <linearGradient id={silverId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>

      <rect x="8" y="8" width="624" height="744" rx="28" fill={`url(#${maroonId})`} />
      <rect x="18" y="18" width="604" height="724" rx="22" fill={`url(#${silverId})`} />
      <rect x="24" y="24" width="592" height="712" rx="18" fill={`url(#${pearlId})`} />

      <rect x="44" y="40" width="552" height="72" rx="14" fill={`url(#${maroonId})`} />
      <text
        x="320"
        y="59"
        textAnchor="middle"
        fill="#FDE68A"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="9.5"
        fontWeight="bold"
        letterSpacing="2"
      >
        AVEERANEX (OPC) PRIVATE LIMITED
      </text>
      <text
        x="320"
        y="83"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="19.5"
        fontWeight="bold"
        letterSpacing="1.2"
      >
        AVEERANEX AI-READY MEDICO 2030
      </text>
      <text
        x="320"
        y="101"
        textAnchor="middle"
        fill="#E2E8F0"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="9.2"
        fontWeight="bold"
        letterSpacing="0.4"
      >
        Doctors in the Age of AI - AI Awareness and Future Readiness
      </text>

      <circle cx="320" cy="272" r="124" fill="none" stroke={`url(#${silverId})`} strokeWidth="5" />
      <circle cx="320" cy="272" r="124" fill="none" stroke="#7A1C24" strokeWidth="1.5" strokeDasharray="8 6" />

      <path
        d="M320 198 L384 222 L384 282 C384 322 354 348 320 364 C286 348 256 322 256 282 L256 222 Z"
        fill="#FFFFFF"
        stroke={`url(#${maroonId})`}
        strokeWidth="6"
      />
      <path d="M268 228 L314 234 L308 334 L272 308 Z" fill="#F1F5F9" stroke="#7A1C24" strokeWidth="2" />
      <path d="M372 228 L326 234 L332 334 L368 308 Z" fill="#F1F5F9" stroke="#7A1C24" strokeWidth="2" />
      <circle cx="320" cy="274" r="22" fill={`url(#${maroonId})`} stroke="#F8FAFC" strokeWidth="2.5" />
      <path d="M320 262 L320 286 M308 274 L332 274" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />

      {LEVEL_BADGE_SPECS.map((spec, idx) => {
        const rad = (orbitalAngles[idx] * Math.PI) / 180;
        const cx = Math.round(320 + Math.cos(rad) * 124);
        const cy = Math.round(272 + Math.sin(rad) * 124);
        const earned = spec.levelCode ? earnedSet.has(spec.levelCode) : true;
        const fill = earned ? spec.accentHex : "#94A3B8";
        const scale = 0.24;

        return (
          <g key={spec.code}>
            <circle cx={cx} cy={cy} r="28" fill="#FFFFFF" stroke={fill} strokeWidth="4" />
            <circle cx={cx} cy={cy} r="23" fill={fill} fillOpacity={earned ? 0.94 : 0.45} />
            <g transform={`translate(${cx - 200 * scale}, ${cy - 184 * scale}) scale(${scale})`}>
              {spec.levelCode ? <MiniOrbitalEmblem levelCode={spec.levelCode} /> : null}
            </g>
            <rect x={cx - 17} y={cy + 21} width="34" height="14" rx="7" fill="#1E293B" />
            <text
              x={cx}
              y={cy + 31}
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize="8.5"
              fontWeight="bold"
            >
              {spec.levelCode}
            </text>
          </g>
        );
      })}

      <rect x="44" y="426" width="552" height="110" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text
        x="320"
        y="449"
        textAnchor="middle"
        fill="#64748B"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="10"
        fontWeight="bold"
        letterSpacing="1.8"
      >
        AWARDED FOR RESPONSIBLE AI LITERACY TO
      </text>
      <text
        x="320"
        y="479"
        textAnchor="middle"
        fill="#1E293B"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="22"
        fontWeight="bold"
      >
        {nameText}
      </text>
      <text
        x="320"
        y="501"
        textAnchor="middle"
        fill="#475569"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="12.5"
      >
        {instText}
      </text>
      <text
        x="320"
        y="523"
        textAnchor="middle"
        fill="#7A1C24"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="11"
        fontWeight="bold"
      >
        {scoreText} · ISSUED {issuedDate}
      </text>

      <rect x="44" y="548" width="424" height="118" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <text
        x="60"
        y="570"
        fill="#7A1C24"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="10.5"
        fontWeight="bold"
        letterSpacing="1.2"
      >
        ASSESSED OUTCOMES (50 DETERMINISTIC STATIONS)
      </text>
      <text x="60" y="590" fill="#334155" fontFamily="Arial, Helvetica, sans-serif" fontSize="11">
        1. L1 AI Aware · Probabilistic Mechanics &amp; Hallucination Detection
      </text>
      <text x="60" y="607" fill="#334155" fontFamily="Arial, Helvetica, sans-serif" fontSize="11">
        2. L2 AI Communicator · Structured Prompting &amp; Clarity
      </text>
      <text x="60" y="624" fill="#334155" fontFamily="Arial, Helvetica, sans-serif" fontSize="11">
        3. L3 AI Verifier · Evidence &amp; Reference Cross-Auditing
      </text>
      <text x="60" y="641" fill="#334155" fontFamily="Arial, Helvetica, sans-serif" fontSize="11">
        4. L4 AI Guardian &amp; L5 Integrator · Privacy &amp; Human Oversight
      </text>
      <text x="60" y="658" fill="#64748B" fontFamily="monospace" fontSize="10">
        CREDENTIAL ID: {credentialId}
      </text>

      <rect x="478" y="548" width="114" height="118" rx="12" fill="#FFFFFF" stroke="#7A1C24" strokeWidth="1.5" />
      {qrDataUrl ? (
        <image href={qrDataUrl} x="484" y="556" width="102" height="102" />
      ) : (
        <>
          <rect x="492" y="564" width="86" height="86" rx="6" fill="#F1F5F9" stroke="#7A1C24" strokeWidth="2" />
          <text
            x="535"
            y="611"
            textAnchor="middle"
            fill="#7A1C24"
            fontFamily="monospace"
            fontSize="11"
            fontWeight="bold"
          >
            QR VERIFY
          </text>
        </>
      )}

      <rect x="44" y="678" width="552" height="44" rx="10" fill="#FEF2F2" stroke="#FECACA" strokeWidth="1" />
      <text
        x="320"
        y="696"
        textAnchor="middle"
        fill="#7A1C24"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="9.5"
        fontWeight="bold"
      >
        NON-CLINICAL EDUCATIONAL AI LITERACY CREDENTIAL ONLY
      </text>
      <text
        x="320"
        y="711"
        textAnchor="middle"
        fill="#475569"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="8.5"
      >
        Assesses AI literacy, verification &amp; privacy judgment in simulated workflows. Does NOT certify clinical competence or physician licensure.
      </text>
    </svg>
  );
}
