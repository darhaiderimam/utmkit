import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CsvAuditor } from "@/lib/CsvAuditor";

describe("CsvAuditor", () => {
  let auditor: CsvAuditor;

  beforeEach(() => {
    auditor = new CsvAuditor();
  });

  it("audits Meta sample for missing UTMs, empty URLs, and naming", () => {
    const csv = readFileSync(
      join(__dirname, "../examples/meta_ads_sample.csv"),
      "utf8"
    );

    const result = auditor.audit(csv, {
      platform: "meta",
      naming_pattern: "{client}_{channel}_{offer}_{YYYYMM}",
    });

    expect(result.platform).toBe("meta");
    expect(result.rows_scanned).toBe(5);
    expect(result.summary.critical).toBeGreaterThan(0);
    expect(result.summary.high).toBeGreaterThan(0);

    const codes = result.findings.map((f) => f.code);
    expect(codes).toContain("EMPTY_FINAL_URL");
    expect(codes).toContain("MISSING_UTM");
    expect(codes).toContain("NAMING_CONVENTION");
    expect(codes).toContain("DUPLICATE_CAMPAIGN");

    const ranks = result.findings.map((f) => {
      switch (f.severity) {
        case "critical":
          return 0;
        case "high":
          return 1;
        case "medium":
          return 2;
        case "low":
          return 3;
        default:
          return 9;
      }
    });
    const sorted = [...ranks].sort((a, b) => a - b);
    expect(ranks).toEqual(sorted);
  });

  it("audits Google sample", () => {
    const csv = readFileSync(
      join(__dirname, "../examples/google_ads_sample.csv"),
      "utf8"
    );

    const result = auditor.audit(csv, {
      platform: "auto",
      naming_pattern: "{client}_{channel}_{offer}_{YYYYMM}",
    });

    expect(result.platform).toBe("google");
    const codes = result.findings.map((f) => f.code);
    expect(codes).toContain("EMPTY_FINAL_URL");
    expect(codes).toContain("MISSING_UTM");
    expect(codes).toContain("NAMING_CONVENTION");
  });

  it("throws on empty CSV", () => {
    expect(() => auditor.audit("   \n  ")).toThrow();
  });

  it("clean row produces no findings", () => {
    const csv = `Campaign,Final URL
acme_google_brand_202604,https://example.com/?utm_source=google&utm_medium=cpc&utm_campaign=acme_google_brand_202604`;

    const result = auditor.audit(csv, {
      naming_pattern: "{client}_{channel}_{offer}_{YYYYMM}",
    });

    expect(result.rows_scanned).toBe(1);
    expect(result.findings).toEqual([]);
  });
});
