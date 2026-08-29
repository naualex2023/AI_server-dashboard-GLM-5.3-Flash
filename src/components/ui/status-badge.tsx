// src/components/ui/status-badge.tsx — индикатор ok/warning/critical (§4 структура)
import { cn } from "@/lib/utils";
import type { AlertStatus } from "@/lib/status";

const STATUS_STYLES: Record<AlertStatus, { badge: string; label: string }> = {
  ok: {
    badge: "border-green-500/30 bg-green-500/10 text-green-400",
    label: "OK",
  },
  warning: {
    badge: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
    label: "WARN",
  },
  critical: {
    badge: "border-red-500/30 bg-red-500/10 text-red-400",
    label: "CRIT",
  },
  unknown: {
    badge: "border-gray-500/30 bg-gray-500/10 text-gray-400",
    label: "N/A",
  },
};

export function StatusBadge({ status, label }: { status: AlertStatus; label?: string }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.unknown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-xs font-semibold",
        s.badge,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      <span>{label ?? s.label}</span>
    </span>
  );
}
