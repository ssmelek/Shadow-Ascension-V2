"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { STRUCTURAL_PROTOCOLS_BY_ID } from "@/data/structural/protocols";
import { STRUCTURAL_DOMAINS_BY_ID } from "@/data/structural/domains";
import { ArrowLeft, Plus, Check, X, Save, Heart } from "lucide-react";
import { toast } from "sonner";
import type { ComfortLog } from "@/lib/types";

interface StructuralExerciseDraft {
  name: string;
  targetSets: number;
  targetReps: string;
  sets: { reps: number; load: number; comfort: number }[];
  draftReps: string;
  draftLoad: string;
  draftComfort: string;
}

export function StructuralLiveSession({ protocolId, onExit }: { protocolId: string; onExit: () => void }) {
  const setView = useNav((s) => s.setView);
  const logStructuralSession = useHunterStore((s) => s.logStructuralSession);
  const awardXp = useHunterStore((s) => s.awardXp);

  const protocol = STRUCTURAL_PROTOCOLS_BY_ID[protocolId];
  const domain = protocol ? STRUCTURAL_DOMAINS_BY_ID[protocol.domainId] : null;

  const [exercises, setExercises] = useState<StructuralExerciseDraft[]>(() => {
    if (!protocol) return [];
    const flat: StructuralExerciseDraft[] = [];
    for (const block of protocol.blocks) {
      for (const item of block.items) {
        flat.push({ name: item.name, targetSets: 3, targetReps: item.prescription, sets: [], draftReps: "", draftLoad: "", draftComfort: "1" });
      }
    }
    return flat;
  });

  const [comfort, setComfort] = useState<ComfortLog>({ beforeSession: 1, duringExercise: 1, afterExercise: 1 });

  function logSet(idx: number) {
    const ex = exercises[idx];
    if (!ex.draftReps || !ex.draftLoad) { toast.error("Enter reps and load."); return; }
    const reps = parseInt(ex.draftReps, 10);
    const load = parseFloat(ex.draftLoad);
    const comf = parseInt(ex.draftComfort, 10) || 1;
    if (isNaN(reps) || isNaN(load)) { toast.error("Invalid reps or load."); return; }
    setExercises((prev) => prev.map((e, i) => i === idx ? { ...e, sets: [...e.sets, { reps, load, comfort: comf }], draftReps: "", draftLoad: "", draftComfort: "1" } : e));
    setComfort((prev) => ({ ...prev, duringExercise: Math.max(prev.duringExercise, comf) }));
  }

  function completeSession() {
    if (!protocol || !domain) { toast.error("Protocol not loaded."); return; }
    const totalSets = exercises.reduce((s, e) => s + e.sets.length, 0);
    if (totalSets === 0) { toast.error("Log at least one set before completing."); return; }
    logStructuralSession({
      disciplineId: "structural",
      protocolId: protocol.id,
      protocolTitle: protocol.title,
      domainId: protocol.domainId,
      sessionName: `${protocol.title}`,
      comfort: { ...comfort, afterExercise: comfort.afterExercise },
      exercises: exercises.map((e) => ({ name: e.name, targetSets: e.targetSets, targetReps: e.targetReps, sets: e.sets })),
      xpAwarded: 30,
    });
    awardXp(10, "Comfort tracking complete", "structural");
    toast.success("Structural session logged. +30 XP. Track next-day response tomorrow.");
    setView("structural");
  }

  if (!protocol) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Protocol not found.</p>
        <Button variant="ghost" size="sm" onClick={() => setView("structural_protocols")} className="mt-3"><ArrowLeft className="h-3 w-3" /> Protocols</Button>
      </div>
    );
  }

  const totalSets = exercises.reduce((s, e) => s + e.sets.length, 0);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={onExit}><ArrowLeft className="h-3 w-3" /> Back to Protocol</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--calisthenics) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Structural Session · {domain?.title}</p>
            <h1 className="text-xl font-semibold tracking-tight mt-1">{protocol.title}</h1>
            <p className="text-xs text-muted-foreground mt-1">{protocol.duration}</p>
          </div>
          <Button size="sm" onClick={completeSession}><Save className="h-3 w-3" /> Complete</Button>
        </div>
      </Card>

      <Card className="p-4 border-module" style={{ ["--accent" as never]: "var(--calisthenics)" }}>
        <div className="flex items-center gap-2 mb-3"><Heart className="h-4 w-4" style={{ color: "var(--calisthenics)" }} /><h2 className="text-xs uppercase tracking-wider text-muted-foreground">Comfort Tracking</h2></div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1"><Label className="text-[10px]">Before Session (1-10)</Label><Input type="number" min={1} max={10} value={comfort.beforeSession} onChange={(e) => setComfort((prev) => ({ ...prev, beforeSession: parseInt(e.target.value, 10) || 1 }))} className="h-8" /></div>
          <div className="space-y-1"><Label className="text-[10px]">During Exercise (1-10)</Label><Input type="number" min={1} max={10} value={comfort.duringExercise} onChange={(e) => setComfort((prev) => ({ ...prev, duringExercise: parseInt(e.target.value, 10) || 1 }))} className="h-8" /></div>
          <div className="space-y-1"><Label className="text-[10px]">After Exercise (1-10)</Label><Input type="number" min={1} max={10} value={comfort.afterExercise} onChange={(e) => setComfort((prev) => ({ ...prev, afterExercise: parseInt(e.target.value, 10) || 1 }))} className="h-8" /></div>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">1=no discomfort, 10=significant pain. The system does not invent a medical "tendon health percentage", comfort ratings are not diagnostic.</p>
      </Card>

      {exercises.map((ex, idx) => (
        <Card key={idx} className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Exercise {idx + 1} of {exercises.length}</p><h3 className="text-sm font-semibold mt-0.5">{ex.name}</h3><p className="text-xs text-muted-foreground mt-0.5">Target: {ex.targetSets} x {ex.targetReps}</p></div>
          </div>

          {ex.sets.length > 0 && (
            <div className="mt-3 overflow-x-auto thin-scroll">
              <table className="w-full text-sm">
                <thead><tr className="text-[10px] uppercase tracking-wider text-muted-foreground"><th className="text-left pb-1 font-medium">Set</th><th className="text-right pb-1 font-medium">Reps</th><th className="text-right pb-1 font-medium">Load</th><th className="text-right pb-1 font-medium">Comfort</th><th className="pb-1"></th></tr></thead>
                <tbody>
                  {ex.sets.map((s, i) => (
                    <tr key={i} className="border-t border-border/40">
                      <td className="py-1.5 text-muted-foreground">{i + 1}</td>
                      <td className="py-1.5 text-right font-mono-tight">{s.reps}</td>
                      <td className="py-1.5 text-right font-mono-tight">{s.load}kg</td>
                      <td className="py-1.5 text-right font-mono-tight" style={{ color: s.comfort >= 5 ? "var(--destructive)" : s.comfort >= 3 ? "var(--state-available)" : "var(--state-mastered)" }}>{s.comfort}/10</td>
                      <td className="py-1.5 text-right"><Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => setExercises((prev) => prev.map((e, j) => j === idx ? { ...e, sets: e.sets.filter((_, k) => k !== i) } : e))}><X className="h-3 w-3" /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-3 grid grid-cols-4 gap-2">
            <div><Label className="text-[10px]">Reps</Label><Input type="number" value={ex.draftReps} onChange={(e) => setExercises((prev) => prev.map((ex, i) => (i === idx ? { ...ex, draftReps: e.target.value } : ex)))} className="h-8" placeholder="12" /></div>
            <div><Label className="text-[10px]">Load (kg)</Label><Input type="number" value={ex.draftLoad} onChange={(e) => setExercises((prev) => prev.map((ex, i) => (i === idx ? { ...ex, draftLoad: e.target.value } : ex)))} className="h-8" placeholder="2" /></div>
            <div><Label className="text-[10px]">Comfort</Label><Input type="number" min={1} max={10} value={ex.draftComfort} onChange={(e) => setExercises((prev) => prev.map((ex, i) => (i === idx ? { ...ex, draftComfort: e.target.value } : ex)))} className="h-8" placeholder="1" /></div>
            <div className="flex items-end"><Button size="sm" className="w-full" onClick={() => logSet(idx)}><Check className="h-3 w-3" /> Log</Button></div>
          </div>
        </Card>
      ))}

      <Separator />

      <Card className="p-4">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Live Summary</h3>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div><p className="text-xl font-semibold font-mono-tight">{totalSets}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Sets Logged</p></div>
          <div><p className="text-xl font-semibold font-mono-tight">{Math.max(comfort.beforeSession, comfort.duringExercise, comfort.afterExercise)}/10</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Peak Comfort</p></div>
        </div>
      </Card>
    </div>
  );
}
