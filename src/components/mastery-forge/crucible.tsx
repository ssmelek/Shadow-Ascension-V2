"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { SCENARIOS, SCENARIOS_BY_ID } from "@/data/mastery-forge/scenarios";
import { PILLARS_BY_ID } from "@/data/mastery-forge/pillars";
import { ArrowLeft, Compass, BookOpen, Eye, MessageSquare, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { ScenarioOption } from "@/data/mastery-forge/scenarios";

type Phase = "briefing" | "decision" | "analysis" | "reflection" | "complete";

export function TacticalCrucible({ scenarioId }: { scenarioId?: string }) {
  const setView = useNav((s) => s.setView);
  const recordScenarioAttempt = useHunterStore((s) => s.recordScenarioAttempt);
  const awardXp = useHunterStore((s) => s.awardXp);

  const [activeId, setActiveId] = useState<string>(scenarioId ?? SCENARIOS[0].id);
  const scenario = SCENARIOS_BY_ID[activeId];
  const pillar = PILLARS_BY_ID[scenario.pillarId];

  const [phase, setPhase] = useState<Phase>("briefing");
  const [selectedOption, setSelectedOption] = useState<ScenarioOption | null>(null);
  const [reasoning, setReasoning] = useState("");
  const [reflections, setReflections] = useState<Record<string, string>>({});

  function selectScenario(id: string) {
    setActiveId(id);
    setPhase("briefing");
    setSelectedOption(null);
    setReasoning("");
    setReflections({});
  }

  function chooseOption(opt: ScenarioOption) {
    setSelectedOption(opt);
    setPhase("analysis");
  }

  function completeReflection() {
    if (!selectedOption) return;
    recordScenarioAttempt({ scenarioId: scenario.id, selectedOptionId: selectedOption.id, reasoning, reflection: reflections });
    awardXp(40, `Completed crucible: ${scenario.title}`, "mastery_forge", { attr: "WIS", delta: 1, source: `Crucible decision: ${scenario.title}` });
    toast.success("Crucible decision recorded. +40 XP, WIS +1.");
    setPhase("complete");
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("mastery_forge")}><ArrowLeft className="h-3 w-3" /> Forge Overview</Button>

      <Card className="p-3">
        <div className="flex items-center gap-2 overflow-x-auto thin-scroll pb-1">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0 px-1">Scenario:</span>
          {SCENARIOS.map((s) => (
            <Button key={s.id} size="sm" variant={s.id === activeId ? "secondary" : "ghost"} className="shrink-0 text-xs" onClick={() => selectScenario(s.id)}>{s.title}</Button>
          ))}
        </div>
      </Card>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--mastery-forge) 14%, transparent), transparent 70%)` }} />
        <div className="relative">
          <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Tactical Crucible · {pillar.title} · {scenario.difficulty}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{scenario.title}</h1>
        </div>
      </Card>

      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider overflow-x-auto thin-scroll">
        {[
          { id: "briefing", label: "1. Briefing", icon: BookOpen },
          { id: "decision", label: "2. Decision", icon: Compass },
          { id: "analysis", label: "3. Analysis", icon: Eye },
          { id: "reflection", label: "4. Reflection", icon: MessageSquare },
          { id: "complete", label: "5. Field Application", icon: CheckCircle2 },
        ].map((p, i) => {
          const order = ["briefing", "decision", "analysis", "reflection", "complete"];
          const active = order.indexOf(phase) >= i;
          const Icon = p.icon;
          return (
            <div key={p.id} className={`flex items-center gap-1 shrink-0 px-2 py-1 rounded-md border ${active ? "border-foreground/30 text-foreground" : "border-border text-muted-foreground"}`}>
              <Icon className="h-3 w-3" />
              {p.label}
            </div>
          );
        })}
      </div>

      {phase === "briefing" && (
        <Card className="p-5">
          <h2 className="text-sm font-semibold mb-3">Situation</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{scenario.situation}</p>
          <div className="mt-4 flex justify-end">
            <Button size="sm" onClick={() => setPhase("decision")}>Choose Course of Action <ArrowRight className="h-3 w-3" /></Button>
          </div>
        </Card>
      )}

      {phase === "decision" && (
        <div className="space-y-3">
          <p className="text-sm font-medium">Choose your course of action.</p>
          {scenario.options.map((opt) => (
            <Card key={opt.id} onClick={() => chooseOption(opt)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <div className="flex items-start gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-md font-mono-tight shrink-0" style={{ backgroundColor: `color-mix(in oklch, var(--mastery-forge) 16%, transparent)`, color: "var(--mastery-forge)" }}>{opt.id}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">{opt.title}</h3><span className="text-[10px] text-muted-foreground">{opt.label}</span></div>
                  <p className="text-xs text-muted-foreground mt-1">{opt.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {phase === "analysis" && selectedOption && (
        <div className="space-y-4">
          <Card className="p-4">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Your selection</p>
            <p className="text-sm font-semibold mt-1">Option {selectedOption.id} · {selectedOption.title}</p>
            <p className="text-xs text-muted-foreground mt-1">{selectedOption.description}</p>
          </Card>
          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-3">Strategic Analysis</h2>
            <div className="space-y-3">
              {scenario.analysis.map((a) => {
                const opt = scenario.options.find((o) => o.id === a.optionId)!;
                const chosen = a.optionId === selectedOption.id;
                return (
                  <div key={a.optionId} className={`rounded-md border p-3 ${chosen ? "border-foreground/30 bg-card/60" : "border-border bg-card/30"}`}>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold">Option {a.optionId} · {opt.title}</p>
                      {chosen && <span className="text-[10px] text-foreground uppercase tracking-wider">Your choice</span>}
                    </div>
                    <ul className="mt-2 space-y-1">
                      {a.points.map((pt, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" />{pt}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="text-sm font-semibold mb-2">Explain Your Reasoning</h2>
            <p className="text-xs text-muted-foreground mb-3">What were you optimising for? What conviction or impulse drove the choice?</p>
            <Textarea value={reasoning} onChange={(e) => setReasoning(e.target.value)} placeholder="Write your reasoning before reflecting." className="min-h-[100px]" />
          </Card>
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setPhase("reflection")}>Continue to Reflection <ArrowRight className="h-3 w-3" /></Button>
          </div>
        </div>
      )}

      {phase === "reflection" && (
        <Card className="p-5">
          <h2 className="text-sm font-semibold mb-3">Reflection</h2>
          <div className="space-y-3">
            {scenario.reflection.map((q, i) => (
              <div key={i} className="space-y-1">
                <p className="text-xs text-muted-foreground">{q}</p>
                <Textarea value={reflections[q] ?? ""} onChange={(e) => setReflections((prev) => ({ ...prev, [q]: e.target.value }))} placeholder="Reflect..." className="min-h-[60px]" />
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button size="sm" onClick={completeReflection}>Record Decision <CheckCircle2 className="h-3 w-3" /></Button>
          </div>
        </Card>
      )}

      {phase === "complete" && (
        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /><h2 className="text-sm font-semibold">Decision Recorded</h2></div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Field Application</p>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{scenario.fieldApplication}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => selectScenario(scenario.id)}>Reset</Button>
            <Button size="sm" onClick={() => {
              const idx = SCENARIOS.findIndex((s) => s.id === activeId);
              const next = SCENARIOS[(idx + 1) % SCENARIOS.length];
              selectScenario(next.id);
            }}>Next Scenario <ArrowRight className="h-3 w-3" /></Button>
          </div>
        </Card>
      )}
    </div>
  );
}
