"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { SKILL_CATALOG, SKILLS_BY_ID } from "@/data/calisthenics/skills";
import { generateCalisthenicsSession } from "@/data/daily-directive";
import { ArrowLeft, Dumbbell, Save } from "lucide-react";
import { toast } from "sonner";

const DURATION_OPTIONS = [30, 45, 60, 75, 90] as const;

export function CalisthenicsTraining({ skillId }: { skillId?: string }) {
  const setView = useNav((s) => s.setView);
  const logSession = useHunterStore((s) => s.logSession);
  const setActiveFocus = useHunterStore((s) => s.setActiveFocus);
  const activeFocus = useHunterStore((s) => s.activeFocus.calisthenics);

  const [targetId, setTargetId] = useState<string>(skillId ?? activeFocus ?? "skill_muscle_up");
  const [duration, setDuration] = useState<number>(60);

  const node = SKILLS_BY_ID[targetId];
  const session = useMemo(() => generateCalisthenicsSession(targetId, duration as 30 | 45 | 60 | 75 | 90), [targetId, duration]);

  function saveSession() {
    logSession({
      disciplineId: "calisthenics",
      capabilityId: targetId,
      activityType: `Training session: ${node?.title ?? targetId}`,
      activityData: { blocks: session.blocks, duration },
      completedAt: new Date().toISOString(),
      xpAwarded: 30,
    });
    setActiveFocus("calisthenics", targetId);
    toast.success("Session logged. +30 XP.");
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("calisthenics")}>
        <ArrowLeft className="h-3 w-3" /> Skill Tree
      </Button>

      <Card className="p-5">
        <h1 className="text-lg font-semibold">Skill-Specific Workout Generator</h1>
        <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
          The session may target {node?.title} development, but it does not necessarily attempt {node?.title} itself. It builds the prerequisites that unlock it.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Target Skill</Label>
            <Select value={targetId} onValueChange={setTargetId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-72">
                {SKILL_CATALOG.map((s) => (<SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Duration</Label>
            <Select value={String(duration)} onValueChange={(v) => setDuration(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {DURATION_OPTIONS.map((d) => (<SelectItem key={d} value={String(d)}>{d} minutes</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {node && (
        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Generated Session</p>
              <h2 className="text-base font-semibold mt-0.5">{node.title} · {duration} min</h2>
              <p className="text-xs text-muted-foreground mt-1 max-w-xl">{session.notes}</p>
            </div>
            <Button size="sm" onClick={saveSession}><Save className="h-3 w-3" /> Log Session (+30 XP)</Button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {session.blocks.map((b, i) => (
              <div key={i} className="rounded-md border border-border bg-card/40 p-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{b.title}</h3>
                <ul className="mt-2 space-y-1">
                  {b.items.map((it, j) => (
                    <li key={j} className="flex items-center justify-between text-sm">
                      <span className="text-foreground/90">{it.name}</span>
                      <span className="text-xs text-muted-foreground">{it.prescription}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Dumbbell className="h-3.5 w-3.5" />
          The user should be able to select: target skill, current level, equipment, duration, recovery status, available prerequisites. This MVP surfaces skill + duration; the remaining selectors would extend the generator deterministically.
        </div>
      </Card>
    </div>
  );
}
