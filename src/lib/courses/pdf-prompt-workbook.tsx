import React from "react";
import {
  Circle,
  Defs,
  Document,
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
import {
  CORE_PROMPT_RECIPE,
  COURSE_REFERENCES,
  DESCRIPTIVE_STATS_PROMPTS,
  EQUATOR_GUIDELINES,
  FEATURED_STATIC_SIMULATIONS,
  getPromptCasesForLevel,
  getPromptLabsForLevel,
  getPromptLevelByCode,
  getPromptModulesForLevel,
  GRAPH_VISUALIZATION_PROMPTS,
  PROMPT_COURSE_META,
  SAFETY_AND_INTEGRITY_RULES,
  STATISTICAL_MODEL_PROMPTS,
  THESIS_STAGES,
  THESIS_TEMPLATES,
  type PromptCourseLevelCode,
} from "@/data/courses/prompt-engineering";

function pdfSafe(input: string): string {
  return String(input || "")
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/−/g, "-")
    .replace(/–|—/g, "-")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/≈/g, "~")
    .replace(/×/g, "x")
    .replace(/÷/g, "/")
    .replace(/≠/g, "!=")
    .replace(/ρ/g, "rho")
    .replace(/β/g, "beta")
    .replace(/₹/g, "INR ")
    .replace(/•|·/g, "|")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, " ");
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FFFFFF",
    paddingTop: 56,
    paddingBottom: 52,
    paddingHorizontal: 32,
    fontFamily: "Helvetica",
    color: "#1E293B",
    position: "relative",
  },
  watermarkLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  watermarkBand: {
    position: "absolute",
    width: 820,
    left: -120,
    flexDirection: "row",
    justifyContent: "space-between",
    transform: "rotate(-30deg)",
  },
  watermarkPrimary: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
    letterSpacing: 2.2,
    opacity: 0.055,
  },
  watermarkSecondary: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: "#0D8BC2",
    letterSpacing: 1.8,
    opacity: 0.075,
  },
  watermarkSealCenter: {
    position: "absolute",
    top: 295,
    left: 150,
    width: 295,
    height: 255,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.06,
  },
  runningHeader: {
    position: "absolute",
    top: 15,
    left: 32,
    right: 32,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#CBD5E1",
    paddingBottom: 5,
  },
  runningHeaderLeft: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
    letterSpacing: 0.9,
  },
  runningHeaderSub: {
    fontSize: 6.5,
    color: "#475569",
    letterSpacing: 0.5,
  },
  levelPill: {
    borderRadius: 3,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
  },
  levelPillText: {
    fontSize: 7.2,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    letterSpacing: 0.6,
  },
  runningFooter: {
    position: "absolute",
    bottom: 14,
    left: 32,
    right: 32,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#CBD5E1",
    paddingTop: 5,
  },
  footerText: {
    fontSize: 6.6,
    color: "#475569",
  },
  footerBold: {
    fontSize: 6.8,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
  },
  heroCard: {
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 7,
    overflow: "hidden",
    marginBottom: 12,
  },
  heroTopBar: {
    height: 7,
    width: "100%",
  },
  heroInner: {
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  heroEyebrow: {
    fontSize: 7.2,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.3,
    marginBottom: 3,
  },
  heroTagline: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#4D7C0F",
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
    lineHeight: 1.15,
  },
  heroSubtitle: {
    fontSize: 8.8,
    fontFamily: "Helvetica-Bold",
    color: "#334155",
    marginTop: 4,
  },
  heroBody: {
    fontSize: 8,
    color: "#475569",
    lineHeight: 1.4,
    marginTop: 5,
  },
  noticeBox: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    borderRadius: 5,
    padding: 8,
    marginBottom: 10,
  },
  noticeText: {
    fontSize: 7.2,
    color: "#334155",
    lineHeight: 1.35,
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
    borderBottomWidth: 1.2,
    borderBottomColor: "#CBD5E1",
    paddingBottom: 3,
    marginTop: 10,
    marginBottom: 7,
    letterSpacing: 0.4,
  },
  workflowRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 6,
    gap: 4,
  },
  workflowStep: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: 5,
    paddingHorizontal: 6,
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  workflowStepNum: {
    fontSize: 6.2,
    fontFamily: "Helvetica-Bold",
    color: "#64748B",
  },
  workflowStepLabel: {
    fontSize: 8.2,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
    marginTop: 1,
  },
  workflowArrow: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#64748B",
  },
  recipeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 8,
  },
  recipeChip: {
    width: "48.8%",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderLeftWidth: 3,
    borderRadius: 4,
    padding: 6,
    backgroundColor: "#FFFFFF",
  },
  recipeChipTitle: {
    fontSize: 7.4,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
  },
  recipeChipBody: {
    fontSize: 6.8,
    color: "#475569",
    marginTop: 2,
    lineHeight: 1.3,
  },
  ruleCard: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    borderRadius: 4,
    padding: 6.5,
    marginBottom: 5,
  },
  ruleTitle: {
    fontSize: 7.8,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
  },
  ruleBody: {
    fontSize: 7.1,
    color: "#334155",
    lineHeight: 1.35,
    marginTop: 1.5,
  },
  simCard: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 5,
    padding: 8.5,
    marginBottom: 9,
    backgroundColor: "#FFFFFF",
  },
  simHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  simTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
    flex: 1,
  },
  savingsPill: {
    backgroundColor: "#ECFCCB",
    borderWidth: 1,
    borderColor: "#65A30D",
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
  },
  savingsText: {
    fontSize: 6.5,
    fontFamily: "Helvetica-Bold",
    color: "#365314",
  },
  simBoxWeak: {
    borderLeftWidth: 2.5,
    borderLeftColor: "#BE123C",
    backgroundColor: "#FFF1F2",
    padding: 5.5,
    marginTop: 4,
    borderRadius: 3,
  },
  simBoxEng: {
    borderLeftWidth: 2.5,
    borderLeftColor: "#65A30D",
    backgroundColor: "#F7FEE7",
    padding: 5.5,
    marginTop: 4,
    borderRadius: 3,
  },
  simBoxLabel: {
    fontSize: 6.6,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
    marginBottom: 2,
  },
  simBoxText: {
    fontSize: 7,
    color: "#1E293B",
    lineHeight: 1.33,
  },
  simCheckText: {
    fontSize: 6.8,
    color: "#334155",
    lineHeight: 1.3,
    marginTop: 4,
  },
  caseCard: {
    borderWidth: 0.85,
    borderColor: "#CBD5E1",
    borderLeftWidth: 2.5,
    borderRadius: 3,
    padding: 6,
    marginBottom: 5.5,
    backgroundColor: "#FFFFFF",
  },
  caseTitle: {
    fontSize: 7.9,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
  },
  caseMeta: {
    fontSize: 6.5,
    color: "#475569",
    marginTop: 1,
  },
  casePrompt: {
    fontSize: 6.8,
    color: "#1E293B",
    backgroundColor: "#F8FAFC",
    borderWidth: 0.6,
    borderColor: "#E2E8F0",
    borderRadius: 2,
    padding: 4,
    marginTop: 3,
    lineHeight: 1.3,
  },
  labCard: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 5,
    padding: 7.5,
    marginBottom: 8,
    backgroundColor: "#FFFFFF",
  },
  labTitle: {
    fontSize: 8.6,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
  },
  labExercise: {
    fontSize: 7,
    color: "#334155",
    marginTop: 3,
    lineHeight: 1.3,
  },
  writeLines: {
    borderBottomWidth: 0.6,
    borderBottomColor: "#94A3B8",
    height: 11,
    marginTop: 2,
  },
  scoreStrip: {
    marginTop: 5,
    borderTopWidth: 0.7,
    borderTopColor: "#CBD5E1",
    paddingTop: 3,
    fontSize: 6.7,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
  },
});

function HologramSeal({
  size = 78,
  idPrefix = "pe-holo",
  label = "WORKBOOK",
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
          <Stop offset="0%" stopColor="#1E3A8A" />
          <Stop offset="35%" stopColor="#0D9488" />
          <Stop offset="70%" stopColor="#65A30D" />
          <Stop offset="100%" stopColor="#D97706" />
        </LinearGradient>
        <LinearGradient id={innerGradId} x1="120" y1="0" x2="0" y2="120">
          <Stop offset="0%" stopColor="#E0F2FE" />
          <Stop offset="50%" stopColor="#ECFCCB" />
          <Stop offset="100%" stopColor="#FEF3C7" />
        </LinearGradient>
      </Defs>
      <Circle cx="60" cy="60" r="56" fill={`url(#${ringGradId})`} />
      <Circle
        cx="60"
        cy="60"
        r="49"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={1.2}
        strokeDasharray="3 2"
      />
      <Circle
        cx="60"
        cy="60"
        r="44"
        fill={`url(#${innerGradId})`}
        stroke="#FFFFFF"
        strokeWidth={1.4}
      />
      <Polygon
        points="60,18 69,44 96,42 74,60 94,83 67,73 60,101 53,73 26,83 46,60 24,42 51,44"
        fill="#0D8BC2"
        fillOpacity={0.14}
        stroke="#0D9488"
        strokeWidth={0.6}
      />
      <Circle
        cx="60"
        cy="60"
        r="30"
        fill="#FFFFFF"
        fillOpacity={0.82}
        stroke={`url(#${ringGradId})`}
        strokeWidth={1.6}
      />
      <Path
        d="M60 36 L72 41 V52 C72 60 60 66 60 66 C60 66 48 60 48 52 V41 Z"
        fill="#0F172A"
      />
      <Line x1="60" y1="44" x2="60" y2="57" stroke="#65A30D" strokeWidth={2.2} />
      <Line x1="53.5" y1="50.5" x2="66.5" y2="50.5" stroke="#0D8BC2" strokeWidth={2.2} />
      <Text
        x="60"
        y="78"
        textAnchor="middle"
        fill="#0F172A"
        style={{ fontSize: 6.2, fontFamily: "Helvetica-Bold", letterSpacing: 1 }}
      >
        AVEERANEX
      </Text>
      <Text
        x="60"
        y="86"
        textAnchor="middle"
        fill="#0D8BC2"
        style={{ fontSize: 4.5, fontFamily: "Helvetica-Bold", letterSpacing: 0.6 }}
      >
        {label}
      </Text>
    </Svg>
  );
}

function WatermarkOverlay({ levelCode }: { levelCode: PromptCourseLevelCode }) {
  const bandTops = [70, 220, 370, 520, 670];
  return (
    <View style={styles.watermarkLayer} fixed>
      {bandTops.map((topVal, idx) => (
        <View
          key={topVal}
          style={[styles.watermarkBand, { top: topVal }]}
        >
          <Text style={idx % 2 === 0 ? styles.watermarkPrimary : styles.watermarkSecondary}>
            {pdfSafe(`AVEERANEX | PROMPT ENGINEERING FOR MEDICOS | ${levelCode}`)}
          </Text>
          <Text style={idx % 2 === 0 ? styles.watermarkSecondary : styles.watermarkPrimary}>
            {pdfSafe(`SAVE YOUR TIME & TOKENS | ${levelCode}`)}
          </Text>
        </View>
      ))}
      <View style={styles.watermarkSealCenter}>
        <HologramSeal size={220} idPrefix={`wm-${levelCode}`} label={levelCode} />
      </View>
    </View>
  );
}

function PromptWorkbookDocument({
  levelCode,
  moduleNumbers,
}: {
  levelCode: PromptCourseLevelCode;
  moduleNumbers?: readonly number[];
}) {
  const level = getPromptLevelByCode(levelCode);
  if (!level) {
    throw new Error(`Unknown prompt engineering level code: ${levelCode}`);
  }
  const allModules = getPromptModulesForLevel(levelCode);
  const allCases = getPromptCasesForLevel(levelCode);
  const allLabs = getPromptLabsForLevel(levelCode);

  const hasFilter = Boolean(moduleNumbers && moduleNumbers.length > 0);
  const filterSet = new Set(moduleNumbers ?? []);
  const modules = hasFilter
    ? allModules.filter((m) => filterSet.has(m.moduleNumber))
    : allModules;
  const cases = hasFilter
    ? allCases.filter((c) => filterSet.has(c.moduleNumber))
    : allCases;
  const labs = hasFilter
    ? allLabs.filter((l) => filterSet.has(l.moduleNumber))
    : allLabs;
  const featuredCases = cases.filter((c) => Boolean(FEATURED_STATIC_SIMULATIONS[c.id]));

  const scopeLabel =
    levelCode === "PE1" && hasFilter && moduleNumbers?.length === 1
      ? moduleNumbers[0] === 1
        ? "Module 1 (FREE)"
        : "Module 2 (Textbooks, Documents & Images)"
      : level.title;
  const feeTierLabel =
    levelCode === "PE1" && hasFilter && moduleNumbers?.length === 1
      ? moduleNumbers[0] === 1
        ? "FREE (INR 0)"
        : "INR 49 (incl. 18% GST)"
      : level.isFree
        ? "FREE (INR 0)"
        : `INR ${level.priceRupees} (incl. 18% GST)`;

  return (
    <Document
      title={pdfSafe(`AVEERANEX Prompt Engineering for Medicos - ${scopeLabel}`)}
      author="AVEERANEX (OPC) PRIVATE LIMITED"
      subject={pdfSafe(`${PROMPT_COURSE_META.tagline} | ${scopeLabel}`)}
      creator="AVEERANEX Static Course Workbook Engine"
    >
      <Page size="A4" style={styles.page}>
        <WatermarkOverlay levelCode={levelCode} />

        {/* Fixed Running Header */}
        <View style={styles.runningHeader} fixed>
          <View>
            <Text style={styles.runningHeaderLeft}>
              AVEERANEX | PROMPT ENGINEERING FOR MEDICOS
            </Text>
            <Text style={styles.runningHeaderSub}>
              {pdfSafe(`${PROMPT_COURSE_META.tagline}`)}
            </Text>
          </View>
          <View style={[styles.levelPill, { backgroundColor: level.accentHex }]}>
            <Text style={styles.levelPillText}>
              {pdfSafe(
                hasFilter && moduleNumbers?.length === 1
                  ? `${level.code} | MOD ${moduleNumbers[0]}`
                  : `${level.code} | ${level.shortTitle.toUpperCase()}`
              )}
            </Text>
          </View>
        </View>

        {/* Hero Cover Header */}
        <View style={styles.heroCard}>
          <View style={[styles.heroTopBar, { backgroundColor: level.accentHex }]} />
          <View style={styles.heroInner}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.heroEyebrow, { color: level.accentHex }]}>
                {pdfSafe(`AVEERANEX PRACTICE WORKBOOK | ${level.code}`)}
              </Text>
              <Text style={styles.heroTagline}>
                {pdfSafe(`${PROMPT_COURSE_META.tagline} ${PROMPT_COURSE_META.byline}`)}
              </Text>
              <Text style={styles.heroTitle}>{pdfSafe(scopeLabel)}</Text>
              <Text style={styles.heroSubtitle}>{pdfSafe(level.audience)}</Text>
              <Text style={styles.heroBody}>
                {pdfSafe(
                  `Includes ${cases.length} worked prompt cases, ${labs.length} guided practice labs, static sample AI response examples, and quick checks.`
                )}
              </Text>
            </View>
            <HologramSeal size={78} idPrefix={`hero-${levelCode}`} label={levelCode} />
          </View>
        </View>

        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            {pdfSafe(
              `Educational Notice: ${PROMPT_COURSE_META.disclaimer} Fee Tier: ${feeTierLabel}.`
            )}
          </Text>
        </View>

        {/* Module Workflows */}
        <Text style={styles.sectionTitle}>Module Workflows &amp; Outcomes</Text>
        {modules.map((mod) => (
          <View key={mod.moduleNumber} style={styles.ruleCard} wrap={false}>
            <Text style={[styles.ruleTitle, { color: mod.accentHex }]}>
              {pdfSafe(`Module ${mod.moduleNumber}: ${mod.title}`)}
            </Text>
            <Text style={styles.ruleBody}>
              {pdfSafe(`Outcome: ${mod.outcome}`)}
            </Text>
            <View style={styles.workflowRow}>
              {mod.workflowSteps.map((step, idx) => (
                <React.Fragment key={step}>
                  <View style={[styles.workflowStep, { borderColor: mod.accentHex }]}>
                    <Text style={styles.workflowStepNum}>{`STEP ${idx + 1}`}</Text>
                    <Text style={styles.workflowStepLabel}>{pdfSafe(step)}</Text>
                  </View>
                  {idx < 3 ? <Text style={styles.workflowArrow}>{"->"}</Text> : null}
                </React.Fragment>
              ))}
            </View>
            <Text style={styles.ruleBody}>
              {pdfSafe(`Worked Scenario Prompt: "${mod.workedScenario.prompt}"`)}
            </Text>
            <Text style={[styles.ruleBody, { color: "#475569" }]}>
              {pdfSafe(`What to look for: ${mod.workedScenario.whatToLookFor}`)}
            </Text>
            {mod.thesisRule ? (
              <Text style={[styles.ruleBody, { fontFamily: "Helvetica-Bold", color: "#92400E" }]}>
                {pdfSafe(`Thesis Rule: ${mod.thesisRule}`)}
              </Text>
            ) : null}
          </View>
        ))}

        {/* 7-Part Core Prompt Recipe */}
        <Text style={styles.sectionTitle}>7-Part Core Prompt Recipe</Text>
        <View style={styles.recipeGrid}>
          {CORE_PROMPT_RECIPE.map((item) => (
            <View
              key={item.key}
              style={[styles.recipeChip, { borderLeftColor: item.accentHex }]}
              wrap={false}
            >
              <Text style={styles.recipeChipTitle}>{pdfSafe(item.label)}</Text>
              <Text style={styles.recipeChipBody}>
                {pdfSafe(`${item.shortDesc} Example: "${item.exampleClause}"`)}
              </Text>
            </View>
          ))}
        </View>

        {/* Safety & Academic Integrity */}
        <Text style={styles.sectionTitle}>Safety &amp; Academic Integrity Before Using AI</Text>
        {SAFETY_AND_INTEGRITY_RULES.map((rule) => (
          <View key={rule.title} style={styles.ruleCard} wrap={false}>
            <Text style={styles.ruleTitle}>
              {pdfSafe(`${rule.title}${rule.ref ? ` [${rule.ref}]` : ""}`)}
            </Text>
            <Text style={styles.ruleBody}>{pdfSafe(rule.body)}</Text>
          </View>
        ))}

        {/* Featured Static LLM Comparisons */}
        <Text style={styles.sectionTitle} break>
          {pdfSafe(`Featured Practice Simulations (${featuredCases.length} Static Weak vs. Engineered Comparisons)`)}
        </Text>
        {featuredCases.map((c) => {
          const sim = FEATURED_STATIC_SIMULATIONS[c.id];
          if (!sim) return null;
          const pctSaved = Math.round(
            ((sim.weakTokens - sim.engineeredTokens) / sim.weakTokens) * 100
          );
          const minsSaved = Math.max(0, Number((sim.weakMinutes - sim.engineeredMinutes).toFixed(1)));
          return (
            <View key={c.id} style={styles.simCard} wrap={false}>
              <View style={styles.simHeader}>
                <Text style={styles.simTitle}>
                  {pdfSafe(`Case ${c.id}: ${c.title} (${c.technique})`)}
                </Text>
                <View style={styles.savingsPill}>
                  <Text style={styles.savingsText}>
                    {pdfSafe(`${pctSaved}% Fewer Tokens | ~${minsSaved} min Saved`)}
                  </Text>
                </View>
              </View>
              <Text style={styles.caseMeta}>{pdfSafe(`Goal: ${c.goal}`)}</Text>

              <View style={styles.simBoxWeak}>
                <Text style={styles.simBoxLabel}>
                  {pdfSafe(`WEAK PROMPT (~${sim.weakTokens} tokens | ~${sim.weakMinutes} min): "${sim.weakPrompt}"`)}
                </Text>
                <Text style={styles.simBoxText}>{pdfSafe(sim.weakResponse)}</Text>
              </View>

              <View style={styles.simBoxEng}>
                <Text style={styles.simBoxLabel}>
                  {pdfSafe(`ENGINEERED PROMPT (~${sim.engineeredTokens} tokens | ~${sim.engineeredMinutes} min): "${c.engineeredPrompt}"`)}
                </Text>
                <Text style={styles.simBoxText}>{pdfSafe(sim.engineeredResponse)}</Text>
              </View>

              <Text style={styles.simCheckText}>
                {pdfSafe(`Follow-up: "${c.followUpPrompt}" | Review: ${c.reviewBeforeUsing}`)}
              </Text>
            </View>
          );
        })}

        {/* Complete Level Case Index */}
        <Text style={styles.sectionTitle} break>
          {pdfSafe(`Complete ${level.code} Case Index (${cases.length} Copy-and-Adapt Prompts)`)}
        </Text>
        {cases.map((c) => (
          <View key={c.id} style={[styles.caseCard, { borderLeftColor: level.accentHex }]} wrap={false}>
            <Text style={styles.caseTitle}>
              {pdfSafe(
                `Case ${c.id}: ${c.title}${c.isIndependentCapstone ? " [Independent Capstone]" : ""}`
              )}
            </Text>
            <Text style={styles.caseMeta}>
              {pdfSafe(`Module ${c.moduleNumber} | Technique: ${c.technique} | Goal: ${c.goal}`)}
            </Text>
            <Text style={styles.casePrompt}>{pdfSafe(`"${c.engineeredPrompt}"`)}</Text>
            <Text style={styles.caseMeta}>
              {pdfSafe(`Verify: ${c.reviewBeforeUsing}`)}
            </Text>
          </View>
        ))}

        {/* Guided Practice Labs */}
        <Text style={styles.sectionTitle} break>
          {pdfSafe(`Guided Practice Lab Worksheets (${labs.length} Labs)`)}
        </Text>
        {labs.map((lab) => (
          <View key={lab.id} style={styles.labCard} wrap={false}>
            <Text style={styles.labTitle}>
              {pdfSafe(`${lab.title} (${lab.caseRange}) - Module ${lab.moduleNumber}`)}
            </Text>
            <Text style={styles.caseMeta}>{pdfSafe(`Purpose: ${lab.purpose}`)}</Text>
            {lab.exercises.map((ex) => (
              <View key={ex.number}>
                <Text style={styles.labExercise}>
                  {pdfSafe(`${ex.number}. ${ex.title}: ${ex.instruction}`)}
                </Text>
                <View style={styles.writeLines} />
              </View>
            ))}
            <Text style={styles.scoreStrip}>
              {pdfSafe(
                "Self-Score: Task 0-2 | Source 0-2 | Format 0-2 | Safety 0-2 | Verification 0-2 | Total: ___ / 10"
              )}
            </Text>
          </View>
        ))}

        {/* Level 4 Exclusive Thesis Toolkit */}
        {level.hasThesisToolkit ? (
          <View break>
            <Text style={styles.sectionTitle}>
              Level 4 Exclusive: 7-Stage Thesis Prompt Sequence &amp; Templates
            </Text>
            {THESIS_STAGES.map((stage) => (
              <View key={stage.stageNumber} style={styles.ruleCard} wrap={false}>
                <Text style={styles.ruleTitle}>
                  {pdfSafe(`Stage ${stage.stageNumber}: ${stage.title}`)}
                </Text>
                <Text style={styles.ruleBody}>{pdfSafe(stage.description)}</Text>
              </View>
            ))}

            <Text style={styles.sectionTitle}>7 Copyable Thesis Prompt Templates</Text>
            {THESIS_TEMPLATES.map((tpl) => (
              <View key={tpl.key} style={styles.caseCard} wrap={false}>
                <Text style={styles.caseTitle}>{pdfSafe(tpl.label)}</Text>
                <Text style={styles.casePrompt}>{pdfSafe(`"${tpl.prompt}"`)}</Text>
                <Text style={styles.caseMeta}>{pdfSafe(`Check: ${tpl.verifyHint}`)}</Text>
              </View>
            ))}

            <Text style={styles.sectionTitle}>EQUATOR Reporting Guidelines Selector</Text>
            {EQUATOR_GUIDELINES.map((eq) => (
              <View key={eq.guideline} style={styles.ruleCard} wrap={false}>
                <Text style={styles.ruleTitle}>
                  {pdfSafe(`${eq.guideline} - ${eq.studyDesign}`)}
                </Text>
                <Text style={styles.ruleBody}>{pdfSafe(`${eq.focus} (${eq.url})`)}</Text>
              </View>
            ))}

            <Text style={styles.sectionTitle} break>
              Level 4 Result Generation: Descriptive Statistics Prompts (6 Tasks)
            </Text>
            {DESCRIPTIVE_STATS_PROMPTS.map((item) => (
              <View key={item.id} style={styles.caseCard} wrap={false}>
                <Text style={styles.caseTitle}>
                  {pdfSafe(`${item.number}. ${item.title}`)}
                </Text>
                <Text style={styles.caseMeta}>
                  {pdfSafe(`Measures: ${item.measures} | ${item.whenToUse}`)}
                </Text>
                <Text style={styles.casePrompt}>{pdfSafe(`"${item.prompt}"`)}</Text>
                <Text style={styles.caseMeta}>
                  {pdfSafe(`Quick Check: ${item.quickCheck}`)}
                </Text>
              </View>
            ))}

            <Text style={styles.sectionTitle} break>
              Level 4 Result Generation: Statistical Models &amp; Functions (10 Models)
            </Text>
            {STATISTICAL_MODEL_PROMPTS.map((model) => (
              <View key={model.id} style={styles.caseCard} wrap={false}>
                <Text style={styles.caseTitle}>
                  {pdfSafe(`${model.number}. ${model.taskTitle}`)}
                </Text>
                <Text style={styles.caseMeta}>
                  {pdfSafe(`Models: ${model.models} | Data: ${model.dataType}`)}
                </Text>
                <Text style={styles.casePrompt}>{pdfSafe(`"${model.prompt}"`)}</Text>
                <Text style={styles.caseMeta}>
                  {pdfSafe(`Quick Check: ${model.quickCheck}`)}
                </Text>
              </View>
            ))}

            <Text style={styles.sectionTitle} break>
              Level 4 Result Generation: 20 Graph Generation Prompts
            </Text>
            {GRAPH_VISUALIZATION_PROMPTS.map((graph) => (
              <View key={graph.id} style={styles.caseCard} wrap={false}>
                <Text style={styles.caseTitle}>
                  {pdfSafe(`#${graph.number} ${graph.name} (${graph.category})`)}
                </Text>
                <Text style={styles.caseMeta}>
                  {pdfSafe(`Best for: ${graph.bestUsedFor}`)}
                </Text>
                <Text style={styles.casePrompt}>{pdfSafe(`"${graph.prompt}"`)}</Text>
                <Text style={styles.caseMeta}>
                  {pdfSafe(`Quick Check: ${graph.quickCheck}`)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* References */}
        <Text style={styles.sectionTitle}>References &amp; Further Reading</Text>
        {COURSE_REFERENCES.map((ref) => (
          <Text key={ref.number} style={[styles.ruleBody, { marginBottom: 3 }]}>
            {pdfSafe(`[${ref.number}] ${ref.citation} ${ref.url}`)}
          </Text>
        ))}

        {/* Fixed Running Footer */}
        <View style={styles.runningFooter} fixed>
          <View>
            <Text style={styles.footerBold}>
              AVEERANEX (OPC) PRIVATE LIMITED | Prompt Engineering for Medicos
            </Text>
            <Text style={styles.footerText}>
              Static educational practice workbook. Non-clinical scope. Zero live AI APIs.
            </Text>
          </View>
          <Text
            style={styles.footerBold}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}

export async function renderPromptWorkbookPdfBuffer(
  levelCode: PromptCourseLevelCode,
  options?: { moduleNumbers?: readonly number[] }
): Promise<Buffer> {
  return renderToBuffer(
    <PromptWorkbookDocument
      levelCode={levelCode}
      moduleNumbers={options?.moduleNumbers}
    />
  );
}
