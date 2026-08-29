// src/lib/collectors/cpu.ts — температуры CPU через lm-sensors (`sensors -j`)
// (development_guide.md §3.2, §5)
import { execFile } from "child_process";
import { promisify } from "util";
import type { CpuMetrics } from "@/lib/types";

const execFileAsync = promisify(execFile);

const TEMP_INPUT_RE = /^temp\d+_input$/;

/** sensors -j выдаёт почти-JSON с trailing commas — фиксим (§3.2) */
function fixTrailingCommas(raw: string): string {
  return raw.replace(/,\s*([}\]])/g, "$1");
}

export async function collectCpuMetrics(): Promise<CpuMetrics | null> {
  try {
    const { stdout } = await execFileAsync("sensors", ["-j"], {
      timeout: 4000,
      encoding: "utf-8",
    });
    return parseSensors(stdout);
  } catch {
    // Fallback: старый lm-sensors может не поддерживать -j — пробуем текстовый вывод
    try {
      const { stdout } = await execFileAsync("sensors", [], {
        timeout: 4000,
        encoding: "utf-8",
      });
      return parseSensorsText(stdout);
    } catch (err) {
      console.error("[CPU] sensors failed:", err instanceof Error ? err.message : err);
      return null;
    }
  }
}

function parseSensors(raw: string): CpuMetrics {
  const data = JSON.parse(fixTrailingCommas(raw)) as Record<string, unknown>;
  const temps: Record<string, number> = {};

  for (const [chip, readings] of Object.entries(data)) {
    if (!readings || typeof readings !== "object") continue;
    for (const [key, val] of Object.entries(readings as Record<string, unknown>)) {
      if (key === "Adapter") continue;
      const temp = extractTemp(val);
      if (temp !== null) {
        // Если имя сенсора уже занято другим чипом — добавляем имя чипа в префикс
        const label = key in temps ? `${chip}: ${key}` : key;
        temps[label] = temp;
      }
    }
  }

  return { chipTemps: temps, timestamp: Date.now() };
}

/** tempN_input любого уровня вложенности; скалярные значения тоже поддерживаем */
function extractTemp(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (val && typeof val === "object" && !Array.isArray(val)) {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (TEMP_INPUT_RE.test(k) && typeof v === "number") return v;
    }
  }
  return null;
}

/** Резервный парсер текстового вывода `sensors` (строки вида "Core 0: +58.000°C") */
function parseSensorsText(raw: string): CpuMetrics {
  const temps: Record<string, number> = {};
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || /^Adapter:/.test(trimmed)) continue;
    const match = /^(.+?):\s*\+?([\d.]+)\s*°?C/.exec(trimmed);
    if (match && match[1] && !temps[match[1]]) {
      temps[match[1]] = Number(match[2]);
    }
  }
  return { chipTemps: temps, timestamp: Date.now() };
}
