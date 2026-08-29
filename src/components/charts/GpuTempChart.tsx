// src/components/charts/GpuTempChart.tsx — мини-график температуры (§4, §6.3)
"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";


export interface GpuTempPoint {
  t: number;
  temp: number | null;
}

export function GpuTempChart({ data }: { data: GpuTempPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 6, right: 4, bottom: 4, left: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis hide dataKey="t" />
        <YAxis hide domain={[30, 95]} />
        <Tooltip
          contentStyle={{ background: "#1f2937", border: "none" }}
          labelStyle={{ color: "#9ca3af" }}
          formatter={(v) => [v == null ? "—" : `${v}°C`, "Temp"]}

        />
        <Area
          type="monotone"
          dataKey="temp"
          stroke="#ef4444"
          fill="#ef444420"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
