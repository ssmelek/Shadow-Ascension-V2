"use client";

// Train hub — the primary training screen of the original Shadow Ascension.
// Active program hero -> weekly overview strip -> weekly sessions ->
// custom workouts -> specialized disciplines & codex (10 module entries).
// The ten disciplines are ENTRIES here, not standalone apps.

import { useMemo, useState } from "react";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { getProgram, buildSessionExercises } from "@/data/weekly-program";
import { Play, Plus, ChevronRight, RefreshCw, Dumbbell, Activity, Zap, Shield, Compass, Moon, BookOpen, Brain, Flame, Target, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EXERCISES } from "@/data/weight-training/exercises";
import type { WorkoutExercise } from "@/lib/types";
import { toast } from "sonner";

const SPECIALIZED_MODULES = [
  { id: "iron_path", view: "weight_training" as const, label: "Weight Training Lab", desc: "Barbell & progressive overload", icon: Dumbbell },
  { id: "calisthenics", view: "calisthenics" as const, label: "Calisthenics Tree", desc: "Pull-ups, muscle-ups & levers", icon: Activity },
  { id: "athletic", view: "athletic" as const, label: "Athletic Mastery", desc: "Speed, agility & work capacity", icon: Zap },
  { id: "structural", view: "structural" as const, label: "Structural Fortress", desc: "Tendon & joint resilience", icon: Shield },
  { id: "mobility", view: null, label: "Mobility Lab", desc: "Joint range & active control", icon: Compass },
  { id: "meditation", view: null, label: "Meditation & Breath", desc: "Autonomic calm & recovery", icon: Moon },
  { id: "scholar", view: null, label: "Scholar's Dungeon", desc: "Reading & tactical synthesis", icon: BookOpen },
  { id: "cognitive", view: null, label: "Cognitive Conditioning", desc: "Reframing & mental clarity", icon: Brain },
  { id: "demons_discipline", view: "mastery_forge" as const, label: "Mastery Forge", desc: "Strategic composure trials", icon: Flame },
  { id: "gibborim", view: "gibborim" as const, label: "Gibborim Protocol", desc: "Character & habit virtues", icon: Target },
];

export function getTodayWeekdayKey(): string {
  const map = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return map[new Date().getDay()];
}

export function TrainHub() {
  const setView = useNav((s) => s.setView);
  const programVariant = useNav((s) => s.programVariant);
  const setProgramVariant = useNav((s) => s.setProgramVariant);
  const customWorkouts = useHunterStore((s) => s.customWorkouts);
  const addCustomWorkout = useHunterStore((s) => s.addCustomWorkout);
  const deleteCustomWorkout = useHunterStore((s) => s.deleteCustomWorkout);
  const workoutSessions = useHunterStore((s) => s.workoutSessions);

  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderName, setBuilderName] = useState("");
  const [builderPicked, setBuilderPicked] = useState<string[]>([]);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);

  const program = useMemo(() => getProgram(programVariant), [programVariant]);
  const todayKey = getTodayWeekdayKey();
  const todayDateStr = new Date().toISOString().split("T")[0];
  const completedToday = workoutSessions.some((w) => w.startedAt.slice(0, 10) === todayDateStr);

  function startDay(dayIndex: number) {
    setView("train_session", `day:${programVariant}:${dayIndex}`);
  }

  function startCustom(id: string) {
    setView("train_session", `custom:${id}`);
  }

  function createCustom() {
    if (!builderName.trim()) { toast.error("Give your workout a name."); return; }
    if (builderPicked.length === 0) { toast.error("Pick at least one exercise."); return; }
    addCustomWorkout({ name: builderName.trim(), exerciseIds: builderPicked, estimatedMinutes: Math.max(10, builderPicked.length * 8) });
    setBuilderOpen(false);
    setBuilderName("");
    setBuilderPicked([]);
    toast.success("Custom workout created.");
  }

  function handleRegenerate() {
    setProgramVariant(programVariant + 1);
    setConfirmRegenerate(false);
    toast.success("Training plan regenerated. Logged history untouched.");
  }

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Program Header */}
      <div className="bg-deep-system-gradient border border-[#29384A] rounded-[20px] p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="system-label text-[#37B7FF]">Active Training Program</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">{program.name}</h1>
            <p className="text-sm text-[#B7C3D2]">{program.durationWeeks} weeks · {program.days.filter((d) => !d.isRestDay).length} sessions per week</p>
          </div>
          <button onClick={() => setConfirmRegenerate(true)} className="min-h-[44px] px-3.5 rounded-xl bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#B7C3D2] hover:text-[#F5F8FC] flex items-center gap-1.5 shrink-0">
            <RefreshCw className="w-3.5 h-3.5" /><span>Regenerate</span>
          </button>
        </div>

        {/* Horizontal Weekly Overview Strip */}
        <div className="grid grid-cols-7 gap-1.5 pt-2">
          {program.days.map((d, i) => {
            const isToday = d.day === todayKey;
            const statusText = d.isRestDay ? "Rest" : isToday && completedToday ? "Done" : isToday ? "Today" : "Ready";
            return (
              <button key={d.day} onClick={() => startDay(i)} className={`min-h-[54px] rounded-xl border p-1.5 flex flex-col items-center justify-center gap-1 transition-colors ${
                isToday ? "bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]" : d.isRestDay ? "bg-[#0D1420] border-[#29384A] text-[#8291A5]" : "bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:border-[#37B7FF]/40"
              }`}>
                <span className="text-[11px] font-bold">{d.day}</span>
                <span className="text-[10px]">{statusText}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekly Sessions */ }
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="system-label text-[#8291A5]">Weekly Sessions</span>
          <span className="text-xs text-[#8291A5]">Tap for workout details</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {program.days.map((day, i) => {
            const isToday = day.day === todayKey;
            return (
              <div key={day.day} onClick={() => startDay(i)} className={`p-5 rounded-2xl border cursor-pointer transition-colors flex items-center justify-between gap-4 ${
                isToday ? "bg-[#1C2B3D] border-[#37B7FF]/70" : "bg-[#151F2E] border-[#29384A] hover:bg-[#1C2B3D]"
              }`}>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`font-bold ${isToday ? "text-[#37B7FF]" : "text-[#8291A5]"}`}>{day.day}</span>
                    <span aria-hidden="true" className="text-[#4B5A6D]">·</span>
                    <span className="text-[#8291A5] font-mono tabular-nums">{day.estimatedMinutes} min</span>
                    {day.isRestDay && (<><span aria-hidden="true" className="text-[#4B5A6D]">·</span><span className="text-[#B69CFF]">Recovery</span></>)}
                  </div>
                  <div className="font-semibold text-base text-[#F5F8FC] truncate">{day.title}</div>
                  <div className="text-xs text-[#B7C3D2] truncate">{day.muscleGroups}</div>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); startDay(i); }} className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors">
                  <Play className="w-3.5 h-3.5" /><span>Start</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Workouts */ }
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="system-label text-[#8291A5]">Custom Workouts</span>
          <button onClick={() => setBuilderOpen(true)} className="min-h-[40px] px-3.5 rounded-xl bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#37B7FF] flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /><span>Create Workout</span>
          </button>
        </div>
        {customWorkouts.length === 0 ? (
          <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5"><div className="text-sm font-semibold text-[#F5F8FC]">Build your own session</div><div className="text-xs text-[#8291A5]">Combine any exercises with custom sets, reps, and rest timers.</div></div>
            <button onClick={() => setBuilderOpen(true)} className="min-h-[44px] px-4 rounded-xl bg-[#1688E8] text-xs font-semibold text-[#F5F8FC] shrink-0">Create Custom Workout</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customWorkouts.map((cw) => (
              <div key={cw.id} className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] flex items-center justify-between gap-3">
                <div className="min-w-0"><div className="font-semibold text-base text-[#F5F8FC] truncate">{cw.name}</div><div className="text-xs text-[#8291A5] font-mono tabular-nums mt-0.5">{cw.exerciseIds.length} exercises · {cw.estimatedMinutes} min</div></div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => deleteCustomWorkout(cw.id)} className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#8291A5] hover:text-[#FF5C6C]" aria-label={`Delete ${cw.name}`}><Trash2 className="w-4 h-4" /></button>
                  <button onClick={() => startCustom(cw.id)} className="min-h-[40px] px-3.5 rounded-xl bg-[#1688E8] text-xs font-semibold text-[#F5F8FC]">Start</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Specialized Disciplines & Codex */ }
      <div className="space-y-3">
        <span className="system-label text-[#8291A5] px-1 block">Specialized Disciplines & Codex</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SPECIALIZED_MODULES.map((mod) => {
            const Icon = mod.icon;
            const available = mod.view !== null;
            return (
              <button key={mod.id} onClick={() => {
                if (mod.view) { setView(mod.view); }
                else { toast.message(`${mod.label}`, { description: "In development, this discipline enters the codex in a coming phase." }); }
              }} className={`min-h-[60px] p-4 rounded-2xl bg-[#151F2E] border text-left flex items-center justify-between gap-3 transition-colors ${available ? "border-[#29384A] hover:bg-[#1C2B3D]" : "border-[#29384A]/60 opacity-70 hover:opacity-90"}`}>
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center shrink-0"><Icon className="w-4 h-4 text-[#37B7FF]" /></div>
                  <div className="min-w-0"><div className="text-sm font-semibold text-[#F5F8FC] truncate">{mod.label}</div><div className="text-xs text-[#8291A5] truncate">{available ? mod.desc : `${mod.desc} · In development`}</div></div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8291A5] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Regenerate Confirmation Modal */ }
      {confirmRegenerate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm" onClick={() => setConfirmRegenerate(false)} />
          <div className="relative w-full max-w-sm bg-[#202C3D] border border-[#29384A] rounded-3xl p-6 space-y-4 z-10">
            <h3 className="text-lg font-bold text-[#F5F8FC]">Regenerate Training Plan?</h3>
            <p className="text-sm text-[#B7C3D2]">This updates your weekly sessions based on your current focus. Your logged workout history stays untouched.</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setConfirmRegenerate(false)} className="min-h-[44px] rounded-xl bg-[#151F2E] border border-[#29384A] text-sm font-medium text-[#B7C3D2]">Cancel</button>
              <button onClick={handleRegenerate} className="min-h-[44px] rounded-xl bg-[#1688E8] text-sm font-semibold text-[#F5F8FC]">Regenerate</button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Workout Builder */ }
      <Dialog open={builderOpen} onOpenChange={setBuilderOpen}>
        <DialogContent className="bg-[#202C3D] border-[#29384A] max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-[#F5F8FC]">Create Custom Workout</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5"><label className="system-label text-[#8291A5]" htmlFor="cw-name">Workout name</label><Input id="cw-name" value={builderName} onChange={(e) => setBuilderName(e.target.value)} placeholder="e.g. Push emphasis finisher" className="bg-[#0D1420] border-[#29384A] text-[#F5F8FC]" /></div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between"><span className="system-label text-[#8291A5]">Exercises ({builderPicked.length})</span>{builderPicked.length > 0 && (<button onClick={() => setBuilderPicked([])} className="text-xs text-[#8291A5] hover:text-[#F5F8FC]">Clear</button>)}</div>
              <div className="rounded-xl border border-[#29384A] bg-[#0D1420] max-h-64 overflow-y-auto divide-y divide-[#29384A]/60">
                {EXERCISES.map((ex) => {
                  const checked = builderPicked.includes(ex.id);
                  return (
                    <label key={ex.id} className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-[#1C2B3D]">
                      <Checkbox checked={checked} onCheckedChange={(v) => setBuilderPicked((prev) => v ? [...prev, ex.id] : prev.filter((id) => id !== ex.id))} />
                      <span className="text-sm text-[#F5F8FC] flex-1 min-w-0 truncate">{ex.name}</span>
                      <span className="text-[10px] text-[#8291A5] uppercase font-mono shrink-0">{ex.category}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setBuilderOpen(false)} className="bg-[#151F2E] border-[#29384A] text-[#B7C3D2]">Cancel</Button>
            <Button onClick={createCustom} className="bg-[#1688E8] text-[#F5F8FC] hover:bg-[#37B7FF] hover:text-[#070B12]">Create Workout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Session launcher: resolves a nav param into concrete preloaded exercises.
// param formats: "day:<programVariant>:<dayIndex>" | "custom:<customWorkoutId>"
export function resolveSession(param?: string): { sessionName: string; preloaded: WorkoutExercise[] } | null {
  if (!param) return null;
  if (param.startsWith("day:")) {
    const [, variant, idx] = param.split(":");
    const program = getProgram(parseInt(variant ?? "0", 10));
    const day = program.days[parseInt(idx ?? "0", 10)];
    if (!day) return null;
    return { sessionName: `${day.day} · ${day.title}`, preloaded: buildSessionExercises(day) };
  }
  if (param.startsWith("custom:")) {
    const id = param.slice("custom:".length);
    const cw = useHunterStore.getState().customWorkouts.find((w) => w.id === id);
    if (!cw) return null;
    return {
      sessionName: cw.name,
      preloaded: cw.exerciseIds
        .map((exId) => EXERCISES.find((e) => e.id === exId))
        .filter((ex): ex is (typeof EXERCISES)[number] => Boolean(ex))
        .map((ex, i) => ({ id: `we_cw_${i}_${Math.random().toString(36).slice(2, 6)}`, exerciseId: ex.id, exerciseName: ex.name, targetSets: 3, targetReps: "8-10", targetRpe: 8, restSeconds: 120, sets: [] })),
    };
  }
  return null;
}
