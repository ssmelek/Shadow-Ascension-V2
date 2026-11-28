"use client";

import { cn } from "@/lib/utils";
import { NODE_STATE_META } from "@/lib/types";
import type { ProgressionStatus } from "@/lib/types";

export function StateBadge({ status, className }: { status: ProgressionStatus; className?: string }) {
  const meta = NODE_STATE_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase",
        "border",
        className,
      )}
      style={{
        color: meta.color,
        borderColor: `color-mix(in oklch, ${meta.color} 40%, transparent)`,
        backgroundColor: `color-mix(in oklch, ${meta.color} 12%, transparent)`,
      }}
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
    </span>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const map: Record<string, string> = {
    initiate: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    adept: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    elite: "text-orange-400 border-orange-500/30 bg-orange-500/10",
    master: "text-rose-400 border-rose-500/30 bg-rose-500/10",
    monarch: "text-fuchsia-400 border-fuchsia-500/30 bg-fuchsia-500/10",
  };
  const cls = map[difficulty] ?? "text-muted-foreground border-border bg-muted";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase border",
        cls,
      )}
    >
      {difficulty}
    </span>
  );
}
