// src/lib/constants.ts — пороги алертов, интервалы, конфигурация (development_guide.md §7.2)

export const THRESHOLDS = {
  gpu: {
    tempWarning: 75, // °C — жёлтая граница
    tempCritical: 85, // °C — красная граница
    utilWarning: 90, // % — высокая утилизация
  },
  cpu: {
    tempWarning: 75,
    tempCritical: 90,
  },
  fan: {
    rpmLow: 720, // RPM — нижний предел (из ipmitool)
    rpmHigh: 20000,
  },
} as const;

/** Интервал опроса по умолчанию (движок на сервере учитывает env POLL_INTERVAL_MS) */
export const POLL_INTERVAL_MS = 2000;

/** Реконнект SSE на клиенте */
export const SSE_RECONNECT_MS = 3000;

/** 120 точек × 2 с = 4 минуты истории */
export const MAX_HISTORY = 120;
