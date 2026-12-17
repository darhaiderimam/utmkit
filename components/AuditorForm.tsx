"use client";

import { FormEvent, useState } from "react";
import type { AuditResult } from "@/lib/CsvAuditor";

export function AuditorForm() {
  const [platform, setPlatform] = useState("auto");
  const [namingPattern, setNamingPattern] = useState(
    "{client}_{channel}_{offer}_{YYYYMM}"
  );
  const [csvText, setCsvText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);

    try {
      let res: Response;

      if (file) {
        const form = new FormData();
        form.append("file", file);
        form.append("platform", platform);
        if (namingPattern.trim()) {
          form.append("naming_pattern", namingPattern.trim());
        }
        if (csvText.trim()) {
          form.append("csv_text", csvText);
        }
        res = await fetch("/api/audit/csv", { method: "POST", body: form });
      } else {
        res = await fetch("/api/audit/csv", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            csv: csvText,
            platform,
            naming_pattern: namingPattern.trim() || null,
          }),
        });
      }

      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Audit failed");
        return;
      }
      setResult(json.data as AuditResult);
    } catch {
      setError("Network error — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form className="panel-form" onSubmit={onSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Platform</span>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              <option value="auto">Auto-detect</option>
              <option value="meta">Meta Ads</option>
              <option value="google">Google Ads</option>
            </select>
          </label>
          <label className="field">
            <span>Naming pattern</span>
            <input
              type="text"
              placeholder="{client}_{channel}_{offer}_{YYYYMM}"
              value={namingPattern}
              onChange={(e) => setNamingPattern(e.target.value)}
            />
          </label>
          <label className="field field-full">
            <span>CSV file</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <label className="field field-full">
            <span>Or paste CSV</span>
            <textarea
              rows={10}
              placeholder="Campaign,Final URL,..."
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            />
          </label>
        </div>
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Auditing…" : "Run audit"}
        </button>
      </form>

      {result && (
        <section className="result-panel">
          <h2>Audit summary</h2>
          <p className="meta-line">
            Platform: <strong>{result.platform}</strong> · Rows scanned:{" "}
            <strong>{result.rows_scanned}</strong>
          </p>
          <div className="severity-strip">
            {(["critical", "high", "medium", "low"] as const).map((sev) => (
              <div key={sev} className={`sev sev-${sev}`}>
                <span className="sev-count">{result.summary[sev] ?? 0}</span>
                <span className="sev-label">{sev}</span>
              </div>
            ))}
          </div>

          {result.findings.length === 0 ? (
            <p className="ok-line">No hygiene issues found.</p>
          ) : (
            <table className="findings-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Code</th>
                  <th>Row</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {result.findings.map((f, i) => (
                  <tr key={`${f.code}-${f.row}-${i}`}>
                    <td>
                      <span className={`badge badge-${f.severity}`}>
                        {f.severity}
                      </span>
                    </td>
                    <td>
                      <code>{f.code}</code>
                    </td>
                    <td>{f.row !== null ? f.row : "—"}</td>
                    <td>{f.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </>
  );
}
