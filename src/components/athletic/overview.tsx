"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { ATHLETIC_DOMAINS } from "@/data/athletic/domains";
import { ATHLETIC_SKILLS, ATHLETIC_SKILLS_BY_DOMAIN } from "@/data/athletic/skills";
import { ProgressRing } from "@/components/shared/progress-ring";
import { StateBadge } from "@/components/shared/state-badge";
import { CoachPanel } from "@/components/shared/coach-panel";
import { Zap, ArrowRight, ChevronRight, Play, GitBranch, BarChart3 } from "lucide-react";

const NAV = [
  { id: "overview", label: "Overview", icon: Zap, view: "athletic" },
  { id: "tree", label: "Athletic Tree", icon: GitBranch, view: "athletic_tree" },
  { id: "training", label: "Session Builder", icon: Play, view: "athletic_training" },
  { id: "analytics", label: "Analytics", icon: BarChart3, view: "athletic_analytics" },
] as const;

export function AthleticOverview() {
  const setView = useNav((s) => s.setView);
  const athleticProgress = useHunterStore((s) => s.athleticProgress);
  const athleticSessions = useHunterStore((s) => s.athleticSessions);

  const masteredSkills = ATHLETIC_SKILLS.filter((s) => athleticProgress[s.id]?.status === "mastered").length;
  const inProgress = ATHLETIC_SKILLS.filter((s) => {
    const st = athleticProgress[s.id]?.status;
    return st === "in_progress" || st === "submitted" || st === "verified";
  }).length;
  const sessionsCount = athleticSessions.length;

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="relative grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Athletic Mastery · Performance Engine</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Turn strength into athletic performance.</h1>
            <p className="text-sm" style={{ color: "var(--calisthenics)" }}>Speed. Power. Agility. Coordination. Performance.</p>
            <p className="mt-3 text-xs text-muted-foreground max-w-xl">A person can be strong yet slow. Muscular yet poorly coordinated. Lift heavy yet lack balance, explosiveness, agility or the ability to absorb and redirect force. Athletic Mastery develops the qualities that make strength useful in movement.</p>
            <p className="mt-2 text-xs italic text-muted-foreground/80">The objective is not merely to possess strength. It is to express strength through movement.</p>
          </div>
          <ProgressRing value={(masteredSkills / ATHLETIC_SKILLS.length) * 100} size={84} stroke={6} label={`${masteredSkills}`} sublabel="Mastered" color="var(--calisthenics)" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Skills Mastered" value={masteredSkills} accent="var(--state-mastered)" />
        <Stat label="In Development" value={inProgress} accent="var(--state-training)" />
        <Stat label="Sessions" value={sessionsCount} accent="var(--calisthenics)" />
        <Stat label="Domains" value={ATHLETIC_DOMAINS.length} accent="var(--calisthenics)" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {NAV.map((n) => {
          const Icon = n.icon;
          return (
            <Card key={n.id} onClick={() => setView(n.view)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--calisthenics) 18%, transparent)`, color: "var(--calisthenics)" }}><Icon className="h-4 w-4" /></div>
                <p className="text-sm font-semibold">{n.label}</p>
                <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
              </div>
            </Card>
          );
        })}
      </div>

      <section>
        <header className="mb-3">
          <h2 className="text-lg font-semibold">The Six Athletic Domains</h2>
          <p className="text-xs text-muted-foreground">Speed, Explosive Power, Agility, Deceleration & Landing, Coordination & Movement Control, Conditioning & Work Capacity</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ATHLETIC_DOMAINS.map((d) => {
            const skills = ATHLETIC_SKILLS_BY_DOMAIN[d.id] ?? [];
            const mastered = skills.filter((s) => athleticProgress[s.id]?.status === "mastered").length;
            return (
              <Card key={d.id} onClick={() => setView("athletic_tree", d.id)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-mono-tight text-muted-foreground">{String(d.number).padStart(2, "0")}</div>
                  <span className="text-[10px] text-muted-foreground">{mastered}/{skills.length}</span>
                </div>
                <h3 className="text-sm font-semibold mt-1">{d.title}</h3>
                <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{d.objective}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <CoachPanel
        endpoint="/api/coach/athletic"
        title="Athletic Coach"
        description="Reads your athletic sessions, mastered skills, calisthenics prerequisites, and conditioning exposure."
        accent="var(--calisthenics)"
        safetyNote="One better test result does not prove you are faster, repeatability and consistent conditions matter. Conservative for high-impact training."
      />

      <section>
        <header className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Athletic Skill Tree</h2>
            <p className="text-xs text-muted-foreground">Prerequisite-based progression. Tap any skill for stages, objectives and prerequisites.</p>
          </div>
          <Button size="sm" variant="ghost" onClick={() => setView("athletic_tree")}>View all <ArrowRight className="h-3 w-3" /></Button>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ATHLETIC_SKILLS.slice(0, 6).map((s) => {
            const status = athleticProgress[s.id]?.status ?? "available";
            return (
              <Card key={s.id} onClick={() => setView("athletic_skill", s.id)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold truncate">{s.title}</h3>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.domain}</p>
                  </div>
                  <StateBadge status={status} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{s.description}</p>
              </Card>
            );
          })}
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
