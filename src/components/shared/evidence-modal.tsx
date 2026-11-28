"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useHunterStore } from "@/lib/store";
import type { DisciplineId, EvidenceType } from "@/lib/types";
import { toast } from "sonner";

const EVIDENCE_OPTIONS: { value: EvidenceType; label: string }[] = [
  { value: "performance", label: "Performance (reps, holds, etc.)" },
  { value: "video", label: "Video submission" },
  { value: "knowledge", label: "Knowledge / understanding" },
  { value: "practical", label: "Practical demonstration" },
  { value: "reflection", label: "Written reflection" },
  { value: "coach_review", label: "Coach review" },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  capabilityId: string;
  disciplineId: DisciplineId;
  capabilityTitle: string;
  onSubmitted?: () => void;
}

export function EvidenceModal({
  open,
  onOpenChange,
  capabilityId,
  disciplineId,
  capabilityTitle,
  onSubmitted,
}: Props) {
  const [type, setType] = useState<EvidenceType>("performance");
  const [content, setContent] = useState("");
  const addEvidence = useHunterStore((s) => s.addEvidence);
  const setNodeStatus = useHunterStore((s) => s.setNodeStatus);
  const awardXp = useHunterStore((s) => s.awardXp);

  function submit() {
    if (!content.trim()) {
      toast.error("Add a brief description of your evidence.");
      return;
    }
    addEvidence({
      capabilityId,
      disciplineId,
      evidenceType: type,
      content: { description: content },
      status: "pending",
    });
    setNodeStatus(capabilityId, "submitted");
    awardXp(15, `Evidence submitted: ${capabilityTitle}`, disciplineId);
    toast.success("Evidence submitted. Status moved to Submitted. Awaiting review.");
    setContent("");
    onOpenChange(false);
    onSubmitted?.();
  }

  function selfApprove() {
    if (!content.trim()) {
      toast.error("Add a brief description before approving.");
      return;
    }
    addEvidence({
      capabilityId,
      disciplineId,
      evidenceType: type,
      content: { description: content },
      status: "approved",
      reviewer: "self",
    });
    setNodeStatus(capabilityId, "verified");
    awardXp(50, `Evidence verified: ${capabilityTitle}`, disciplineId);
    toast.success("Evidence verified. Capability marked Verified.");
    setContent("");
    onOpenChange(false);
    onSubmitted?.();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Submit Evidence</DialogTitle>
          <DialogDescription>
            Capability: <span className="text-foreground font-medium">{capabilityTitle}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Evidence Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as EvidenceType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVIDENCE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Describe what you did, observed, or demonstrated. Include reps, hold times, dates, or links."
              className="min-h-[120px]"
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Per spec: AI video analysis can assist but is not the sole authority. For dangerous
            or complex skills, coach verification is required. Self-verification here is an MVP;
            production should require reviewer sign-off.
          </p>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="secondary" onClick={submit}>
            Submit for Review
          </Button>
          <Button onClick={selfApprove}>Submit & Self-Verify</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function reviewPendingEvidence(id: string, status: "approved" | "rejected") {
  const reviewEvidence = useHunterStore.getState().reviewEvidence;
  reviewEvidence(id, status);
}
