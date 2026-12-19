import type { LevelRoomId } from "@/data/hospital-layout";
import {
  BADGE_SPECS,
  LEVEL_BADGE_SPECS,
  type LevelBadgeCode,
} from "@/lib/badges/specs";

export function escapeSvgText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncateText(value: string, maxLen: number): string {
  const clean = value.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

export function renderLevelEmblemSvgElements(
  badgeCode: LevelBadgeCode,
  accentHex: string
): string {
  switch (badgeCode) {
    case "BADGE_L1":
      return `
        <path d="M126 184 C154 142, 246 142, 274 184 C246 226, 154 226, 126 184 Z"
              fill="#0B1324" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" />
        <circle cx="200" cy="184" r="30" fill="${accentHex}" fill-opacity="0.28" stroke="${accentHex}" stroke-width="3" />
        <line x1="200" y1="163" x2="177" y2="201" stroke="#E2E8F0" stroke-width="2.5" />
        <line x1="200" y1="163" x2="223" y2="201" stroke="#E2E8F0" stroke-width="2.5" />
        <line x1="177" y1="201" x2="223" y2="201" stroke="#E2E8F0" stroke-width="2.5" />
        <circle cx="200" cy="163" r="6" fill="#FFFFFF" stroke="${accentHex}" stroke-width="2.5" />
        <circle cx="177" cy="201" r="6" fill="#FFFFFF" stroke="${accentHex}" stroke-width="2.5" />
        <circle cx="223" cy="201" r="6" fill="#FFFFFF" stroke="${accentHex}" stroke-width="2.5" />
        <circle cx="200" cy="186" r="4.5" fill="#93C5FD" />
      `;
    case "BADGE_L2":
      return `
        <path d="M142 152 Q122 184 142 216" fill="none" stroke="#99F6E4" stroke-width="3.5" stroke-linecap="round" />
        <path d="M155 162 Q140 184 155 206" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" />
        <path d="M258 152 Q278 184 258 216" fill="none" stroke="#99F6E4" stroke-width="3.5" stroke-linecap="round" />
        <path d="M245 162 Q260 184 245 206" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" />
        <rect x="167" y="159" width="66" height="12" rx="6" fill="${accentHex}" stroke="#FFFFFF" stroke-width="2" />
        <rect x="174" y="178" width="52" height="12" rx="6" fill="#FFFFFF" />
        <rect x="167" y="197" width="66" height="12" rx="6" fill="${accentHex}" stroke="#FFFFFF" stroke-width="2" />
      `;
    case "BADGE_L3":
      return `
        <circle cx="194" cy="178" r="38" fill="#1E1B4B" fill-opacity="0.72" stroke="#FFFFFF" stroke-width="4" />
        <circle cx="194" cy="178" r="28" fill="none" stroke="#C4B5FD" stroke-width="2" stroke-dasharray="6 4" />
        <line x1="194" y1="133" x2="194" y2="147" stroke="#DDD6FE" stroke-width="3" stroke-linecap="round" />
        <line x1="194" y1="209" x2="194" y2="223" stroke="#DDD6FE" stroke-width="3" stroke-linecap="round" />
        <line x1="149" y1="178" x2="163" y2="178" stroke="#DDD6FE" stroke-width="3" stroke-linecap="round" />
        <line x1="225" y1="178" x2="239" y2="178" stroke="#DDD6FE" stroke-width="3" stroke-linecap="round" />
        <line x1="221" y1="205" x2="249" y2="233" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" />
        <line x1="221" y1="205" x2="249" y2="233" stroke="${accentHex}" stroke-width="3.5" stroke-linecap="round" />
        <path d="M179 178 L190 189 L211 166" fill="none" stroke="#34D399" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      `;
    case "BADGE_L4":
      return `
        <polygon points="200,136 244,160 244,208 200,232 156,208 156,160"
                 fill="#451A03" fill-opacity="0.78" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" />
        <polygon points="200,147 234,166 234,202 200,221 166,202 166,166"
                 fill="none" stroke="#FCD34D" stroke-width="2" />
        <circle cx="200" cy="176" r="11" fill="#FFFFFF" stroke="${accentHex}" stroke-width="2.5" />
        <path d="M194 185 L206 185 L209 205 L191 205 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="1.5" />
      `;
    case "BADGE_L5":
      return `
        <polygon points="200,136 213,167 246,169 220,190 229,223 200,205 171,223 180,190 154,169 187,167"
                 fill="${accentHex}" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round" />
        <circle cx="200" cy="184" r="11" fill="#FFFFFF" stroke="#7A1C24" stroke-width="2.5" />
        <circle cx="200" cy="136" r="4.5" fill="#FDE047" />
        <circle cx="246" cy="169" r="4.5" fill="#93C5FD" />
        <circle cx="229" cy="223" r="4.5" fill="#5EEAD4" />
        <circle cx="171" cy="223" r="4.5" fill="#C4B5FD" />
        <circle cx="154" cy="169" r="4.5" fill="#FCD347" />
      `;
  }
}

export interface LevelBadgeSvgParams {
  badgeCode: LevelBadgeCode;
  recipientName?: string;
  credentialId?: string;
  issuedDate?: string;
  score?: number | null;
  locked?: boolean;
}

export function buildLevelBadgeSvgString(params: LevelBadgeSvgParams): string {
  const spec = BADGE_SPECS[params.badgeCode];
  const uid = spec.code.toLowerCase();
  const locked = Boolean(params.locked);
  const accent = locked ? "#64748B" : spec.accentHex;
  const accentDark = locked ? "#334155" : spec.accentDarkHex;

  const titleText = escapeSvgText(spec.title.toUpperCase());
  const levelTag = escapeSvgText(
    `AI-READY MEDICO 2030 · LEVEL ${spec.levelNumber ?? 1}`
  );
  const emblemLabel = escapeSvgText(spec.emblemName);
  const recipientLine = params.recipientName
    ? escapeSvgText(truncateText(params.recipientName, 26))
    : "AVEERANEX LEARNER";
  const credentialLine = params.credentialId
    ? escapeSvgText(params.credentialId)
    : locked
      ? "LOCKED CREST PREVIEW"
      : "EARNED DIGITAL CREST";
  const dateScoreLine =
    params.score !== null && params.score !== undefined
      ? escapeSvgText(
          `SCORE ${params.score}/100${params.issuedDate ? ` · ${params.issuedDate}` : ""}`
        )
      : params.issuedDate
        ? escapeSvgText(`ISSUED ${params.issuedDate}`)
        : locked
          ? "PASS >=80/100 + SAFETY GATE"
          : "VERIFIED AI LITERACY";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="460" viewBox="0 0 400 460" role="img" aria-label="${titleText} Badge Crest">
  <defs>
    <linearGradient id="maroonFrame-${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#9B232D" />
      <stop offset="50%" stop-color="#7A1C24" />
      <stop offset="100%" stop-color="#4A0D13" />
    </linearGradient>
    <linearGradient id="metalBevel-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F8FAFC" />
      <stop offset="50%" stop-color="#CBD5E1" />
      <stop offset="100%" stop-color="#94A3B8" />
    </linearGradient>
    <radialGradient id="coreGlow-${uid}" cx="50%" cy="42%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.55" />
      <stop offset="62%" stop-color="${accentDark}" stop-opacity="0.92" />
      <stop offset="100%" stop-color="#0F172A" />
    </radialGradient>
  </defs>

  <!-- Outer Shield Bezel in AVEERANEX Maroon -->
  <path d="M200 14 L368 58 C374 60 378 66 378 73 L378 242 C378 340 288 410 200 446 C112 410 22 340 22 242 L22 73 C22 66 26 60 32 58 Z"
        fill="url(#maroonFrame-${uid})" />

  <!-- Metallic Inner Bevel Trim -->
  <path d="M200 28 L354 68 L354 240 C354 328 274 391 200 426 C126 391 46 328 46 240 L46 68 Z"
        fill="url(#metalBevel-${uid})" />

  <!-- Deep Shield Core -->
  <path d="M200 37 L344 74 L344 238 C344 320 269 379 200 413 C131 379 56 320 56 238 L56 74 Z"
        fill="url(#coreGlow-${uid})" stroke="${accent}" stroke-width="2" />

  <!-- Header Crest Plate -->
  <rect x="72" y="76" width="256" height="24" rx="12" fill="#0F172A" fill-opacity="0.72" stroke="#E2E8F0" stroke-opacity="0.5" stroke-width="1" />
  <text x="200" y="91.5" text-anchor="middle" fill="#F8FAFC" font-family="Arial, Helvetica, sans-serif" font-size="9.5" font-weight="bold" letter-spacing="1.1">${levelTag}</text>

  <!-- Central Medallion Ring -->
  <circle cx="200" cy="184" r="68" fill="#0F172A" fill-opacity="0.48" stroke="url(#metalBevel-${uid})" stroke-width="4" />
  <circle cx="200" cy="184" r="60" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.9" />

  <!-- Bespoke Geometric Emblem -->
  <g opacity="${locked ? "0.45" : "1"}">
    ${renderLevelEmblemSvgElements(params.badgeCode, accent)}
  </g>

  <!-- Title Ribbon -->
  <rect x="40" y="264" width="320" height="44" rx="10" fill="#7A1C24" stroke="#F8FAFC" stroke-width="2" />
  <text x="200" y="286" text-anchor="middle" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="bold" letter-spacing="0.8">${titleText}</text>
  <text x="200" y="301" text-anchor="middle" fill="#FDE68A" font-family="Arial, Helvetica, sans-serif" font-size="9.5" font-weight="bold">${emblemLabel}</text>

  <!-- Recipient & Credential Details -->
  <text x="200" y="330" text-anchor="middle" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="bold">${recipientLine}</text>
  <text x="200" y="349" text-anchor="middle" fill="#E2E8F0" font-family="Arial, Helvetica, sans-serif" font-size="10.5">${dateScoreLine}</text>
  <text x="200" y="367" text-anchor="middle" fill="#CBD5E1" font-family="monospace" font-size="9.5">${credentialLine}</text>

  <!-- Non-Clinical Boundary Pill -->
  <rect x="114" y="381" width="172" height="18" rx="9" fill="#FFFFFF" fill-opacity="0.14" />
  <text x="200" y="393.5" text-anchor="middle" fill="#F8FAFC" font-family="Arial, Helvetica, sans-serif" font-size="8.5" font-weight="bold" letter-spacing="0.9">AI LITERACY · NON-CLINICAL</text>
</svg>`;
}

export interface WhiteCoatSvgParams {
  recipientName: string;
  institutionName?: string;
  credentialId: string;
  issuedDate: string;
  averageScore?: number | null;
  qrDataUrl?: string;
  earnedLevelCodes?: LevelRoomId[];
}

export function buildWhiteCoatSvgString(params: WhiteCoatSvgParams): string {
  const earnedSet = new Set<LevelRoomId>(
    params.earnedLevelCodes ?? ["L1", "L2", "L3", "L4", "L5"]
  );
  const nameText = escapeSvgText(truncateText(params.recipientName, 34));
  const instText = escapeSvgText(
    truncateText(
      params.institutionName?.trim() || "AVEERANEX AI-Ready Medico 2030 Cohort",
      44
    )
  );
  const credText = escapeSvgText(params.credentialId);
  const dateText = escapeSvgText(params.issuedDate);
  const scoreText =
    params.averageScore !== null && params.averageScore !== undefined
      ? escapeSvgText(`OVERALL MASTERY: ${params.averageScore}% AVG`)
      : "ALL 5 LEVELS MASTERED";

  // 5 orbital nodes centered around (320, 272) radius 126
  const orbitalAngles = [-90, -18, 54, 126, 198];
  const orbitalNodesSvg = LEVEL_BADGE_SPECS.map((spec, idx) => {
    const rad = (orbitalAngles[idx] * Math.PI) / 180;
    const cx = Math.round(320 + Math.cos(rad) * 124);
    const cy = Math.round(272 + Math.sin(rad) * 124);
    const earned = spec.levelCode ? earnedSet.has(spec.levelCode) : true;
    const fill = earned ? spec.accentHex : "#94A3B8";
    const scale = 0.24;
    const emblem = renderLevelEmblemSvgElements(
      spec.code as LevelBadgeCode,
      "#FFFFFF"
    );

    return `
      <circle cx="${cx}" cy="${cy}" r="28" fill="#FFFFFF" stroke="${fill}" stroke-width="4" />
      <circle cx="${cx}" cy="${cy}" r="23" fill="${fill}" fill-opacity="${earned ? "0.94" : "0.45"}" />
      <g transform="translate(${cx - 200 * scale}, ${cy - 184 * scale}) scale(${scale})">
        ${emblem}
      </g>
      <rect x="${cx - 17}" y="${cy + 21}" width="34" height="14" rx="7" fill="#1E293B" />
      <text x="${cx}" y="${cy + 31}" text-anchor="middle" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="8.5" font-weight="bold">${escapeSvgText(spec.levelCode ?? "")}</text>
    `;
  }).join("");

  const qrSection = params.qrDataUrl
    ? `<image href="${escapeSvgText(params.qrDataUrl)}" x="484" y="556" width="102" height="102" />`
    : `<rect x="492" y="564" width="86" height="86" rx="6" fill="#F1F5F9" stroke="#7A1C24" stroke-width="2" />
       <text x="535" y="611" text-anchor="middle" fill="#7A1C24" font-family="monospace" font-size="11" font-weight="bold">QR VERIFY</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="760" viewBox="0 0 640 760" role="img" aria-label="AVEERANEX AI-Ready Medico 2030 Crest">
  <defs>
    <linearGradient id="wcPearlBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="55%" stop-color="#F8FAFC" />
      <stop offset="100%" stop-color="#F1F5F9" />
    </linearGradient>
    <linearGradient id="wcMaroon" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#9B232D" />
      <stop offset="50%" stop-color="#7A1C24" />
      <stop offset="100%" stop-color="#4A0D13" />
    </linearGradient>
    <linearGradient id="wcSilver" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F8FAFC" />
      <stop offset="50%" stop-color="#CBD5E1" />
      <stop offset="100%" stop-color="#94A3B8" />
    </linearGradient>
  </defs>

  <!-- Outer Academic Frame -->
  <rect x="8" y="8" width="624" height="744" rx="28" fill="url(#wcMaroon)" />
  <rect x="18" y="18" width="604" height="724" rx="22" fill="url(#wcSilver)" />
  <rect x="24" y="24" width="592" height="712" rx="18" fill="url(#wcPearlBg)" />

  <!-- Top Header Banner -->
  <rect x="44" y="40" width="552" height="72" rx="14" fill="url(#wcMaroon)" />
  <text x="320" y="59" text-anchor="middle" fill="#FDE68A" font-family="Arial, Helvetica, sans-serif" font-size="9.5" font-weight="bold" letter-spacing="2">AVEERANEX (OPC) PRIVATE LIMITED</text>
  <text x="320" y="83" text-anchor="middle" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="19.5" font-weight="bold" letter-spacing="1.2">AVEERANEX AI-READY MEDICO 2030</text>
  <text x="320" y="101" text-anchor="middle" fill="#E2E8F0" font-family="Arial, Helvetica, sans-serif" font-size="9.2" font-weight="bold" letter-spacing="0.4">Doctors in the Age of AI - AI Awareness and Future Readiness</text>

  <!-- Orbital Ring Connecting All 5 Earned Level Emblems -->
  <circle cx="320" cy="272" r="124" fill="none" stroke="url(#wcSilver)" stroke-width="5" />
  <circle cx="320" cy="272" r="124" fill="none" stroke="#7A1C24" stroke-width="1.5" stroke-dasharray="8 6" />

  <!-- Central Pearl White & Maroon Lapel Crest -->
  <path d="M320 198 L384 222 L384 282 C384 322 354 348 320 364 C286 348 256 322 256 282 L256 222 Z"
        fill="#FFFFFF" stroke="url(#wcMaroon)" stroke-width="6" />
  <!-- Left & Right Digital White Coat Lapel Folds -->
  <path d="M268 228 L314 234 L308 334 L272 308 Z" fill="#F1F5F9" stroke="#7A1C24" stroke-width="2" />
  <path d="M372 228 L326 234 L332 334 L368 308 Z" fill="#F1F5F9" stroke="#7A1C24" stroke-width="2" />
  <!-- Center Maroon Emblem Seal -->
  <circle cx="320" cy="274" r="22" fill="url(#wcMaroon)" stroke="#F8FAFC" stroke-width="2.5" />
  <path d="M320 262 L320 286 M308 274 L332 274" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" />

  <!-- 5 Orbital Level Emblems -->
  ${orbitalNodesSvg}

  <!-- Recipient & Credential Details Plaque -->
  <rect x="44" y="426" width="552" height="110" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5" />
  <text x="320" y="449" text-anchor="middle" fill="#64748B" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="bold" letter-spacing="1.8">AWARDED FOR RESPONSIBLE AI LITERACY TO</text>
  <text x="320" y="479" text-anchor="middle" fill="#1E293B" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="bold">${nameText}</text>
  <text x="320" y="501" text-anchor="middle" fill="#475569" font-family="Arial, Helvetica, sans-serif" font-size="12.5">${instText}</text>
  <text x="320" y="523" text-anchor="middle" fill="#7A1C24" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="bold">${scoreText} · ISSUED ${dateText}</text>

  <!-- Outcomes & QR Verification Footer Card -->
  <rect x="44" y="548" width="424" height="118" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />
  <text x="60" y="570" fill="#7A1C24" font-family="Arial, Helvetica, sans-serif" font-size="10.5" font-weight="bold" letter-spacing="1.2">ASSESSED OUTCOMES (50 DETERMINISTIC STATIONS)</text>
  <text x="60" y="590" fill="#334155" font-family="Arial, Helvetica, sans-serif" font-size="11">1. L1 AI Aware · Probabilistic Mechanics &amp; Hallucination Detection</text>
  <text x="60" y="607" fill="#334155" font-family="Arial, Helvetica, sans-serif" font-size="11">2. L2 AI Communicator · Structured Prompting &amp; Clarity</text>
  <text x="60" y="624" fill="#334155" font-family="Arial, Helvetica, sans-serif" font-size="11">3. L3 AI Verifier · Evidence &amp; Reference Cross-Auditing</text>
  <text x="60" y="641" fill="#334155" font-family="Arial, Helvetica, sans-serif" font-size="11">4. L4 AI Guardian &amp; L5 Integrator · Privacy &amp; Human Oversight</text>
  <text x="60" y="658" fill="#64748B" font-family="monospace" font-size="10">CREDENTIAL ID: ${credText}</text>

  <!-- QR Box -->
  <rect x="478" y="548" width="114" height="118" rx="12" fill="#FFFFFF" stroke="#7A1C24" stroke-width="1.5" />
  ${qrSection}

  <!-- Mandatory Non-Clinical Legal Disclaimer -->
  <rect x="44" y="678" width="552" height="44" rx="10" fill="#FEF2F2" stroke="#FECACA" stroke-width="1" />
  <text x="320" y="696" text-anchor="middle" fill="#7A1C24" font-family="Arial, Helvetica, sans-serif" font-size="9.5" font-weight="bold">NON-CLINICAL EDUCATIONAL AI LITERACY CREDENTIAL ONLY</text>
  <text x="320" y="711" text-anchor="middle" fill="#475569" font-family="Arial, Helvetica, sans-serif" font-size="8.5">Assesses AI literacy, verification &amp; privacy judgment in simulated workflows. Does NOT certify clinical competence or physician licensure.</text>
</svg>`;
}
