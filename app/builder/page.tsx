import { BuilderForm } from "@/components/BuilderForm";

export const metadata = {
  title: "UTM Link Builder — UTMKit",
};

export default function BuilderPage() {
  return (
    <>
      <section className="page-intro">
        <h1>UTM Link Builder</h1>
        <p>
          Required: base URL, source, medium, campaign. Optional content, term,
          and a naming convention pattern.
        </p>
      </section>
      <BuilderForm />
    </>
  );
}
