// src/components/charts/PowerDrawChart.tsx — гистограмма мощности по GPU (§4, §9 этап 3)
"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GpuMetric } from "@/lib/types";

function barColor(draw: number, limit: number): string {
  const ratio = limit > 0 ? draw / limit : 0;
  if (ratio >= 0.9) return "#f87171";
  if (ratio >= 0.7) return "#facc15";
  return "#60a5fa";
}

export function PowerDrawChart({ gpus }: { gpus: GpuMetric[] }) {
  const data = gpus.map((g) => ({
    name: `GPU${g.index}`,
    draw: Math.max(0, g.powerDrawW),
    limit: Math.max(0, g.powerLimitW),
  }));
  const maxLimit = Math.max(...data.map((d) => d.limit), 250);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 6, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis
          dataKey="name"
          tick={{ fill: "#9ca3af", fontSize: 12 }}
          stroke="#555"
        />
        <YAxis
          domain={[0, Math.ceil(maxLimit / 10) * 10]}
          tick={{ fill: "#9ca3af", fontSize: 11 }}
          stroke="#555"
          width={38}
        />
        <Tooltip
          contentStyle={{ background: "#1f2937", border: "none" }}
          labelStyle={{ color: "#9ca3af" }}
          formatter={(v) => [v == null ? "—" : `${v} W`, "Draw"]}

        />
        <Bar dataKey="draw" isAnimationActive={false} radius={[4, 4, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={`gpu-${i}`} fill={barColor(d.draw, d.limit)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
