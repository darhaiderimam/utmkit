import { NextRequest, NextResponse } from "next/server";
import { CsvAuditor, type AuditOptions } from "@/lib/CsvAuditor";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const contentType = (
    request.headers.get("content-type") ?? ""
  ).toLowerCase();

  let csv = "";
  const options: AuditOptions = {
    platform: "auto",
    naming_pattern: null,
  };

  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file =
        (form.get("file") as File | null) ??
        (form.get("csv") as File | null) ??
        (form.get("csv_file") as File | null);

      if (file && typeof file === "object" && "text" in file) {
        csv = await file.text();
      }
      if (!csv) {
        csv = String(form.get("csv") ?? form.get("csv_text") ?? "");
      }
      options.platform = String(form.get("platform") ?? "auto");
      const pattern = String(form.get("naming_pattern") ?? "").trim();
      options.naming_pattern = pattern !== "" ? pattern : null;
    } else if (contentType.includes("application/json")) {
      const body = (await request.json()) as {
        csv?: string;
        csv_text?: string;
        platform?: string;
        naming_pattern?: string;
      };
      csv = String(body.csv ?? body.csv_text ?? "");
      options.platform = String(body.platform ?? "auto");
      const pattern = String(body.naming_pattern ?? "").trim();
      options.naming_pattern = pattern !== "" ? pattern : null;
    } else {
      csv = await request.text();
      options.platform = request.nextUrl.searchParams.get("platform") ?? "auto";
      const pattern = (
        request.nextUrl.searchParams.get("naming_pattern") ?? ""
      ).trim();
      options.naming_pattern = pattern !== "" ? pattern : null;
    }
  } catch {
    return NextResponse.json(
      { error: "Unable to parse request body" },
      { status: 400 }
    );
  }

  if (csv.trim() === "") {
    return NextResponse.json(
      { error: "CSV body, csv field, or file upload is required." },
      { status: 422 }
    );
  }

  try {
    const auditor = new CsvAuditor();
    const data = auditor.audit(csv, options);
    return NextResponse.json({ ok: true, data });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Audit failed" },
      { status: 422 }
    );
  }
}
