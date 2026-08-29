// src/components/dashboard/CpuPanel.tsx — панель температур CPU + мини-график (§9 этап 4)
"use client";

import type { CpuMetrics, SystemMetrics } from "@/lib/types";
import { THRESHOLDS } from "@/lib/constants";
import { STATUS_TEXT_COLOR, type AlertStatus } from "@/lib/status";
import { GpuTempChart } from "@/components/charts/GpuTempChart";
import { Gauge } from "@/components/ui/gauge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const PACKAGE_KEY_RE = /package|tctl|tdie|tcpu|soc/i;

function tempStatus(temp: number): AlertStatus {
  if (temp >= THRESHOLDS.cpu.tempCritical) return "critical";
  if (temp >= THRESHOLDS.cpu.tempWarning) return "warning";
  return "ok";
}

export function CpuPanel({
  cpu,
  history,
}: {
  cpu: CpuMetrics | null;
  history: SystemMetrics[];
}) {
  const entries = cpu ? Object.entries(cpu.chipTemps) : [];
  const packageKey = entries.find(([k]) => PACKAGE_KEY_RE.test(k))?.[0] ?? null;
  const packageTemp = packageKey !== null ? cpu!.chipTemps[packageKey] : null;

  const tempHistory = packageKey
    ? history.map((h, i) => ({ t: i, temp: h.cpu?.chipTemps[packageKey] ?? null }))
    : [];

  return (
    <Card className="relative p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-mono text-sm font-bold">CPU Temperatures</h3>
        {cpu && entries.length > 0 ? (
          <span className="font-mono text-xs text-gray-400">
            {entries.length} сенсоров
          </span>
        ) : null}
      </div>

      {!cpu || entries.length === 0 ? (
        <p className="text-sm text-gray-400">
          sensors недоступен. Установите lm-sensors и выполните{" "}
          <code className="text-gray-100">sudo sensors-detect</code>.
        </p>
      ) : (
        <>
          <div className="mb-4 flex items-start gap-4">
            <Gauge
              value={packageTemp ?? 0}
              max={100}
              label={packageKey ?? "Package"}
              display={packageTemp !== null ? `${Math.round(packageTemp)}°C` : "—"}
              color={
                packageTemp !== null
                  ? STATUS_TEXT_COLOR[tempStatus(packageTemp)]
                  : "text-gray-500"
              }
            />
            <ul className="min-w-0 flex-1 space-y-1 font-mono text-sm">
              {entries
                .filter(([k]) => k !== packageKey)
                .slice(0, 24)
                .map(([name, temp]) => {
                  const st = tempStatus(temp);
                  return (
                    <li key={name} className="flex items-baseline justify-between gap-2">
                      <span className="text-gray-400">{name}</span>
                      <span className={cn("metric-value", STATUS_TEXT_COLOR[st])}>
                        {temp.toFixed(1)}°C
                      </span>
                    </li>
                  );
                })}
            </ul>
          </div>

          {/* Мини-график температуры пакета */}
          <div className="h-24">
            <GpuTempChart data={tempHistory} />
          </div>
        </>
      )}
    </Card>
  );
}
