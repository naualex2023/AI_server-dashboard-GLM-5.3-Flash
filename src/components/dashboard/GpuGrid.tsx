// src/components/dashboard/GpuGrid.tsx — сетка GPU: 2×2, на широких экранах 4-across (§6.2, §9 этап 2)
"use client";

import type { GpuMetric, SystemMetrics } from "@/lib/types";
import { GpuCard } from "./GpuCard";
import { Card } from "@/components/ui/card";

export function GpuGrid({
  gpus,
  history,
  loading,
}: {
  gpus: GpuMetric[];
  history: SystemMetrics[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-xl border border-gray-800 bg-gray-900"
          />
        ))}
      </div>
    );
  }

  if (gpus.length === 0) {
    return (
      <Card className="p-4 text-sm text-gray-400">
        <div className="mb-1 font-mono text-yellow-400">
          ⚠ nvidia-smi: данные GPU недоступны
        </div>
        Убедитесь, что установлен драйвер NVIDIA и пользователь приложения имеет
        доступ к /dev/nvidia* (группа video: <code>sudo usermod -aG video $USER</code>).
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
      {gpus.map((gpu) => (
        <GpuCard key={gpu.index} gpu={gpu} history={history} />
      ))}
    </div>
  );
}
