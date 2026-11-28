"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { DISCIPLINE_META } from "@/lib/types";
import type { DisciplineId } from "@/lib/types";
import { ArrowLeft, ScrollText, Plus, Dumbbell, Compass, BookOpen, Sword, Heart, Crown, Award, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface TimelineItem {
  id: string;
  timestamp: string;
  type: string;
  title: string;
  body?: string;
  discipline?: DisciplineId;
  icon: typeof ScrollText;
  accent: string;
}

export function PersonalChronicle() {
  const setView = useNav((s) => s.setView);
  const state = useHunterStore();
  const addChronicleEntry = useHunterStore((s) => s.addChronicleEntry);
  const awardXp = useHunterStore((s) => s.awardXp);

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const timeline: TimelineItem[] = useMemo(() => {
    const items: TimelineItem[] = [];

    for (const s of state.sessions) {
      items.push({ id: s.id, timestamp: s.completedAt ?? s.startedAt, type: "Session", title: s.activityType, body: `+${s.xpAwarded} XP`, discipline: s.disciplineId, icon: Dumbbell, accent: "var(--calisthenics)" });
    }
    for (const e of state.evidence) {
      items.push({ id: e.id, timestamp: e.submittedAt, type: "Evidence", title: `${e.evidenceType} evidence, ${e.status}`, body: typeof e.content?.description === "string" ? (e.content.description as string) : undefined, discipline: e.disciplineId, icon: Award, accent: "var(--state-submitted)" });
    }
    for (const sa of state.scenarioAttempts) {
      items.push({ id: sa.id, timestamp: sa.completedAt, type: "Crucible Decision", title: `Option ${sa.selectedOptionId}`, body: sa.reasoning, discipline: "mastery_forge", icon: Compass, accent: "var(--mastery-forge)" });
    }
    for (const j of state.journal) {
      items.push({ id: j.id, timestamp: j.createdAt, type: j.type === "decision_record" ? "Decision Record" : "Weekly Review", title: j.title, discipline: "mastery_forge", icon: ScrollText, accent: "var(--mastery-forge)" });
    }
    for (const sp of Object.values(state.scriptureProgress)) {
      if (!sp.completedAt) continue;
      items.push({ id: sp.studyId, timestamp: sp.completedAt, type: "Scripture Study", title: "Study completed", body: sp.commitment, discipline: "gibborim", icon: BookOpen, accent: "var(--gibborim)" });
    }
    for (const t of state.trialAttempts) {
      if (t.status !== "verified" || !t.completedAt) continue;
      items.push({ id: t.id, timestamp: t.completedAt, type: "Mighty Trial", title: "Trial verified", body: t.reflection, discipline: "gibborim", icon: Sword, accent: "var(--gibborim)" });
    }
    for (const c of state.commitments.filter((c) => c.status === "completed")) {
      items.push({ id: c.id, timestamp: c.date, type: "Virtue Commitment", title: "Commitment completed", body: c.text, discipline: "gibborim", icon: Heart, accent: "var(--gibborim)" });
    }
    for (const ra of state.rankAssessments) {
      items.push({ id: ra.id, timestamp: ra.attemptedAt, type: "Rank Assessment", title: `${ra.outcome === "passed" ? "Passed" : ra.outcome === "failed" ? "Failed" : "Pending"}, ${ra.rankId}`, body: ra.evidenceSummary, icon: Crown, accent: "var(--hunter)" });
    }
    for (const ce of state.chronicleEntries) {
      if (ce.type === "achievement_unlocked") continue;
      items.push({ id: ce.id, timestamp: ce.createdAt, type: ce.type === "rank_changed" ? "Rank Changed" : ce.type === "milestone" ? "Milestone" : "Note", title: ce.title, body: ce.body, discipline: ce.relatedDiscipline, icon: ce.type === "rank_changed" ? Crown : ce.type === "milestone" ? Sparkles : ScrollText, accent: ce.type === "rank_changed" ? "var(--hunter)" : "var(--muted-foreground)" });
    }
    for (const ce of state.chronicleEntries.filter((e) => e.type === "achievement_unlocked")) {
      items.push({ id: ce.id, timestamp: ce.createdAt, type: "Achievement", title: ce.title, body: ce.body, discipline: ce.relatedDiscipline, icon: Award, accent: "var(--state-mastered)" });
    }

    return items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [state]);

  function saveEntry() {
    if (!title.trim()) { toast.error("Add a title for this entry."); return; }
    addChronicleEntry({ type: "note", title, body: body || undefined });
    awardXp(10, "Chronicle entry added", "calisthenics");
    toast.success("Chronicle entry saved. +10 XP.");
    setTitle("");
    setBody("");
    setShowAdd(false);
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("hunter")}><ArrowLeft className="h-3 w-3" /> Hunter Command</Button>

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, color-mix(in oklch, var(--hunter) 14%, transparent), transparent 70%)` }} />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ScrollText className="h-5 w-5" style={{ color: "var(--hunter)" }} />
            <div>
              <p className="text-[10px] uppercase tracking-mega text-muted-foreground">Personal Evolution Record</p>
              <h1 className="text-xl font-semibold tracking-tight">{state.hunterName}'s Chronicle</h1>
            </div>
          </div>
          <Button size="sm" variant="secondary" onClick={() => setShowAdd(!showAdd)}><Plus className="h-3 w-3" /> Add Entry</Button>
        </div>
      </Card>

      {showAdd && (
        <Card className="p-4 space-y-3">
          <div className="space-y-2"><Label>Title</Label><Textarea value={title} onChange={(e) => setTitle(e.target.value)} placeholder="A milestone, a reflection, a turning point..." className="min-h-[40px]" /></div>
          <div className="space-y-2"><Label>Body</Label><Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="What happened? What did you learn? What changed?" className="min-h-[100px]" /></div>
          <div className="flex justify-end gap-2"><Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button><Button size="sm" onClick={saveEntry}>Save</Button></div>
        </Card>
      )}

      {timeline.length === 0 ? (
        <Card className="p-8 text-center"><ScrollText className="h-8 w-8 mx-auto text-muted-foreground mb-3" /><p className="text-sm text-muted-foreground">Your chronicle is empty. Sessions, crucible decisions, scripture studies, trials, achievements and rank assessments will appear here automatically as you progress.</p><p className="text-xs text-muted-foreground mt-2">Or add an entry manually above.</p></Card>
      ) : (
        <div className="space-y-2">
          {timeline.slice(0, 100).map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.id} className="p-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-8 w-8 place-items-center rounded-md shrink-0" style={{ backgroundColor: `color-mix(in oklch, ${item.accent} 18%, transparent)`, color: item.accent }}><Icon className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2"><p className="text-sm font-medium truncate">{item.title}</p><span className="text-[10px] text-muted-foreground font-mono-tight shrink-0">{new Date(item.timestamp).toLocaleDateString()}</span></div>
                    {item.body && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.body}</p>}
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <Badge variant="outline" className="text-[9px] uppercase tracking-wider">{item.type}</Badge>
                      {item.discipline && <span className="text-[9px] uppercase tracking-wider text-muted-foreground">{DISCIPLINE_META[item.discipline].label}</span>}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
