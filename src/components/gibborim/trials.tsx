"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { MIGHTY_TRIALS, MIGHTY_TRIALS_BY_ID } from "@/data/gibborim/trials";
import { DIMENSIONS_BY_ID } from "@/data/gibborim/dimensions";
import { ArrowLeft, Sword, Save, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export function GibborimTrials({ trialId }: { trialId?: string }) {
  const setView = useNav((s) => s.setView);
  const trialAttempts = useHunterStore((s) => s.trialAttempts);
  const recordTrialAttempt = useHunterStore((s) => s.recordTrialAttempt);
  const updateTrialAttempt = useHunterStore((s) => s.updateTrialAttempt);
  const awardXp = useHunterStore((s) => s.awardXp);

  const [activeId, setActiveId] = useState<string>(trialId ?? MIGHTY_TRIALS[0].id);
  const trial = MIGHTY_TRIALS_BY_ID[activeId];
  const [evidence, setEvidence] = useState("");
  const [reflection, setReflection] = useState("");
  const priorAttempt = trialAttempts.find((a) => a.trialId === activeId && a.status !== "verified");

  function select(id: string) { setActiveId(id); setEvidence(""); setReflection(""); }

  function begin() {
    recordTrialAttempt({ trialId: activeId, startedAt: new Date().toISOString(), status: "active" });
    awardXp(15, `Began trial: ${trial.title}`, "gibborim", { attr: "WIL", delta: 1, source: `Began trial: ${trial.title}` });
    toast.success(`Trial begun: ${trial.title}.`);
  }

  function submit() {
    if (!evidence || !reflection) { toast.error("Add both evidence and reflection to submit."); return; }
    const existing = trialAttempts.find((a) => a.trialId === activeId && a.status === "active");
    if (existing) {
      updateTrialAttempt(existing.id, { status: "verified", evidence, reflection, completedAt: new Date().toISOString() });
    } else {
      recordTrialAttempt({ trialId: activeId, startedAt: new Date().toISOString(), completedAt: new Date().toISOString(), status: "verified", evidence, reflection });
    }
    awardXp(60 + trial.rankContribution * 10, `Completed trial: ${trial.title}`, "gibborim", { attr: "WIS", delta: trial.rankContribution, source: `Trial verified: ${trial.title}` });
    toast.success(`Trial verified. +${60 + trial.rankContribution * 10} XP, WIS +${trial.rankContribution}.`);
    setEvidence(""); setReflection("");
  }

  const completed = trialAttempts.some((a) => a.trialId === activeId && a.status === "verified");

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("gibborim")}><ArrowLeft className="h-3 w-3" /> Gibborim Overview</Button>

      <Card className="p-3">
        <div className="flex items-center gap-2 overflow-x-auto thin-scroll pb-1">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0 px-1">Trial:</span>
          {MIGHTY_TRIALS.map((t) => {
            const done = trialAttempts.some((a) => a.trialId === t.id && a.status === "verified");
            return (
              <Button key={t.id} size="sm" variant={t.id === activeId ? "secondary" : "ghost"} className="shrink-0 text-xs gap-1.5" onClick={() => select(t.id)}>
                {done && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}Trial {t.number}
              </Button>
            );
          })}
        </div>
      </Card>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--gibborim) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-start gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--gibborim) 18%, transparent)`, color: "var(--gibborim)" }}><Sword className="h-6 w-6" /></div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Trial {trial.number} · {trial.difficulty} · +{trial.rankContribution} rank</p>
            <h1 className="text-2xl font-semibold tracking-tight">{trial.title}</h1>
            <p className="text-xs italic text-muted-foreground mt-1">{trial.scriptureHook}</p>
          </div>
        </div>
      </Card>

      <Card className="p-5"><h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Objective</h2><p className="text-sm text-foreground/90 leading-relaxed">{trial.objective}</p></Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Required Capabilities</h2>
          <ul className="space-y-1.5 text-sm">
            {trial.requiredCapabilities.map((c, i) => (<li key={i} className="text-muted-foreground">- {c}</li>))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Dimensions Trained</h2>
          <div className="flex flex-wrap gap-2">
            {trial.dimensions.map((id) => {
              const d = DIMENSIONS_BY_ID[id];
              if (!d) return null;
              return <Button key={id} size="sm" variant="outline" onClick={() => setView("gibborim_dimension", id)}>{d.title}</Button>;
            })}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Preparation</h2>
        <ol className="space-y-1.5 text-sm">
          {trial.preparation.map((p, i) => (<li key={i} className="flex items-start gap-2 text-muted-foreground"><span className="text-[10px] font-mono-tight mt-1 shrink-0">{i + 1}.</span>{p}</li>))}
        </ol>
      </Card>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Mission</h2>
        <ol className="space-y-1.5 text-sm">
          {trial.mission.map((m, i) => (<li key={i} className="flex items-start gap-2 text-muted-foreground"><span className="text-[10px] font-mono-tight mt-1 shrink-0">{i + 1}.</span>{m}</li>))}
        </ol>
      </Card>

      <Card className="p-5 border-amber-500/20 bg-amber-500/5">
        <h2 className="text-xs uppercase tracking-wider text-amber-400 mb-2">Safety Considerations</h2>
        <ul className="space-y-1 text-xs text-amber-200/80">
          {trial.safety.map((s, i) => (<li key={i}>- {s}</li>))}
        </ul>
      </Card>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Completion Requirements</h2>
        <ul className="space-y-1.5 text-sm">
          {trial.completion.map((c, i) => (<li key={i} className="flex items-start gap-2 text-muted-foreground"><CheckCircle2 className="h-3 w-3 mt-1 shrink-0 text-muted-foreground" />{c}</li>))}
        </ul>
      </Card>

      <Card className="p-5 space-y-3">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground">Evidence & Reflection</h2>
        <p className="text-[11px] text-muted-foreground">Required evidence: {trial.evidence.join(", ")}</p>
        <Separator />
        <div className="space-y-2">
          <label className="text-xs font-medium">Evidence</label>
          <Textarea value={evidence} onChange={(e) => setEvidence(e.target.value)} placeholder="Describe what you did, with dates, witnesses, and outcomes." className="min-h-[100px]" />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium">Reflection</label>
          <Textarea value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="Reflect on the trial questions below..." className="min-h-[100px]" />
        </div>
        <ul className="space-y-1 text-xs text-muted-foreground">
          {trial.reflection.map((r, i) => (<li key={i}>- {r}</li>))}
        </ul>
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-muted-foreground">
            {completed ? <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Trial verified</span> : priorAttempt ? "Trial in progress." : "Begin the trial before submitting evidence."}
          </p>
          <div className="flex gap-2">
            {!completed && !priorAttempt && <Button size="sm" variant="secondary" onClick={begin}>Begin Trial</Button>}
            <Button size="sm" onClick={submit}><Save className="h-3 w-3" /> Submit Evidence</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
