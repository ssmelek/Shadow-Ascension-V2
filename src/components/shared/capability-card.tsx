"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CapabilityNode } from "@/lib/types";
import { resolveStatus } from "@/lib/progression";
import { useHunterStore } from "@/lib/store";
import { StateBadge, DifficultyBadge } from "./state-badge";
import * as Icons from "lucide-react";

interface Props {
  node: CapabilityNode;
  onClick?: () => void;
  className?: string;
  accentVar?: string;
}

export function CapabilityCard({ node, onClick, className, accentVar = "--primary" }: Props) {
  const progression = useHunterStore((s) => s.progression);
  const status = resolveStatus(node, progression);

  const iconKey = ((): string => {
    if (node.disciplineId === "calisthenics") {
      const m: Record<string, string> = {
        pushing: "ArrowBigUp",
        pulling: "ArrowBigDown",
        core: "CircleDot",
        static: "Lock",
        dynamic: "Zap",
        unilateral_lower: "Footprints",
      };
      return m[node.branch ?? ""] ?? "Circle";
    }
    if (node.disciplineId === "mastery_forge") return "Flame";
    if (node.disciplineId === "gibborim") return "Crown";
    return "Circle";
  })();
  const IconCmp = (Icons[iconKey as keyof typeof Icons] ?? Icons.Circle) as Icons.LucideIcon;

  const locked = status === "locked";
  const accent = `var(${accentVar})`;

  return (
    <Card
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden p-4 cursor-pointer transition-all border-border",
        "hover:scale-[1.01]",
        locked && "opacity-70",
        className,
      )}
      style={{ ["--accent" as never]: accent }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(135deg, color-mix(in oklch, ${accent} 8%, transparent), transparent 60%)`,
        }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md"
            style={{
              backgroundColor: `color-mix(in oklch, ${accent} 18%, transparent)`,
              color: accent,
            }}
          >
            <IconCmp className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold truncate">{node.title}</h3>
            {node.subtitle && (
              <p className="text-[11px] text-muted-foreground truncate">{node.subtitle}</p>
            )}
          </div>
        </div>
        <StateBadge status={status} />
      </div>

      <p className="relative mt-2 text-xs text-muted-foreground line-clamp-2">{node.description}</p>

      <div className="relative mt-3 flex flex-wrap items-center gap-2 text-[10px]">
        <DifficultyBadge difficulty={node.difficulty} />
        {node.prerequisites.length > 0 && (
          <span className="text-muted-foreground">
            {node.prerequisites.length} prerequisite{node.prerequisites.length > 1 ? "s" : ""}
          </span>
        )}
        {node.stages && node.stages.length > 0 && (
          <span className="text-muted-foreground">{node.stages.length} stages</span>
        )}
      </div>
    </Card>
  );
}
