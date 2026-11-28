"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { PILLARS, PILLARS_BY_ID, PILLAR_NODES } from "@/data/mastery-forge/pillars";
import { SCENARIOS_BY_PILLAR } from "@/data/mastery-forge/scenarios";
import { resolveStatus } from "@/lib/progression";
import { ATTRIBUTE_META } from "@/lib/types";
import { StateBadge } from "@/components/shared/state-badge";
import { ArrowLeft, ArrowRight, Compass, BookOpen } from "lucide-react";
import { toast } from "sonner";

export function MasteryForgePillarDetail({ pillarId }: { pillarId: string }) {
  const setView = useNav((s) => s.setView);
  const progression = useHunterStore((s) => s.progression);
  const setNodeStatus = useHunterStore((s) => s.setNodeStatus);
  const awardXp = useHunterStore((s) => s.awardXp);

  const pillar = PILLARS_BY_ID[pillarId];
  const node = useMemo(() => PILLAR_NODES.find((n) => n.id === `pillar_node_${pillarId}`)!, [pillarId]);
  if (!pillar) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Pillar not found.</p>
        <Button variant="ghost" size="sm" onClick={() => setView("mastery_forge")} className="mt-3"><ArrowLeft className="h-3 w-3" /> Back</Button>
      </div>
    );
  }
  const status = resolveStatus(node, progression);
  const scenarios = SCENARIOS_BY_PILLAR[pillarId] ?? [];

  function beginStudy() {
    setNodeStatus(node.id, "in_progress");
    awardXp(15, `Began study of Pillar ${pillar!.number}: ${pillar!.title}`, "mastery_forge", { attr: "WIL", delta: 1, source: `Studied pillar ${pillar!.title}` });
    toast.success(`Pillar ${pillar!.number} marked as studied.`);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setView("mastery_forge")}><ArrowLeft className="h-3 w-3" /> Forge Overview</Button>
        <div className="flex items-center gap-1">
          {PILLARS.map((p) => (
            <Button key={p.id} size="sm" variant={p.id === pillarId ? "secondary" : "ghost"} className="h-7 w-7 p-0 text-xs font-mono-tight" onClick={() => setView("mastery_forge_pillar", p.id)} title={p.title}>{p.number}</Button>
          ))}
        </div>
      </div>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--mastery-forge) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-md font-mono-tight" style={{ backgroundColor: `color-mix(in oklch, var(--mastery-forge) 18%, transparent)`, color: "var(--mastery-forge)" }}>{String(pillar.number).padStart(2, "0")}</div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">{pillar.title}</h1>
                <p className="text-sm text-muted-foreground italic">{pillar.doctrine}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <StateBadge status={status} />
              {Object.entries(pillar.attributes).map(([k, v]) => {
                const m = ATTRIBUTE_META[k as keyof typeof ATTRIBUTE_META];
                return <span key={k} className="text-[10px] text-muted-foreground border border-border rounded px-1.5 py-0.5">{m.label} +{v}</span>;
              })}
            </div>
          </div>
          {(status === "locked" || status === "available") && (
            <Button size="sm" onClick={beginStudy}><BookOpen className="h-3 w-3" /> Begin Study</Button>
          )}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Develop</h2>
            <ul className="space-y-1.5 text-sm">
              {pillar.develop.map((d, i) => (
                <li key={i} className="flex items-start gap-2"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" /><span className="text-muted-foreground">{d}</span></li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Training Exercises</h2>
            <ul className="space-y-3">
              {pillar.exercises.map((e, i) => (
                <li key={i} className="rounded-md border border-border bg-card/40 p-3">
                  <h3 className="text-sm font-medium">{e.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{e.description}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Assessment</h2>
            <p className="text-xs text-muted-foreground">{pillar.assessment}</p>
            <Separator className="my-3" />
            <p className="text-[10px] text-muted-foreground">Mastery stages: Unexplored to Studied to Practiced to Applied to Demonstrated to Mastered. Mastery is not awarded for completing scenario quizzes alone.</p>
          </Card>

          {scenarios.length > 0 && (
            <Card className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold flex items-center gap-2"><Compass className="h-3.5 w-3.5" style={{ color: "var(--mastery-forge)" }} /> Crucible Scenarios</h2>
              </div>
              <ul className="space-y-2">
                {scenarios.map((s) => (
                  <li key={s.id}>
                    <button onClick={() => setView("mastery_forge_crucible", s.id)} className="w-full text-left flex items-center justify-between gap-2 rounded-md border border-border p-3 hover:bg-accent/30">
                      <div className="min-w-0"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.difficulty}</p><p className="text-sm font-medium truncate">{s.title}</p></div>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <Card className="p-4">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Mastery Stages</h3>
          <ol className="space-y-2 text-xs">
            <li>1. Unexplored</li>
            <li>2. Studied, doctrine absorbed</li>
            <li>3. Practiced, exercises attempted</li>
            <li>4. Applied, used in real context</li>
            <li>5. Demonstrated, observable evidence</li>
            <li>6. Mastered, sustained under pressure</li>
          </ol>
          <Separator className="my-3" />
          <p className="text-[10px] text-muted-foreground">The user must show understanding, repeated application and meaningful evidence of the principle in practice.</p>
        </Card>
      </div>
    </div>
  );
}
