import { describe, it, expect, beforeEach } from "vitest";
import { UtmBuilder } from "@/lib/UtmBuilder";

describe("UtmBuilder", () => {
  let builder: UtmBuilder;

  beforeEach(() => {
    builder = new UtmBuilder();
  });

  it("builds canonical URL with required UTMs", () => {
    const result = builder.build({
      base_url: "https://example.com/landing",
      utm_source: "meta",
      utm_medium: "paid social",
      utm_campaign: "acme_meta_trial_202604",
    });

    expect(result.url).toBe(
      "https://example.com/landing?utm_campaign=acme_meta_trial_202604&utm_medium=paid_social&utm_source=meta"
    );
    expect(result.params.utm_medium).toBe("paid_social");
    expect(result.warnings).toEqual([]);
  });

  it("preserves existing query and merges UTMs", () => {
    const result = builder.build({
      base_url: "https://example.com/path?ref=newsletter&utm_source=old",
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "brand",
      utm_content: "headline_a",
      utm_term: "buy now",
    });

    expect(result.url).toContain("ref=newsletter");
    expect(result.url).toContain("utm_source=google");
    expect(result.url).not.toContain("utm_source=old");
    expect(result.params.utm_term).toBe("buy_now");
  });

  it("requires core fields", () => {
    const errors = builder.validate({
      base_url: "",
      utm_source: "",
      utm_medium: "cpc",
      utm_campaign: "",
    });

    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.includes("base_url"))).toBe(true);
    expect(errors.some((e) => e.includes("utm_source"))).toBe(true);
    expect(errors.some((e) => e.includes("utm_campaign"))).toBe(true);
  });

  it("rejects invalid base URL", () => {
    expect(() =>
      builder.build({
        base_url: "not-a-url",
        utm_source: "meta",
        utm_medium: "paid_social",
        utm_campaign: "x",
      })
    ).toThrow();
  });

  it("naming pattern produces campaign name and warning", () => {
    const result = builder.build({
      base_url: "https://example.com/",
      utm_source: "meta",
      utm_medium: "paid_social",
      utm_campaign: "manual_name",
      naming_pattern: "{client}_{channel}_{offer}_{YYYYMM}",
      naming_values: {
        client: "acme",
        channel: "meta",
        offer: "trial",
        YYYYMM: "202604",
      },
    });

    expect(result.campaign_name).not.toBeNull();
    expect(result.campaign_name).not.toBe("manual_name");
    expect(result.warnings.length).toBeGreaterThan(0);
  });
});
