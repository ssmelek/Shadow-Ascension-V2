"use client";

import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { EXERCISES, EXERCISES_BY_ID, estimate1RM } from "@/data/weight-training/exercises";
import { ArrowLeft, Plus, Check, X, Timer, Save } from "lucide-react";
import { toast } from "sonner";
import type { WorkoutExercise, WorkoutSet } from "@/lib/types";

interface DraftSet { weight: string; reps: string; rpe: string; }
interface LiveWorkoutSessionProps { sessionName?: string; preloaded?: WorkoutExercise[]; }

export function LiveWorkoutSession({ sessionName: initialName = "Upper Body Strength", preloaded }: LiveWorkoutSessionProps = {}) {
  const setView = useNav((s) => s.setView);
  const logWorkoutSession = useHunterStore((s) => s.logWorkoutSession);
  const recordPR = useHunterStore((s) => s.recordPR);
  const awardXp = useHunterStore((s) => s.awardXp);

  const [sessionName, setSessionName] = useState(initialName);
  const [exercises, setExercises] = useState<WorkoutExercise[]>(preloaded ?? []);
  const [addingExercise, setAddingExercise] = useState(false);
  const [draftsByExercise, setDraftsByExercise] = useState<Record<string, DraftSet>>({});
  const [restSeconds, setRestSeconds] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const restIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (restRunning && restSeconds > 0) {
      restIntervalRef.current = setInterval(() => {
        setRestSeconds((s) => {
          if (s <= 1) {
            setRestRunning(false);
            if (restIntervalRef.current) clearInterval(restIntervalRef.current);
            toast.message("Rest complete");
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => { if (restIntervalRef.current) clearInterval(restIntervalRef.current); };
  }, [restRunning, restSeconds]);

  function addExercise(exerciseId: string) {
    const ex = EXERCISES_BY_ID[exerciseId];
    if (!ex) return;
    const newEx: WorkoutExercise = {
      id: `we_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      exerciseId,
      exerciseName: ex.name,
      targetSets: 4,
      targetReps: "6-8",
      targetRpe: 8,
      restSeconds: 180,
      sets: [],
    };
    setExercises((prev) => [...prev, newEx]);
    setDraftsByExercise((prev) => ({ ...prev, [newEx.id]: { weight: "", reps: "", rpe: "" } }));
    setAddingExercise(false);
  }

  function logSet(exerciseId: string) {
    const draft = draftsByExercise[exerciseId];
    if (!draft || !draft.weight || !draft.reps) { toast.error("Enter weight and reps."); return; }
    const weight = parseFloat(draft.weight);
    const reps = parseInt(draft.reps, 10);
    if (isNaN(weight) || isNaN(reps)) { toast.error("Invalid weight or reps."); return; }
    const rpe = draft.rpe ? parseInt(draft.rpe, 10) : undefined;
    const newSet: WorkoutSet = {
      id: `set_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      weight,
      reps,
      rpe,
      setType: "working",
      completed: true,
    };
    setExercises((prev) => prev.map((e) => e.id === exerciseId ? { ...e, sets: [...e.sets, newSet] } : e));
    setDraftsByExercise((prev) => ({ ...prev, [exerciseId]: { weight: "", reps: "", rpe: "" } }));
    const ex = exercises.find((e) => e.id === exerciseId);
    if (ex) { setRestSeconds(ex.restSeconds); setRestRunning(true); }
  }

  function removeSet(exerciseId: string, setId: string) {
    setExercises((prev) => prev.map((e) => e.id === exerciseId ? { ...e, sets: e.sets.filter((s) => s.id !== setId) } : e));
  }

  function completeSession() {
    if (exercises.length === 0) { toast.error("Add at least one exercise before completing."); return; }
    const totalVolume = exercises.reduce((sum, e) => sum + e.sets.reduce((s, set) => s + set.weight * set.reps, 0), 0);
    const totalSets = exercises.reduce((s, e) => s + e.sets.length, 0);
    const totalReps = exercises.reduce((s, e) => s + e.sets.reduce((sum, set) => sum + set.reps, 0), 0);
    const rpes = exercises.flatMap((e) => e.sets.filter((s) => s.rpe).map((s) => s.rpe!));
    const avgRpe = rpes.length ? rpes.reduce((a, b) => a + b, 0) / rpes.length : undefined;
    const completedAt = new Date().toISOString();
    const prsAchieved: string[] = [];
    for (const ex of exercises) {
      const existingPRs = useHunterStore.getState().prRecords.filter((p) => p.exerciseId === ex.exerciseId);
      for (const set of ex.sets) {
        const e1rm = estimate1RM(set.weight, set.reps);
        const betterThanExisting = existingPRs.every((p) => e1rm > p.estimated1RM);
        if (betterThanExisting && e1rm > 0) {
          prsAchieved.push(ex.exerciseId);
          recordPR({ exerciseId: ex.exerciseId, exerciseName: ex.exerciseName, weight: set.weight, reps: set.reps, estimated1RM: e1rm });
        }
      }
    }
    logWorkoutSession({
      sessionName,
      disciplineId: "weight_training",
      exercises,
      completedAt,
      totalVolumeKg: totalVolume,
      totalSets,
      totalReps,
      averageRpe: avgRpe,
      prsAchieved,
    });
    awardXp(30, `Completed workout: ${sessionName}`, "weight_training", { attr: "STR", delta: 1, source: `Completed workout: ${sessionName}` });
    toast.success(`Session complete. ${totalSets} sets · ${totalVolume.toLocaleString()} kg volume${prsAchieved.length ? ` · ${prsAchieved.length} PR${prsAchieved.length > 1 ? "s" : ""}!` : ""}.`);
    setExercises([]);
    setSessionName("");
  }

  const restDisplay = `${Math.floor(restSeconds / 60).toString().padStart(2, "0")}:${(restSeconds % 60).toString().padStart(2, "0")}`;

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("weight_training")}><ArrowLeft className="h-3 w-3" /> Iron Path</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--calisthenics) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Live Session</p>
            <Input value={sessionName} onChange={(e) => setSessionName(e.target.value)} className="mt-1 h-9 text-lg font-semibold border-0 px-0 bg-transparent focus-visible:ring-0" placeholder="Session name" />
          </div>
          <Button size="sm" onClick={completeSession}><Save className="h-3 w-3" /> Complete Session</Button>
        </div>
      </Card>

      <Card className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Timer className="h-5 w-5" style={{ color: "var(--calisthenics)" }} />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Rest Timer</p>
            <p className="text-2xl font-mono-tight">{restDisplay}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {[60, 90, 120, 180, 240].map((s) => (
            <Button key={s} size="sm" variant="outline" className="text-[11px]" onClick={() => { setRestSeconds(s); setRestRunning(true); }}>{s}s</Button>
          ))}
          <Button size="sm" variant="ghost" onClick={() => { setRestRunning(false); setRestSeconds(0); }}><X className="h-3 w-3" /></Button>
        </div>
      </Card>

      {exercises.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-sm text-muted-foreground mb-4">No exercises added yet. Add your first exercise to begin logging sets.</p>
          <Button onClick={() => setAddingExercise(true)}><Plus className="h-3 w-3" /> Add Exercise</Button>
        </Card>
      )}

      {exercises.map((ex, idx) => {
        const draft = draftsByExercise[ex.id] ?? { weight: "", reps: "", rpe: "" };
        const exVolume = ex.sets.reduce((s, set) => s + set.weight * set.reps, 0);
        return (
          <Card key={ex.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Exercise {idx + 1} of {exercises.length}</p>
                <h2 className="text-lg font-semibold mt-0.5">{ex.exerciseName}</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Target: {ex.targetSets} × {ex.targetReps} reps · Rest {ex.restSeconds}s · RPE {ex.targetRpe ?? "-"}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setExercises((prev) => prev.filter((e) => e.id !== ex.id))}><X className="h-3 w-3" /></Button>
            </div>

            <div className="mt-4 overflow-x-auto thin-scroll">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left pb-2 font-medium">Set</th>
                    <th className="text-right pb-2 font-medium">Weight</th>
                    <th className="text-right pb-2 font-medium">Reps</th>
                    <th className="text-right pb-2 font-medium">RPE</th>
                    <th className="text-right pb-2 font-medium">Vol</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {ex.sets.map((s, i) => (
                    <tr key={s.id} className="border-t border-border/40">
                      <td className="py-2 text-muted-foreground">{i + 1}</td>
                      <td className="py-2 text-right font-mono-tight">{s.weight} kg</td>
                      <td className="py-2 text-right font-mono-tight">{s.reps}</td>
                      <td className="py-2 text-right font-mono-tight text-muted-foreground">{s.rpe ?? "-"}</td>
                      <td className="py-2 text-right font-mono-tight text-muted-foreground">{(s.weight * s.reps).toFixed(0)}</td>
                      <td className="py-2 text-right"><Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => removeSet(ex.id, s.id)}><X className="h-3 w-3" /></Button></td>
                    </tr>
                  ))}
                  {ex.sets.length === 0 && (
                    <tr><td colSpan={6} className="py-3 text-xs text-muted-foreground text-center">No sets logged yet</td></tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t border-border text-xs text-muted-foreground">
                    <td className="pt-2"></td>
                    <td colSpan={3} className="pt-2 text-right">Exercise volume:</td>
                    <td className="pt-2 text-right font-mono-tight">{exVolume.toFixed(0)} kg</td>
                    <td className="pt-2"></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              <div>
                <Label className="text-[10px]">Weight (kg)</Label>
                <Input type="number" value={draft.weight} onChange={(e) => setDraftsByExercise((prev) => ({ ...prev, [ex.id]: { ...draft, weight: e.target.value } }))} className="h-8" placeholder="60" />
              </div>
              <div>
                <Label className="text-[10px]">Reps</Label>
                <Input type="number" value={draft.reps} onChange={(e) => setDraftsByExercise((prev) => ({ ...prev, [ex.id]: { ...draft, reps: e.target.value } }))} className="h-8" placeholder="6" />
              </div>
              <div>
                <Label className="text-[10px]">RPE</Label>
                <Input type="number" min={1} max={10} value={draft.rpe} onChange={(e) => setDraftsByExercise((prev) => ({ ...prev, [ex.id]: { ...draft, rpe: e.target.value } }))} className="h-8" placeholder="7" />
              </div>
              <div className="flex items-end">
                <Button size="sm" className="w-full" onClick={() => logSet(ex.id)}><Check className="h-3 w-3" /> Log</Button>
              </div>
            </div>
          </Card>
        );
      })}

      {addingExercise ? (
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">Choose Exercise</h3>
            <Button size="sm" variant="ghost" onClick={() => setAddingExercise(false)}><X className="h-3 w-3" /></Button>
          </div>
          <div className="grid gap-2 max-h-80 overflow-y-auto thin-scroll">
            {EXERCISES.map((e) => (
              <button key={e.id} onClick={() => addExercise(e.id)} className="w-full text-left rounded-md border border-border p-2 hover:bg-accent/30 text-xs">
                <span className="font-medium">{e.name}</span>
                <span className="text-muted-foreground ml-2 text-[10px]">{e.category} · {e.primaryMuscles[0]}</span>
              </button>
            ))}
          </div>
        </Card>
      ) : (
        <Button variant="secondary" className="w-full" onClick={() => setAddingExercise(true)}><Plus className="h-3 w-3" /> Add Exercise</Button>
      )}

      {exercises.length > 0 && (
        <Card className="p-4">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Live Summary</h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-xl font-semibold font-mono-tight">{exercises.reduce((s, e) => s + e.sets.length, 0)}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Sets</p>
            </div>
            <div>
              <p className="text-xl font-semibold font-mono-tight">{exercises.reduce((s, e) => s + e.sets.reduce((sum, set) => sum + set.reps, 0), 0)}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Reps</p>
            </div>
            <div>
              <p className="text-xl font-semibold font-mono-tight">{exercises.reduce((s, e) => s + e.sets.reduce((sum, set) => sum + set.weight * set.reps, 0), 0).toLocaleString()}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Volume kg</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
