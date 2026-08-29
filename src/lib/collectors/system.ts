// src/lib/collectors/system.ts — системная информация: uptime, load average, hostname
// (Uptime в SystemBar — development_guide.md §7.3)
import { readFile } from "fs/promises";
import os from "os";

export interface SystemInfo {
  uptimeSec: number;
  loadAvg: number[];
  hostname: string;
}

export async function readSystemInfo(): Promise<SystemInfo> {
  let uptimeSec = 0;
  try {
    // /proc/uptime не требует прав — работает у любого пользователя
    const proc = await readFile("/proc/uptime", "utf-8");
    uptimeSec = Math.round(parseFloat(proc.split(" ")[0]));
  } catch {
    uptimeSec = Math.round(os.uptime());
  }

  return {
    uptimeSec,
    loadAvg: os.loadavg().map((v) => Math.round(v * 100) / 100),
    hostname: os.hostname(),
  };
}
