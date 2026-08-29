// src/components/ui/gauge.tsx — круговой gauge для температуры (§4 структура)
import { clamp, cn } from "@/lib/utils";

export function Gauge({
  value,
  max = 100,
  label,
  display,
  color,
}: {
  value: number;
  max?: number;
  label: string;
  /** Текст в центре (по умолчанию округлённое значение) */
  display?: string;
  /** Tailwind text-* класс, задающий цвет дуги */
  color: string;
}) {
  const pct = clamp(value / max, 0, 1);
  const r = 45;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 100 100" className="h-20 w-20" role="img" aria-label={label}>
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth={9} className="stroke-gray-800" />
        <g transform="rotate(-90 50 50)">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            strokeWidth={9}
            className={cn("stroke-current", color)}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </g>
        <text
          x="50"
          y="53"
          textAnchor="middle"
          fontSize="17"
          fontWeight="700"
          fontFamily="ui-monospace, monospace"
          fill="currentColor"
          className="text-gray-100"
        >
          {display ?? String(Math.round(value))}
        </text>
      </svg>
      <span className="text-xs text-gray-400">{label}</span>
    </div>
  );
}
