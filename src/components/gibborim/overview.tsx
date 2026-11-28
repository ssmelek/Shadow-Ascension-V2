"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { DIMENSIONS, DIMENSION_NODES } from "@/data/gibborim/dimensions";
import { SCRIPTURE_STUDIES } from "@/data/gibborim/scripture";
import { MIGHTY_MEN } from "@/data/gibborim/mighty-men";
import { MIGHTY_TRIALS, VIRTUE_DEFAULTS } from "@/data/gibborim/trials";
import { resolveStatus } from "@/lib/progression";
import { ProgressRing } from "@/components/shared/progress-ring";
import { StateBadge } from "@/components/shared/state-badge";
import { Crown, BookOpen, Users, Compass, Heart, ChevronRight, Sword } from "lucide-react";

const NAV = [
  { id: "dimensions", label: "Seven Dimensions", icon: Crown, view: "gibborim_dimension" },
  { id: "scripture", label: "Scripture Codex", icon: BookOpen, view: "gibborim_scripture" },
  { id: "mighty_men", label: "Mighty Men Archive", icon: Users, view: "gibborim_mighty_men" },
  { id: "trials", label: "The Trials", icon: Sword, view: "gibborim_trials" },
  { id: "commitments", label: "Commitments", icon: Heart, view: "gibborim_commitments" },
] as const;

export function GibborimOverview() {
  const setView = useNav((s) => s.setView);
  const progression = useHunterStore((s) => s.progression);
  const scriptureProgress = useHunterStore((s) => s.scriptureProgress);
  const trialAttempts = useHunterStore((s) => s.trialAttempts);
  const commitments = useHunterStore((s) => s.commitments);

  const activeDimensions = DIMENSION_NODES.filter((n) => resolveStatus(n, progression) !== "locked" && resolveStatus(n, progression) !== "available").length;
  const scriptureStudied = Object.values(scriptureProgress).filter((s) => s.completedAt).length;
  const trialsCompleted = trialAttempts.filter((t) => t.status === "verified").length;
  const todayCommitments = commitments.filter((c) => c.date === new Date().toISOString().slice(0, 10)).length;

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="relative grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Gibborim Protocol · The Development of the Mighty</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Strength. Courage. Skill.</h1>
            <p className="text-sm" style={{ color: "var(--gibborim)" }}>Responsibility. Capacity.</p>
            <p className="mt-3 text-xs text-muted-foreground max-w-xl">A biblical-inspired development system. The aim is not merely to become strong, but to develop a person of exceptional capability governed by character, with trained hands, courage, discipline, responsibility and strength directed toward others.</p>
            <p className="mt-3 text-xs italic text-muted-foreground/80 border-l-2 pl-3" style={{ borderColor: "var(--gibborim)" }}>"Blessed be the LORD my strength, which teacheth my hands to war, and my fingers to fight." Psalm 144:1</p>
          </div>
          <ProgressRing value={(activeDimensions / DIMENSIONS.length) * 100} size={84} stroke={6} label={`${activeDimensions}/${DIMENSIONS.length}`} sublabel="Dimensions" color="var(--gibborim)" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Dimensions" value={DIMENSIONS.length} accent="var(--gibborim)" />
        <Stat label="Scripture Studies" value={`${scriptureStudied}/${SCRIPTURE_STUDIES.length}`} accent="var(--gibborim)" />
        <Stat label="Trials Verified" value={trialsCompleted} accent="var(--state-verified)" />
        <Stat label="Today's Commitments" value={todayCommitments} accent="var(--state-mastered)" />
      </div>

      <Card className="p-4 border-module" style={{ ["--accent" as never]: "var(--gibborim)" }}>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Current Directive</p>
        <p className="text-sm font-semibold mt-1" style={{ color: "var(--gibborim)" }}>Develop capacity. Govern strength. Take responsibility.</p>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {NAV.map((n) => {
          const Icon = n.icon;
          return (
            <Card key={n.id} onClick={() => setView(n.view, n.view === "gibborim_dimension" ? DIMENSIONS[0].id : undefined)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--gibborim) 18%, transparent)`, color: "var(--gibborim)" }}><Icon className="h-4 w-4" /></div>
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold">{n.label}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Enter</p></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Card>
          );
        })}
      </div>

      <section>
        <header className="mb-3"><h2 className="text-lg font-semibold">The Seven Dimensions of the Mighty</h2><p className="text-xs text-muted-foreground">Each dimension is an independent pathway. Multidimensional mastery, a user can be physically powerful without yet demonstrating leadership.</p></header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DIMENSIONS.map((d) => {
            const node = DIMENSION_NODES.find((n) => n.id === `dim_node_${d.id}`)!;
            const status = resolveStatus(node, progression);
            return (
              <Card key={d.id} onClick={() => setView("gibborim_dimension", d.id)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
                <div className="flex items-start justify-between gap-2"><div className="text-xs font-mono-tight text-muted-foreground">{String(d.number).padStart(2, "0")}</div><StateBadge status={status} /></div>
                <h3 className="mt-2 text-sm font-semibold">{d.title}</h3>
                <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{d.objective}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <header className="mb-3 flex items-center justify-between">
          <div><h2 className="text-lg font-semibold flex items-center gap-2"><Compass className="h-4 w-4" style={{ color: "var(--gibborim)" }} /> Scripture Codex</h2><p className="text-xs text-muted-foreground">Passage, context, word study, principle, application, reflection, commitment.</p></div>
          <Button size="sm" variant="ghost" onClick={() => setView("gibborim_scripture", SCRIPTURE_STUDIES[0].id)}>Enter <ChevronRight className="h-3 w-3" /></Button>
        </header>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SCRIPTURE_STUDIES.slice(0, 4).map((s) => (
            <Card key={s.id} onClick={() => setView("gibborim_scripture", s.id)} className="p-3 cursor-pointer hover:scale-[1.01] transition-all">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.collection}</p>
              <h3 className="text-sm font-semibold mt-1">{s.reference}</h3>
              <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{s.principle}</p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <header className="mb-3 flex items-center justify-between">
          <div><h2 className="text-lg font-semibold flex items-center gap-2"><Users className="h-4 w-4" style={{ color: "var(--gibborim)" }} /> Mighty Men Archive</h2><p className="text-xs text-muted-foreground">Biblical character profiles. Not a glorification of violence, a character library.</p></div>
          <Button size="sm" variant="ghost" onClick={() => setView("gibborim_mighty_men", MIGHTY_MEN[0].id)}>Enter <ChevronRight className="h-3 w-3" /></Button>
        </header>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {MIGHTY_MEN.slice(0, 4).map((m) => (
            <Card key={m.id} onClick={() => setView("gibborim_mighty_men", m.id)} className="p-3 cursor-pointer hover:scale-[1.01] transition-all">
              <h3 className="text-sm font-semibold">{m.name}</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">{m.role}</p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <header className="mb-3 flex items-center justify-between">
          <div><h2 className="text-lg font-semibold flex items-center gap-2"><Sword className="h-4 w-4" style={{ color: "var(--gibborim)" }} /> The Mighty Men Trials</h2><p className="text-xs text-muted-foreground">Seven combined-dimension challenges. Briefing, mission, evidence, reflection.</p></div>
          <Button size="sm" variant="ghost" onClick={() => setView("gibborim_trials", MIGHTY_TRIALS[0].id)}>Enter <ChevronRight className="h-3 w-3" /></Button>
        </header>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {MIGHTY_TRIALS.slice(0, 3).map((t) => (
            <Card key={t.id} onClick={() => setView("gibborim_trials", t.id)} className="p-3 cursor-pointer hover:scale-[1.01] transition-all">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Trial {t.number} · {t.difficulty}</p>
              <h3 className="text-sm font-semibold mt-1">{t.title}</h3>
              <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{t.objective}</p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <header className="mb-3 flex items-center justify-between">
          <div><h2 className="text-lg font-semibold flex items-center gap-2"><Heart className="h-4 w-4" style={{ color: "var(--gibborim)" }} /> Virtue Commitment Ledger</h2><p className="text-xs text-muted-foreground">No punitive streaks. Missed commitments trigger review and adjustment, not guilt.</p></div>
          <Button size="sm" variant="ghost" onClick={() => setView("gibborim_commitments")}>Enter <ChevronRight className="h-3 w-3" /></Button>
        </header>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-7">
          {VIRTUE_DEFAULTS.map((v) => (
            <Card key={v.id} className="p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">{v.title}</p><p className="text-[11px] text-muted-foreground mt-1 line-clamp-3">{v.defaultCommitment}</p></Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number | string; accent: string }) {
  return (
    <Card className="p-3 flex flex-col items-center text-center">
      <span className="text-xl font-semibold font-mono-tight" style={{ color: accent }}>{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
    </Card>
  );
}
