"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { BRANCHES } from "@/data/calisthenics/branches";
import { SKILLS_BY_BRANCH, SKILL_CATALOG } from "@/data/calisthenics/skills";
import { MASTERY_BOARD } from "@/data/calisthenics/mastery-board";
import { resolveStatus } from "@/lib/progression";
import type { CapabilityNode } from "@/lib/types";
import { CapabilityCard } from "@/components/shared/capability-card";
import { ProgressRing } from "@/components/shared/progress-ring";
import * as Icons from "lucide-react";
import { ArrowRight, Dumbbell, Award, Crown, ChevronRight } from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Icons.LayoutDashboard },
  { id: "tree", label: "Skill Tree", icon: Icons.GitBranch },
  { id: "training", label: "Training", icon: Dumbbell },
  { id: "mastery_board", label: "Mastery Board", icon: Award },
] as const;

type SubView = (typeof NAV_ITEMS)[number]["id"];

export function CalisthenicsOverview() {
  const setView = useNav((s) => s.setView);
  const progression = useHunterStore((s) => s.progression);
  const activeFocus = useHunterStore((s) => s.activeFocus.calisthenics);
  const setActiveFocus = useHunterStore((s) => s.setActiveFocus);

  const stats = useMemo(() => {
    const skills = SKILL_CATALOG;
    const mastered = skills.filter((s) => resolveStatus(s, progression) === "mastered").length;
    const inProg = skills.filter((s) => resolveStatus(s, progression) === "in_progress").length;
    const submitted = skills.filter((s) => resolveStatus(s, progression) === "submitted").length;
    const available = skills.filter((s) => resolveStatus(s, progression) === "available").length;
    return { total: skills.length, mastered, inProg, submitted, available };
  }, [progression]);

  const nextUnlock = useMemo(() => {
    return SKILL_CATALOG.find((s) => resolveStatus(s, progression) === "available") ?? null;
  }, [progression]);

  return (
    <div className="space-y-6">
      <CalisthenicsHeader active="overview" />

      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="relative grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Calisthenics Tree · Hunter Skill Development System</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">The Body is the Weapon.</h1>
            <p className="text-sm" style={{ color: "var(--calisthenics)" }}>Mastery is the Objective.</p>
            <p className="mt-3 text-xs text-muted-foreground max-w-xl">A living capability tree. Prerequisites. Training pathways. Unlocks. Assessments. Physical mastery, measured by what your body can demonstrably do.</p>
          </div>
          <div className="flex items-center gap-4">
            <ProgressRing value={(stats.mastered / stats.total) * 100} size={84} stroke={6} label={`${stats.mastered}`} sublabel="Mastered" color="var(--calisthenics)" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatTile label="Skills Mastered" value={stats.mastered} accent="var(--state-mastered)" />
        <StatTile label="In Development" value={stats.inProg} accent="var(--state-training)" />
        <StatTile label="Submitted" value={stats.submitted} accent="var(--state-submitted)" />
        <StatTile label="Available" value={stats.available} accent="var(--state-available)" />
        <StatTile label="Catalog" value={stats.total} accent="var(--calisthenics)" />
      </div>

      {nextUnlock && (
        <Card className="p-5 border-module" style={{ ["--accent" as never]: "var(--calisthenics)" }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Next Unlock</p>
              <h3 className="text-lg font-semibold mt-1">{nextUnlock.title}</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-md">{nextUnlock.description}</p>
            </div>
            <Button size="sm" onClick={() => { setActiveFocus("calisthenics", nextUnlock.id); setView("calisthenics_skill", nextUnlock.id); }}>
              Begin <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
        </Card>
      )}

      <section>
        <header className="mb-3">
          <h2 className="text-lg font-semibold">The Six Branches</h2>
          <p className="text-xs text-muted-foreground">Pushing, Pulling, Core & Compression, Static, Dynamic, Unilateral Lower.</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BRANCHES.map((b) => {
            const skills = SKILLS_BY_BRANCH[b.id] ?? [];
            const mastered = skills.filter((s) => resolveStatus(s, progression) === "mastered").length;
            const Icon = (Icons[b.icon as keyof typeof Icons] ?? Icons.Circle) as Icons.LucideIcon;
            return (
              <Card key={b.id} onClick={() => setView("calisthenics")} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
                <div className="flex items-start gap-3">
                  <div className="grid h-8 w-8 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--calisthenics) 18%, transparent)`, color: "var(--calisthenics)" }}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">{b.title}</h3>
                      <span className="text-[10px] text-muted-foreground">{mastered}/{skills.length}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{b.masteryLabel}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{b.description}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <header className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Skill Catalog</h2>
            <p className="text-xs text-muted-foreground">Tap any skill to open its detail page, prerequisites, training prescription and assessment.</p>
          </div>
          <Button size="sm" variant="ghost" onClick={() => setView("calisthenics_skill", activeFocus ?? "skill_muscle_up")}>
            {activeFocus ? "Open active skill" : "Open Muscle-Up pathway"} <ChevronRight className="h-3 w-3" />
          </Button>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SKILL_CATALOG.slice(0, 12).map((s) => (
            <CapabilityCard key={s.id} node={s} accentVar="--calisthenics" onClick={() => { setActiveFocus("calisthenics", s.id); setView("calisthenics_skill", s.id); }} />
          ))}
        </div>
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => setView("calisthenics")}>
            View all skills <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
      </section>
    </div>
  );
}

export function CalisthenicsHeader({ active }: { active: SubView }) {
  const setView = useNav((s) => s.setView);
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
      <div className="flex items-center gap-1 overflow-x-auto thin-scroll">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <Button key={item.id} variant={isActive ? "secondary" : "ghost"} size="sm" onClick={() => {
              if (item.id === "overview") setView("calisthenics");
              else if (item.id === "tree") setView("calisthenics");
              else if (item.id === "training") setView("calisthenics_training");
              else if (item.id === "mastery_board") setView("calisthenics_mastery_board");
            }} className="gap-1.5 shrink-0">
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function StatTile({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <Card className="p-3 flex flex-col items-center text-center">
      <span className="text-2xl font-semibold font-mono-tight" style={{ color: accent }}>{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
    </Card>
  );
}
