import { describe, it, expect } from "vitest";
import { NamingConvention } from "@/lib/NamingConvention";

describe("NamingConvention", () => {
  it("applies pattern with fixed date", () => {
    const naming = new NamingConvention();
    const now = new Date(2026, 3, 15); // local April 15, 2026

    const name = naming.apply(
      "{client}_{channel}_{offer}_{YYYYMM}",
      {
        client: "acme",
        channel: "meta",
        offer: "trial",
      },
      now
    );

    expect(name).toBe("acme_meta_trial_202604");
  });

  it("throws on unknown token", () => {
    const naming = new NamingConvention();
    expect(() =>
      naming.apply("{client}_{unknown}", { client: "acme" })
    ).toThrow(/Unknown naming token/);
  });

  it("regex matches valid names", () => {
    const naming = new NamingConvention();
    const regex = naming.toRegex("{client}_{channel}_{offer}_{YYYYMM}");

    expect(regex.test("acme_meta_trial_202604")).toBe(true);
    expect(regex.test("Bad Campaign Name")).toBe(false);
    expect(regex.test("acme-meta-trial-202604")).toBe(false);
  });
});
