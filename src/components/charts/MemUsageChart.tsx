// src/components/charts/MemUsageChart.tsx — стековая полоса used/free (§4 структура)
"use client";

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

export function MemUsageChart({ usedMb, totalMb }: { usedMb: number; totalMb: number }) {
  const used = Math.max(0, usedMb);
  const free = Math.max(0, totalMb - used);
  const data = [{ name: "VRAM", used, free }];

  return (
    <div className="h-2.5 w-full overflow-hidden rounded-sm bg-gray-950">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          barGap={0}
        >
          <XAxis hide type="number" domain={[0, Math.max(1, totalMb)]} />
          <YAxis hide type="category" dataKey="name" />
          <Bar
            dataKey="used"
            stackId="vram"
            fill="#60a5fa"
            isAnimationActive={false}
            barSize={10}
          />
          <Bar
            dataKey="free"
            stackId="vram"
            fill="#374151"
            isAnimationActive={false}
            barSize={10}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
