"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { STRUCTURAL_PROTOCOLS, STRUCTURAL_PROTOCOLS_BY_ID, PROTOCOL_TYPE_LABELS } from "@/data/structural/protocols";
import { STRUCTURAL_DOMAINS_BY_ID } from "@/data/structural/domains";
import { ArrowLeft, Play, AlertTriangle, ChevronRight } from "lucide-react";
import { StructuralLiveSession } from "./live-session";

export function ProtocolsList({ typeFilter }: { typeFilter?: string }) {
  const setView = useNav((s) => s.setView);
  const protocols = typeFilter ? STRUCTURAL_PROTOCOLS.filter((p) => p.type === typeFilter) : STRUCTURAL_PROTOCOLS;

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("structural")}><ArrowLeft className="h-3 w-3" /> Structural Fortress</Button>

      <Card className="p-4">
        <div className="flex items-center gap-2 overflow-x-auto thin-scroll pb-1">
          <Button size="sm" variant={!typeFilter ? "secondary" : "ghost"} className="shrink-0 text-xs" onClick={() => setView("structural_protocols")}>All</Button>
          {Object.keys(PROTOCOL_TYPE_LABELS).map((t) => (
            <Button key={t} size="sm" variant={typeFilter === t ? "secondary" : "ghost"} className="shrink-0 text-xs" onClick={() => setView("structural_protocols", t)}>{PROTOCOL_TYPE_LABELS[t]}</Button>
          ))}
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {protocols.map((p) => {
          const domain = STRUCTURAL_DOMAINS_BY_ID[p.domainId];
          return (
            <Card key={p.id} onClick={() => setView("structural_protocol", p.id)} className="p-4 cursor-pointer hover:scale-[1.01] transition-all">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Badge variant="outline" className="text-[9px] uppercase tracking-wider">{PROTOCOL_TYPE_LABELS[p.type]}</Badge>
                  <h3 className="text-sm font-semibold mt-1.5">{p.title}</h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{domain?.title} · {p.duration}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </div>
              <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{p.objective}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function ProtocolDetail({ protocolId }: { protocolId: string }) {
  const setView = useNav((s) => s.setView);
  const [live, setLive] = useState(false);
  const protocol = STRUCTURAL_PROTOCOLS_BY_ID[protocolId];
  if (!protocol) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Protocol not found.</p>
        <Button variant="ghost" size="sm" onClick={() => setView("structural_protocols")} className="mt-3"><ArrowLeft className="h-3 w-3" /> Protocols</Button>
      </div>
    );
  }
  const domain = STRUCTURAL_DOMAINS_BY_ID[protocol.domainId];

  if (live) {
    return <StructuralLiveSession protocolId={protocolId} onExit={() => setLive(false)} />;
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("structural_protocols")}><ArrowLeft className="h-3 w-3" /> Protocols</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--calisthenics) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <Badge variant="outline" className="text-[9px] uppercase tracking-wider">{PROTOCOL_TYPE_LABELS[protocol.type]}</Badge>
            <h1 className="text-2xl font-semibold tracking-tight mt-2">{protocol.title}</h1>
            <p className="text-xs text-muted-foreground mt-1">{domain?.title} · {protocol.duration}{protocol.targetSkill && ` · Target: ${protocol.targetSkill}`}</p>
            <p className="text-sm text-muted-foreground italic mt-3 max-w-2xl">{protocol.objective}</p>
          </div>
          <Button size="sm" onClick={() => setLive(true)}><Play className="h-3 w-3" /> Start Session</Button>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {protocol.blocks.map((b, i) => (
          <Card key={i} className="p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{b.title}</h3>
            <ul className="mt-2 space-y-1">
              {b.items.map((it, j) => (
                <li key={j} className="flex items-center justify-between text-sm"><span className="text-foreground/90">{it.name}</span><span className="text-xs text-muted-foreground">{it.prescription}</span></li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Progression Criteria</h2>
        <ul className="space-y-1.5 text-sm">
          {protocol.progressionCriteria.map((c, i) => (
            <li key={i} className="flex items-start gap-2 text-muted-foreground"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-emerald-400 shrink-0" />{c}</li>
          ))}
        </ul>
        <p className="mt-3 text-[10px] text-muted-foreground">The user should not be allowed to progress simply because they have completed a fixed number of days.</p>
      </Card>

      <Card className="p-5 border-amber-500/30 bg-amber-500/5">
        <h2 className="text-xs uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-2"><AlertTriangle className="h-3.5 w-3.5" /> Safety Notes</h2>
        <ul className="space-y-1.5 text-sm">
          {protocol.safetyNotes.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-amber-200/80"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-amber-400 shrink-0" />{s}</li>
          ))}
        </ul>
        <Separator className="my-3 bg-amber-500/20" />
        <p className="text-[10px] text-amber-200/60">Structural Fortress does not diagnose tendon, ligament, or joint conditions. Persistent, worsening, or significant pain should trigger appropriate professional evaluation, rather than AI-generated rehabilitation instructions.</p>
      </Card>
    </div>
  );
}
