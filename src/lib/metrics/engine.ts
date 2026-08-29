// src/lib/metrics/engine.ts — общий движок сбора метрик.
// Один интервал на весь процесс (совет из §10: не дёргать nvidia-smi чаще раза
// в 2 секунды) + рассылка снапшота подписчикам SSE.
import { collectCpuMetrics } from "@/lib/collectors/cpu";
import { collectFanMetrics } from "@/lib/collectors/fans";
import { collectGpuMetrics } from "@/lib/collectors/gpu";
import { demoCpuMetrics, demoFanMetrics, demoGpuMetrics } from "@/lib/collectors/demo";
import { readSystemInfo } from "@/lib/collectors/system";
import { POLL_INTERVAL_MS as DEFAULT_POLL_INTERVAL_MS } from "@/lib/constants";
import type { SystemMetrics } from "@/lib/types";

export type MetricsListener = (metrics: SystemMetrics) => void;

const listeners = new Set<MetricsListener>();
let timer: ReturnType<typeof setInterval> | null = null;
let latest: SystemMetrics | null = null;
let inFlight = false;

const DEMO_MODE = process.env.DEMO_MODE === "true";

/** Интервал опроса: env POLL_INTERVAL_MS имеет приоритет, но не ниже 500 мс */
const pollMs = (() => {
  const value = Number(process.env.POLL_INTERVAL_MS);
  return Number.isFinite(value) && value >= 500 ? value : DEFAULT_POLL_INTERVAL_MS;
})();

async function collectOnce(): Promise<SystemMetrics> {
  const [gpus, cpu, fans, system] = await Promise.all([
    DEMO_MODE ? demoGpuMetrics() : collectGpuMetrics(),
    DEMO_MODE ? demoCpuMetrics() : collectCpuMetrics(),
    DEMO_MODE ? demoFanMetrics() : collectFanMetrics(),
    readSystemInfo(),
  ]);
  return {
    timestamp: Date.now(),
    gpus,
    cpu,
    fans,
    uptimeSec: system.uptimeSec,
    loadAvg: system.loadAvg,
    hostname: system.hostname,
    demoMode: DEMO_MODE,
  };
}

async function tick(): Promise<void> {
  if (inFlight) return;
  inFlight = true;
  try {
    const snapshot = await collectOnce();
    latest = snapshot;
    for (const listener of [...listeners]) {
      try {
        listener(snapshot);
      } catch (err) {
        console.error("[ENGINE] listener error:", err);
      }
    }
  } catch (err) {
    // Коллекторы уже деградируют в [], но на всякий случай не роняем цикл
    console.error("[ENGINE] collection error:", err);
  } finally {
    inFlight = false;
  }
}

/** Последний кэшированный снапшот (или null, если ещё не собирался) */
export function getLatestSnapshot(): SystemMetrics | null {
  return latest;
}

/** Снапшот немедленно: из кэша или свежим сбором (для /api/metrics) */
export async function getSnapshot(): Promise<SystemMetrics> {
  if (latest) return latest;
  latest = await collectOnce();
  return latest;
}

/** Подписка на обновления; возвращает функцию отписки. Запускает общий цикл. */
export function subscribe(listener: MetricsListener): () => void {
  listeners.add(listener);
  if (timer === null) {
    timer = setInterval(tick, pollMs);
    void tick(); // первый сбор не ждёт интервал
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };
}
