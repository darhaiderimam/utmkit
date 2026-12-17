import { AuditorForm } from "@/components/AuditorForm";

export const metadata = {
  title: "CSV Hygiene Auditor — UTMKit",
};

export default function AuditorPage() {
  return (
    <>
      <section className="page-intro">
        <h1>CSV Hygiene Auditor</h1>
        <p>
          Upload or paste a Meta Ads or Google Ads export. Findings are sorted
          by severity: critical → high → medium → low.
        </p>
      </section>
      <AuditorForm />
    </>
  );
}
