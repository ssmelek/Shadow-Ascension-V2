"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { STRUCTURAL_DOMAINS } from "@/data/structural/domains";
import { ArrowLeft, Activity, Heart } from "lucide-react";

export function StructuralAnalytics() {
  const setView = useNav((s) => s.setView);
  const structuralSessions = useHunterStore((s) => s.structuralSessions);

  const sessionsByDomain = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of structuralSessions) {
      counts[s.domainId] = (counts[s.domainId] ?? 0) + 1;
    }
    return STRUCTURAL_DOMAINS.map((d) => ({ domain: d.title, sessions: counts[d.id] ?? 0 }));
  }, [structuralSessions]);

  const avgComfort = useMemo(() => {
    if (structuralSessions.length === 0) return null;
    const allComfort = structuralSessions.flatMap((s) => [s.comfort.beforeSession, s.comfort.duringExercise, s.comfort.afterExercise]);
    const sum = allComfort.reduce((a, b) => a + b, 0);
    return (sum / allComfort.length).toFixed(2);
  }, [structuralSessions]);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("structural")}><ArrowLeft className="h-3 w-3" /> Structural Fortress</Button>

      <Card className="p-5">
        <div className="flex items-center gap-2"><Activity className="h-5 w-5" style={{ color: "var(--calisthenics)" }} /><div><p className="text-[10px] uppercase tracking-mega text-muted-foreground">Structural Analytics</p><h1 className="text-xl font-semibold tracking-tight">Exposure & Tolerance</h1></div></div>
        <p className="mt-2 text-xs text-muted-foreground">Track meaningful inputs: weekly loading sessions, exercise-specific loading, total sets, comfort, response. Avoid inventing a medical "tendon health percentage" or presenting comfort ratings as diagnostic.</p>
      </Card>

      {structuralSessions.length === 0 ? (
        <Card className="p-8 text-center"><Activity className="h-8 w-8 mx-auto text-muted-foreground mb-3" /><p className="text-sm text-muted-foreground">No structural sessions logged. Complete a protocol session to populate analytics.</p></Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard label="Sessions" value={structuralSessions.length} accent="var(--calisthenics)" />
            <StatCard label="Domains Trained" value={new Set(structuralSessions.map((s) => s.domainId)).size} accent="var(--state-verified)" />
            <StatCard label="Avg Comfort" value={`${avgComfort}/10`} accent="var(--state-mastered)" />
          </div>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Exposure by Domain</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={sessionsByDomain}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="domain" tick={{ fill: "var(--muted-foreground)", fontSize: 9 }} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--popover-foreground)", fontSize: 12 }} />
                <Bar dataKey="sessions" fill="var(--calisthenics)" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2"><Heart className="h-3.5 w-3.5" style={{ color: "var(--calisthenics)" }} /> Comfort Response (recent sessions)</h2>
            <ul className="space-y-2 text-sm">
              {structuralSessions.slice(0, 8).map((s) => {
                const peak = Math.max(s.comfort.beforeSession, s.comfort.duringExercise, s.comfort.afterExercise);
                const isHigh = peak >= 5;
                return (
                  <li key={s.id} className="flex items-center justify-between gap-2 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                    <div className="min-w-0"><p className="text-foreground/90 truncate">{s.sessionName}</p><p className="text-[10px] text-muted-foreground">{new Date(s.startedAt).toLocaleDateString()} · before {s.comfort.beforeSession} · during {s.comfort.duringExercise} · after {s.comfort.afterExercise}</p></div>
                    <span className="text-xs font-mono-tight shrink-0" style={{ color: isHigh ? "var(--destructive)" : "var(--state-mastered)" }}>peak {peak}/10</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[10px] text-muted-foreground">High comfort ratings (>= 5/10) across multiple sessions are a signal to reduce load and consider professional evaluation. Do not self-diagnose.</p>
          </Card>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number | string; accent: string }) {
  return (
    <Card className="p-3 flex flex-col items-center text-center"><span className="text-xl font-semibold font-mono-tight" style={{ color: accent }}>{value}</span><span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span></Card>
  );
}
