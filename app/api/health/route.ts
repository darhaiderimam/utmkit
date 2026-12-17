import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "utmkit",
    version: "1.0.0",
    time: new Date().toISOString(),
  });
}
