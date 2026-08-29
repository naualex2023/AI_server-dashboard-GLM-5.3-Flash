// src/lib/status.ts — общий тип статуса алерта (используется ui + dashboard)
export type AlertStatus = "ok" | "warning" | "critical" | "unknown";

/** Цвет текста Tailwind для статуса */
export const STATUS_TEXT_COLOR: Record<AlertStatus, string> = {
  ok: "text-green-400",
  warning: "text-yellow-400",
  critical: "text-red-400",
  unknown: "text-gray-500",
};
