"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { RANKS, computeRankEligibility, parseRankId, nextRankAbove, RANKS_BY_ID } from "@/data/ranks";
import type { RankId } from "@/lib/types";
import { ArrowLeft, Crown, CheckCircle2, Lock, Award, ChevronRight } from "lucide-react";
import { toast } from "sonner";

export function RankAssessmentView() {
  const setView = useNav((s) => s.setView);
  const state = useHunterStore();
  const recordRankAssessment = useHunterStore((s) => s.recordRankAssessment);
  const setRank = useHunterStore((s) => s.setRank);
  const awardXp = useHunterStore((s) => s.awardXp);
  const addChronicleEntry = useHunterStore((s) => s.addChronicleEntry);

  const currentRankId = parseRankId(state.rank);
  const nextRank = nextRankAbove(state.rank);
  const nextEligibility = nextRank ? computeRankEligibility(state, nextRank.id) : null;

  const [attempting, setAttempting] = useState<RankId | null>(null);
  const [evidenceSummary, setEvidenceSummary] = useState("");

  function startAttempt(rankId: RankId) { setAttempting(rankId); setEvidenceSummary(""); }

  function submitAttempt(outcome: "passed" | "failed") {
    if (!attempting) return;
    if (!evidenceSummary.trim()) { toast.error("Provide an evidence summary for this assessment."); return; }
    const rank = RANKS_BY_ID[attempting];
    recordRankAssessment({ rankId: attempting, outcome, evidenceSummary });
    if (outcome === "passed") {
      setRank(rank.title);
      awardXp(rank.rewardXp, `Passed rank assessment: ${rank.title}`, "calisthenics", { attr: "WIL", delta: 2, source: `Rank assessment passed: ${rank.title}` });
      addChronicleEntry({ type: "rank_changed", title: `Rank advanced to ${rank.title}`, body: rank.tagline });
      toast.success(`Rank advanced to ${rank.title}. +${rank.rewardXp} XP.`);
    } else {
      toast.message("Assessment recorded as failed. Review the gaps and re-attempt when ready.");
    }
    setAttempting(null);
    setEvidenceSummary("");
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("hunter")}><ArrowLeft className="h-3 w-3" /> Hunter Command</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--hunter) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-center gap-3">
          <Crown className="h-5 w-5" style={{ color: "var(--hunter)" }} />
          <div>
            <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Rank Assessment</p>
            <h1 className="text-xl font-semibold tracking-tight">Current: {state.rank}</h1>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <p className="text-xs text-muted-foreground">Rank is awarded via assessment, not granted automatically by hitting thresholds. Eligibility must be met across all three modules before an assessment can be attempted. Mastery is multidimensional, a hunter can be physically powerful without yet demonstrating leadership.</p>
      </Card>

      {nextRank && nextEligibility && (
        <Card className="p-5 border-module" style={{ ["--accent" as never]: "var(--hunter)" }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Next Rank</p>
              <h2 className="text-lg font-semibold mt-1">{nextRank.title}</h2>
              <p className="text-xs italic text-muted-foreground mt-0.5">{nextRank.tagline}</p>
              <p className="text-xs text-muted-foreground mt-2 max-w-md">{nextRank.description}</p>
            </div>
            <Button size="sm" disabled={!nextEligibility.eligible && attempting !== nextRank.id} onClick={() => startAttempt(nextRank.id)}>
              {nextEligibility.eligible ? "Attempt Assessment" : "Locked"}
            </Button>
          </div>
          <Separator className="my-4" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Eligibility Criteria</h3>
              <ul className="space-y-1.5">
                {nextEligibility.criteria.map((c) => (
                  <li key={c.label} className="flex items-center justify-between text-xs"><span className="text-foreground/90">{c.label}</span><span className={c.met ? "text-emerald-400" : "text-muted-foreground"}>{c.current}/{c.required}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Assessment Requirements</h3>
              <ul className="space-y-1.5">
                {nextEligibility.assessment.map((a) => (
                  <li key={a.label} className="flex items-center justify-between text-xs"><span className="text-foreground/90">{a.label}</span><span className={a.met ? "text-emerald-400" : "text-muted-foreground"}>{a.current}/{a.required}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {attempting && (
        <Card className="p-5 space-y-3 border-module" style={{ ["--accent" as never]: "var(--hunter)" }}>
          <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Assessment: {RANKS_BY_ID[attempting].title}</h2><Button size="sm" variant="ghost" onClick={() => setAttempting(null)}>Cancel</Button></div>
          <p className="text-xs text-muted-foreground">Summarise the evidence that supports your advancement to this rank. Reference specific capabilities, sessions, decisions, trials and scripture studies. The system does not award rank automatically, record your honest self-assessment.</p>
          <div className="space-y-2"><Label>Evidence Summary</Label><Textarea value={evidenceSummary} onChange={(e) => setEvidenceSummary(e.target.value)} placeholder="What have you demonstrated across body, mind and character that qualifies you for this rank?" className="min-h-[120px]" /></div>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="secondary" onClick={() => submitAttempt("failed")}>Record as Failed</Button>
            <Button size="sm" onClick={() => submitAttempt("passed")}><CheckCircle2 className="h-3 w-3" /> Record as Passed (+{RANKS_BY_ID[attempting].rewardXp} XP)</Button>
          </div>
        </Card>
      )}

      <section>
        <h2 className="text-sm font-semibold mb-3">All Ranks</h2>
        <div className="space-y-2">
          {RANKS.map((rank) => {
            const elig = computeRankEligibility(state, rank.id);
            const isCurrent = rank.id === currentRankId;
            const isPast = RANKS.findIndex((r) => r.id === rank.id) < RANKS.findIndex((r) => r.id === currentRankId);
            return (
              <Card key={rank.id} className={`p-4 ${isCurrent ? "border-module" : ""}`} style={isCurrent ? { ["--accent" as never]: "var(--hunter)" } : undefined}>
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-md shrink-0" style={{ backgroundColor: `color-mix(in oklch, var(--hunter) 18%, transparent)`, color: "var(--hunter)" }}>
                    {isPast ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : isCurrent ? <Crown className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">{rank.title}</h3>
                      {isCurrent && <span className="text-[10px] uppercase tracking-wider text-foreground">· Current</span>}
                      <span className="text-[10px] text-muted-foreground ml-auto">+{rank.rewardXp} XP</span>
                    </div>
                    <p className="text-xs italic text-muted-foreground mt-0.5">{rank.tagline}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{rank.description}</p>
                    {!isPast && !isCurrent && (
                      <div className="mt-2 flex items-center gap-2">
                        {elig.eligible ? <Button size="sm" variant="ghost" onClick={() => startAttempt(rank.id)}>Attempt <ChevronRight className="h-3 w-3" /></Button> : <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{elig.criteria.filter((c) => !c.met).length + elig.assessment.filter((a) => !a.met).length} requirements unmet</span>}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2"><Award className="h-3.5 w-3.5" style={{ color: "var(--hunter)" }} /> Assessment History</h2>
        {state.rankAssessments.length === 0 ? (
          <Card className="p-5 text-center text-xs text-muted-foreground">No assessments attempted yet.</Card>
        ) : (
          <Card className="p-3">
            <ul className="space-y-1.5 text-xs">
              {state.rankAssessments.map((ra) => (
                <li key={ra.id} className="flex items-center justify-between gap-2 border-b border-border/50 pb-1.5 last:border-0">
                  <div className="min-w-0"><span className="font-medium capitalize">{ra.rankId}</span><span className="text-muted-foreground ml-2">· {ra.outcome}</span>{ra.evidenceSummary && <p className="text-muted-foreground/80 truncate text-[10px] mt-0.5">{ra.evidenceSummary}</p>}</div>
                  <span className="text-muted-foreground font-mono-tight shrink-0">{new Date(ra.attemptedAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>
    </div>
  );
}
