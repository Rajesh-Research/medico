import React from "react";
import {
  Circle,
  Defs,
  Document,
  G,
  Line,
  LinearGradient,
  Page,
  Path,
  Polygon,
  Stop,
  StyleSheet,
  Svg,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { LevelRoomId } from "@/data/hospital-layout";
import {
  getStudyGuideByLevel,
  type LevelStudyGuide,
} from "@/data/resources/level-study-guides";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FFFFFF",
    paddingTop: 58,
    paddingBottom: 56,
    paddingHorizontal: 34,
    fontFamily: "Helvetica",
    color: "#1E293B",
    position: "relative",
  },
  // Fixed watermark behind every page
  watermarkLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  watermarkDiagonalBand: {
    position: "absolute",
    width: 780,
    left: -100,
    flexDirection: "row",
    justifyContent: "space-between",
    transform: "rotate(-31deg)",
  },
  watermarkText: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#0E172A",
    letterSpacing: 3,
    opacity: 0.055,
  },
  watermarkSubText: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#0D8BC2",
    letterSpacing: 2.2,
    opacity: 0.075,
  },
  watermarkCenterSeal: {
    position: "absolute",
    top: 290,
    left: 147,
    width: 300,
    height: 260,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.065,
  },
  // Fixed running header on every page
  runningHeader: {
    position: "absolute",
    top: 16,
    left: 34,
    right: 34,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#CBD5E1",
    paddingBottom: 6,
  },
  runningHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  runningHeaderLevelPill: {
    borderRadius: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  runningHeaderLevelText: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    letterSpacing: 0.8,
  },
  // Fixed running footer on every page
  runningFooter: {
    position: "absolute",
    bottom: 16,
    left: 34,
    right: 34,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#CBD5E1",
    paddingTop: 6,
  },
  footerBrandText: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: "#334155",
    letterSpacing: 0.6,
  },
  footerNoteText: {
    fontSize: 6.5,
    color: "#64748B",
    marginTop: 1,
  },
  pageNumberText: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: "#0E172A",
  },
  // Hero Banner (Page 1)
  heroCard: {
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 14,
    backgroundColor: "#FFFFFF",
  },
  heroTopBar: {
    height: 7,
    width: "100%",
  },
  heroInner: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 14,
  },
  heroLeft: {
    flex: 1,
  },
  heroEyebrow: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: "#0E172A",
    lineHeight: 1.15,
  },
  heroSubtitle: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: "#334155",
    marginTop: 4,
  },
  heroOverview: {
    fontSize: 8.5,
    color: "#475569",
    lineHeight: 1.45,
    marginTop: 7,
  },
  studyNoticeBanner: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    paddingVertical: 7,
    paddingHorizontal: 11,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  studyNoticeText: {
    fontSize: 7.8,
    color: "#334155",
    lineHeight: 1.38,
    flex: 1,
  },
  sectionHeading: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: "#0E172A",
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 4,
    paddingBottom: 3,
    borderBottomWidth: 1.25,
    borderBottomColor: "#E2E8F0",
  },
  // Conceptual Module Cards
  moduleCard: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderLeftWidth: 3.5,
    borderRadius: 5,
    padding: 9,
    marginBottom: 8,
    backgroundColor: "#FFFFFF",
  },
  moduleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 4,
  },
  moduleNumBadge: {
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  moduleNumText: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
  },
  moduleTitle: {
    fontSize: 9.8,
    fontFamily: "Helvetica-Bold",
    color: "#0E172A",
    flex: 1,
  },
  moduleLabel: {
    fontSize: 7.2,
    fontFamily: "Helvetica-Bold",
    color: "#475569",
    marginTop: 3,
  },
  moduleBody: {
    fontSize: 8.1,
    color: "#1E293B",
    lineHeight: 1.38,
    marginTop: 1,
  },
  pitfallRow: {
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 0.75,
    borderTopColor: "#E2E8F0",
  },
  pitfallLabel: {
    fontSize: 7.1,
    fontFamily: "Helvetica-Bold",
    color: "#9A3412",
  },
  pitfallBody: {
    fontSize: 7.8,
    color: "#475569",
    lineHeight: 1.35,
    marginTop: 1,
  },
  // Strategy grid
  strategyCard: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 5,
    padding: 8.5,
    marginBottom: 6,
    backgroundColor: "#F8FAFC",
  },
  strategyTitle: {
    fontSize: 8.6,
    fontFamily: "Helvetica-Bold",
    color: "#0E172A",
    marginBottom: 2,
  },
  strategyBody: {
    fontSize: 8,
    color: "#334155",
    lineHeight: 1.38,
  },
  // Safety checklist + official seal stamp
  checklistCard: {
    borderWidth: 1.25,
    borderRadius: 6,
    padding: 11,
    marginTop: 8,
    marginBottom: 10,
  },
  checklistItem: {
    fontSize: 8.2,
    color: "#1E293B",
    lineHeight: 1.4,
    marginTop: 3,
  },
  stampRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    padding: 10,
    backgroundColor: "#F8FAFC",
  },
  stampLeft: {
    flex: 1,
  },
  stampHeading: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#7A1C24",
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  stampBody: {
    fontSize: 7.1,
    color: "#475569",
    lineHeight: 1.38,
  },
});

/**
 * Exact AVEERANEX geometric logo matching the uploaded brand asset:
 * AVEERA (deep navy #0E172A) + NEX (indigo -> blue -> teal -> lime gradient).
 */
function PdfAveeranexLogo({
  width = 148,
  showTagline = true,
  idPrefix = "logo",
}: {
  width?: number;
  showTagline?: boolean;
  idPrefix?: string;
}) {
  const height = showTagline ? (width * 112) / 460 : (width * 80) / 460;
  const viewBox = showTagline ? "0 0 460 112" : "0 0 460 80";
  const gradId = `${idPrefix}-nex-grad`;

  return (
    <Svg width={String(width)} height={String(height)} viewBox={viewBox}>
      <Defs>
        <LinearGradient id={gradId} x1="306" y1="0" x2="448" y2="0">
          <Stop offset="0%" stopColor="#2D3F9E" />
          <Stop offset="36%" stopColor="#0D8BC2" />
          <Stop offset="68%" stopColor="#0CA79B" />
          <Stop offset="100%" stopColor="#5DB62F" />
        </LinearGradient>
      </Defs>

      {/* AVEERA */}
      <G stroke="#0E172A" strokeWidth={5.2} strokeLinejoin="round">
        <Path d="M 18 62 L 36 20 L 54 62" fill="none" />
        <Path d="M 64 20 L 82 62 L 100 20" fill="none" />
        <Path d="M 114 23 H 148 M 114 41 H 148 M 114 59 H 148" fill="none" />
        <Path d="M 162 23 H 196 M 162 41 H 196 M 162 59 H 196" fill="none" />
        <Path
          d="M 212 62 V 20 H 231 C 242 20 245 26 245 31.5 C 245 37 242 43 231 43 H 212"
          fill="none"
        />
        <Path d="M 230 43 L 246 62" fill="none" />
        <Path d="M 256 62 L 274 20 L 292 62" fill="none" />
      </G>

      {/* NEX (Signature Indigo -> Blue -> Teal -> Green Gradient) */}
      <G stroke={`url(#${gradId})`} strokeWidth={5.2} strokeLinejoin="round">
        <Path d="M 308 62 V 20 L 342 62 V 20" fill="none" />
        <Path d="M 358 23 H 392 M 358 41 H 392 M 358 59 H 392" fill="none" />
        <Path d="M 408 20 L 444 62 M 444 20 L 408 62" fill="none" />
      </G>

      {showTagline ? (
        <G>
          <Text
            x="231"
            y="95"
            textAnchor="middle"
            fill="#1E293B"
            style={{ fontSize: 12, fontFamily: "Helvetica", letterSpacing: 2.6 }}
          >
            RESEARCH   TECHNOLOGY   INNOVATION
          </Text>
          <Circle cx="144" cy="91" r="2.6" fill="#0D8BC2" />
          <Circle cx="288" cy="91" r="2.6" fill="#5DB62F" />
        </G>
      ) : null}
    </Svg>
  );
}

/**
 * Multi-ring iridescent AVEERANEX Official Hologram Security Seal.
 */
function PdfAveeranexHologram({
  size = 86,
  idPrefix = "holo",
  label = "OFFICIAL GUIDE",
}: {
  size?: number;
  idPrefix?: string;
  label?: string;
}) {
  const ringGradId = `${idPrefix}-ring`;
  const innerGradId = `${idPrefix}-inner`;

  return (
    <Svg width={String(size)} height={String(size)} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id={ringGradId} x1="0" y1="0" x2="120" y2="120">
          <Stop offset="0%" stopColor="#2D3F9E" />
          <Stop offset="30%" stopColor="#0D8BC2" />
          <Stop offset="55%" stopColor="#0CA79B" />
          <Stop offset="80%" stopColor="#5DB62F" />
          <Stop offset="100%" stopColor="#D4AF37" />
        </LinearGradient>
        <LinearGradient id={innerGradId} x1="120" y1="0" x2="0" y2="120">
          <Stop offset="0%" stopColor="#E0F2FE" />
          <Stop offset="45%" stopColor="#ECFDF5" />
          <Stop offset="75%" stopColor="#ECFCCB" />
          <Stop offset="100%" stopColor="#FEF3C7" />
        </LinearGradient>
      </Defs>

      {/* Outer prismatic scalloped halo */}
      <Circle cx="60" cy="60" r="56" fill={`url(#${ringGradId})`} />
      <Circle
        cx="60"
        cy="60"
        r="50"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={1.2}
        strokeDasharray="3 2.2"
      />
      {/* Prismatic inner disc */}
      <Circle
        cx="60"
        cy="60"
        r="45"
        fill={`url(#${innerGradId})`}
        stroke="#FFFFFF"
        strokeWidth={1.5}
      />
      {/* Faceted hologram prism rays */}
      <Polygon
        points="60,18 70,45 98,42 75,60 95,84 67,74 60,102 53,74 25,84 45,60 22,42 50,45"
        fill="#0D8BC2"
        fillOpacity={0.14}
        stroke="#0CA79B"
        strokeWidth={0.6}
      />
      <Circle
        cx="60"
        cy="60"
        r="31"
        fill="#FFFFFF"
        fillOpacity={0.78}
        stroke={`url(#${ringGradId})`}
        strokeWidth={1.8}
      />
      {/* Micro crest mark */}
      <Path
        d="M60 35 L73 40 V52 C73 61 60 67 60 67 C60 67 47 61 47 52 V40 Z"
        fill="#0E172A"
      />
      <Line x1="60" y1="43" x2="60" y2="57" stroke="#5DB62F" strokeWidth={2.4} />
      <Line x1="53" y1="50" x2="67" y2="50" stroke="#0D8BC2" strokeWidth={2.4} />

      <Text
        x="60"
        y="79"
        textAnchor="middle"
        fill="#0E172A"
        style={{ fontSize: 6.4, fontFamily: "Helvetica-Bold", letterSpacing: 1 }}
      >
        AVEERANEX
      </Text>
      <Text
        x="60"
        y="87"
        textAnchor="middle"
        fill="#0D8BC2"
        style={{ fontSize: 4.5, fontFamily: "Helvetica-Bold", letterSpacing: 0.6 }}
      >
        {label}
      </Text>
      <Text
        x="60"
        y="26"
        textAnchor="middle"
        fill="#0E172A"
        style={{ fontSize: 4.2, fontFamily: "Helvetica-Bold", letterSpacing: 0.9 }}
      >
        HOLOGRAM VERIFIED
      </Text>
    </Svg>
  );
}

/**
 * Full-page diagonal watermark + centered translucent hologram emblem repeated on every page.
 */
function PageWatermarkOverlay({ levelCode }: { levelCode: LevelRoomId }) {
  const bandTops = [55, 195, 335, 475, 615, 745];

  return (
    <View style={styles.watermarkLayer} fixed>
      {bandTops.map((topVal, idx) => (
        <View
          key={topVal}
          style={[styles.watermarkDiagonalBand, { top: topVal }]}
        >
          <Text style={styles.watermarkText}>
            AVEERANEX • {levelCode} • STUDY RESOURCE
          </Text>
          <Text style={styles.watermarkSubText}>
            {idx % 2 === 0
              ? "RESEARCH • TECHNOLOGY • INNOVATION"
              : "AVEERANEX OFFICIAL HOLOGRAM WATERMARK"}
          </Text>
        </View>
      ))}

      <View style={styles.watermarkCenterSeal}>
        <PdfAveeranexLogo
          width={260}
          showTagline={true}
          idPrefix={`wm-${levelCode}`}
        />
        <View style={{ marginTop: 18 }}>
          <PdfAveeranexHologram
            size={128}
            idPrefix={`wm-holo-${levelCode}`}
            label="AI-READY MEDICO"
          />
        </View>
      </View>
    </View>
  );
}

function StudyGuideDocument({ guide }: { guide: LevelStudyGuide }) {
  return (
    <Document
      title={`AVEERANEX ${guide.levelCode} Study Resource Material — ${guide.title}`}
      author="AVEERANEX (OPC) PRIVATE LIMITED"
      subject={`${guide.roomName} Conceptual Reference Guide`}
      keywords={`AVEERANEX, AI-Ready Medico 2030, ${guide.levelCode}, ${guide.title}, Study Guide`}
    >
      <Page size="A4" orientation="portrait" style={styles.page}>
        {/* Diagonal watermark + centered translucent hologram on every page */}
        <PageWatermarkOverlay levelCode={guide.levelCode} />

        {/* Running Header on every page */}
        <View style={styles.runningHeader} fixed>
          <PdfAveeranexLogo
            width={118}
            showTagline={false}
            idPrefix={`hdr-${guide.levelCode}`}
          />
          <View style={styles.runningHeaderRight}>
            <View
              style={[
                styles.runningHeaderLevelPill,
                { backgroundColor: guide.accentHex },
              ]}
            >
              <Text style={styles.runningHeaderLevelText}>
                {guide.levelCode} · {guide.title.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Hero Cover Card (Page 1 top) */}
        <View style={styles.heroCard}>
          <View
            style={[styles.heroTopBar, { backgroundColor: guide.accentHex }]}
          />
          <View style={styles.heroInner}>
            <View style={styles.heroLeft}>
              <Text
                style={[styles.heroEyebrow, { color: guide.accentHex }]}
              >
                AVEERANEX AI-READY MEDICO 2030 · {guide.roomName.toUpperCase()}
              </Text>
              <Text style={styles.heroTitle}>
                Level {guide.levelNumber}: {guide.title}
              </Text>
              <Text style={styles.heroSubtitle}>{guide.subtitle}</Text>
              <Text style={styles.heroOverview}>{guide.overview}</Text>
            </View>
            <PdfAveeranexHologram
              size={84}
              idPrefix={`hero-holo-${guide.levelCode}`}
              label={`${guide.levelCode} RESOURCE`}
            />
          </View>
        </View>

        {/* How-to-use callout */}
        <View
          style={[
            styles.studyNoticeBanner,
            {
              backgroundColor: guide.accentTintHex,
              borderColor: guide.accentHex,
            },
          ]}
        >
          <Text style={styles.studyNoticeText}>
            How to Use This Resource: This guide builds the underlying concepts,
            verification habits, and safety frameworks needed to reason through
            all 10 stations in {guide.roomName}. It intentionally does not list
            direct answers—refer to the matching concept below whenever a
            question challenges you.
          </Text>
        </View>

        {/* 10 Conceptual Reference Modules */}
        <Text style={styles.sectionHeading}>
          Core Conceptual Reference Modules ({guide.levelCode} · 10 Focus Areas)
        </Text>

        {guide.modules.map((mod) => (
          <View
            key={mod.number}
            wrap={false}
            style={[
              styles.moduleCard,
              { borderLeftColor: guide.accentHex },
            ]}
          >
            <View style={styles.moduleHeader}>
              <View
                style={[
                  styles.moduleNumBadge,
                  { backgroundColor: guide.accentHex },
                ]}
              >
                <Text style={styles.moduleNumText}>CONCEPT {mod.number}</Text>
              </View>
              <Text style={styles.moduleTitle}>{mod.heading}</Text>
            </View>

            <Text style={styles.moduleLabel}>CORE PRINCIPLE</Text>
            <Text style={styles.moduleBody}>{mod.keyConcept}</Text>

            <Text style={styles.moduleLabel}>HOW TO REASON &amp; EVALUATE</Text>
            <Text style={styles.moduleBody}>{mod.howToEvaluate}</Text>

            <View style={styles.pitfallRow}>
              <Text style={styles.pitfallLabel}>COMMON PITFALL TO WATCH FOR</Text>
              <Text style={styles.pitfallBody}>{mod.commonPitfalls}</Text>
            </View>
          </View>
        ))}

        {/* Station Reasoning Strategy */}
        <Text style={styles.sectionHeading}>
          Approach Guide Across Interactive Station Types
        </Text>
        {guide.stationStrategyTips.map((tip) => (
          <View key={tip.label} wrap={false} style={styles.strategyCard}>
            <Text style={styles.strategyTitle}>{tip.label}</Text>
            <Text style={styles.strategyBody}>{tip.guidance}</Text>
          </View>
        ))}

        {/* Self-Check Safety Checklist */}
        <View
          wrap={false}
          style={[
            styles.checklistCard,
            {
              backgroundColor: guide.accentTintHex,
              borderColor: guide.accentHex,
            },
          ]}
        >
          <Text
            style={{
              fontSize: 9.2,
              fontFamily: "Helvetica-Bold",
              color: "#0E172A",
              marginBottom: 4,
            }}
          >
            {guide.levelCode} Self-Check Safety Principles
          </Text>
          {guide.safetyChecklist.map((item) => (
            <Text key={item} style={styles.checklistItem}>
              [ ] {item}
            </Text>
          ))}
        </View>

        {/* Official AVEERANEX Seal & Non-Clinical Disclaimer Stamp */}
        <View wrap={false} style={styles.stampRow}>
          <PdfAveeranexHologram
            size={64}
            idPrefix={`stamp-holo-${guide.levelCode}`}
            label="AUTHENTIC"
          />
          <View style={styles.stampLeft}>
            <Text style={styles.stampHeading}>
              AVEERANEX (OPC) PRIVATE LIMITED · EDUCATIONAL SCOPE NOTICE
            </Text>
            <Text style={styles.stampBody}>{guide.nonClinicalDisclaimer}</Text>
            <Text
              style={{
                fontSize: 6.8,
                fontFamily: "Helvetica-Bold",
                color: "#0E172A",
                marginTop: 4,
              }}
            >
              Protected Educational Material · Issued for AI-Ready Medico 2030 (
              {guide.levelCode}) · info@aveeranex.com
            </Text>
          </View>
        </View>

        {/* Running Footer on every page */}
        <View style={styles.runningFooter} fixed>
          <View>
            <Text style={styles.footerBrandText}>
              AVEERANEX — RESEARCH • TECHNOLOGY • INNOVATION
            </Text>
            <Text style={styles.footerNoteText}>
              AI-Ready Medico 2030 · Official {guide.levelCode} Study Resource ·
              Watermarked Educational Copy
            </Text>
          </View>
          <Text
            style={styles.pageNumberText}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}

export async function renderLevelStudyGuidePdfBuffer(
  levelCode: LevelRoomId
): Promise<Buffer> {
  const guide = getStudyGuideByLevel(levelCode);
  return renderToBuffer(<StudyGuideDocument guide={guide} />);
}
