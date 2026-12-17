import { AuditFinding, type AuditFindingData, type Severity } from "./AuditFinding";
import { NamingConvention } from "./NamingConvention";

export type AuditOptions = {
  platform?: string;
  naming_pattern?: string | null;
};

export type AuditResult = {
  platform: string;
  rows_scanned: number;
  summary: Record<Severity, number>;
  findings: AuditFindingData[];
};

/**
 * Audits Meta Ads / Google Ads export CSVs for tracking hygiene issues.
 */
export class CsvAuditor {
  private static readonly URL_COLUMNS = [
    "final url",
    "final_url",
    "finalurl",
    "website url",
    "website_url",
    "url",
    "link",
    "destination url",
    "destination_url",
    "landing page",
    "landing_page",
    "final urls",
    "mobile final url",
  ];

  private static readonly CAMPAIGN_COLUMNS = [
    "campaign",
    "campaign name",
    "campaign_name",
    "campaignname",
  ];

  private static readonly REQUIRED_UTMS = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
  ];

  constructor(private readonly naming: NamingConvention = new NamingConvention()) {}

  audit(csv: string, options: AuditOptions = {}): AuditResult {
    const rows = this.parseCsv(csv);
    if (rows.length === 0) {
      throw new Error("CSV is empty or could not be parsed.");
    }

    const headers = rows.shift();
    if (!headers || headers.length === 0) {
      throw new Error("CSV has no header row.");
    }

    const trimmedHeaders = headers.map((h) => h.trim());
    const urlCols = this.findColumns(trimmedHeaders, CsvAuditor.URL_COLUMNS);
    const campaignCols = this.findColumns(
      trimmedHeaders,
      CsvAuditor.CAMPAIGN_COLUMNS
    );

    const platform = this.detectPlatform(
      String(options.platform ?? "auto"),
      trimmedHeaders
    );

    const pattern = String(options.naming_pattern ?? "").trim();
    const namingRegex = pattern !== "" ? this.naming.toRegex(pattern) : null;

    const findings: AuditFinding[] = [];
    const campaignIndex: Record<string, number[]> = {};

    if (urlCols.length === 0) {
      findings.push(
        new AuditFinding(
          AuditFinding.SEVERITY_HIGH,
          "NO_URL_COLUMN",
          "No Final URL / Website URL column detected. Expected columns like Final URL, Website URL, or Link."
        )
      );
    }

    for (let i = 0; i < rows.length; i++) {
      const rowNumber = i + 2; // 1-based + header
      const assoc = this.associate(trimmedHeaders, rows[i]);

      for (const col of urlCols) {
        const url = String(assoc[col] ?? "").trim();
        if (
          url === "" ||
          url.toLowerCase() === "--" ||
          url.toLowerCase() === "n/a"
        ) {
          findings.push(
            new AuditFinding(
              AuditFinding.SEVERITY_CRITICAL,
              "EMPTY_FINAL_URL",
              `Empty final URL in column "${col}".`,
              rowNumber,
              col
            )
          );
          continue;
        }

        if (!this.isAbsoluteUrl(url)) {
          findings.push(
            new AuditFinding(
              AuditFinding.SEVERITY_HIGH,
              "INVALID_URL",
              `URL in column "${col}" is not a valid absolute URL.`,
              rowNumber,
              col,
              { url }
            )
          );
          continue;
        }

        let params: URLSearchParams;
        try {
          params = new URL(url).searchParams;
        } catch {
          params = new URLSearchParams();
        }

        const missing: string[] = [];
        for (const utm of CsvAuditor.REQUIRED_UTMS) {
          const value = params.get(utm);
          if (value === null || value.trim() === "") {
            missing.push(utm);
          }
        }

        if (missing.length > 0) {
          findings.push(
            new AuditFinding(
              AuditFinding.SEVERITY_HIGH,
              "MISSING_UTM",
              `Missing required UTM parameter(s): ${missing.join(", ")}.`,
              rowNumber,
              col,
              { url, missing }
            )
          );
        }
      }

      for (const col of campaignCols) {
        const name = String(assoc[col] ?? "").trim();
        if (name === "") {
          findings.push(
            new AuditFinding(
              AuditFinding.SEVERITY_MEDIUM,
              "EMPTY_CAMPAIGN_NAME",
              `Empty campaign name in column "${col}".`,
              rowNumber,
              col
            )
          );
          continue;
        }

        const key = name.toLowerCase();
        campaignIndex[key] ??= [];
        campaignIndex[key].push(rowNumber);

        if (namingRegex !== null && !namingRegex.test(name)) {
          findings.push(
            new AuditFinding(
              AuditFinding.SEVERITY_MEDIUM,
              "NAMING_CONVENTION",
              `Campaign name "${name}" does not match pattern "${pattern}".`,
              rowNumber,
              col,
              { campaign: name, pattern }
            )
          );
        }
      }
    }

    for (const rowNums of Object.values(campaignIndex)) {
      if (rowNums.length < 2) continue;
      const display = this.campaignDisplayName(
        rows,
        trimmedHeaders,
        campaignCols,
        rowNums[0]
      );
      findings.push(
        new AuditFinding(
          AuditFinding.SEVERITY_MEDIUM,
          "DUPLICATE_CAMPAIGN",
          `Duplicate campaign name "${display}" on rows ${rowNums.join(", ")}.`,
          rowNums[0],
          campaignCols[0] ?? null,
          { rows: rowNums, campaign: display }
        )
      );
    }

    findings.sort((a, b) => {
      const rank = AuditFinding.rank(a.severity) - AuditFinding.rank(b.severity);
      if (rank !== 0) return rank;
      return (a.row ?? 0) - (b.row ?? 0);
    });

    const summary: Record<Severity, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };
    for (const f of findings) {
      summary[f.severity] = (summary[f.severity] ?? 0) + 1;
    }

    return {
      platform,
      rows_scanned: rows.length,
      summary,
      findings: findings.map((f) => f.toArray()),
    };
  }

  private parseCsv(csv: string): string[][] {
    let text = csv.replace(/^\uFEFF/, "").replace(/\r\n|\r/g, "\n").trim();
    if (text === "") return [];

    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
        continue;
      }

      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\n") {
        row.push(field);
        field = "";
        // Skip empty trailing lines (same idea as PHP fgetcsv null row)
        if (!(row.length === 1 && row[0] === "")) {
          rows.push(row);
        }
        row = [];
      } else {
        field += ch;
      }
    }

    row.push(field);
    if (!(row.length === 1 && row[0] === "")) {
      rows.push(row);
    }

    return rows;
  }

  private findColumns(headers: string[], candidates: string[]): string[] {
    const found: string[] = [];
    for (const header of headers) {
      const norm = header.toLowerCase().trim().replace(/\s+/g, " ");
      if (candidates.includes(norm)) {
        found.push(header);
      }
    }
    return [...new Set(found)];
  }

  private detectPlatform(hint: string, headers: string[]): string {
    const normalized = hint.toLowerCase().trim();
    if (["meta", "facebook", "google"].includes(normalized)) {
      return normalized === "facebook" ? "meta" : normalized;
    }

    const joined = headers.join("|").toLowerCase();
    if (
      joined.includes("ad set") ||
      joined.includes("adset") ||
      joined.includes("website url")
    ) {
      return "meta";
    }
    if (
      joined.includes("final url") ||
      joined.includes("ad group") ||
      joined.includes("keyword")
    ) {
      return "google";
    }

    return "unknown";
  }

  private associate(
    headers: string[],
    row: string[]
  ): Record<string, string> {
    const assoc: Record<string, string> = {};
    for (let i = 0; i < headers.length; i++) {
      assoc[headers[i]] = row[i] ?? "";
    }
    return assoc;
  }

  private campaignDisplayName(
    rows: string[][],
    headers: string[],
    campaignCols: string[],
    rowNumber: number
  ): string {
    const idx = rowNumber - 2;
    if (!rows[idx] || campaignCols.length === 0) return "";
    const assoc = this.associate(headers, rows[idx]);
    return String(assoc[campaignCols[0]] ?? "").trim();
  }

  private isAbsoluteUrl(value: string): boolean {
    try {
      const u = new URL(value);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }
}
