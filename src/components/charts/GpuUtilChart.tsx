// src/components/charts/GpuUtilChart.tsx — Area chart утилизации (§4 структура)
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


export interface GpuUtilPoint {
  t: number;
  util: number | null;
}

export function GpuUtilChart({ data }: { data: GpuUtilPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 6, right: 4, bottom: 4, left: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis hide dataKey="t" />
        <YAxis hide domain={[0, 100]} />
        <Tooltip
          contentStyle={{ background: "#1f2937", border: "none" }}
          labelStyle={{ color: "#9ca3af" }}
          formatter={(v) => [v == null ? "—" : `${v}%`, "Util"]}

        />
        <Area
          type="monotone"
          dataKey="util"
          stroke="#60a5fa"
          fill="#60a5fa20"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
