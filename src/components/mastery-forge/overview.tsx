"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { PILLARS, PILLAR_NODES } from "@/data/mastery-forge/pillars";
import { SCENARIOS_BY_PILLAR, TRAINING_TRIALS } from "@/data/mastery-forge/scenarios";
import { resolveStatus } from "@/lib/progression";
import { StateBadge } from "@/components/shared/state-badge";
import { ProgressRing } from "@/components/shared/progress-ring";
import { Flame, BookOpen, ScrollText, ChevronRight, Compass, FlaskConical } from "lucide-react";

const NAV = [
  { id: "overview", label: "Forge Overview", icon: Flame },
  { id: "pillars", label: "Ten Pillars", icon: BookOpen },
  { id: "crucible", label: "Tactical Crucible", icon: FlaskConical },
  { id: "journal", label: "Strategic Journal", icon: ScrollText },
] as const;

export function MasteryForgeOverview() {
  const setView = useNav((s) => s.setView);
  const progression = useHunterStore((s) => s.progression);
  const scenarioAttempts = useHunterStore((s) => s.scenarioAttempts);
  const journal = useHunterStore((s) => s.journal);

  const studiedCount = PILLAR_NODES.filter((n) => resolveStatus(n, progression) !== "locked" && resolveStatus(n, progression) !== "available").length;
  const trialsCompleted = scenarioAttempts.length;

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="relative grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Mastery Forge · Strategic Self-Mastery Academy</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">The Mind is the Commander.</h1>
            <p className="text-sm" style={{ color: "var(--mastery-forge)" }}>Self-Mastery is the Highest Discipline.</p>
            <p className="mt-3 text-xs text-muted-foreground max-w-xl">Ten pillars. Tactical crucibles. Strategic decisions. Composure. Self-mastery. Demonstrated governance of self under pressure, not motivational platitudes.</p>
          </div>
          <ProgressRing value={(studiedCount / PILLARS.length) * 100} size={84} stroke={6} label={`${studiedCount}/10`} sublabel="Pillars" color="var(--mastery-forge)" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Pillars" value={PILLARS.length} accent="var(--mastery-forge)" />
        <Stat label="Doctrine Library" value={PILLARS.length} accent="var(--mastery-forge)" />
        <Stat label="Crucible Decisions" value={trialsCompleted} accent="var(--state-verified)" />
        <Stat label="Journal Entries" value={journal.length} accent="var(--state-mastered)" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {NAV.map((n) => {
          const Icon = n.icon;
          return (
            <Card key={n.id} onClick={() => {
              if (n.id === "overview") setView("mastery_forge");
              else if (n.id === "pillars") setView("mastery_forge_pillar", PILLARS[0].id);
              else if (n.id === "crucible") setView("mastery_forge_crucible");
              else setView("mastery_forge_journal");
            }} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--mastery-forge) 18%, transparent)`, color: "var(--mastery-forge)" }}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{n.label}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Enter</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Card>
          );
        })}
      </div>

      <section>
        <header className="mb-3">
          <h2 className="text-lg font-semibold">The Ten Pillars</h2>
          <p className="text-xs text-muted-foreground">Each pillar is a complete development system with doctrine, exercises and assessment.</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {PILLARS.map((p) => {
            const node = PILLAR_NODES.find((n) => n.id === `pillar_node_${p.id}`)!;
            const status = resolveStatus(node, progression);
            return (
              <Card key={p.id} onClick={() => setView("mastery_forge_pillar", p.id)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-mono-tight text-muted-foreground">{String(p.number).padStart(2, "0")}</div>
                  <StateBadge status={status} />
                </div>
                <h3 className="mt-2 text-sm font-semibold">{p.title}</h3>
                <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{p.doctrine}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <header className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Compass className="h-4 w-4" style={{ color: "var(--mastery-forge)" }} />
              Tactical Crucible
            </h2>
            <p className="text-xs text-muted-foreground">Scenario to Decision to Reasoning to Consequences to Reflection to Field Application.</p>
          </div>
          <Button size="sm" variant="ghost" onClick={() => setView("mastery_forge_crucible")}>Enter <ChevronRight className="h-3 w-3" /></Button>
        </header>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(SCENARIOS_BY_PILLAR).slice(0, 4).map(([pillarId, scenarios]) => {
            const s = scenarios[0];
            return (
              <Card key={pillarId} onClick={() => setView("mastery_forge_crucible", s.id)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.difficulty}</p>
                <h3 className="text-sm font-semibold mt-1">{s.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{s.situation}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <header className="mb-3">
          <h2 className="text-lg font-semibold">Training Ground</h2>
          <p className="text-xs text-muted-foreground">Practical self-mastery exercises. Doctrine turns into behaviour here.</p>
        </header>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TRAINING_TRIALS.slice(0, 6).map((t) => (
            <Card key={t.id} className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t.category} · {t.duration}</p>
              <h3 className="text-sm font-semibold mt-1">{t.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{t.instruction}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <Card className="p-3 flex flex-col items-center text-center">
      <span className="text-2xl font-semibold font-mono-tight" style={{ color: accent }}>{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
    </Card>
  );
}
