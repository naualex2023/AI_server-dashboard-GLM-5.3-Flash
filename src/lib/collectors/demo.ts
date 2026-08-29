// src/lib/collectors/demo.ts — синтетические данные 4× Tesla P40 (DEMO_MODE=true).
// Нужен для проверки UI без доступа к реальным сенсорам (разработка, демо, скриншоты).
import { clamp } from "@/lib/utils";
import type { CpuMetrics, FanMetric, GpuMetric } from "@/lib/types";

const TOTAL_MB = 24451; // как в примере вывода nvidia-smi (§3.1)

/** Синус с периодом periodSec, фазовый сдвиг phase — медленные "волны" нагрузки */
function wave(periodSec: number, phase = 0): number {
  const now = Date.now() / 1000;
  return Math.sin(((now + phase * periodSec / (2 * Math.PI)) / periodSec) * Math.PI * 2);
}

/** 0..1 */
function wave01(periodSec: number, phase = 0): number {
  return (wave(periodSec, phase) + 1) / 2;
}

export async function demoGpuMetrics(): Promise<GpuMetric[]> {
  // Типичный профиль: 0 и 2 заняты инференсом, 1 почти простаивает, 3 частично
  const loadBase = [0.9, 0.1, 0.75, 0.35];
  const loads = loadBase.map((base, i) => clamp(base * 0.7 + 0.3 * wave01(25 + i * 9, i * 1.1), 0, 1));

  return loads.map((load, index) => {
    const temp = Math.round(38 + 47 * load); // ~38 °C idle → ~85 °C под нагрузкой
    const memUsed = Math.round(TOTAL_MB * (0.02 + 0.42 * load));
    return {
      index,
      name: "Tesla P40",
      tempC: temp,
      gpuUtilPct: Math.round(load * 100),
      memUtilPct: Math.round((memUsed / TOTAL_MB) * 100),
      memUsedMb: memUsed,
      memTotalMb: TOTAL_MB,
      memFreeMb: TOTAL_MB - memUsed,
      powerDrawW: Math.round(29 + 220 * load),
      powerLimitW: 250,
      fanSpeedPct: 0, // у Tesla P40 — N/A (§3.1)
    };
  });
}

export async function demoCpuMetrics(): Promise<CpuMetrics> {
  const packageTemp = Math.round(45 + 25 * wave01(35));
  const temps: Record<string, number> = { "Package id 0": packageTemp };
  for (let core = 0; core < 16; core++) {
    temps[`Core ${core}`] = Math.round(
      40 + 28 * wave01(19 + core * 5, core * 2.7),
    );
  }
  return { chipTemps: temps, timestamp: Date.now() };
}

export async function demoFanMetrics(): Promise<FanMetric[]> {
  const names = ["Fan 1A", "Fan 1B", "Fan 2A", "Fan 2B", "Fan 3A", "Fan 3B", "Fan 4A", "Fan 4B"];
  const fans: FanMetric[] = names.map((name, i) => ({
    name,
    rpm: Math.round(4600 + 500 * wave01(30 + i * 6, i * 0.9)),
    status: "ok",
    lowerLimit: 720,
    upperLimit: 25200,
  }));
  // PSU-вентиляторы не читаются через ipmi — как на реальном сервере
  fans.push({ name: "PSU1 Fan", rpm: 0, status: "na" });
  fans.push({ name: "PSU2 Fan", rpm: 0, status: "na" });
  return fans;
}
