import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  calculatePriceBreakdown,
  FULL_PACKAGE_CATALOG,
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
      { levelNumber: 1, base: 10.17, basePaise: 1017, gstPaise: 183, totalPaise: 1200, totalStr: "₹12" },
      { levelNumber: 2, base: 51.69, basePaise: 5169, gstPaise: 931, totalPaise: 6100, totalStr: "₹61" },
      { levelNumber: 3, base: 104.24, basePaise: 10424, gstPaise: 1876, totalPaise: 12300, totalStr: "₹123" },
      { levelNumber: 4, base: 314.41, basePaise: 31441, gstPaise: 5659, totalPaise: 37100, totalStr: "₹371" },
      { levelNumber: 5, base: 838.98, basePaise: 83898, gstPaise: 15102, totalPaise: 99000, totalStr: "₹990" },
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

    expect(FULL_PACKAGE_CATALOG.price.basePaise).toBe(131780);
    expect(FULL_PACKAGE_CATALOG.price.gstPaise).toBe(23720);
    expect(FULL_PACKAGE_CATALOG.price.totalPaise).toBe(155500);
    expect(FULL_PACKAGE_CATALOG.price.formattedTotal).toBe("₹1,555");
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
