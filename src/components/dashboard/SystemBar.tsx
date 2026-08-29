// src/components/dashboard/SystemBar.tsx — верхняя панель: статус, время, uptime (§7.3)
"use client";

import type { SystemMetrics } from "@/lib/types";
import { cn, formatTime, formatUptime } from "@/lib/utils";

export function SystemBar({
  connected,
  metrics,
}: {
  connected: boolean;
  metrics: SystemMetrics | null;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-800 bg-gray-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 font-mono text-sm">
        {/* Состояние подключения */}
        <span
          className={cn(
            "inline-flex items-center gap-2",
            connected ? "text-green-400" : "text-red-400",
          )}
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              connected ? "animate-pulse bg-green-400" : "bg-red-400",
            )}
          />
          {connected ? "Подключено" : "Переподключение…"}
        </span>

        {/* Время обновления */}
        <span className="text-gray-400">
          Обновлено:{" "}
          {metrics ? (
            <span className="text-gray-100">{formatTime(metrics.timestamp)}</span>
          ) : (
            "—"
          )}
        </span>

        {/* Uptime */}
        <span className="text-gray-400">
          Uptime:{" "}
          {metrics && metrics.uptimeSec > 0 ? (
            <span className="text-gray-100">{formatUptime(metrics.uptimeSec)}</span>
          ) : (
            "—"
          )}
        </span>

        {/* Load average */}
        {metrics && metrics.loadAvg.length > 0 ? (
          <span className="text-gray-400">
            Load:{" "}
            <span className="text-gray-100">
              {metrics.loadAvg.map((v) => v.toFixed(2)).join(" / ")}
            </span>
          </span>
        ) : null}

        {/* Хост */}
        {metrics?.hostname ? (
          <span className="text-gray-400">{metrics.hostname}</span>
        ) : null}

        {metrics?.demoMode ? (
          <span className="rounded border border-yellow-500/40 px-1.5 py-0.5 text-xs text-yellow-400">
            DEMO
          </span>
        ) : null}
      </div>
    </header>
  );
}
