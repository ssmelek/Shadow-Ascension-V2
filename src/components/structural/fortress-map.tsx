"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { STRUCTURAL_DOMAINS, STRUCTURAL_DOMAINS_BY_ID } from "@/data/structural/domains";
import { STRUCTURAL_PROTOCOLS } from "@/data/structural/protocols";
import { ArrowLeft, ChevronRight } from "lucide-react";

export function FortressMap() {
  const setView = useNav((s) => s.setView);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("structural")}><ArrowLeft className="h-3 w-3" /> Structural Fortress</Button>

      <Card className="p-5">
        <h1 className="text-lg font-semibold">Fortress Map</h1>
        <p className="text-xs text-muted-foreground mt-1">The six structural domains and the protocols that support them. Tap any domain for the protocol library.</p>
      </Card>

      <div className="space-y-3">
        {STRUCTURAL_DOMAINS.map((d) => {
          const domainProtocols = STRUCTURAL_PROTOCOLS.filter((p) => p.domainId === d.id);
          return (
            <Card key={d.id} className="p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-md font-mono-tight shrink-0" style={{ backgroundColor: `color-mix(in oklch, var(--calisthenics) 18%, transparent)`, color: "var(--calisthenics)" }}>{String(d.number).padStart(2, "0")}</div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold">{d.title}</h2>
                  <p className="text-xs text-muted-foreground italic mt-0.5">{d.objective}</p>

                  <div className="mt-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Develop</p>
                    <ul className="mt-1 space-y-1 text-xs">
                      {d.develop.slice(0, 4).map((dev, i) => (
                        <li key={i} className="text-muted-foreground">- {dev}</li>
                      ))}
                    </ul>
                  </div>

                  <Separator className="my-3" />

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Skill Integration</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {d.skillIntegration.map((s) => (
                        <span key={s} className="text-[10px] px-2 py-0.5 rounded border border-border text-muted-foreground">{s}</span>
                      ))}
                    </div>
                  </div>

                  {domainProtocols.length > 0 && (
                    <>
                      <Separator className="my-3" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Protocols ({domainProtocols.length})</p>
                        <ul className="space-y-1.5">
                          {domainProtocols.map((p) => (
                            <li key={p.id}>
                              <button onClick={() => setView("structural_protocol", p.id)} className="w-full text-left flex items-center justify-between gap-2 rounded-md border border-border p-2 hover:bg-accent/30">
                                <div className="min-w-0"><p className="text-sm font-medium truncate">{p.title}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">{p.type.replace(/_/g, " ")} · {p.duration}</p></div>
                                <ChevronRight className="h-3 w-3 text-muted-foreground" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function StructuralDomainDetail({ domainId }: { domainId: string }) {
  const setView = useNav((s) => s.setView);
  const domain = STRUCTURAL_DOMAINS_BY_ID[domainId];
  if (!domain) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Domain not found.</p>
        <Button variant="ghost" size="sm" onClick={() => setView("structural_map")} className="mt-3"><ArrowLeft className="h-3 w-3" /> Fortress Map</Button>
      </div>
    );
  }
  const protocols = STRUCTURAL_PROTOCOLS.filter((p) => p.domainId === domainId);
  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("structural_map")}><ArrowLeft className="h-3 w-3" /> Fortress Map</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--calisthenics) 14%, transparent), transparent 70%)` }} />
        <div className="relative">
          <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Domain {String(domain.number).padStart(2, "0")}</p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">{domain.title}</h1>
          <p className="text-sm text-muted-foreground italic mt-1">{domain.objective}</p>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Develop</h2>
          <ul className="space-y-1.5 text-sm">
            {domain.develop.map((d, i) => (
              <li key={i} className="flex items-start gap-2 text-muted-foreground"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" />{d}</li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Skill Integration</h2>
          <div className="flex flex-wrap gap-1.5">
            {domain.skillIntegration.map((s) => (
              <span key={s} className="text-xs px-2 py-1 rounded border border-border">{s}</span>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Protocol Library</h2>
        {domain.protocolLibrary.length === 0 ? (
          <p className="text-xs text-muted-foreground">No protocols yet for this domain.</p>
        ) : (
          <ul className="space-y-2">
            {domain.protocolLibrary.map((p) => (
              <li key={p.name} className="rounded-md border border-border bg-card/40 p-2"><p className="text-sm font-medium">{p.name}</p><p className="text-xs text-muted-foreground mt-0.5">{p.description}</p></li>
            ))}
          </ul>
        )}
      </Card>

      {protocols.length > 0 && (
        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Active Protocols</h2>
          <ul className="space-y-2">
            {protocols.map((p) => (
              <li key={p.id}>
                <button onClick={() => setView("structural_protocol", p.id)} className="w-full text-left flex items-center justify-between gap-2 rounded-md border border-border p-3 hover:bg-accent/30">
                  <div className="min-w-0"><p className="text-sm font-medium">{p.title}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">{p.type.replace(/_/g, " ")} · {p.duration}</p></div>
                  <ChevronRight className="h-3 w-3 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
