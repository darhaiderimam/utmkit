"use client";

import { FormEvent, useState } from "react";
import type { UtmBuildResult } from "@/lib/UtmBuilder";

type FormState = {
  base_url: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  naming_pattern: string;
  client: string;
  channel: string;
  offer: string;
};

const INITIAL: FormState = {
  base_url: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  utm_term: "",
  naming_pattern: "",
  client: "",
  channel: "",
  offer: "",
};

export function BuilderForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [result, setResult] = useState<UtmBuildResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  function update(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);

    const naming_values: Record<string, string> = {};
    if (form.client.trim()) naming_values.client = form.client.trim();
    if (form.channel.trim()) naming_values.channel = form.channel.trim();
    if (form.offer.trim()) naming_values.offer = form.offer.trim();

    try {
      const res = await fetch("/api/utm/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base_url: form.base_url,
          utm_source: form.utm_source,
          utm_medium: form.utm_medium,
          utm_campaign: form.utm_campaign,
          utm_content: form.utm_content || undefined,
          utm_term: form.utm_term || undefined,
          naming_pattern: form.naming_pattern || null,
          naming_values,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Build failed");
        return;
      }
      setResult(json.data as UtmBuildResult);
    } catch {
      setError("Network error — try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyUrl() {
    if (!result?.url) return;
    try {
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form className="panel-form" onSubmit={onSubmit} noValidate>
        <div className="form-grid">
          <label className="field field-full">
            <span>Base URL</span>
            <input
              type="url"
              required
              placeholder="https://example.com/landing"
              value={form.base_url}
              onChange={(e) => update("base_url", e.target.value)}
            />
          </label>
          <label className="field">
            <span>utm_source *</span>
            <input
              type="text"
              required
              placeholder="meta"
              value={form.utm_source}
              onChange={(e) => update("utm_source", e.target.value)}
            />
          </label>
          <label className="field">
            <span>utm_medium *</span>
            <input
              type="text"
              required
              placeholder="paid_social"
              value={form.utm_medium}
              onChange={(e) => update("utm_medium", e.target.value)}
            />
          </label>
          <label className="field">
            <span>utm_campaign *</span>
            <input
              type="text"
              required
              placeholder="acme_meta_trial_202604"
              value={form.utm_campaign}
              onChange={(e) => update("utm_campaign", e.target.value)}
            />
          </label>
          <label className="field">
            <span>utm_content</span>
            <input
              type="text"
              placeholder="carousel_v2"
              value={form.utm_content}
              onChange={(e) => update("utm_content", e.target.value)}
            />
          </label>
          <label className="field">
            <span>utm_term</span>
            <input
              type="text"
              placeholder="lookalike"
              value={form.utm_term}
              onChange={(e) => update("utm_term", e.target.value)}
            />
          </label>
          <label className="field field-full">
            <span>Naming pattern (optional)</span>
            <input
              type="text"
              placeholder="{client}_{channel}_{offer}_{YYYYMM}"
              value={form.naming_pattern}
              onChange={(e) => update("naming_pattern", e.target.value)}
            />
          </label>
          <label className="field">
            <span>client</span>
            <input
              type="text"
              placeholder="acme"
              value={form.client}
              onChange={(e) => update("client", e.target.value)}
            />
          </label>
          <label className="field">
            <span>channel</span>
            <input
              type="text"
              placeholder="meta"
              value={form.channel}
              onChange={(e) => update("channel", e.target.value)}
            />
          </label>
          <label className="field">
            <span>offer</span>
            <input
              type="text"
              placeholder="trial"
              value={form.offer}
              onChange={(e) => update("offer", e.target.value)}
            />
          </label>
        </div>
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Building…" : "Build tracked URL"}
        </button>
      </form>

      {result && (
        <section className="result-panel">
          <div className="result-head">
            <h2>Canonical URL</h2>
            <button type="button" className="btn btn-ghost" onClick={copyUrl}>
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p id="tracked-url" className="mono-url">
            {result.url}
          </p>
          {result.campaign_name && (
            <p className="meta-line">
              Pattern result: <code>{result.campaign_name}</code>
            </p>
          )}
          {result.warnings.length > 0 && (
            <ul className="warn-list">
              {result.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
