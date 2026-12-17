/**
 * Resolves optional naming-convention patterns such as
 * {client}_{channel}_{offer}_{YYYYMM}.
 */
export class NamingConvention {
  static readonly TOKENS = [
    "client",
    "channel",
    "offer",
    "source",
    "medium",
    "campaign",
    "content",
    "term",
    "YYYYMM",
    "YYYY",
    "MM",
    "DD",
  ] as const;

  apply(
    pattern: string,
    values: Record<string, string>,
    now: Date = new Date()
  ): string {
    const merged: Record<string, string> = {
      ...this.dateTokens(now),
      ...this.normalize(values),
    };

    return pattern.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key: string) => {
      if (!(key in merged)) {
        throw new Error(`Unknown naming token: {${key}}`);
      }
      return merged[key];
    });
  }

  matches(
    candidate: string,
    pattern: string,
    values: Record<string, string>,
    now?: Date
  ): boolean {
    return this.apply(pattern, values, now) === candidate;
  }

  /**
   * Build a regex that mirrors a pattern for soft validation of campaign names.
   * Literal segments are escaped; tokens become non-empty slug groups.
   */
  toRegex(pattern: string): RegExp {
    const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const withTokens = escaped.replace(
      /\\\{([a-zA-Z0-9_]+)\\\}/g,
      (_match, token: string) => {
        switch (token) {
          case "YYYYMM":
            return "[0-9]{6}";
          case "YYYY":
            return "[0-9]{4}";
          case "MM":
          case "DD":
            return "[0-9]{2}";
          default:
            return "[A-Za-z0-9]+(?:[_-][A-Za-z0-9]+)*";
        }
      }
    );

    return new RegExp(`^${withTokens}$`);
  }

  private normalize(values: Record<string, string>): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(values)) {
      out[key] = String(value).trim();
    }
    return out;
  }

  private dateTokens(now: Date): Record<string, string> {
    const y = String(now.getFullYear());
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return {
      YYYYMM: `${y}${m}`,
      YYYY: y,
      MM: m,
      DD: d,
    };
  }
}
