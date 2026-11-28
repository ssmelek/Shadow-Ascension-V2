"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { STRUCTURAL_DOMAINS } from "@/data/structural/domains";
import { STRUCTURAL_PROTOCOLS, STRUCTURAL_PROTOCOLS_BY_TYPE, PROTOCOL_TYPE_LABELS } from "@/data/structural/protocols";
import { ProgressRing } from "@/components/shared/progress-ring";
import { CoachPanel } from "@/components/shared/coach-panel";
import { Shield, ChevronRight, Play, Activity, BookOpen, FlaskConical } from "lucide-react";

const NAV = [
  { id: "overview", label: "Overview", icon: Shield, view: "structural" },
  { id: "map", label: "Fortress Map", icon: BookOpen, view: "structural_map" },
  { id: "protocols", label: "Protocols", icon: FlaskConical, view: "structural_protocols" },
  { id: "analytics", label: "Analytics", icon: Activity, view: "structural_analytics" },
] as const;

export function StructuralOverview() {
  const setView = useNav((s) => s.setView);
  const structuralSessions = useHunterStore((s) => s.structuralSessions);

  const sessionsCount = structuralSessions.length;
  const domainsTrained = new Set(structuralSessions.map((s) => s.domainId)).size;

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="relative grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Structural Fortress · Structural Engine</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Reinforce the foundation.</h1>
            <p className="text-sm" style={{ color: "var(--calisthenics)" }}>Tendons. Joints. Stability. Structural Resilience.</p>
            <p className="mt-3 text-xs text-muted-foreground max-w-xl">The fortress is not built by forcing the body. It is built by progressively strengthening the structures that support capability. Performance depends on more than muscle.</p>
            <p className="mt-2 text-xs italic text-amber-400/80 border-l-2 border-amber-500/40 pl-3">Safety-first. This module is not a medical diagnosis or a substitute for professional rehabilitation.</p>
          </div>
          <ProgressRing value={Math.min(100, domainsTrained * 16.7)} size={84} stroke={6} label={`${domainsTrained}`} sublabel="Domains" color="var(--calisthenics)" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Structural Domains" value={STRUCTURAL_DOMAINS.length} accent="var(--calisthenics)" />
        <Stat label="Sessions Recorded" value={sessionsCount} accent="var(--calisthenics)" />
        <Stat label="Domains Trained" value={domainsTrained} accent="var(--state-verified)" />
        <Stat label="Protocols" value={STRUCTURAL_PROTOCOLS.length} accent="var(--calisthenics)" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {NAV.map((n) => {
          const Icon = n.icon;
          return (
            <Card key={n.id} onClick={() => setView(n.view)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--calisthenics) 18%, transparent)`, color: "var(--calisthenics)" }}><Icon className="h-4 w-4" /></div>
                <p className="text-sm font-semibold">{n.label}</p>
                <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
              </div>
            </Card>
          );
        })}
      </div>

      <section>
        <header className="mb-3">
          <h2 className="text-lg font-semibold">The Six Structural Domains</h2>
          <p className="text-xs text-muted-foreground">Shoulder & Scapular, Elbow & Wrist, Achilles & Calf, Knee & Patellar, Hip & Core, Grip & Forearm</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STRUCTURAL_DOMAINS.map((d) => (
            <Card key={d.id} onClick={() => setView("structural_domain", d.id)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <div className="flex items-start justify-between gap-2"><div className="text-xs font-mono-tight text-muted-foreground">{String(d.number).padStart(2, "0")}</div></div>
              <h3 className="text-sm font-semibold mt-1">{d.title}</h3>
              <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{d.objective}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {d.skillIntegration.slice(0, 3).map((s) => (
                  <Badge key={s} variant="outline" className="text-[9px]">{s}</Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <CoachPanel
        endpoint="/api/coach/structural"
        title="Structural Coach"
        description="Reviews training volume, skill prerequisites, athletic demands, structural exposure, comfort logs and recovery."
        accent="var(--calisthenics)"
        safetyNote="Does NOT diagnose tendon, ligament, joint or medical conditions. Persistent, worsening, or significant pain (comfort >= 5/10) -> seek professional evaluation, not AI-generated rehab."
      />

      <section>
        <header className="mb-3">
          <h2 className="text-lg font-semibold">Protocol Engine</h2>
          <p className="text-xs text-muted-foreground">Four protocol types. The user chooses a domain or lets the system recommend based on training needs.</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(STRUCTURAL_PROTOCOLS_BY_TYPE).map(([type, protocols]) => (
            <Card key={type} onClick={() => setView("structural_protocols", type)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <h3 className="text-sm font-semibold">{PROTOCOL_TYPE_LABELS[type]}</h3>
              <p className="mt-1 text-[11px] text-muted-foreground">{protocols.length} protocol{protocols.length > 1 ? "s" : ""}</p>
              <p className="mt-2 text-xs text-muted-foreground/80 line-clamp-2">
                {type === "preparation" && "Before a session. Prepare relevant structures for demands."}
                {type === "capacity" && "Dedicated structural training session. Develop tissue capacity and progress loading."}
                {type === "recovery" && "Low-intensity movement, gentle ROM, recovery-oriented. Not a substitute for treatment."}
                {type === "skill_preparation" && "Designed for a specific skill (muscle-up, handstand, pistol, sprint)."}
              </p>
            </Card>
          ))}
        </div>
      </section>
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
