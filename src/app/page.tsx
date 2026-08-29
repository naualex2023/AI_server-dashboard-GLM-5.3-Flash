// src/app/page.tsx — главная страница дашборда (§6.2)
"use client";

import { useSystemMetrics } from "@/lib/useSystemMetrics";
import { SystemBar } from "@/components/dashboard/SystemBar";
import { GpuGrid } from "@/components/dashboard/GpuGrid";
import { CpuPanel } from "@/components/dashboard/CpuPanel";
import { FanPanel } from "@/components/dashboard/FanPanel";
import { PowerSummary } from "@/components/dashboard/PowerSummary";

export default function DashboardPage() {
  const { metrics, history, connected } = useSystemMetrics();
  const loading = metrics === null;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <SystemBar connected={connected} metrics={metrics} />

      <main className="mx-auto max-w-[1600px] space-y-6 p-4">
        {/* GPU Grid — сетка до 4 карточек */}
        <GpuGrid gpus={metrics?.gpus ?? []} history={history} loading={loading} />

        {/* Нижняя секция: CPU + Fans + Power */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <CpuPanel cpu={metrics?.cpu ?? null} history={history} />
          <FanPanel fans={metrics?.fans ?? []} />
          <PowerSummary gpus={metrics?.gpus ?? []} />
        </div>
      </main>
    </div>
  );
}
