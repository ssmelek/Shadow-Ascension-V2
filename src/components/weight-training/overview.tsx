"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { PROGRAM_TEMPLATES, PROGRAM_BY_ID } from "@/data/weight-training/programs";
import { EXERCISES, estimate1RM } from "@/data/weight-training/exercises";
import { ProgressRing } from "@/components/shared/progress-ring";
import { CoachPanel } from "@/components/shared/coach-panel";
import { Dumbbell, ChevronRight, Award, BarChart3, BookOpen, Play } from "lucide-react";

const NAV = [
  { id: "command", label: "Command Centre", icon: Dumbbell, view: "weight_training" },
  { id: "arsenal", label: "Exercise Arsenal", icon: BookOpen, view: "weight_training_arsenal" },
  { id: "live", label: "Live Session", icon: Play, view: "weight_training_live" },
  { id: "analytics", label: "Analytics", icon: BarChart3, view: "weight_training_analytics" },
] as const;

export function WeightTrainingOverview() {
  const setView = useNav((s) => s.setView);
  const workoutSessions = useHunterStore((s) => s.workoutSessions);
  const prRecords = useHunterStore((s) => s.prRecords);
  const activeProgram = useHunterStore((s) => s.activeWorkoutProgram);
  const setActiveWorkoutProgram = useHunterStore((s) => s.setActiveWorkoutProgram);
  const awardXp = useHunterStore((s) => s.awardXp);

  const totalVolume = workoutSessions.reduce((s, w) => s + w.totalVolumeKg, 0);
  const sessionsCount = workoutSessions.length;
  const prsCount = prRecords.length;
  const last7Days = workoutSessions.filter((w) => {
    const t = new Date(w.startedAt).getTime();
    return Date.now() - t < 7 * 24 * 60 * 60 * 1000;
  }).length;

  const recentSessions = workoutSessions.slice(0, 5);
  const topPRs = prRecords.slice(0, 5);

  const volumeThisWeek = workoutSessions
    .filter((w) => Date.now() - new Date(w.startedAt).getTime() < 7 * 24 * 60 * 60 * 1000)
    .reduce((s, w) => s + w.totalVolumeKg, 0);

  const activeProgramMeta = activeProgram ? PROGRAM_BY_ID[activeProgram] : null;

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="relative grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Weight Training Lab · Iron Path</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Build the engine.</h1>
            <p className="text-sm" style={{ color: "var(--calisthenics)" }}>Develop strength. Develop muscle. Progress under load.</p>
            <p className="mt-3 text-xs text-muted-foreground max-w-xl">The Hunter's physical engineering facility. Load and performance-driven, not skill-driven like Calisthenics. Central question: how much stronger, more muscular, more capable and better conditioned is the Hunter becoming over time?</p>
          </div>
          <ProgressRing value={Math.min(100, sessionsCount * 5)} size={84} stroke={6} label={String(sessionsCount)} sublabel="Sessions" color="var(--calisthenics)" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Sessions Recorded" value={sessionsCount} accent="var(--calisthenics)" />
        <Stat label="Volume This Week" value={`${volumeThisWeek.toLocaleString()} kg`} accent="var(--calisthenics)" />
        <Stat label="PRs This Block" value={prsCount} accent="var(--state-mastered)" />
        <Stat label="Last 7 Days" value={last7Days} accent="var(--state-verified)" />
      </div>

      <Card className="p-5 border-module" style={{ ["--accent" as never]: "var(--calisthenics)" }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Today's Mission</p>
            <h2 className="text-lg font-semibold mt-1">
              {activeProgramMeta ? `${activeProgramMeta.name} · ${activeProgramMeta.sampleSplits[0].day}` : "No active program, choose one below"}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {activeProgramMeta ? activeProgramMeta.sampleSplits[0].focus : "Pick a programme template to start your training journey. You can switch or customise anytime."}
            </p>
            {activeProgramMeta && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeProgramMeta.sampleSplits[0].exercises.map((e) => (
                  <Badge key={e} variant="outline" className="text-[10px]">{e}</Badge>
                ))}
              </div>
            )}
          </div>
          <Button size="sm" onClick={() => setView("weight_training_live")}>
            <Play className="h-3 w-3" /> Start Session
          </Button>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {NAV.map((n) => {
          const Icon = n.icon;
          return (
            <Card key={n.id} onClick={() => setView(n.view)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--calisthenics) 18%, transparent)`, color: "var(--calisthenics)" }}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold">{n.label}</p></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Card>
          );
        })}
      </div>

      <section>
        <header className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Training Programs</h2>
            <p className="text-xs text-muted-foreground">Six architectures. The user is not forced into a single predefined split.</p>
          </div>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAM_TEMPLATES.map((p) => {
            const isActive = activeProgram === p.id;
            return (
              <Card key={p.id} className={`p-4 cursor-pointer transition-all ${isActive ? "border-module" : ""}`} style={isActive ? { ["--accent" as never]: "var(--calisthenics)" } : undefined} onClick={() => { setActiveWorkoutProgram(p.id); awardXp(15, `Started program: ${p.name}`, "weight_training"); }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">{p.name}</h3>
                      {isActive && <Badge variant="outline" className="text-[9px] uppercase tracking-wider text-emerald-400 border-emerald-500/30 bg-emerald-500/10">Active</Badge>}
                    </div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{p.daysPerWeek} · {p.emphasis}</p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-muted-foreground line-clamp-3">{p.description}</p>
                <div className="mt-3 space-y-1">
                  {p.sampleSplits.slice(0, 3).map((s) => (
                    <div key={s.day} className="text-[10px] text-muted-foreground"><span className="text-foreground/90 font-medium">{s.day}</span> — {s.focus}</div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <CoachPanel
        endpoint="/api/coach/iron"
        title="Iron Coach"
        description="Reads your workout history, PRs, volume, and active program."
        accent="var(--calisthenics)"
        safetyNote="The Iron Coach evaluates actual performance, never simply 'add 5kg next week.' A completed set is not a successful set."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <h2 className="text-sm font-semibold mb-3">Recent Sessions</h2>
          {recentSessions.length === 0 ? (
            <Card className="p-5 text-center text-xs text-muted-foreground">No sessions logged. Start a live session to log your first workout.</Card>
          ) : (
            <Card className="p-3">
              <ul className="space-y-2 text-sm">
                {recentSessions.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-foreground/90 truncate">{s.sessionName}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(s.startedAt).toLocaleDateString()} · {s.totalSets} sets · {s.totalReps} reps</p>
                    </div>
                    <span className="text-xs font-mono-tight text-muted-foreground shrink-0">{s.totalVolumeKg.toLocaleString()} kg</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>

        <section>
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Award className="h-3.5 w-3.5" style={{ color: "var(--state-mastered)" }} />
            Personal Records
          </h2>
          {topPRs.length === 0 ? (
            <Card className="p-5 text-center text-xs text-muted-foreground">No PRs recorded. Log a session with heavy sets to record your first.</Card>
          ) : (
            <Card className="p-3">
              <ul className="space-y-2 text-sm">
                {topPRs.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-foreground/90 truncate">{p.exerciseName}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(p.achievedAt).toLocaleDateString()} · est. 1RM</p>
                    </div>
                    <span className="text-xs font-mono-tight text-emerald-400 shrink-0">{p.weight}kg × {p.reps} · e1RM {p.estimated1RM}kg</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number | string; accent: string }) {
  return (
    <Card className="p-3 flex flex-col items-center text-center">
      <span className="text-xl font-semibold font-mono-tight" style={{ color: accent }}>{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
    </Card>
  );
}

export { EXERCISES, estimate1RM };
