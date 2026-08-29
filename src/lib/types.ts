// src/lib/types.ts — общие интерфейсы метрик (development_guide.md §3–§5)

export interface GpuMetric {
  index: number;
  name: string;
  tempC: number;
  gpuUtilPct: number;
  memUtilPct: number;
  memUsedMb: number;
  memTotalMb: number;
  memFreeMb: number;
  powerDrawW: number;
  powerLimitW: number;
  /** У Tesla P40 обычно N/A (0) — реальные RPM вентиляторов приходят из ipmitool */
  fanSpeedPct: number;
}

export interface CpuMetrics {
  /** Например: { "Package id 0": 62, "Core 0": 58, ... } */
  chipTemps: Record<string, number>;
  timestamp: number;
}

export interface FanMetric {
  name: string;
  rpm: number;
  /** 'ok' | 'na' | 'nr' ... — статус из ipmitool */
  status: string;
  lowerLimit?: number;
  upperLimit?: number;
}

export interface SystemMetrics {
  timestamp: number;
  gpus: GpuMetric[];
  /** null, если `sensors` не установлен/не настроен */
  cpu: CpuMetrics | null;
  fans: FanMetric[];
  uptimeSec: number;
  /** load average за 1 / 5 / 15 минут */
  loadAvg: number[];
  hostname: string;
  /** true, когда данные синтетические (DEMO_MODE=true) */
  demoMode: boolean;
}
