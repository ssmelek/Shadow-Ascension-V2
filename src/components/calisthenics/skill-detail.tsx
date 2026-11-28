"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { SKILLS_BY_ID, MUSCLE_UP_ASSESSMENT } from "@/data/calisthenics/skills";
import { resolveStatus, lockReason } from "@/lib/progression";
import { ATTRIBUTE_META } from "@/lib/types";
import { StateBadge, DifficultyBadge } from "@/components/shared/state-badge";
import { EvidenceModal } from "@/components/shared/evidence-modal";
import { ArrowLeft, ArrowRight, Lock, CheckCircle2, Play, Dumbbell } from "lucide-react";
import { toast } from "sonner";

export function CalisthenicsSkillDetail({ skillId }: { skillId: string }) {
  const setView = useNav((s) => s.setView);
  const progression = useHunterStore((s) => s.progression);
  const setNodeStatus = useHunterStore((s) => s.setNodeStatus);
  const setActiveFocus = useHunterStore((s) => s.setActiveFocus);
  const awardXp = useHunterStore((s) => s.awardXp);
  const [evidenceOpen, setEvidenceOpen] = useState(false);

  const node = SKILLS_BY_ID[skillId];
  if (!node) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Skill not found.</p>
        <Button variant="ghost" size="sm" onClick={() => setView("calisthenics")} className="mt-3">
          <ArrowLeft className="h-3 w-3" /> Back to Tree
        </Button>
      </div>
    );
  }

  const status = resolveStatus(node, progression);
  const lockMsg = lockReason(node, progression, SKILLS_BY_ID);
  const prereqNodes = node.prerequisites.map((id) => SKILLS_BY_ID[id]).filter(Boolean);
  const assessment = node.assessmentId === MUSCLE_UP_ASSESSMENT.id ? MUSCLE_UP_ASSESSMENT : null;

  function startTraining() {
    setNodeStatus(node.id, "in_progress");
    setActiveFocus("calisthenics", node.id);
    awardXp(10, `Started training: ${node.title}`, "calisthenics", { attr: "WIL", delta: 1, source: `Began training ${node.title}` });
    toast.success(`${node.title} is now In Training.`);
  }

  function markMastered() {
    setNodeStatus(node.id, "mastered");
    awardXp(100, `Mastered: ${node.title}`, "calisthenics", { attr: node.attributes.STR ? "STR" : "WIL", delta: node.attributes.STR ?? 2, source: `Mastery verified: ${node.title}` });
    toast.success(`${node.title} marked as Mastered.`);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setView("calisthenics")}>
          <ArrowLeft className="h-3 w-3" /> Skill Tree
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setView("calisthenics_training", node.id)}>
          <Play className="h-3 w-3" /> Generate Training Session
        </Button>
      </div>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--calisthenics) 12%, transparent), transparent 70%)` }} />
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{node.subtitle ?? "Skill"}</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">{node.title}</h1>
              <p className="mt-2 text-sm text-muted-foreground max-w-2xl">{node.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StateBadge status={status} />
                <DifficultyBadge difficulty={node.difficulty} />
                <Badge variant="outline" className="text-[10px]">{node.branch}</Badge>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(status === "available" || status === "locked") && (
              <Button size="sm" onClick={startTraining} disabled={status === "locked"}>
                <Dumbbell className="h-3 w-3" /> Mark In Training
              </Button>
            )}
            {(status === "in_progress" || status === "submitted") && (
              <Button size="sm" variant="secondary" onClick={() => setEvidenceOpen(true)}>Submit Evidence</Button>
            )}
            {status === "verified" && (
              <Button size="sm" onClick={markMastered}>
                <CheckCircle2 className="h-3 w-3" /> Mark Mastered
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setView("calisthenics_training", node.id)}>
              Generate Session <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
          {lockMsg && (
            <div className="mt-4 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
              <p className="font-medium text-amber-400">Locked</p>
              <p className="text-amber-200/80 mt-0.5">{lockMsg}</p>
            </div>
          )}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Prerequisites</h2>
            {prereqNodes.length === 0 ? (
              <p className="text-xs text-muted-foreground">None, this skill is available to begin immediately.</p>
            ) : (
              <ul className="space-y-2">
                {prereqNodes.map((p) => {
                  const s = resolveStatus(p, progression);
                  const verified = s === "verified" || s === "mastered";
                  return (
                    <li key={p.id}>
                      <button onClick={() => setView("calisthenics_skill", p.id)} className="w-full text-left flex items-center justify-between gap-3 rounded-md border border-border p-2 hover:bg-accent/30 transition-colors">
                        <span className="text-sm">{p.title}</span>
                        <span className="flex items-center gap-2">
                          {verified ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                          <StateBadge status={s} />
                        </span>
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
              {node.objectives.map((o, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" />
                  <span className="text-muted-foreground">{o}</span>
                </li>
              ))}
            </ul>
          </Card>

          {node.stages && node.stages.length > 0 && (
            <Card className="p-5">
              <h2 className="text-sm font-semibold mb-3">Development Pathway</h2>
              <p className="text-xs text-muted-foreground mb-4">The app must not rush this pathway or prescribe advanced work if readiness is absent. Each stage ends with a gate.</p>
              <ol className="space-y-3">
                {node.stages.map((stage, idx) => (
                  <li key={stage.id} className="rounded-md border border-border bg-card/40 p-3">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 grid h-7 w-7 place-items-center rounded-md font-mono-tight text-xs shrink-0" style={{ backgroundColor: `color-mix(in oklch, var(--calisthenics) 16%, transparent)`, color: "var(--calisthenics)" }}>{idx}</div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold">{stage.title}</h3>
                        <ul className="mt-1.5 space-y-1 text-xs text-muted-foreground">
                          {stage.objectives.map((o, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="mt-1.5 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" />
                              {o}
                            </li>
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

          {assessment && (
            <Card className="p-5">
              <h2 className="text-sm font-semibold mb-3">Assessment & Verification</h2>
              <p className="text-xs text-muted-foreground mb-3">{assessment.title}</p>
              <ul className="space-y-2 text-sm">
                {assessment.criteria.map((c) => (
                  <li key={c.id} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--calisthenics)" }} />
                    <div>
                      <p className="font-medium">{c.title} {c.required && <span className="text-[10px] text-amber-400">, required</span>}</p>
                      <p className="text-xs text-muted-foreground">{c.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Separator className="my-3" />
              <div className="flex flex-wrap gap-2 text-[11px]">
                <Badge variant="outline">Evidence: {assessment.requiredEvidence.join(", ")}</Badge>
                <Badge variant="outline">Passing: {Object.entries(assessment.passingRequirements).map(([k, v]) => `${k}=${String(v)}`).join(", ")}</Badge>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Attribute Contributions</h3>
            <ul className="space-y-2">
              {Object.entries(node.attributes).map(([k, v]) => {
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
          <Card className="p-4">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Verification Flow</h3>
            <ol className="space-y-1.5 text-[11px] text-muted-foreground">
              <li>1. Mark In Training when work begins.</li>
              <li>2. Train through stages, honour gates.</li>
              <li>3. Submit evidence (video, performance, reflection).</li>
              <li>4. Pending review then Verified.</li>
              <li>5. Verified with repeatable quality then Mastered.</li>
            </ol>
          </Card>
        </div>
      </div>

      <EvidenceModal open={evidenceOpen} onOpenChange={setEvidenceOpen} capabilityId={node.id} disciplineId="calisthenics" capabilityTitle={node.title} />
    </div>
  );
}
