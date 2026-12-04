import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  calculatePriceBreakdown,
  LEVELS_CATALOG,
  NON_CLINICAL_DISCLAIMER,
} from "@/data/catalog";

function collectSourceFiles(dirPath: string): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith(".ts") ||
        entry.name.endsWith(".tsx") ||
        entry.name.endsWith(".sql"))
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

describe("INR Pricing & 18% GST Math", () => {
  it("computes exact base, 18% GST, and total paise for Levels 1 through 5", () => {
    const expected = [
      { levelNumber: 1, base: 9, basePaise: 900, gstPaise: 162, totalPaise: 1062, totalStr: "₹10.62" },
      { levelNumber: 2, base: 49, basePaise: 4900, gstPaise: 882, totalPaise: 5782, totalStr: "₹57.82" },
      { levelNumber: 3, base: 99, basePaise: 9900, gstPaise: 1782, totalPaise: 11682, totalStr: "₹116.82" },
      { levelNumber: 4, base: 299, basePaise: 29900, gstPaise: 5382, totalPaise: 35282, totalStr: "₹352.82" },
      { levelNumber: 5, base: 799, basePaise: 79900, gstPaise: 14382, totalPaise: 94282, totalStr: "₹942.82" },
    ];

    expect(LEVELS_CATALOG).toHaveLength(5);

    for (const row of expected) {
      const level = LEVELS_CATALOG.find((item) => item.levelNumber === row.levelNumber);
      expect(level).toBeDefined();
      expect(level?.price.baseRupees).toBe(row.base);
      expect(level?.price.basePaise).toBe(row.basePaise);
      expect(level?.price.gstPaise).toBe(row.gstPaise);
      expect(level?.price.totalPaise).toBe(row.totalPaise);
      expect(level?.price.formattedTotal).toBe(row.totalStr);
    }
  });

  it("handles calculatePriceBreakdown cleanly for arbitrary base amounts", () => {
    const bundleCalc = calculatePriceBreakdown(999);
    expect(bundleCalc.basePaise).toBe(99900);
    expect(bundleCalc.gstPaise).toBe(17982);
    expect(bundleCalc.totalPaise).toBe(117882);
  });
});

describe("Non-Clinical Compliance & Banned Phrase Audit", () => {
  const bannedPhrases = [
    ["Certified", "Digital", "Doctor"].join(" "),
    ["Licensed", "AI", "Doctor"].join(" "),
    ["AI-Certified", "Physician"].join(" "),
    ["Clinically", "Certified", "AI", "Practitioner"].join(" "),
    ["Medical", "Competency", "Certified"].join(" "),
  ];

  it("contains zero banned clinical certification phrases across source and seed files", () => {
    const root = process.cwd();
    const targetDirs = [
      path.join(root, "src", "data"),
      path.join(root, "src", "app"),
      path.join(root, "src", "components"),
      path.join(root, "supabase", "seeds"),
    ];
    const targetFiles = [
      ...targetDirs.flatMap((dir) => collectSourceFiles(dir)),
      path.join(root, "supabase", "seed.sql"),
    ];

    expect(targetFiles.length).toBeGreaterThan(10);

    for (const filePath of targetFiles) {
      const content = fs.readFileSync(filePath, "utf8").toLowerCase();
      for (const phrase of bannedPhrases) {
        expect(content, `Banned phrase found in ${filePath}`).not.toContain(
          phrase.toLowerCase()
        );
      }
    }
  });

  it("explicitly states non-clinical educational boundaries in disclaimer", () => {
    expect(NON_CLINICAL_DISCLAIMER).toContain("AI literacy");
    expect(NON_CLINICAL_DISCLAIMER).toContain("NOT assess or certify clinical competence");
  });
});
