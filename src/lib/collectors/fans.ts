// src/lib/collectors/fans.ts — вентиляторы через ipmitool (BMC/IPMI)
// (development_guide.md §3.3, §5)
import { execFile } from "child_process";
import { promisify } from "util";
import type { FanMetric } from "@/lib/types";

const execFileAsync = promisify(execFile);

const FAN_LINE_RE = /fan/i;

/** ipmitool установлен? (иначе sudo запускается не для отсутствующей команды) */
async function ipmitoolAvailable(): Promise<boolean> {
  try {
    // PATH-поиск без зависимостей: /usr/bin/ipmitool на Ubuntu (§3.3)
    await execFileAsync("which", ["ipmitool"], { timeout: 2000 });
    return true;
  } catch {
    return false;
  }
}

export async function collectFanMetrics(): Promise<FanMetric[]> {
  try {
    if (!(await ipmitoolAvailable())) {
      console.error("[FANS] ipmitool not found (apt install ipmitool)");
      return [];
    }

    // sudoers для безпарольного запуска настраивается scripts/setup.sh (§3.3);
    // `sudo -n` не задаёт вопросов — при отсутствии NOPASSWD-правила сразу падает.
    const useSudo = process.env.IPMITOOL_SUDO !== "false";
    const { stdout } = await execFileAsync(
      useSudo ? "sudo" : "ipmitool",
      useSudo ? ["-n", "ipmitool", "sensor", "list"] : ["sensor", "list"],
      { timeout: 6000, encoding: "utf-8" },
    );
    return parseFanOutput(stdout);
  } catch (err) {
    console.error("[FANS] ipmitool failed:", err instanceof Error ? err.message : err);
    return [];
  }
}

/** Эквивалент `sudo ipmitool sensor list | grep -i fan` + парсинг (§3.3) */
function parseFanOutput(raw: string): FanMetric[] {
  const fans: FanMetric[] = [];
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || !FAN_LINE_RE.test(trimmed)) continue;
    const parts = trimmed.split("|").map((s) => s.trim());
    if (parts.length < 2) continue;
    const rpmMatch = parts[1]?.match(/([\d.]+)/);
    const lowerMatch = parts[7]?.match(/([\d.]+)/);
    const upperMatch = parts[8]?.match(/([\d.]+)/);
    fans.push({
      name: parts[0] ?? "",
      rpm: rpmMatch ? Number(rpmMatch[1]) : 0,
      status: parts[2] ?? "na",
      lowerLimit: lowerMatch ? Number(lowerMatch[1]) : undefined,
      upperLimit: upperMatch ? Number(upperMatch[1]) : undefined,
    });
  }
  return fans;
}
