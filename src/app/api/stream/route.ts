// src/app/api/stream/route.ts — SSE-эндпоинт с живым потоком метрик (§5.2)
import { getLatestSnapshot, subscribe } from "@/lib/metrics/engine";

export const runtime = "nodejs"; // не Edge — нужен child_process
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;
  let heartbeat: ReturnType<typeof setInterval> | null = null;
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (payload: string) => {
        if (closed) return;
        controller.enqueue(encoder.encode(payload));
      };

      // Сразу отдаём кэшированный снапшот, если движок уже собирает данные
      const cached = getLatestSnapshot();
      if (cached) send(`data: ${JSON.stringify(cached)}\n\n`);

      unsubscribe = subscribe((metrics) => send(`data: ${JSON.stringify(metrics)}\n\n`));

      // keep-alive: полезно за nginx/обратными прокси, чтобы соединение не закрывали
      heartbeat = setInterval(() => send(": keep-alive\n\n"), 15000);

      request.signal.addEventListener("abort", () => {
        closed = true;
        unsubscribe?.();
        if (heartbeat) clearInterval(heartbeat);
        try {
          controller.close();
        } catch {
          /* поток уже закрыт */
        }
      });
    },
    cancel() {
      closed = true;
      unsubscribe?.();
      if (heartbeat) clearInterval(heartbeat);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
