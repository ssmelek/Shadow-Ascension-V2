"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useHunterStore } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { DISCIPLINE_META } from "@/lib/types";
import { generateDailyDirective } from "@/data/daily-directive";
import { AttributePanel } from "@/components/shared/attribute-panel";
import { ProgressRing } from "@/components/shared/progress-ring";
import { AIRecommendations } from "./ai-recommendations";
import { CoachPanel } from "@/components/shared/coach-panel";
import { ArrowUpRight, Flame, Crown, Crosshair, ScrollText, Shield, Eye, Heart, Footprints, Sparkles, BarChart3, Trophy } from "lucide-react";

const ARCHETYPE_ICON = {
  hunter: Crosshair,
  strategist: Eye,
  mighty: Shield,
  immortal: Heart,
  unrelenting: Footprints,
} as const;

export function HunterCommandCenter() {
  const state = useHunterStore();
  const setView = useNav((s) => s.setView);

  const directive = useMemo(() => generateDailyDirective(state), [state]);

  const calNodes = useMemo(() => Object.values(state.progression).filter((p) => p.capabilityId.startsWith("skill_")), [state.progression]);
  const masteredCal = calNodes.filter((p) => p.status === "mastered").length;
  const inProgressCal = calNodes.filter((p) => p.status === "in_progress").length;
  const submittedCal = calNodes.filter((p) => p.status === "submitted").length;

  const mfNodes = Object.values(state.progression).filter((p) => p.capabilityId.startsWith("pillar_node_"));
  const studiedPillars = mfNodes.filter((p) => p.status === "in_progress" || p.status === "verified" || p.status === "mastered").length;
  const scenariosCompleted = state.scenarioAttempts.length;

  const gibNodes = Object.values(state.progression).filter((p) => p.capabilityId.startsWith("dim_node_"));
  const activeDimensions = gibNodes.filter((p) => p.status === "in_progress" || p.status === "verified" || p.status === "mastered").length;
  const trialsCompleted = state.trialAttempts.filter((t) => t.status === "verified").length;
  const scriptureStudied = Object.values(state.scriptureProgress).filter((s) => s.completedAt).length;

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Shadow Ascension · Hunter System</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              {state.hunterName}
              <span className="ml-3 text-sm font-normal text-muted-foreground"> · {state.rank}</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl">Three flagship systems develop one capable person: the body that can, the mind that governs, and the character that bears the weight.</p>
          </div>
          <div className="flex items-center gap-4">
            <ProgressRing value={Math.min(100, state.totalXp / 50)} size={84} stroke={6} label={String(state.totalXp)} sublabel="XP" color="var(--hunter)" />
          </div>
        </div>
      </Card>

      <section>
        <header className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2"><Sparkles className="h-4 w-4" style={{ color: "var(--hunter)" }} /> Daily Directive</h2>
            <p className="text-xs text-muted-foreground">Five archetypes. One directive. Principles, not five compulsory tasks.</p>
          </div>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {directive.map((d) => {
            const Icon = ARCHETYPE_ICON[d.archetype];
            return (
              <Card key={d.archetype} className="p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><Icon className="h-4 w-4" style={{ color: "var(--hunter)" }} /><span className="text-xs font-semibold tracking-wide uppercase">{d.title}</span></div>
                </div>
                <p className="text-[11px] text-muted-foreground italic">{d.principle}</p>
                <p className="text-xs leading-relaxed">{d.directive}</p>
                {d.linkedDiscipline && (
                  <Button size="sm" variant="ghost" className="mt-auto justify-start px-0 text-[11px] text-muted-foreground hover:text-foreground" onClick={() => {
                    const target = d.linkedDiscipline === "calisthenics" ? "calisthenics" : d.linkedDiscipline === "mastery_forge" ? "mastery_forge" : "gibborim";
                    setView(target);
                  }}>
                    Open module <ArrowUpRight className="h-3 w-3" />
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Three Flagship Experiences</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <ModuleCard disciplineId="calisthenics" onClick={() => setView("calisthenics")} stats={[{ label: "Skills Mastered", value: masteredCal }, { label: "In Training", value: inProgressCal }, { label: "Submitted", value: submittedCal }]} />
          <ModuleCard disciplineId="mastery_forge" onClick={() => setView("mastery_forge")} stats={[{ label: "Pillars Studied", value: studiedPillars }, { label: "Scenarios", value: scenariosCompleted }, { label: "Journal Entries", value: state.journal.length }]} />
          <ModuleCard disciplineId="gibborim" onClick={() => setView("gibborim")} stats={[{ label: "Dimensions Active", value: activeDimensions }, { label: "Trials Completed", value: trialsCompleted }, { label: "Scripture Studies", value: scriptureStudied }]} />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Hunter System</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SystemTile label="Rank Assessment" description={`Current: ${state.rank}`} icon={Crown} onClick={() => setView("hunter_rank")} />
          <SystemTile label="Achievements" description={`${state.unlockedAchievements.length} unlocked`} icon={Trophy} onClick={() => setView("hunter_achievements")} />
          <SystemTile label="Analytics" description={`${state.totalXp} XP · ${state.sessions.length} sessions`} icon={BarChart3} onClick={() => setView("hunter_analytics")} />
          <SystemTile label="Chronicle" description={`${state.chronicleEntries.length} entries`} icon={ScrollText} onClick={() => setView("hunter_chronicle")} />
        </div>
      </section>

      <section><AIRecommendations /></section>

      <section>
        <CoachPanel
          endpoint="/api/coach/physical-intelligence"
          title="Hunter Physical Intelligence Engine"
          description="Coordinates Weight Training, Athletic Mastery, Structural Fortress and Calisthenics to prevent excessive workload stacking."
          accent="var(--hunter)"
          safetyNote="HPIE explains why it recommends something. It does not prematurely advance skills, it builds prerequisites first."
        />
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Hunter Attributes</h2>
        <AttributePanel attributes={state.attributes} />
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Recent Activity</h2>
        <Card className="p-4">
          {state.sessions.length === 0 && state.scenarioAttempts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sessions or decisions recorded yet. Start by entering a flagship module and marking a capability In Training.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {state.sessions.slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0">
                  <span className="truncate"><span className="text-muted-foreground text-xs">{new Date(s.startedAt).toLocaleDateString()}</span>{" "}· {s.activityType}</span>
                  <span className="text-xs font-medium" style={{ color: "var(--hunter)" }}>+{s.xpAwarded} XP</span>
                </li>
              ))}
              {state.scenarioAttempts.slice(0, 3).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0">
                  <span className="truncate"><span className="text-muted-foreground text-xs">{new Date(s.completedAt).toLocaleDateString()}</span>{" "}· Crucible decision (Option {s.selectedOptionId})</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}

function ModuleCard({ disciplineId, onClick, stats }: { disciplineId: keyof typeof DISCIPLINE_META; onClick: () => void; stats: { label: string; value: number }[] }) {
  const meta = DISCIPLINE_META[disciplineId];
  const Icon = disciplineId === "calisthenics" ? Flame : disciplineId === "mastery_forge" ? ScrollText : Crown;
  const accentVar = disciplineId === "calisthenics" ? "var(--calisthenics)" : disciplineId === "mastery_forge" ? "var(--mastery-forge)" : "var(--gibborim)";
  return (
    <Card onClick={onClick} className="group relative overflow-hidden p-5 cursor-pointer transition-all hover:scale-[1.01]" style={{ ["--accent" as never]: accentVar }}>
      <div className="absolute inset-0 opacity-30 group-hover:opacity-60 transition-opacity" style={{ background: `linear-gradient(160deg, color-mix(in oklch, ${accentVar} 14%, transparent), transparent 70%)` }} />
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, ${accentVar} 18%, transparent)`, color: accentVar }}><Icon className="h-4 w-4" /></div>
          <div>
            <h3 className="text-sm font-semibold">{meta.label}</h3>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{disciplineId === "calisthenics" ? "Capability Engine" : disciplineId === "mastery_forge" ? "Self-Governance Engine" : "Character & Capacity Engine"}</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground italic">{meta.tagline}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground/90 line-clamp-3">{meta.description}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-md border border-border bg-card/40 p-2 text-center"><div className="text-base font-semibold font-mono-tight">{s.value}</div><div className="text-[9px] uppercase tracking-wider text-muted-foreground">{s.label}</div></div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground transition-colors">Enter module <ArrowUpRight className="h-3 w-3" /></div>
      </div>
    </Card>
  );
}

function SystemTile({ label, description, icon, onClick }: { label: string; description: string; icon: typeof Crown; onClick: () => void }) {
  const Icon = icon;
  return (
    <Card onClick={onClick} className="group p-4 cursor-pointer transition-all hover:scale-[1.01] border-border">
      <div className="flex items-start gap-3">
        <div className="grid h-8 w-8 place-items-center rounded-md shrink-0" style={{ backgroundColor: `color-mix(in oklch, var(--hunter) 18%, transparent)`, color: "var(--hunter)" }}><Icon className="h-4 w-4" /></div>
        <div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{label}</h3><p className="text-[11px] text-muted-foreground mt-0.5 truncate">{description}</p></div>
        <ArrowUpRight className="h-3 w-3 text-muted-foreground group-hover:text-foreground shrink-0" />
      </div>
    </Card>
  );
}
