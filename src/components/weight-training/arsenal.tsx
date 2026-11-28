"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { EXERCISES, EXERCISES_BY_CATEGORY, CATEGORY_LABELS } from "@/data/weight-training/exercises";
import { ArrowLeft, ChevronRight, Dumbbell } from "lucide-react";
import type { Exercise, ExerciseCategory } from "@/lib/types";

export function ExerciseArsenal() {
  const setView = useNav((s) => s.setView);
  const [category, setCategory] = useState<ExerciseCategory | "all">("all");
  const categories: (ExerciseCategory | "all")[] = ["all", "chest", "back", "shoulders", "arms", "legs", "core", "functional"];
  const exercises = category === "all" ? EXERCISES : (EXERCISES_BY_CATEGORY[category] ?? []);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("weight_training")}><ArrowLeft className="h-3 w-3" /> Iron Path</Button>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-5 w-5" style={{ color: "var(--calisthenics)" }} />
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Exercise Arsenal</p>
            <h1 className="text-xl font-semibold tracking-tight">{exercises.length} Exercises</h1>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground max-w-2xl">A real exercise database, not just names. Every exercise has classification, technique guide, safety notes, and substitutions.</p>
      </Card>

      <div className="flex items-center gap-2 overflow-x-auto thin-scroll pb-1">
        {categories.map((c) => (
          <Button key={c} size="sm" variant={category === c ? "secondary" : "ghost"} className="shrink-0 text-xs" onClick={() => setCategory(c)}>
            {c === "all" ? "All" : CATEGORY_LABELS[c]}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {exercises.map((e) => (
          <ExerciseCard key={e.id} exercise={e} onClick={() => setView("weight_training_exercise", e.id)} />
        ))}
      </div>
    </div>
  );
}

function ExerciseCard({ exercise, onClick }: { exercise: Exercise; onClick: () => void }) {
  return (
    <Card onClick={onClick} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold truncate">{exercise.name}</h3>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{CATEGORY_LABELS[exercise.category]} · {exercise.type}</p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
      </div>
      <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{exercise.primaryMuscles.join(", ")}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {exercise.equipment.slice(0, 2).map((eq) => (
          <Badge key={eq} variant="outline" className="text-[9px]">{eq}</Badge>
        ))}
        <Badge variant="outline" className="text-[9px] uppercase">{exercise.difficulty}</Badge>
      </div>
    </Card>
  );
}

export function ExerciseDetail({ exerciseId }: { exerciseId: string }) {
  const setView = useNav((s) => s.setView);
  const exercise = EXERCISES.find((e) => e.id === exerciseId);
  if (!exercise) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Exercise not found.</p>
        <Button variant="ghost" size="sm" onClick={() => setView("weight_training_arsenal")} className="mt-3"><ArrowLeft className="h-3 w-3" /> Arsenal</Button>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("weight_training_arsenal")}><ArrowLeft className="h-3 w-3" /> Exercise Arsenal</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--calisthenics) 14%, transparent), transparent 70%)` }} />
        <div className="relative">
          <p className="text-[10px] uppercase tracking-mega text-muted-foreground">{CATEGORY_LABELS[exercise.category]} · {exercise.type} · {exercise.movement.replace(/_/g, " ")}</p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">{exercise.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="outline" className="text-[10px] uppercase">{exercise.difficulty}</Badge>
            <Badge variant="outline" className="text-[10px]">Skill: {exercise.skillDemand}</Badge>
            {exercise.equipment.map((eq) => (
              <Badge key={eq} variant="outline" className="text-[10px]">{eq}</Badge>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Classification</h2>
          <div className="space-y-2 text-sm">
            <div><span className="text-muted-foreground">Primary muscles: </span><span>{exercise.primaryMuscles.join(", ")}</span></div>
            {exercise.secondaryMuscles.length > 0 && (
              <div><span className="text-muted-foreground">Secondary: </span><span>{exercise.secondaryMuscles.join(", ")}</span></div>
            )}
            <div><span className="text-muted-foreground">Movement: </span><span className="capitalize">{exercise.movement.replace(/_/g, " ")}</span></div>
            <div><span className="text-muted-foreground">Equipment: </span><span>{exercise.equipment.join(", ")}</span></div>
            <div><span className="text-muted-foreground">Exercise type: </span><span className="capitalize">{exercise.type}</span></div>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Substitutions</h2>
          <ul className="space-y-1.5 text-sm">
            {exercise.substitutions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-muted-foreground"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" />{s}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Technique Guide</h2>
        <ol className="space-y-2 text-sm">
          {exercise.techniqueGuide.map((t, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 grid h-6 w-6 place-items-center rounded-md font-mono-tight text-[11px] shrink-0" style={{ backgroundColor: `color-mix(in oklch, var(--calisthenics) 16%, transparent)`, color: "var(--calisthenics)" }}>{i + 1}</span>
              <span className="text-muted-foreground">{t}</span>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Safety</h2>
        <ul className="space-y-1.5 text-sm">
          {exercise.safety.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-muted-foreground"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-amber-400 shrink-0" />{s}</li>
          ))}
        </ul>
        <Separator className="my-3" />
        <p className="text-[10px] text-muted-foreground">Technique and control before load. The system must not confuse a completed set with a successful set.</p>
      </Card>
    </div>
  );
}
