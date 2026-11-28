"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { ATHLETIC_DOMAINS, ATHLETIC_DOMAINS_BY_ID } from "@/data/athletic/domains";
import { ATHLETIC_SKILLS_BY_ID } from "@/data/athletic/skills";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import type { AthleticDomainId } from "@/lib/types";

const DURATION_OPTIONS = [20, 30, 45, 60, 75, 90] as const;

interface GeneratedAthleticSession {
  blocks: { title: string; items: { name: string; prescription: string }[] }[];
  notes: string;
}

export function AthleticSessionBuilder({ skillId }: { skillId?: string }) {
  const setView = useNav((s) => s.setView);
  const logAthleticSession = useHunterStore((s) => s.logAthleticSession);

  const [focus, setFocus] = useState<AthleticDomainId>(
    skillId && ATHLETIC_SKILLS_BY_ID[skillId] ? ATHLETIC_SKILLS_BY_ID[skillId].domain : "power",
  );
  const [duration, setDuration] = useState<number>(45);

  const session = generateAthleticSession(focus, duration);
  const domain = ATHLETIC_DOMAINS_BY_ID[focus];

  function saveSession() {
    logAthleticSession({
      disciplineId: "athletic",
      focus,
      focusLabel: domain?.title ?? focus,
      sessionName: `${domain?.title ?? focus} development · ${duration}min`,
      blocks: session.blocks,
      xpAwarded: 35,
    });
    toast.success("Athletic session logged. +35 XP.");
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("athletic")}><ArrowLeft className="h-3 w-3" /> Athletic Mastery</Button>

      <Card className="p-5">
        <h1 className="text-lg font-semibold">Athletic Session Builder</h1>
        <p className="text-xs text-muted-foreground mt-1 max-w-2xl">Build a session around a specific athletic objective. Actual volumes and intensity should be individually prescribed and appropriate for the user's conditioning, movement skill and recovery.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Focus Domain</Label>
            <Select value={focus} onValueChange={(v) => setFocus(v as AthleticDomainId)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {ATHLETIC_DOMAINS.map((d) => (<SelectItem key={d.id} value={d.id}>{d.title}</SelectItem>))}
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

      {domain && (
        <Card className="p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Domain Focus</p>
          <h2 className="text-base font-semibold mt-1">{domain.title}</h2>
          <p className="text-xs text-muted-foreground mt-1">{domain.objective}</p>
        </Card>
      )}

      <Card className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Generated Session</p>
            <h2 className="text-base font-semibold mt-0.5">{domain?.title} · {duration} min</h2>
            <p className="text-xs text-muted-foreground mt-1 max-w-xl">{session.notes}</p>
          </div>
          <Button size="sm" onClick={saveSession}><Save className="h-3 w-3" /> Log Session (+35 XP)</Button>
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
    </div>
  );
}

function generateAthleticSession(focus: AthleticDomainId, duration: number): GeneratedAthleticSession {
  const domain = ATHLETIC_DOMAINS_BY_ID[focus];
  const blocks: GeneratedAthleticSession["blocks"] = [];

  blocks.push({ title: "1. Warm-up", items: [
    { name: "General warm-up", prescription: "5 min easy" },
    { name: "Dynamic mobility", prescription: "3 min hip/ankle" },
    { name: "Movement preparation", prescription: "2 min progressive" },
  ] });

  blocks.push({ title: "2. Technical Drills", items: domain.trainingComponents.slice(0, 3).map((c) => ({ name: c, prescription: "3 x controlled" })) });

  blocks.push({ title: `3. Primary ${domain.title} Training`, items: domain.trainingComponents.slice(3, 6).map((c) => ({ name: c, prescription: focus === "speed" ? "6 x short, full recovery" : "4 x quality" })) });

  blocks.push({ title: "4. Assistance", items: [
    { name: "Strength work selected for needs", prescription: "2-3 compound" },
    { name: "Structural preparation", prescription: "5-10 min relevant domain" },
  ] });

  blocks.push({ title: "5. Cooldown & Review", items: [
    { name: "Light mobility", prescription: "3 min" },
    { name: "Session review: timing, technique, perceived effort, readiness", prescription: "5 min notes" },
  ] });

  const notes = `${domain?.title} session targeting ${focus} development at the ${duration}-minute mark. Quality over volume, full recovery between high-quality efforts for speed/power work. Integrate with biohacking/readiness to avoid stacking excessive workload.`;
  return { blocks, notes };
}
