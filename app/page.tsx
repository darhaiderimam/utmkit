import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Performance marketing ops</p>
          <h1 className="brand-hero">UTMKit</h1>
          <p className="lede">
            Canonical UTM links and CSV hygiene for Meta &amp; Google Ads —
            catch missing tags before spend scales.
          </p>
          <div className="cta-row">
            <Link className="btn btn-primary" href="/builder">
              Build a tracked URL
            </Link>
            <Link className="btn btn-ghost" href="/auditor">
              Audit an export
            </Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="grid-glow" />
          <pre className="terminal-pane">
            <code>{`GET  /api/health
POST /api/utm/build
POST /api/audit/csv

utm_source=meta
utm_medium=paid_social
utm_campaign=acme_meta_trial_202604`}</code>
          </pre>
        </div>
      </section>

      <section className="section">
        <h2>What it fixes</h2>
        <p className="section-lede">
          Two workflows that keep tracking parameters and campaign names
          consistent across paid channels.
        </p>
        <div className="feature-split">
          <article>
            <h3>UTM Link Builder</h3>
            <p>
              Compose base URL + source / medium / campaign / content / term into
              a canonical tracked URL. Optional naming pattern like{" "}
              <code>{"{client}_{channel}_{offer}_{YYYYMM}"}</code>.
            </p>
            <Link href="/builder">Open builder →</Link>
          </article>
          <article>
            <h3>CSV Hygiene Auditor</h3>
            <p>
              Upload or paste Meta or Google Ads exports. Flag missing UTMs,
              empty final URLs, broken naming conventions, and duplicate
              campaign names — prioritized by severity.
            </p>
            <Link href="/auditor">Open auditor →</Link>
          </article>
        </div>
      </section>
    </>
  );
}
