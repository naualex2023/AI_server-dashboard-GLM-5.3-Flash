// src/components/ui/card.tsx — обёртка карточки в стиле shadcn/ui (§4 структура)
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-gray-800 bg-gray-900 shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
