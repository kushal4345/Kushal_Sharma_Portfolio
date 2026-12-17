import { NextResponse } from "next/server";
import { telemetryStore } from "@/lib/telemetryStore";

export async function GET() {
  const start = performance.now();
  const snap = telemetryStore.snapshot();
  telemetryStore.recordRequest(performance.now() - start);
  return NextResponse.json(snap, {
    headers: { "Cache-Control": "no-store" },
  });
}
