"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { DIMENSIONS, DIMENSIONS_BY_ID, DIMENSION_NODES } from "@/data/gibborim/dimensions";
import { resolveStatus } from "@/lib/progression";
import { StateBadge } from "@/components/shared/state-badge";
import { ArrowLeft, Crown } from "lucide-react";
import { toast } from "sonner";

export function GibborimDimensionDetail({ dimensionId }: { dimensionId: string }) {
  const setView = useNav((s) => s.setView);
  const progression = useHunterStore((s) => s.progression);
  const setNodeStatus = useHunterStore((s) => s.setNodeStatus);
  const awardXp = useHunterStore((s) => s.awardXp);
  const setActiveFocus = useHunterStore((s) => s.setActiveFocus);

  const dim = DIMENSIONS_BY_ID[dimensionId];
  const node = DIMENSION_NODES.find((n) => n.id === `dim_node_${dimensionId}`);

  if (!dim || !node) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Dimension not found.</p>
        <Button variant="ghost" size="sm" onClick={() => setView("gibborim")} className="mt-3"><ArrowLeft className="h-3 w-3" /> Back</Button>
      </div>
    );
  }

  const status = resolveStatus(node, progression);

  function begin() {
    setNodeStatus(node!.id, "in_progress");
    setActiveFocus("gibborim", node!.id);
    awardXp(15, `Began dimension: ${dim!.title}`, "gibborim", { attr: Object.keys(dim!.attributes)[0] as "STR" | "END" | "VIT" | "INT" | "WIS" | "WIL", delta: 1, source: `Began Gibborim dimension: ${dim!.title}` });
    toast.success(`${dim!.title} marked as In Development.`);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setView("gibborim")}><ArrowLeft className="h-3 w-3" /> Gibborim Overview</Button>
        <div className="flex items-center gap-1">
          {DIMENSIONS.map((d) => (
            <Button key={d.id} size="sm" variant={d.id === dimensionId ? "secondary" : "ghost"} className="h-7 w-7 p-0 text-xs font-mono-tight" onClick={() => setView("gibborim_dimension", d.id)} title={d.title}>{d.number}</Button>
          ))}
        </div>
      </div>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--gibborim) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--gibborim) 18%, transparent)`, color: "var(--gibborim)" }}><Crown className="h-5 w-5" /></div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Dimension {String(dim.number).padStart(2, "0")}</p>
              <h1 className="text-2xl font-semibold tracking-tight">{dim.title}</h1>
              <p className="text-sm text-muted-foreground italic mt-1">{dim.objective}</p>
              <div className="mt-2"><StateBadge status={status} /></div>
            </div>
          </div>
          {(status === "locked" || status === "available") && <Button size="sm" onClick={begin}>Begin Development</Button>}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-sm font-semibold mb-3">Development Tracks</h2>
          <ul className="space-y-1.5 text-sm">
            {dim.tracks.map((t, i) => (
              <li key={i} className="flex items-start gap-2 text-muted-foreground"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" />{t}</li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-sm font-semibold mb-3">Challenges</h2>
          <ul className="space-y-2">
            {dim.challenges.map((c, i) => (
              <li key={i} className="rounded-md border border-border bg-card/40 p-2 text-xs text-foreground">{c}</li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-muted-foreground"><span className="text-foreground">Evidence: </span>{dim.evidence}</p>
        </Card>
      </div>
    </div>
  );
}
