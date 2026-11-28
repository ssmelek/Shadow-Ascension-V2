"use client";

import { cn } from "@/lib/utils";
import { ATTRIBUTE_META } from "@/lib/types";
import type { HunterAttributeId } from "@/lib/types";
import { ProgressRing } from "./progress-ring";

interface Props {
  attributes: Record<HunterAttributeId, number>;
  compact?: boolean;
}

export function AttributePanel({ attributes, compact }: Props) {
  const order: HunterAttributeId[] = ["STR", "END", "VIT", "INT", "WIS", "WIL"];
  if (compact) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {order.map((a) => {
          const meta = ATTRIBUTE_META[a];
          const v = attributes[a] ?? 0;
          return (
            <div
              key={a}
              className="rounded-lg border border-border bg-card/60 p-2 flex flex-col items-center text-center"
            >
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{meta.label}</span>
              <span className="text-lg font-semibold font-mono-tight">{v}</span>
              <span className="text-[9px] text-muted-foreground">{meta.full}</span>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {order.map((a) => {
        const meta = ATTRIBUTE_META[a];
        const v = attributes[a] ?? 0;
        return (
          <div
            key={a}
            className={cn(
              "rounded-lg border border-border bg-card/60 p-3 flex items-center gap-3",
            )}
          >
            <ProgressRing value={v} size={56} stroke={4} label={String(v)} />
            <div className="min-w-0">
              <div className="text-sm font-semibold">{meta.label}</div>
              <div className="text-[11px] text-muted-foreground">{meta.full}</div>
              <div className="text-[10px] text-muted-foreground/80 truncate">{meta.description}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
