"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { MASTERY_BOARD } from "@/data/calisthenics/mastery-board";
import { SKILLS_BY_ID } from "@/data/calisthenics/skills";
import { resolveStatus } from "@/lib/progression";
import { ArrowLeft, Crown, CheckCircle2, Lock } from "lucide-react";

export function CalisthenicsMasteryBoard() {
  const setView = useNav((s) => s.setView);
  const progression = useHunterStore((s) => s.progression);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("calisthenics")}>
        <ArrowLeft className="h-3 w-3" /> Skill Tree
      </Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--calisthenics) 12%, transparent), transparent 70%)` }} />
        <div className="relative">
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4" style={{ color: "var(--calisthenics)" }} />
            <h1 className="text-lg font-semibold">SS Mastery Board</h1>
          </div>
          <p className="mt-2 text-xs text-muted-foreground max-w-2xl">Long-term physical objectives. Each objective displays its full pathway, prerequisite completion, evidence, and remaining development.</p>
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {MASTERY_BOARD.map((obj) => {
          const allSkills = [obj.primarySkillId, ...obj.supportingSkillIds];
          const total = allSkills.length;
          const verified = allSkills.filter((id) => {
            const n = SKILLS_BY_ID[id];
            if (!n) return false;
            const s = resolveStatus(n, progression);
            return s === "verified" || s === "mastered";
          }).length;
          const pct = Math.round((verified / total) * 100);
          const mastered = verified === total;
          return (
            <Card key={obj.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {mastered ? <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> : pct === 0 ? <Lock className="h-4 w-4 text-muted-foreground shrink-0" /> : <Crown className="h-4 w-4 shrink-0" style={{ color: "var(--calisthenics)" }} />}
                    <h3 className="text-sm font-semibold truncate">{obj.title}</h3>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">{obj.description}</p>
                  <p className="text-[10px] text-muted-foreground/80 mt-1">Standard: <span className="text-foreground/90">{obj.standard}</span></p>
                </div>
                <span className="text-xs font-mono-tight shrink-0">{pct}%</span>
              </div>
              <Progress value={pct} className="mt-3 h-1.5" />
              <ul className="mt-3 space-y-1 text-xs">
                {allSkills.map((id) => {
                  const n = SKILLS_BY_ID[id];
                  if (!n) return null;
                  const s = resolveStatus(n, progression);
                  const ok = s === "verified" || s === "mastered";
                  return (
                    <li key={id}>
                      <button onClick={() => setView("calisthenics_skill", id)} className="w-full flex items-center justify-between gap-2 hover:text-foreground text-muted-foreground">
                        <span className={ok ? "text-emerald-400" : ""}>{n.title}</span>
                        <span className="text-[10px]">{s}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
