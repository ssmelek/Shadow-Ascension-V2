"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { ATHLETIC_DOMAINS } from "@/data/athletic/domains";
import { ATHLETIC_SKILLS_BY_DOMAIN } from "@/data/athletic/skills";
import { ArrowLeft, BarChart3 } from "lucide-react";

export function AthleticAnalytics() {
  const setView = useNav((s) => s.setView);
  const athleticSessions = useHunterStore((s) => s.athleticSessions);
  const athleticProgress = useHunterStore((s) => s.athleticProgress);

  const sessionsByDomain = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of athleticSessions) {
      counts[s.focus] = (counts[s.focus] ?? 0) + 1;
    }
    return ATHLETIC_DOMAINS.map((d) => ({ domain: d.title, sessions: counts[d.id] ?? 0 }));
  }, [athleticSessions]);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("athletic")}><ArrowLeft className="h-3 w-3" /> Athletic Mastery</Button>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" style={{ color: "var(--calisthenics)" }} />
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Athletic Analytics</p>
            <h1 className="text-xl font-semibold tracking-tight">Performance & Trends</h1>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">The system must not claim a user has become faster simply because one test produced a better result. Data must include conditions, repeatability and measurement uncertainty.</p>
      </Card>

      {athleticSessions.length === 0 ? (
        <Card className="p-8 text-center">
          <BarChart3 className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">No athletic sessions logged. Build a session to populate analytics.</p>
        </Card>
      ) : (
        <>
          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Sessions by Domain</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={sessionsByDomain}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="domain" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--popover-foreground)", fontSize: 12 }} />
                <Bar dataKey="sessions" fill="var(--calisthenics)" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Skill Mastery Progress by Domain</h2>
            <div className="space-y-3">
              {ATHLETIC_DOMAINS.map((d) => {
                const skills = ATHLETIC_SKILLS_BY_DOMAIN[d.id] ?? [];
                const mastered = skills.filter((s) => athleticProgress[s.id]?.status === "mastered").length;
                const pct = skills.length > 0 ? Math.round((mastered / skills.length) * 100) : 0;
                return (
                  <div key={d.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span>{d.title}</span>
                      <span className="text-muted-foreground font-mono-tight">{mastered}/{skills.length} · {pct}%</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Recent Sessions</h2>
            <ul className="space-y-2 text-sm">
              {athleticSessions.slice(0, 8).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-foreground/90 truncate">{s.sessionName}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(s.startedAt).toLocaleDateString()} · {s.focusLabel}</p>
                  </div>
                  <span className="text-xs font-mono-tight text-muted-foreground shrink-0">+{s.xpAwarded} XP</span>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}
