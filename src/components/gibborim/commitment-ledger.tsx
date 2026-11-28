"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { VIRTUE_DEFAULTS } from "@/data/gibborim/trials";
import { ArrowLeft, Heart, Plus } from "lucide-react";
import { toast } from "sonner";

export function CommitmentLedger() {
  const setView = useNav((s) => s.setView);
  const commitments = useHunterStore((s) => s.commitments);
  const addCommitment = useHunterStore((s) => s.addCommitment);
  const updateCommitment = useHunterStore((s) => s.updateCommitment);
  const awardXp = useHunterStore((s) => s.awardXp);

  const today = new Date().toISOString().slice(0, 10);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  function add(virtueId: string) {
    const virtue = VIRTUE_DEFAULTS.find((v) => v.id === virtueId)!;
    const text = drafts[virtueId]?.trim() || virtue.defaultCommitment;
    addCommitment({ date: today, virtueId, text, status: "active" });
    awardXp(10, `Commitment: ${virtue.title}`, "gibborim");
    toast.success(`${virtue.title} commitment added. +10 XP.`);
    setDrafts((prev) => ({ ...prev, [virtueId]: "" }));
  }

  function markComplete(id: string, virtueTitle: string) {
    updateCommitment(id, { status: "completed", reflection: "Completed today." });
    awardXp(20, `Completed commitment: ${virtueTitle}`, "gibborim", { attr: "WIL", delta: 1, source: `Completed virtue commitment: ${virtueTitle}` });
    toast.success(`${virtueTitle} completed. +20 XP, WIL +1.`);
  }

  function adjust(id: string) { updateCommitment(id, { status: "adjusted" }); toast.success("Commitment adjusted. No penalty, review and recommit."); }
  function defer(id: string) { updateCommitment(id, { status: "deferred" }); toast.success("Commitment deferred. Revisit tomorrow."); }

  const todays = commitments.filter((c) => c.date === today);
  const todaysByVirtue = (virtueId: string) => todays.filter((c) => c.virtueId === virtueId);

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("gibborim")}><ArrowLeft className="h-3 w-3" /> Gibborim Overview</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--gibborim) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in oklch, var(--gibborim) 18%, transparent)`, color: "var(--gibborim)" }}><Heart className="h-5 w-5" /></div>
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Virtue Commitment Ledger · {today}</p>
            <h1 className="text-xl font-semibold">Today's Commitments</h1>
          </div>
        </div>
      </Card>

      <Card className="p-3"><p className="text-[11px] text-muted-foreground">No punitive streak mechanics. Missed commitments trigger review and adjustment, not guilt. Customise each commitment to your context.</p></Card>

      <div className="grid gap-3 md:grid-cols-2">
        {VIRTUE_DEFAULTS.map((v) => {
          const mine = todaysByVirtue(v.id);
          return (
            <Card key={v.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{v.title}</h3>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{mine.length} today</span>
              </div>
              <Textarea value={drafts[v.id] ?? ""} onChange={(e) => setDrafts((prev) => ({ ...prev, [v.id]: e.target.value }))} placeholder={v.defaultCommitment} className="min-h-[60px] text-xs" />
              <div className="flex justify-end"><Button size="sm" onClick={() => add(v.id)}><Plus className="h-3 w-3" /> Add Commitment</Button></div>
              {mine.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {mine.map((c) => (
                    <li key={c.id} className="rounded-md border border-border bg-card/40 p-2 text-xs">
                      <p className={c.status === "completed" ? "line-through text-muted-foreground" : ""}>{c.text}</p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{c.status}</span>
                        {c.status === "active" && (
                          <div className="ml-auto flex gap-1">
                            <Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => markComplete(c.id, v.title)}>Complete</Button>
                            <Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => adjust(c.id)}>Adjust</Button>
                            <Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => defer(c.id)}>Defer</Button>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>

      <section>
        <h2 className="text-sm font-semibold mb-2">History</h2>
        {commitments.length === 0 ? (
          <Card className="p-5 text-center text-xs text-muted-foreground">No commitments recorded yet.</Card>
        ) : (
          <Card className="p-3">
            <ul className="space-y-1.5 text-xs max-h-96 overflow-y-auto thin-scroll">
              {commitments.slice(0, 50).map((c) => {
                const virtue = VIRTUE_DEFAULTS.find((v) => v.id === c.virtueId);
                return (
                  <li key={c.id} className="flex items-center justify-between gap-2 border-b border-border/50 pb-1 last:border-0">
                    <div className="min-w-0">
                      <span className="text-muted-foreground">{c.date}</span>{" "}
                      <span className="font-medium">{virtue?.title}</span>{" "}
                      <span className="text-muted-foreground truncate">- {c.text}</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider shrink-0" style={{ color: c.status === "completed" ? "var(--state-mastered)" : c.status === "active" ? "var(--state-available)" : "var(--muted-foreground)" }}>{c.status}</span>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </section>
    </div>
  );
}
