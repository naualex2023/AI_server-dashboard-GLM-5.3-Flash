// src/lib/utils.ts — утилиты форматирования

/** Конкатенация CSS-классов (мини-cx) */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** 347253 сек → "4 дня 3 ч 27 мин" */
export function formatUptime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "—";
  const s = Math.round(sec);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const parts: string[] = [];
  if (d > 0) parts.push(`${d} дн`);
  if (h > 0) parts.push(`${h} ч`);
  if (m > 0 && d === 0) parts.push(`${m} мин`);
  if (parts.length === 0) parts.push(`${s} сек`);
  return parts.join(" ");
}

/** "HH:MM:SS" по локальному времени */
export function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** 24512 → "24.5 GB" (для подписей, где важна компактность) */
export function mbToGbText(mb: number): string {
  if (!Number.isFinite(mb)) return "—";
  return `${(mb / 1024).toFixed(1)} GB`;
}
