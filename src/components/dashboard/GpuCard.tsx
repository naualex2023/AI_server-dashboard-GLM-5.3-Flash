// src/components/dashboard/GpuCard.tsx — карточка одной GPU (§6.3)
"use client";

import type { GpuMetric, SystemMetrics } from "@/lib/types";
import { THRESHOLDS } from "@/lib/constants";
import { STATUS_TEXT_COLOR, type AlertStatus } from "@/lib/status";
import { GpuTempChart } from "@/components/charts/GpuTempChart";
import { GpuUtilChart } from "@/components/charts/GpuUtilChart";
import { MemUsageChart } from "@/components/charts/MemUsageChart";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function getStatus(temp: number): AlertStatus {
  if (temp >= THRESHOLDS.gpu.tempCritical) return "critical";
  if (temp >= THRESHOLDS.gpu.tempWarning) return "warning";
  return "ok";
}

/** Цветовая полоса слева — визуальный акцент состояния (§6.3) */
const ACCENT: Record<AlertStatus, string> = {
  ok: "bg-green-500",
  warning: "bg-yellow-500",
  critical: "bg-red-500",
  unknown: "bg-gray-500",
};

export function GpuCard({ gpu, history }: { gpu: GpuMetric; history: SystemMetrics[] }) {
  const status = getStatus(gpu.tempC);
  const tempData = history.map((h, i) => ({
    t: i,
    temp: h.gpus[gpu.index]?.tempC ?? null,
  }));
  const utilData = history.map((h, i) => ({
    t: i,
    util: h.gpus[gpu.index]?.gpuUtilPct ?? null,
  }));

  return (
    <Card className="relative p-4">
      <span
        className={cn("absolute inset-y-0 left-0 w-1.5", ACCENT[status])}
        aria-hidden
      />

      {/* Заголовок */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-mono text-sm font-bold">
          GPU {gpu.index} — {gpu.name}
        </h3>
        <StatusBadge status={status} />
      </div>

      {/* Метрики */}
      <div className="mb-4 grid grid-cols-2 gap-2 text-sm">
        <Metric
          label="Температура"
          value={`${gpu.tempC}°C`}
          valueClass={STATUS_TEXT_COLOR[status]}
        />
        <Metric label="Утилизация" value={`${gpu.gpuUtilPct}%`} />
        <Metric label="VRAM" value={`${gpu.memUsedMb}/${gpu.memTotalMb} MB`} />
        <Metric label="Питание" value={`${gpu.powerDrawW}/${gpu.powerLimitW} W`} />
        {gpu.fanSpeedPct > 0 ? (
          <Metric label="Кулер GPU" value={`${gpu.fanSpeedPct}%`} />
        ) : null}
      </div>

      {/* VRAM used / free */}
      <div className="mb-4">
        <MemUsageChart usedMb={gpu.memUsedMb} totalMb={gpu.memTotalMb} />
      </div>

      {/* Мини-график температуры */}
      <div className="h-20">
        <GpuTempChart data={tempData} />
      </div>

      {/* Мини-график утилизации */}
      <div className="mt-3 h-14">
        <GpuUtilChart data={utilData} />
      </div>
    </Card>
  );
}

function Metric({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className={cn("metric-value font-mono", valueClass)}>{value}</div>
    </div>
  );
}
