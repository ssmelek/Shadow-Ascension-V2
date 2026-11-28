"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { ACHIEVEMENTS, getUnlockedAchievements, getLockedAchievements } from "@/data/achievements";
import * as Icons from "lucide-react";
import { ArrowLeft, Trophy, Lock } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  calisthenics: "Calisthenics", mastery_forge: "Mastery Forge", gibborim: "Gibborim",
  hunter: "Hunter", milestone: "Milestones", weight_training: "Weight Training Lab",
  athletic: "Athletic Mastery", structural: "Structural Fortress",
};

const CATEGORY_ACCENTS: Record<string, string> = {
  calisthenics: "var(--calisthenics)", mastery_forge: "var(--mastery-forge)", gibborim: "var(--gibborim)",
  hunter: "var(--hunter)", milestone: "var(--state-mastered)",
  weight_training: "var(--calisthenics)", athletic: "var(--calisthenics)", structural: "var(--calisthenics)",
};

export function AchievementsView() {
  const setView = useNav((s) => s.setView);
  const state = useHunterStore();
  const unlocked = getUnlockedAchievements(state);
  const locked = getLockedAchievements(state);
  const totalXpFromAchievements = unlocked.reduce((sum, a) => sum + a.xpReward, 0);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("hunter")}><ArrowLeft className="h-3 w-3" /> Hunter Command</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--hunter) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-center gap-3">
          <Trophy className="h-5 w-5" style={{ color: "var(--state-mastered)" }} />
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Achievements</p>
            <h1 className="text-xl font-semibold tracking-tight">{unlocked.length} / {ACHIEVEMENTS.length} unlocked</h1>
            <p className="text-[10px] text-muted-foreground mt-0.5">+{totalXpFromAchievements} XP earned from achievements</p>
          </div>
        </div>
      </Card>

      <Card className="p-3"><p className="text-xs text-muted-foreground">Achievements unlock automatically when their predicate is met. Detection runs after every progression-affecting action. Unlocking an achievement awards XP and writes a chronicle entry automatically.</p></Card>

      <section>
        <h2 className="text-sm font-semibold mb-3">Unlocked</h2>
        {unlocked.length === 0 ? (
          <Card className="p-5 text-center text-xs text-muted-foreground">No achievements unlocked yet. Begin a session, complete a crucible scenario, finish a scripture study, or verify a trial to unlock your first.</Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {unlocked.map((a) => {
              const IconCmp = (Icons[a.iconHint as keyof typeof Icons] ?? Icons.Trophy) as Icons.LucideIcon;
              const accent = CATEGORY_ACCENTS[a.category];
              return (
                <Card key={a.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-md shrink-0" style={{ backgroundColor: `color-mix(in oklch, ${accent} 22%, transparent)`, color: accent }}><IconCmp className="h-4 w-4" /></div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold">{a.title}</h3>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{a.description}</p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[9px] uppercase tracking-wider">{CATEGORY_LABELS[a.category]}</Badge>
                        <span className="text-[10px] text-emerald-400 font-mono-tight">+{a.xpReward} XP</span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold mb-3">Locked</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {locked.map((a) => {
            const accent = CATEGORY_ACCENTS[a.category];
            return (
              <Card key={a.id} className="p-4 opacity-70">
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-md shrink-0" style={{ backgroundColor: `color-mix(in oklch, ${accent} 10%, transparent)`, color: accent }}><Lock className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold">{a.title}</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{a.description}</p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <Badge variant="outline" className="text-[9px] uppercase tracking-wider">{CATEGORY_LABELS[a.category]}</Badge>
                      <span className="text-[10px] text-muted-foreground font-mono-tight">+{a.xpReward} XP</span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
