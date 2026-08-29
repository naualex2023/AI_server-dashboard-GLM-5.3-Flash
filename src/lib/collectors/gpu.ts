// src/lib/collectors/gpu.ts — сбор и парсинг метрик GPU через nvidia-smi
// (development_guide.md §3.1, §5.1)
import { execFile } from "child_process";
import { promisify } from "util";
import type { GpuMetric } from "@/lib/types";

const execFileAsync = promisify(execFile);

// Аргументы идут одним флагом: --query-gpu=...
const QUERY_FIELDS = [
  "index",
  "name",
  "temperature.gpu",
  "utilization.gpu",
  "utilization.memory",
  "memory.used",
  "memory.total",
  "memory.free",
  "power.draw",
  "power.limit",
  "fan.speed",
];

/** 'N/A', '[Not Supported]', '[No Speed]' и т.п. → 0 (число по умолчанию) */
function toNumber(raw: string): number {
  const value = Number(raw.trim());
  return Number.isFinite(value) ? value : 0;
}

export async function collectGpuMetrics(): Promise<GpuMetric[]> {
  try {
    const { stdout } = await execFileAsync(
      "nvidia-smi",
      [`--query-gpu=${QUERY_FIELDS.join(",")}`, "--format=csv,noheader,nounits"],
      { timeout: 5000, encoding: "utf-8" },
    );
    return parseGpuCsv(stdout);
  } catch (err) {
    console.error("[GPU] nvidia-smi failed:", err instanceof Error ? err.message : err);
    return [];
  }
}

function parseGpuCsv(csv: string): GpuMetric[] {
  const gpus: GpuMetric[] = [];
  for (const line of csv.trim().split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const p = trimmed.split(",").map((s) => s.trim());
    // Неполные/неожиданные строки пропускаем
    if (p.length < 11) continue;
    gpus.push({
      index: toNumber(p[0]),
      name: p[1] || `GPU ${p[0]}`,
      tempC: toNumber(p[2]),
      gpuUtilPct: toNumber(p[3]),
      memUtilPct: toNumber(p[4]),
      memUsedMb: toNumber(p[5]),
      memTotalMb: toNumber(p[6]),
      memFreeMb: toNumber(p[7]),
      powerDrawW: toNumber(p[8]),
      powerLimitW: toNumber(p[9]),
      fanSpeedPct: toNumber(p[10]),
    });
  }
  return gpus.sort((a, b) => a.index - b.index);
}
