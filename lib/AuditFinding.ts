export type Severity = "critical" | "high" | "medium" | "low";

export type AuditFindingData = {
  severity: Severity;
  code: string;
  message: string;
  row: number | null;
  column: string | null;
  context: Record<string, unknown>;
};

/** A single prioritized hygiene issue from a CSV audit. */
export class AuditFinding {
  static readonly SEVERITY_CRITICAL = "critical" as const;
  static readonly SEVERITY_HIGH = "high" as const;
  static readonly SEVERITY_MEDIUM = "medium" as const;
  static readonly SEVERITY_LOW = "low" as const;

  constructor(
    public readonly severity: Severity,
    public readonly code: string,
    public readonly message: string,
    public readonly row: number | null = null,
    public readonly column: string | null = null,
    public readonly context: Record<string, unknown> = {}
  ) {}

  toArray(): AuditFindingData {
    return {
      severity: this.severity,
      code: this.code,
      message: this.message,
      row: this.row,
      column: this.column,
      context: this.context,
    };
  }

  static rank(severity: string): number {
    switch (severity) {
      case AuditFinding.SEVERITY_CRITICAL:
        return 0;
      case AuditFinding.SEVERITY_HIGH:
        return 1;
      case AuditFinding.SEVERITY_MEDIUM:
        return 2;
      case AuditFinding.SEVERITY_LOW:
        return 3;
      default:
        return 9;
    }
  }
}
