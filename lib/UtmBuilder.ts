import { NamingConvention } from "./NamingConvention";

export type UtmBuildInput = {
  base_url?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  naming_pattern?: string | null;
  naming_values?: Record<string, string>;
};

export type UtmBuildResult = {
  url: string;
  params: Record<string, string>;
  campaign_name: string | null;
  warnings: string[];
};

/**
 * Builds canonical tracked URLs from a base URL and UTM parameters.
 */
export class UtmBuilder {
  static readonly REQUIRED = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
  ] as const;

  constructor(private readonly naming: NamingConvention = new NamingConvention()) {}

  build(input: UtmBuildInput): UtmBuildResult {
    const errors = this.validate(input);
    if (errors.length > 0) {
      throw new Error(errors.join(" "));
    }

    const baseUrl = String(input.base_url ?? "").trim();
    const params = this.collectParams(input);
    const warnings: string[] = [];
    let campaignName: string | null = null;

    const pattern = String(input.naming_pattern ?? "").trim();
    if (pattern !== "") {
      const values: Record<string, string> = {
        source: params.utm_source ?? "",
        medium: params.utm_medium ?? "",
        campaign: params.utm_campaign ?? "",
        content: params.utm_content ?? "",
        term: params.utm_term ?? "",
        channel: params.utm_source ?? "",
        ...(input.naming_values ?? {}),
      };

      try {
        campaignName = this.naming.apply(pattern, values);
        if ((params.utm_campaign ?? "") !== campaignName) {
          warnings.push(
            `utm_campaign differs from naming pattern result "${campaignName}".`
          );
        }
      } catch (e) {
        warnings.push(e instanceof Error ? e.message : String(e));
      }
    }

    return {
      url: this.appendQuery(baseUrl, params),
      params,
      campaign_name: campaignName,
      warnings,
    };
  }

  validate(input: UtmBuildInput): string[] {
    const errors: string[] = [];
    const baseUrl = String(input.base_url ?? "").trim();

    if (baseUrl === "") {
      errors.push("base_url is required.");
    } else if (!this.isValidHttpUrl(baseUrl)) {
      errors.push("base_url must be a valid URL.");
    } else {
      try {
        const scheme = new URL(baseUrl).protocol.replace(":", "").toLowerCase();
        if (scheme !== "http" && scheme !== "https") {
          errors.push("base_url must use http or https.");
        }
      } catch {
        errors.push("base_url must be a valid URL.");
      }
    }

    for (const field of UtmBuilder.REQUIRED) {
      const value = String(input[field] ?? "").trim();
      if (value === "") {
        errors.push(`${field} is required.`);
      }
    }

    return errors;
  }

  private collectParams(input: UtmBuildInput): Record<string, string> {
    const keys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
    ] as const;
    const params: Record<string, string> = {};
    for (const key of keys) {
      const value = String(input[key] ?? "").trim();
      if (value !== "") {
        params[key] = this.slugifyParam(value);
      }
    }
    return params;
  }

  private slugifyParam(value: string): string {
    return value
      .trim()
      .replace(/\s+/g, "_")
      .replace(/[^A-Za-z0-9._~\-]/g, "");
  }

  private appendQuery(baseUrl: string, params: Record<string, string>): string {
    let url: URL;
    try {
      url = new URL(baseUrl);
    } catch {
      throw new Error("Unable to parse base_url.");
    }

    // UTM keys win over existing query keys with the same name.
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    // Sort query keys for canonical output (matching PHP ksort behavior).
    const entries = [...url.searchParams.entries()].sort(([a], [b]) =>
      a.localeCompare(b)
    );
    url.search = "";
    for (const [key, value] of entries) {
      url.searchParams.append(key, value);
    }

    return url.toString();
  }

  private isValidHttpUrl(value: string): boolean {
    try {
      const u = new URL(value);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }
}
