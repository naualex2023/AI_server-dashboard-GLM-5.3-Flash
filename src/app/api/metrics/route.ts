// src/app/api/metrics/route.ts — обычный JSON-снапшот (удобно для curl/проверок)
import { getSnapshot } from "@/lib/metrics/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getSnapshot();
    return Response.json(snapshot);
  } catch (err) {
    console.error("[METRICS] collection error:", err);
    return Response.json({ error: true }, { status: 500 });
  }
}
