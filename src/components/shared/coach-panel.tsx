"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useHunterStore } from "@/lib/store";
import { Loader2, ArrowRight, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface CoachPanelProps {
  endpoint: "/api/coach/iron" | "/api/coach/athletic" | "/api/coach/structural" | "/api/coach/physical-intelligence";
  title: string;
  description: string;
  accent?: string;
  safetyNote?: string;
  focusSkill?: string;
}

interface CoachResult {
  ok: boolean;
  nextBestAction?: string;
  gap?: string;
  recommendation?: string;
  error?: string;
}

export function CoachPanel({
  endpoint,
  title,
  description,
  accent = "var(--calisthenics)",
  safetyNote,
  focusSkill,
}: CoachPanelProps) {
  const state = useHunterStore();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);

  async function fetchAdvice() {
    setLoading(true);
    setResult(null);
    try {
      const body: Record<string, unknown> = { state };
      if (focusSkill) body.focusSkill = focusSkill;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data: CoachResult = await res.json();
      if (!data.ok) {
        toast.error(data.error ?? "Coach failed.");
      }
      setResult(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      toast.error(`${title} failed: ${msg}`);
      setResult({ ok: false, error: msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div
            className="grid h-8 w-8 place-items-center rounded-md shrink-0"
            style={{
              backgroundColor: `color-mix(in oklch, ${accent} 18%, transparent)`,
              color: accent,
            }}
          >
            <Loader2 className={`h-4 w-4 ${loading ? "animate-spin" : "hidden"}`} style={{ display: loading ? "block" : "none" }} />
            {!loading && <ArrowRight className="h-4 w-4" />}
          </div>
          <div>
            <h2 className="text-sm font-semibold">{title}</h2>
            <p className="text-[10px] text-muted-foreground">{description}</p>
          </div>
        </div>
        <Button size="sm" onClick={fetchAdvice} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" /> Analysing
            </>
          ) : (
            <>
              Get Advice <ArrowRight className="h-3 w-3" />
            </>
          )}
        </Button>
      </div>

      {result && result.ok && (
        <div className="mt-4 space-y-3">
          {result.nextBestAction && (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Next Best Action</p>
              <p className="text-sm mt-0.5">{result.nextBestAction}</p>
            </div>
          )}
          {result.gap && (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Gap</p>
              <p className="text-sm mt-0.5">{result.gap}</p>
            </div>
          )}
          {result.recommendation && (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Recommendation</p>
              <p className="text-sm mt-0.5 text-muted-foreground leading-relaxed">{result.recommendation}</p>
            </div>
          )}
        </div>
      )}

      {result && !result.ok && (
        <div className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs">
          <p className="font-medium text-destructive">{title} unavailable</p>
          <p className="text-destructive/80 mt-0.5">{result.error}</p>
        </div>
      )}

      {safetyNote && (
        <div className="mt-3 flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-[10px] text-amber-200/80">
          <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" />
          <span>{safetyNote}</span>
        </div>
      )}
    </Card>
  );
}
