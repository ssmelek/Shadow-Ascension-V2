"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { SCRIPTURE_STUDIES, SCRIPTURE_BY_ID } from "@/data/gibborim/scripture";
import { DIMENSIONS_BY_ID } from "@/data/gibborim/dimensions";
import { ArrowLeft, Quote, Save, CheckCircle2, BookOpen } from "lucide-react";
import { toast } from "sonner";

export function ScriptureCodex({ studyId }: { studyId?: string }) {
  const setView = useNav((s) => s.setView);
  const progress = useHunterStore((s) => s.scriptureProgress);
  const setProgress = useHunterStore((s) => s.setScriptureProgress);
  const awardXp = useHunterStore((s) => s.awardXp);

  const [activeId, setActiveId] = useState<string>(studyId ?? SCRIPTURE_STUDIES[0].id);
  const study = SCRIPTURE_BY_ID[activeId];
  const current = progress[activeId];
  const [reflection, setReflection] = useState(current?.reflection ?? "");
  const [commitment, setCommitment] = useState(current?.commitment ?? "");

  function select(id: string) {
    setActiveId(id);
    const p = progress[id];
    setReflection(p?.reflection ?? "");
    setCommitment(p?.commitment ?? "");
  }

  function save() {
    setProgress(activeId, { reflection, commitment, completedAt: reflection && commitment ? new Date().toISOString() : undefined });
    if (reflection && commitment) {
      awardXp(40, `Completed Scripture study: ${study.reference}`, "gibborim", { attr: "WIS", delta: 1, source: `Scripture study: ${study.reference}` });
      toast.success("Study saved. +40 XP, WIS +1.");
    } else {
      awardXp(10, `Began Scripture study: ${study.reference}`, "gibborim");
      toast.success("Progress saved.");
    }
  }

  const isComplete = !!(current?.completedAt);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("gibborim")}><ArrowLeft className="h-3 w-3" /> Gibborim Overview</Button>

      <Card className="p-3">
        <div className="flex items-center gap-2 overflow-x-auto thin-scroll pb-1">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0 px-1">Study:</span>
          {SCRIPTURE_STUDIES.map((s) => {
            const done = !!progress[s.id]?.completedAt;
            return (
              <Button key={s.id} size="sm" variant={s.id === activeId ? "secondary" : "ghost"} className="shrink-0 text-xs gap-1.5" onClick={() => select(s.id)}>
                {done && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}{s.reference}
              </Button>
            );
          })}
        </div>
      </Card>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--gibborim) 12%, transparent), transparent 70%)` }} />
        <div className="relative">
          <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Scripture Codex · {study.collection}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{study.reference}</h1>
        </div>
      </Card>

      <Card className="p-5 border-module" style={{ ["--accent" as never]: "var(--gibborim)" }}>
        <div className="flex items-start gap-3">
          <Quote className="h-4 w-4 mt-1 shrink-0" style={{ color: "var(--gibborim)" }} />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">1. The Passage</p>
            <p className="mt-1 text-sm italic leading-relaxed">{study.passage}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">2. Context</p><p className="mt-1 text-sm text-muted-foreground leading-relaxed">{study.context}</p></Card>
        {study.wordStudy && (
          <Card className="p-5">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">3. Word Study</p>
            <ul className="mt-2 space-y-2">
              {study.wordStudy.map((w, i) => (
                <li key={i}>
                  <p className="text-sm font-medium">{w.term}</p>
                  <p className="text-xs text-muted-foreground">{w.original}</p>
                  <p className="text-xs text-muted-foreground/90 mt-0.5">{w.meaning}</p>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      <Card className="p-5"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">4. Biblical Principle</p><p className="mt-1 text-sm leading-relaxed">{study.principle}</p></Card>
      <Card className="p-5"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">5. Application</p><p className="mt-1 text-sm text-muted-foreground leading-relaxed">{study.application}</p></Card>

      <Card className="p-5">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">6. Reflection</p>
        <div className="mt-2 space-y-2">
          {study.reflection.map((q, i) => (
            <p key={i} className="text-sm text-foreground/90">- {q}</p>
          ))}
        </div>
      </Card>

      <Card className="p-5 space-y-3">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">7. Commitment</p>
        <p className="text-sm text-muted-foreground">{study.commitment}</p>
        <Separator />
        <div className="space-y-2">
          <Label>Your reflection</Label>
          <Textarea value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="Write your reflection on this passage..." className="min-h-[100px]" />
        </div>
        <div className="space-y-2">
          <Label>Your commitment</Label>
          <Textarea value={commitment} onChange={(e) => setCommitment(e.target.value)} placeholder="Write the practical response you will take..." className="min-h-[80px]" />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-muted-foreground">
            {isComplete ? <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Completed</span> : "Fill both fields to mark this study complete."}
          </p>
          <Button size="sm" onClick={save}><Save className="h-3 w-3" /> Save Study</Button>
        </div>
      </Card>

      <Card className="p-4">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Related Dimensions</p>
        <div className="flex flex-wrap gap-2">
          {study.relatedDimensions.map((id) => {
            const d = DIMENSIONS_BY_ID[id];
            if (!d) return null;
            return <Button key={id} size="sm" variant="outline" onClick={() => setView("gibborim_dimension", id)}>{d.title}</Button>;
          })}
        </div>
      </Card>

      <Card className="p-3">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <BookOpen className="h-3 w-3" />
          The system can offer AI assistance for study, but identifies interpretation as interpretation, never fabricates Hebrew or Greek meanings, and never implies that a generated interpretation is the biblical text itself. KJV text used here is public domain.
        </div>
      </Card>
    </div>
  );
}
