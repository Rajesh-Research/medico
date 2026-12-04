import React from "react";
import {
  Circle,
  Document,
  Line,
  Page,
  Path,
  Polygon,
  Rect,
  StyleSheet,
  Svg,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import { generateQrMatrix } from "@/lib/badges/qr";
import type { CredentialIssuanceRecord } from "@/lib/credentials/types";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    fontFamily: "Helvetica",
    color: "#1E293B",
  },
  outerBorder: {
    flex: 1,
    borderWidth: 3,
    borderColor: "#7A1C24",
    padding: 6,
  },
  innerBorder: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    padding: 20,
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1.5,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 12,
  },
  brandColumn: {
    flexDirection: "column",
  },
  companyLabel: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#7A1C24",
    letterSpacing: 1.8,
  },
  productTitle: {
    fontSize: 17,
    fontFamily: "Helvetica-Bold",
    color: "#1E293B",
    marginTop: 2,
  },
  taglineSub: {
    fontSize: 8.5,
    color: "#475569",
    marginTop: 2,
  },
  credentialTagBox: {
    backgroundColor: "#F9ECED",
    borderWidth: 1,
    borderColor: "#7A1C24",
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: "flex-end",
  },
  credentialTagLabel: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: "#7A1C24",
  },
  credentialTagValue: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: "#1E293B",
    marginTop: 2,
  },
  centerBody: {
    flexDirection: "row",
    alignItems: "center",
    gap: 22,
    marginVertical: 10,
  },
  crestColumn: {
    width: 175,
    alignItems: "center",
    justifyContent: "center",
  },
  detailsColumn: {
    flex: 1,
    flexDirection: "column",
  },
  awardedLabel: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#64748B",
    letterSpacing: 1.6,
  },
  recipientName: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: "#1E293B",
    marginTop: 4,
  },
  institutionLine: {
    fontSize: 10.5,
    color: "#475569",
    marginTop: 2,
  },
  badgeRibbon: {
    marginTop: 12,
    backgroundColor: "#7A1C24",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  badgeTitle: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
  },
  badgeSubtitle: {
    fontSize: 8.5,
    color: "#FDE68A",
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    gap: 18,
    marginTop: 10,
  },
  metaBox: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  metaLabel: {
    fontSize: 7.5,
    color: "#64748B",
    fontFamily: "Helvetica-Bold",
  },
  metaValue: {
    fontSize: 9.5,
    color: "#1E293B",
    fontFamily: "Helvetica-Bold",
    marginTop: 2,
  },
  outcomesBox: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  outcomesTitle: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: "#7A1C24",
    marginBottom: 4,
  },
  outcomeItem: {
    fontSize: 8.5,
    color: "#334155",
    marginBottom: 2,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    borderTopWidth: 1.5,
    borderTopColor: "#E2E8F0",
    paddingTop: 10,
  },
  disclaimerBox: {
    flex: 1,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 4,
    padding: 8,
  },
  disclaimerHeading: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: "#7A1C24",
    marginBottom: 2,
  },
  disclaimerText: {
    fontSize: 7.2,
    color: "#475569",
    lineHeight: 1.35,
  },
  verifyUrlText: {
    fontSize: 7.2,
    color: "#1E293B",
    marginTop: 4,
    fontFamily: "Helvetica-Bold",
  },
  qrPanel: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#7A1C24",
    borderRadius: 4,
    padding: 4,
    backgroundColor: "#FFFFFF",
  },
  qrImage: {
    width: 68,
    height: 68,
  },
  qrCaption: {
    fontSize: 6.5,
    fontFamily: "Helvetica-Bold",
    color: "#7A1C24",
    marginTop: 2,
  },
});

function PdfCrestVector({
  credential,
}: {
  credential: CredentialIssuanceRecord;
}) {
  const accent = credential.accentHex || "#7A1C24";

  if (credential.badgeType === "digital_white_coat") {
    return (
      <Svg width="150" height="172" viewBox="0 0 150 172">
        <Path
          d="M75 6 L138 22 L138 94 C138 130 105 156 75 168 C45 156 12 130 12 94 L12 22 Z"
          fill="#7A1C24"
          stroke="#CBD5E1"
          strokeWidth={2}
        />
        <Path
          d="M75 14 L129 28 L129 92 C129 124 100 147 75 158 C50 147 21 124 21 92 L21 28 Z"
          fill="#FFFFFF"
          stroke="#94A3B8"
          strokeWidth={1.5}
        />
        <Circle
          cx="75"
          cy="82"
          r="38"
          fill="none"
          stroke="#7A1C24"
          strokeWidth={1.5}
        />
        <Circle cx="75" cy="44" r="7" fill="#2563EB" />
        <Circle cx="111" cy="70" r="7" fill="#0D9488" />
        <Circle cx="98" cy="112" r="7" fill="#7C3AED" />
        <Circle cx="52" cy="112" r="7" fill="#D97706" />
        <Circle cx="39" cy="70" r="7" fill="#BE123C" />
        <Circle cx="75" cy="82" r="14" fill="#7A1C24" />
        <Line x1="75" y1="74" x2="75" y2="90" stroke="#FFFFFF" strokeWidth={2.5} />
        <Line x1="67" y1="82" x2="83" y2="82" stroke="#FFFFFF" strokeWidth={2.5} />
      </Svg>
    );
  }

  return (
    <Svg width="150" height="172" viewBox="0 0 150 172">
      <Path
        d="M75 6 L138 22 L138 94 C138 130 105 156 75 168 C45 156 12 130 12 94 L12 22 Z"
        fill="#7A1C24"
        stroke="#CBD5E1"
        strokeWidth={2}
      />
      <Path
        d="M75 15 L129 29 L129 92 C129 124 100 147 75 158 C50 147 21 124 21 92 L21 29 Z"
        fill="#0F172A"
        stroke={accent}
        strokeWidth={2}
      />
      <Circle cx="75" cy="78" r="32" fill={accent} fillOpacity={0.25} stroke={accent} strokeWidth={2.5} />
      {credential.badgeCode === "BADGE_L1" ? (
        <>
          <Path
            d="M46 78 C58 60, 92 60, 104 78 C92 96, 58 96, 46 78 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
          />
          <Circle cx="75" cy="78" r="8" fill="#FFFFFF" />
        </>
      ) : credential.badgeCode === "BADGE_L2" ? (
        <>
          <Rect x="57" y="65" width="36" height="6" rx={3} fill="#FFFFFF" />
          <Rect x="62" y="75" width="26" height="6" rx={3} fill={accent} />
          <Rect x="57" y="85" width="36" height="6" rx={3} fill="#FFFFFF" />
        </>
      ) : credential.badgeCode === "BADGE_L3" ? (
        <>
          <Circle cx="72" cy="76" r="16" fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
          <Line x1="84" y1="88" x2="96" y2="100" stroke="#FFFFFF" strokeWidth={3.5} />
          <Path d="M64 76 L70 82 L82 69" fill="none" stroke="#34D399" strokeWidth={3} />
        </>
      ) : credential.badgeCode === "BADGE_L4" ? (
        <>
          <Polygon
            points="75,56 96,67 96,89 75,100 54,89 54,67"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
          />
          <Circle cx="75" cy="76" r="6" fill="#FFFFFF" />
        </>
      ) : (
        <Polygon
          points="75,54 81,70 98,71 85,81 89,98 75,89 61,98 65,81 52,71 69,70"
          fill={accent}
          stroke="#FFFFFF"
          strokeWidth={2}
        />
      )}
    </Svg>
  );
}

function PdfVectorQr({ verifyUrl }: { verifyUrl: string }) {
  const matrix = generateQrMatrix(verifyUrl);
  const viewSize = matrix.size + 4;

  return (
    <Svg width="68" height="68" viewBox={`-2 -2 ${viewSize} ${viewSize}`}>
      <Rect x={-2} y={-2} width={viewSize} height={viewSize} fill="#FFFFFF" />
      {matrix.darkCells.map((cell) => (
        <Rect
          key={`${cell.row}-${cell.col}`}
          x={cell.col}
          y={cell.row}
          width={1.04}
          height={1.04}
          fill="#1E293B"
        />
      ))}
    </Svg>
  );
}

export async function renderCertificatePdfBuffer(params: {
  credential: CredentialIssuanceRecord;
  qrDataUrl?: string;
}): Promise<Buffer> {
  const { credential } = params;
  const issuedDate = new Date(credential.issuedAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const doc = (
    <Document
      title={`AVEERANEX Certificate - ${credential.credentialId}`}
      author="AVEERANEX (OPC) PRIVATE LIMITED"
      subject={credential.badgeTitle}
    >
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.outerBorder}>
          <View style={styles.innerBorder}>
            {/* Header */}
            <View style={styles.headerRow}>
              <View style={styles.brandColumn}>
                <Text style={styles.companyLabel}>
                  AVEERANEX (OPC) PRIVATE LIMITED
                </Text>
                <Text style={styles.productTitle}>
                  AVEERANEX DIGITAL WHITE COAT
                </Text>
                <Text style={styles.taglineSub}>
                  Five Levels. Five AI Skills Badges. One Digital Learning Journey.
                </Text>
              </View>

              <View style={styles.credentialTagBox}>
                <Text style={styles.credentialTagLabel}>
                  VERIFIED CREDENTIAL ID
                </Text>
                <Text style={styles.credentialTagValue}>
                  {credential.credentialId}
                </Text>
              </View>
            </View>

            {/* Body */}
            <View style={styles.centerBody}>
              <View style={styles.crestColumn}>
                <PdfCrestVector credential={credential} />
              </View>

              <View style={styles.detailsColumn}>
                <Text style={styles.awardedLabel}>
                  THIS AI LITERACY CREDENTIAL IS AWARDED TO
                </Text>
                <Text style={styles.recipientName}>
                  {credential.recipientName}
                </Text>
                {credential.institutionName ? (
                  <Text style={styles.institutionLine}>
                    {credential.institutionName}
                  </Text>
                ) : null}

                <View
                  style={[
                    styles.badgeRibbon,
                    { backgroundColor: credential.accentHex || "#7A1C24" },
                  ]}
                >
                  <Text style={styles.badgeTitle}>
                    {credential.badgeTitle}
                  </Text>
                  <Text style={styles.badgeSubtitle}>
                    {credential.badgeSubtitle}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaBox}>
                    <Text style={styles.metaLabel}>ISSUED ON</Text>
                    <Text style={styles.metaValue}>{issuedDate}</Text>
                  </View>
                  <View style={styles.metaBox}>
                    <Text style={styles.metaLabel}>ASSESSMENT RESULT</Text>
                    <Text style={styles.metaValue}>
                      {credential.scoreSnapshot !== null
                        ? `${credential.scoreSnapshot}/100 (Passed)`
                        : "Verified Pass"}
                    </Text>
                  </View>
                  <View style={styles.metaBox}>
                    <Text style={styles.metaLabel}>PROGRAM MODE</Text>
                    <Text style={styles.metaValue}>
                      Deterministic KB · Synthetic
                    </Text>
                  </View>
                </View>

                <View style={styles.outcomesBox}>
                  <Text style={styles.outcomesTitle}>
                    ASSESSED AI LITERACY OUTCOMES
                  </Text>
                  {credential.assessedOutcomes.map((outcome) => (
                    <Text key={outcome} style={styles.outcomeItem}>
                      • {outcome}
                    </Text>
                  ))}
                </View>
              </View>
            </View>

            {/* Footer with Mandatory Disclaimer + Scannable QR Code */}
            <View style={styles.footerRow}>
              <View style={styles.disclaimerBox}>
                <Text style={styles.disclaimerHeading}>
                  MANDATORY NON-CLINICAL SCOPE NOTICE
                </Text>
                <Text style={styles.disclaimerText}>
                  {credential.nonClinicalDisclaimer}
                </Text>
                <Text style={styles.verifyUrlText}>
                  Verify publicly: {credential.verifyUrl}
                </Text>
              </View>

              <View style={styles.qrPanel}>
                <PdfVectorQr verifyUrl={credential.verifyUrl} />
                <Text style={styles.qrCaption}>SCAN TO VERIFY</Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );

  return renderToBuffer(doc);
}
