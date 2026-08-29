// src/lib/useSystemMetrics.ts — хук подключения к SSE-потоку /api/stream
// (development_guide.md §6.1; реконнект через SSE_RECONNECT_MS)
"use client";

import { useEffect, useState } from "react";
import { MAX_HISTORY, SSE_RECONNECT_MS } from "@/lib/constants";
import type { SystemMetrics } from "@/lib/types";

export function useSystemMetrics() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [history, setHistory] = useState<SystemMetrics[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let disposed = false;
    let source: EventSource | null = null;
    let reconnect: ReturnType<typeof setTimeout> | undefined;

    const connect = () => {
      if (disposed) return;
      source = new EventSource("/api/stream");

      source.onopen = () => setConnected(true);

      source.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as SystemMetrics;
          if (!data || typeof data.timestamp !== "number") return;
          setMetrics(data);
          setHistory((prev) => {
            const next = [...prev, data];
            return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next;
          });
        } catch {
          /* некорректный кадр — игнорируем */
        }
      };

      source.onerror = () => {
        setConnected(false);
        source?.close();
        source = null;
        // Реконнект через SSE_RECONNECT_MS (§6.1: 3 секунды)
        if (!disposed) reconnect = setTimeout(connect, SSE_RECONNECT_MS);
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnect) clearTimeout(reconnect);
      source?.close();
      source = null;
    };
  }, []);

  return { metrics, history, connected };
}
