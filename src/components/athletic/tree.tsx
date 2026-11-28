"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { ATHLETIC_DOMAINS } from "@/data/athletic/domains";
import { ATHLETIC_SKILLS, ATHLETIC_SKILLS_BY_ID, ATHLETIC_SKILLS_BY_DOMAIN } from "@/data/athletic/skills";
import { StateBadge, DifficultyBadge } from "@/components/shared/state-badge";
import { ATTRIBUTE_META } from "@/lib/types";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export function AthleticTree({ domainFilter }: { domainFilter?: string }) {
  const setView = useNav((s) => s.setView);
  const athleticProgress = useHunterStore((s) => s.athleticProgress);
  const [filter, setFilter] = useState<string | "all">(domainFilter ?? "all");

  const skills = filter === "all" ? ATHLETIC_SKILLS : (ATHLETIC_SKILLS_BY_DOMAIN[filter] ?? []);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("athletic")}><ArrowLeft className="h-3 w-3" /> Athletic Mastery</Button>

      <Card className="p-4">
        <div className="flex items-center gap-2 overflow-x-auto thin-scroll pb-1">
          <Button size="sm" variant={filter === "all" ? "secondary" : "ghost"} className="shrink-0 text-xs" onClick={() => setFilter("all")}>All</Button>
          {ATHLETIC_DOMAINS.map((d) => (
            <Button key={d.id} size="sm" variant={filter === d.id ? "secondary" : "ghost"} className="shrink-0 text-xs" onClick={() => setFilter(d.id)}>{d.title}</Button>
          ))}
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((s) => {
          const actualStatus = athleticProgress[s.id]?.status ?? (s.prerequisites.length === 0 ? "available" : "locked");
          const locked = actualStatus === "locked";
          return (
            <Card key={s.id} onClick={() => setView("athletic_skill", s.id)} className={`p-4 cursor-pointer hover:scale-[1.01] transition-all ${locked ? "opacity-70" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold truncate">{s.title}</h3>
                  {s.subtitle && <p className="text-[10px] text-muted-foreground truncate">{s.subtitle}</p>}
                </div>
                <StateBadge status={actualStatus as never} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{s.description}</p>
              <div className="mt-2 flex items-center gap-2">
                <DifficultyBadge difficulty={s.difficulty} />
                <span className="text-[10px] text-muted-foreground capitalize">{s.domain}</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function AthleticSkillDetail({ skillId }: { skillId: string }) {
  const setView = useNav((s) => s.setView);
  const athleticProgress = useHunterStore((s) => s.athleticProgress);
  const setAthleticNodeStatus = useHunterStore((s) => s.setAthleticNodeStatus);
  const awardXp = useHunterStore((s) => s.awardXp);

  const skill = ATHLETIC_SKILLS_BY_ID[skillId];
  if (!skill) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Skill not found.</p>
        <Button variant="ghost" size="sm" onClick={() => setView("athletic_tree")} className="mt-3"><ArrowLeft className="h-3 w-3" /> Athletic Tree</Button>
      </div>
    );
  }

  const status = athleticProgress[skillId]?.status ?? (skill.prerequisites.length === 0 ? "available" : "locked");
  const prereqNodes = skill.prerequisites.map((id) => ATHLETIC_SKILLS_BY_ID[id]).filter(Boolean);

  function beginTraining() {
    setAthleticNodeStatus(skill.id, "in_progress");
    awardXp(15, `Began athletic skill: ${skill.title}`, "athletic", { attr: "WIL", delta: 1, source: `Began athletic skill: ${skill.title}` });
    toast.success(`${skill.title} marked In Training.`);
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("athletic_tree")}><ArrowLeft className="h-3 w-3" /> Athletic Tree</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--calisthenics) 14%, transparent), transparent 70%)` }} />
        <div className="relative">
          <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Athletic Mastery · {skill.domain}</p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">{skill.title}</h1>
          {skill.subtitle && <p className="text-sm text-muted-foreground italic mt-1">{skill.subtitle}</p>}
          <p className="mt-3 text-sm text-muted-foreground max-w-2xl">{skill.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StateBadge status={status as never} />
            <DifficultyBadge difficulty={skill.difficulty} />
          </div>
          <div className="mt-3 flex gap-2">
            {(status === "available" || status === "locked") && (
              <Button size="sm" onClick={beginTraining} disabled={status === "locked"}>Mark In Training</Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => setView("athletic_training", skill.id)}>Generate Session <ArrowRight className="h-3 w-3" /></Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Prerequisites</h2>
            {prereqNodes.length === 0 ? (
              <p className="text-xs text-muted-foreground">No prerequisites, available immediately.</p>
            ) : (
              <ul className="space-y-2">
                {prereqNodes.map((p) => {
                  const s = athleticProgress[p.id]?.status ?? "locked";
                  return (
                    <li key={p.id}>
                      <button onClick={() => setView("athletic_skill", p.id)} className="w-full text-left flex items-center justify-between gap-3 rounded-md border border-border p-2 hover:bg-accent/30">
                        <span className="text-sm">{p.title}</span>
                        <StateBadge status={s as never} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Skill Objectives</h2>
            <ul className="space-y-1.5 text-sm">
              {skill.objectives.map((o, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" />{o}</li>
              ))}
            </ul>
          </Card>

          {skill.stages && skill.stages.length > 0 && (
            <Card className="p-5">
              <h2 className="text-sm font-semibold mb-3">Development Pathway</h2>
              <p className="text-xs text-muted-foreground mb-4">The system should avoid automatically progressing users to high-impact drills simply because they complete a lower-level drill.</p>
              <ol className="space-y-3">
                {skill.stages.map((stage, idx) => (
                  <li key={stage.id} className="rounded-md border border-border bg-card/40 p-3">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 grid h-7 w-7 place-items-center rounded-md font-mono-tight text-xs shrink-0" style={{ backgroundColor: `color-mix(in oklch, var(--calisthenics) 16%, transparent)`, color: "var(--calisthenics)" }}>{idx + 1}</div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold">{stage.title}</h3>
                        <ul className="mt-1.5 space-y-1 text-xs text-muted-foreground">
                          {stage.objectives.map((o, i) => (
                            <li key={i} className="flex items-start gap-1.5"><span className="mt-1.5 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" />{o}</li>
                          ))}
                        </ul>
                        <Separator className="my-2" />
                        <p className="text-xs"><span className="text-muted-foreground">Gate, </span><span className="text-foreground">{stage.gate}</span></p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>

        <Card className="p-4">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Attribute Contributions</h3>
          <ul className="space-y-2">
            {Object.entries(skill.attributes).map(([k, v]) => {
              const meta = ATTRIBUTE_META[k as keyof typeof ATTRIBUTE_META];
              return (
                <li key={k} className="flex items-center justify-between text-sm">
                  <div><span className="font-medium">{meta.label}</span><span className="ml-2 text-xs text-muted-foreground">{meta.full}</span></div>
                  <span className="font-mono-tight text-emerald-400">+{v}</span>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}
