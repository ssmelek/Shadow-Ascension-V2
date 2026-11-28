"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNav } from "@/lib/nav";
import { MIGHTY_MEN, MIGHTY_MEN_BY_ID } from "@/data/gibborim/mighty-men";
import { SCRIPTURE_BY_ID } from "@/data/gibborim/scripture";
import { ArrowLeft, Crown, Users } from "lucide-react";

export function MightyMenArchive({ profileId }: { profileId?: string }) {
  const setView = useNav((s) => s.setView);
  const [activeId, setActiveId] = useState<string>(profileId ?? MIGHTY_MEN[0].id);
  const profile = MIGHTY_MEN_BY_ID[activeId];

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("gibborim")}><ArrowLeft className="h-3 w-3" /> Gibborim Overview</Button>

      <Card className="p-3">
        <div className="flex items-center gap-2 overflow-x-auto thin-scroll pb-1">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0 px-1">Profile:</span>
          {MIGHTY_MEN.map((m) => (
            <Button key={m.id} size="sm" variant={m.id === activeId ? "secondary" : "ghost"} className="shrink-0 text-xs" onClick={() => setActiveId(m.id)}>{m.name}</Button>
          ))}
        </div>
      </Card>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--gibborim) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-start gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--gibborim) 18%, transparent)`, color: "var(--gibborim)" }}><Crown className="h-6 w-6" /></div>
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Mighty Men Archive</p>
            <h1 className="text-2xl font-semibold tracking-tight">{profile.name}</h1>
            <p className="text-xs text-muted-foreground mt-1">{profile.references}</p>
            <p className="text-sm text-muted-foreground/90 italic mt-2">{profile.role}</p>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Context</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">{profile.context}</p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Recorded Accomplishments</h2>
          <ul className="space-y-2 text-sm">
            {profile.accomplishments.map((a, i) => (
              <li key={i} className="flex items-start gap-2"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" /><span className="text-muted-foreground">{a}</span></li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Character Qualities</h2>
          <ul className="space-y-2 text-sm">
            {profile.qualities.map((q, i) => (
              <li key={i} className="flex items-start gap-2"><span className="mt-1 inline-block h-1 w-1 rounded-full bg-muted-foreground shrink-0" /><span className="text-muted-foreground">{q}</span></li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Demonstrated Capability</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">{profile.capability}</p>
      </Card>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Lessons</h2>
        <ul className="space-y-2 text-sm">
          {profile.lessons.map((l, i) => (
            <li key={i} className="rounded-md border border-border bg-card/40 p-2 text-xs">{l}</li>
          ))}
        </ul>
      </Card>

      <Card className="p-5">
        <h2 className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Reflection</h2>
        <ul className="space-y-2 text-sm">
          {profile.reflection.map((r, i) => (
            <li key={i} className="text-muted-foreground">- {r}</li>
          ))}
        </ul>
      </Card>

      {profile.relatedStudies.length > 0 && (
        <Card className="p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Related Studies</p>
          <div className="flex flex-wrap gap-2">
            {profile.relatedStudies.map((id) => {
              const s = SCRIPTURE_BY_ID[id];
              if (!s) return null;
              return <Button key={id} size="sm" variant="outline" onClick={() => setView("gibborim_scripture", id)}>{s.reference}</Button>;
            })}
          </div>
        </Card>
      )}

      <Card className="p-3">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <Users className="h-3 w-3" />
          This is a biblical character-development library, not a glorification of violence.
        </div>
      </Card>
    </div>
  );
}
