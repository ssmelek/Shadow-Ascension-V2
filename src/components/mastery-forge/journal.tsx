"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNav } from "@/lib/nav";
import { useHunterStore } from "@/lib/store";
import { ArrowLeft, Plus, ScrollText } from "lucide-react";
import { toast } from "sonner";

const DECISION_FIELDS = [
  "Decision or situation", "Objective", "Available information", "Constraints",
  "Options considered", "Selected course of action", "Reasoning", "Expected consequences",
  "Actual outcome", "What I learned", "What I would repeat or change",
];

const WEEKLY_REVIEW_FIELDS = [
  "Decisions made", "Impulses successfully governed", "Situations where composure was challenged",
  "Commitments maintained", "Commitments adjusted", "Lessons learned", "Next week's focus pillar",
];

export function StrategicJournal() {
  const setView = useNav((s) => s.setView);
  const journal = useHunterStore((s) => s.journal);
  const addJournalEntry = useHunterStore((s) => s.addJournalEntry);
  const awardXp = useHunterStore((s) => s.awardXp);

  const [tab, setTab] = useState<"decision" | "review">("decision");
  const [decisionFields, setDecisionFields] = useState<Record<string, string>>({});
  const [reviewFields, setReviewFields] = useState<Record<string, string>>({});

  function saveDecision() {
    const title = decisionFields[DECISION_FIELDS[0]] || "Untitled decision";
    addJournalEntry({ type: "decision_record", title, fields: decisionFields });
    awardXp(20, `Decision record: ${title}`, "mastery_forge", { attr: "WIS", delta: 1, source: `Decision record: ${title}` });
    toast.success("Decision record saved. +20 XP, WIS +1.");
    setDecisionFields({});
  }

  function saveReview() {
    const title = `Weekly Review · ${new Date().toLocaleDateString()}`;
    addJournalEntry({ type: "weekly_review", title, fields: reviewFields });
    awardXp(30, "Weekly strategic review", "mastery_forge", { attr: "WIS", delta: 1, source: "Weekly strategic review" });
    toast.success("Weekly review saved. +30 XP, WIS +1.");
    setReviewFields({});
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => setView("mastery_forge")}><ArrowLeft className="h-3 w-3" /> Forge Overview</Button>

      <Card className="p-5">
        <div className="flex items-center gap-2"><ScrollText className="h-4 w-4" style={{ color: "var(--mastery-forge)" }} /><h1 className="text-lg font-semibold">Strategic Journal</h1></div>
        <p className="text-xs text-muted-foreground mt-2 max-w-2xl">Different from an ordinary diary. Records decisions, reasoning, outcomes and lessons, the architecture of judgment over time.</p>
      </Card>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="decision">Decision Record</TabsTrigger>
          <TabsTrigger value="review">Weekly Strategic Review</TabsTrigger>
        </TabsList>

        <TabsContent value="decision" className="space-y-3 mt-4">
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-semibold">New Decision Record</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {DECISION_FIELDS.map((f) => (
                <div key={f} className="space-y-1">
                  <Label className="text-[11px]">{f}</Label>
                  <Textarea value={decisionFields[f] ?? ""} onChange={(e) => setDecisionFields((prev) => ({ ...prev, [f]: e.target.value }))} className="min-h-[60px] text-xs" />
                </div>
              ))}
            </div>
            <div className="flex justify-end"><Button size="sm" onClick={saveDecision}><Plus className="h-3 w-3" /> Save Decision Record</Button></div>
          </Card>
          <EntryList entries={journal.filter((e) => e.type === "decision_record")} />
        </TabsContent>

        <TabsContent value="review" className="space-y-3 mt-4">
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-semibold">New Weekly Strategic Review</h2>
            <div className="grid gap-3">
              {WEEKLY_REVIEW_FIELDS.map((f) => (
                <div key={f} className="space-y-1">
                  <Label className="text-[11px]">{f}</Label>
                  <Textarea value={reviewFields[f] ?? ""} onChange={(e) => setReviewFields((prev) => ({ ...prev, [f]: e.target.value }))} className="min-h-[50px] text-xs" />
                </div>
              ))}
            </div>
            <div className="flex justify-end"><Button size="sm" onClick={saveReview}><Plus className="h-3 w-3" /> Save Weekly Review</Button></div>
          </Card>
          <EntryList entries={journal.filter((e) => e.type === "weekly_review")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EntryList({ entries }: { entries: ReturnType<typeof useHunterStore.getState>["journal"] }) {
  if (entries.length === 0) {
    return <Card className="p-5 text-center text-xs text-muted-foreground">No entries yet. Record your first above.</Card>;
  }
  return (
    <div className="space-y-2">
      {entries.map((e) => (
        <Card key={e.id} className="p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{e.title}</p>
            <span className="text-[10px] text-muted-foreground">{new Date(e.createdAt).toLocaleString()}</span>
          </div>
          <div className="mt-2 grid gap-1 text-xs">
            {Object.entries(e.fields).filter(([, v]) => v).slice(0, 4).map(([k, v]) => (
              <p key={k} className="text-muted-foreground"><span className="text-foreground/80">{k}:</span> {v}</p>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
