// src/components/dashboard/FanPanel.tsx — вентиляторы с прогресс-барами RPM (§9 этап 4)
"use client";

import type { FanMetric } from "@/lib/types";
import { THRESHOLDS } from "@/lib/constants";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function rpmColor(pct: number): string {
  if (pct >= 85) return "bg-red-500";
  if (pct >= 60) return "bg-yellow-500";
  return "bg-green-500";
}

export function FanPanel({ fans }: { fans: FanMetric[] }) {
  const maxRpm = THRESHOLDS.fan.rpmHigh;

  return (
    <Card className="relative p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-mono text-sm font-bold">Fan Speeds</h3>
        {fans.length > 0 ? (
          <span className="font-mono text-xs text-gray-400">
            {fans.length} вентиляторов
          </span>
        ) : null}
      </div>

      {fans.length === 0 ? (
        <p className="text-sm text-gray-400">
          ipmitool недоступен. Настройте безпарольный sudo для{" "}
          <code className="text-gray-100">ipmitool sensor list</code> (см. README).
        </p>
      ) : (
        <ul className="space-y-2">
          {fans.map((fan, i) => {
            const key = `${fan.name}-${i}`;
            const active = fan.status?.toLowerCase() === "ok" && fan.rpm > 0;
            const pct = active
              ? Math.min(100, Math.round((fan.rpm / maxRpm) * 100))
              : 0;
            return (
              <li
                key={key}
                className={cn("font-mono text-sm", !active && "opacity-50")}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-gray-200">{fan.name}</span>
                  <span className={cn(active ? "text-gray-100" : "text-gray-500")}>
                    {active ? `${fan.rpm} RPM` : (fan.status ?? "N/A").toUpperCase()}
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded bg-gray-800">
                  <div
                    className={cn(
                      "h-full rounded transition-all duration-700",
                      rpmColor(pct),
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
