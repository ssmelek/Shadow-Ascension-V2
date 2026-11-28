"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { ArrowLeft, BarChart3, Award } from "lucide-react";

export function WeightTrainingAnalytics() {
  const setView = useNav((s) => s.setView);
  const workoutSessions = useHunterStore((s) => s.workoutSessions);
  const prRecords = useHunterStore((s) => s.prRecords);

  const volumeTimeline = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const w of [...workoutSessions].reverse()) {
      const day = w.startedAt.slice(0, 10);
      byDay.set(day, (byDay.get(day) ?? 0) + w.totalVolumeKg);
    }
    return Array.from(byDay.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, volume]) => ({ date, volume }));
  }, [workoutSessions]);

  const muscleDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const w of workoutSessions) {
      for (const ex of w.exercises) {
        const cat = ex.exerciseName.toLowerCase();
        let key = "other";
        if (/bench|press|push-up|fly/.test(cat)) key = "Chest";
        else if (/row|pull|pulldown|deadlift/.test(cat)) key = "Back";
        else if (/overhead|shoulder|lateral|face pull/.test(cat)) key = "Shoulders";
        else if (/curl|triceps|hammer/.test(cat)) key = "Arms";
        else if (/squat|leg|lunge|calf|rdl/.test(cat)) key = "Legs";
        else if (/plank|crunch|raise|pallof|core/.test(cat)) key = "Core";
        counts[key] = (counts[key] ?? 0) + ex.sets.length;
      }
    }
    return Object.entries(counts).map(([muscle, sets]) => ({ muscle, sets }));
  }, [workoutSessions]);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("weight_training")}><ArrowLeft className="h-3 w-3" /> Iron Path</Button>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" style={{ color: "var(--calisthenics)" }} />
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Iron Path Analytics</p>
            <h1 className="text-xl font-semibold tracking-tight">Performance & Volume</h1>
          </div>
        </div>
      </Card>

      {workoutSessions.length === 0 ? (
        <Card className="p-8 text-center">
          <BarChart3 className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">No sessions logged yet. Complete a workout in Live Session to populate analytics.</p>
        </Card>
      ) : (
        <>
          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Volume Per Session (by day)</h2>
            {volumeTimeline.length === 0 ? (
              <p className="text-xs text-muted-foreground">No volume data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={volumeTimeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                  <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--popover-foreground)", fontSize: 12 }} />
                  <Line type="monotone" dataKey="volume" stroke="var(--calisthenics)" strokeWidth={2} dot={{ fill: "var(--calisthenics)", r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Sets by Muscle Group</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={muscleDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="muscle" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--popover-foreground)", fontSize: 12 }} />
                <Bar dataKey="sets" fill="var(--calisthenics)" />
              </BarChart>
            </ResponsiveContainer>
            <p className="mt-2 text-[10px] text-muted-foreground">Balanced Warrior requires balanced pushing, pulling and lower-body development. Watch for muscle groups lagging in weekly sets.</p>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Award className="h-3.5 w-3.5" style={{ color: "var(--state-mastered)" }} />
              Personal Records
            </h2>
            {prRecords.length === 0 ? (
              <p className="text-xs text-muted-foreground">No PRs recorded. Log a heavy working set with weight and reps to record your first.</p>
            ) : (
              <div className="space-y-2">
                {prRecords.map((p) => (
                  <div key={p.id} className="rounded-md border border-border bg-card/40 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{p.exerciseName}</span>
                      <span className="text-[10px] text-muted-foreground">{new Date(p.achievedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs">
                      <span className="font-mono-tight">{p.weight}kg × {p.reps}</span>
                      <span className="text-muted-foreground">est. 1RM</span>
                      <span className="font-mono-tight text-emerald-400">{p.estimated1RM}kg</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
