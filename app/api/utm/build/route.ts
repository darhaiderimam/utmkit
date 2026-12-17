import { NextRequest, NextResponse } from "next/server";
import { UtmBuilder, type UtmBuildInput } from "@/lib/UtmBuilder";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: UtmBuildInput;
  try {
    body = (await request.json()) as UtmBuildInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const builder = new UtmBuilder();
    const data = builder.build(body ?? {});
    return NextResponse.json({ ok: true, data });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Validation failed" },
      { status: 422 }
    );
  }
}
