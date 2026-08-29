// src/components/dashboard/PowerSummary.tsx — суммарное потребление всех GPU (§9 этап 4, §7.3)
"use client";

import type { GpuMetric } from "@/lib/types";
import { PowerDrawChart } from "@/components/charts/PowerDrawChart";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function PowerSummary({ gpus }: { gpus: GpuMetric[] }) {
  const totalDraw = gpus.reduce((sum, g) => sum + (g.powerDrawW || 0), 0);
  const totalLimit = gpus.reduce((sum, g) => sum + (g.powerLimitW || 0), 0);
  const pct = totalLimit > 0 ? Math.min(100, (totalDraw / totalLimit) * 100) : 0;
  const barClass = pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-yellow-500" : "bg-green-500";
  const textClass = pct >= 90 ? "text-red-400" : pct >= 70 ? "text-yellow-400" : "text-green-400";

  return (
    <Card className="relative p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-mono text-sm font-bold">Power</h3>
        <span className="font-mono text-sm">
          <span className={cn("metric-value", textClass)}>
            {Math.round(totalDraw)}
          </span>
          <span className="text-gray-400"> / {Math.round(totalLimit)} W</span>
        </span>
      </div>

      {gpus.length === 0 ? (
        <p className="text-sm text-gray-400">Нет данных о питании GPU.</p>
      ) : (
        <>
          {/* Итоговая полоса: суммарный draw vs суммарный лимит */}
          <div className="h-4 w-full overflow-hidden rounded bg-gray-800">
            <div
              className={cn("h-full rounded-r transition-all duration-700", barClass)}
              style={{ width: `${Math.max(2, pct)}%` }}
            />
          </div>

          {/* Гистограмма потребления по GPU */}
          <div className="mt-4 h-36">
            <PowerDrawChart gpus={gpus} />
          </div>
        </>
      )}
    </Card>
  );
}
