"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { useHunterStore } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { ATTRIBUTE_META } from "@/lib/types";
import type { HunterAttributeId } from "@/lib/types";
import { calisthenicsMasteredCount, pillarsDemonstratedCount, dimensionsActiveCount, trialsVerifiedCount, scriptureStudiedCount, crucibleDecisionsCount, masteryBoardObjectivesCompletedCount, attributeSum } from "@/data/ranks";
import { SKILL_CATALOG } from "@/data/calisthenics/skills";
import { PILLARS } from "@/data/mastery-forge/pillars";
import { DIMENSIONS } from "@/data/gibborim/dimensions";
import { MASTERY_BOARD } from "@/data/calisthenics/mastery-board";
import { ArrowLeft, TrendingUp, BarChart3, Target, Award } from "lucide-react";

const ATTR_ORDER: HunterAttributeId[] = ["STR", "END", "VIT", "INT", "WIS", "WIL"];

export function AnalyticsDashboard() {
  const setView = useNav((s) => s.setView);
  const state = useHunterStore();

  const attributeData = useMemo(() => ATTR_ORDER.map((a) => ({ attribute: ATTRIBUTE_META[a].label, full: ATTRIBUTE_META[a].full, value: state.attributes[a] ?? 0 })), [state.attributes]);

  const xpTimeline = useMemo(() => {
    const ledger = [...state.xpLedger].reverse();
    let cumulative = 0;
    const byDay = new Map<string, number>();
    for (const e of ledger) {
      const day = e.recordedAt.slice(0, 10);
      byDay.set(day, (byDay.get(day) ?? 0) + e.amount);
    }
    const days = Array.from(byDay.entries()).sort(([a], [b]) => a.localeCompare(b));
    const points: { date: string; cumulative: number; delta: number }[] = [];
    for (const [day, amt] of days) { cumulative += amt; points.push({ date: day, cumulative, delta: amt }); }
    if (points.length === 0 || points[0].cumulative !== 0) points.unshift({ date: "start", cumulative: 0, delta: 0 });
    return points;
  }, [state.xpLedger]);

  const moduleActivity = useMemo(() => {
    const map: Record<string, number> = { calisthenics: 0, mastery_forge: 0, gibborim: 0 };
    for (const e of state.xpLedger) { if (e.disciplineId in map) map[e.disciplineId] += e.amount; }
    return [
      { module: "Calisthenics", xp: map.calisthenics, fill: "var(--calisthenics)" },
      { module: "Mastery Forge", xp: map.mastery_forge, fill: "var(--mastery-forge)" },
      { module: "Gibborim", xp: map.gibborim, fill: "var(--gibborim)" },
    ];
  }, [state.xpLedger]);

  const calMastered = calisthenicsMasteredCount(state);
  const pillarsDemo = pillarsDemonstratedCount(state);
  const dimActive = dimensionsActiveCount(state);
  const trialsVer = trialsVerifiedCount(state);
  const scripture = scriptureStudiedCount(state);
  const crucible = crucibleDecisionsCount(state);
  const masteryObjs = masteryBoardObjectivesCompletedCount(state);
  const sessionsCount = state.sessions.length;
  const journalCount = state.journal.length;
  const commitmentsCompleted = state.commitments.filter((c) => c.status === "completed").length;

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("hunter")}><ArrowLeft className="h-3 w-3" /> Hunter Command</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--hunter) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-center gap-3">
          <BarChart3 className="h-5 w-5" style={{ color: "var(--hunter)" }} />
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Hunter Analytics</p>
            <h1 className="text-xl font-semibold tracking-tight">{state.hunterName} · {state.rank}</h1>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Total XP" value={state.totalXp} accent="var(--hunter)" />
        <Tile label="Attribute Sum" value={attributeSum(state)} accent="var(--hunter)" />
        <Tile label="Sessions" value={sessionsCount} accent="var(--calisthenics)" />
        <Tile label="Achievements" value={state.unlockedAchievements.length} accent="var(--state-mastered)" />
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-3"><Target className="h-4 w-4" style={{ color: "var(--hunter)" }} /> Attribute Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={attributeData}>
            <PolarGrid stroke="var(--border)" />
            <PolarAngleAxis dataKey="attribute" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
            <PolarRadiusAxis stroke="var(--border)" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
            <Radar dataKey="value" stroke="var(--hunter)" fill="var(--hunter)" fillOpacity={0.3} strokeWidth={2} />
          </RadarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-3"><TrendingUp className="h-4 w-4" style={{ color: "var(--hunter)" }} /> XP Over Time</h2>
        {xpTimeline.length <= 1 ? (
          <p className="text-xs text-muted-foreground py-8 text-center">No XP history yet. Earn XP from sessions, scenarios, scripture study, or trials.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={xpTimeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
              <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--popover-foreground)", fontSize: 12 }} />
              <Line type="monotone" dataKey="cumulative" stroke="var(--hunter)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-3"><BarChart3 className="h-4 w-4" style={{ color: "var(--hunter)" }} /> XP by Module</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={moduleActivity}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="module" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
            <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--popover-foreground)", fontSize: 12 }} />
            <Bar dataKey="xp" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-4"><Award className="h-4 w-4" style={{ color: "var(--hunter)" }} /> Module Mastery Progress</h2>
        <div className="space-y-4">
          <ProgressRow label="Calisthenics Skills Mastered" current={calMastered} total={SKILL_CATALOG.length} accent="var(--calisthenics)" />
          <ProgressRow label="Mastery Board Objectives" current={masteryObjs} total={MASTERY_BOARD.length} accent="var(--calisthenics)" />
          <ProgressRow label="Mastery Forge Pillars Demonstrated" current={pillarsDemo} total={PILLARS.length} accent="var(--mastery-forge)" />
          <ProgressRow label="Crucible Scenarios Completed" current={crucible} total={10} accent="var(--mastery-forge)" />
          <ProgressRow label="Gibborim Dimensions Active" current={dimActive} total={DIMENSIONS.length} accent="var(--gibborim)" />
          <ProgressRow label="Scripture Studies Completed" current={scripture} total={7} accent="var(--gibborim)" />
          <ProgressRow label="Mighty Trials Verified" current={trialsVer} total={7} accent="var(--gibborim)" />
          <ProgressRow label="Journal Entries" current={journalCount} total={50} accent="var(--mastery-forge)" />
          <ProgressRow label="Commitments Completed" current={commitmentsCompleted} total={50} accent="var(--gibborim)" />
        </div>
      </Card>
    </div>
  );
}

function Tile({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (<Card className="p-3 flex flex-col items-center text-center"><span className="text-2xl font-semibold font-mono-tight" style={{ color: accent }}>{value}</span><span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span></Card>);
}

function ProgressRow({ label, current, total, accent }: { label: string; current: number; total: number; accent: string }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (<div><div className="flex items-center justify-between text-xs mb-1"><span className="text-foreground/90">{label}</span><span className="text-muted-foreground font-mono-tight">{current}/{total} · {pct}%</span></div><Progress value={pct} className="h-1.5" /></div>);
}
