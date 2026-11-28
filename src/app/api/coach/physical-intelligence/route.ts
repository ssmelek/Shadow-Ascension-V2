// Hunter Physical Intelligence Engine (HPIE) — shared intelligence layer
// across Weight Training, Athletic Mastery, Structural Fortress, Calisthenics.

import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import type { HunterState } from "@/lib/types";

export const runtime = "nodejs";

interface HPIEResponse {
  ok: boolean;
  summary?: string;
  nextBestAction?: string;
  gap?: string;
  recommendation?: string;
  error?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse<HPIEResponse>> {
  try {
    const body = (await req.json()) as { state: HunterState; focusSkill?: string };
    const state = body.state;
    const focusSkill = body.focusSkill;
    if (!state) {
      return NextResponse.json({ ok: false, error: "Missing state" }, { status: 400 });
    }

    const now = Date.now();
    const last7daysSessions = state.sessions.filter(
      (s) => now - new Date(s.startedAt).getTime() < 7 * 24 * 60 * 60 * 1000,
    );
    const loadByDiscipline: Record<string, number> = {};
    for (const s of last7daysSessions) {
      loadByDiscipline[s.disciplineId] = (loadByDiscipline[s.disciplineId] ?? 0) + 1;
    }

    const calInProgress = Object.entries(state.progression)
      .filter(([id, p]) => id.startsWith("skill_") && p.status === "in_progress")
      .map(([id]) => id);
    const athleticInProgress = Object.entries(state.athleticProgress)
      .filter(([, p]) => p.status === "in_progress")
      .map(([id]) => id);
    const structuralRecent = state.structuralSessions.slice(0, 5).map((s) => ({
      protocol: s.protocolTitle,
      domain: s.domainId,
      peakComfort: Math.max(s.comfort.beforeSession, s.comfort.duringExercise, s.comfort.afterExercise),
      date: s.startedAt.slice(0, 10),
    }));
    const recentPRs = state.prRecords.slice(0, 5).map((p) => ({
      exercise: p.exerciseName,
      e1rm: p.estimated1RM,
      date: p.achievedAt.slice(0, 10),
    }));
    const recentWorkouts = state.workoutSessions.slice(0, 3).map((w) => ({
      name: w.sessionName,
      volume: w.totalVolumeKg,
      sets: w.totalSets,
      avgRpe: w.averageRpe,
      date: w.startedAt.slice(0, 10),
    }));

    const highComfortDomains = state.structuralSessions
      .filter((s) => {
        const peak = Math.max(s.comfort.beforeSession, s.comfort.duringExercise, s.comfort.afterExercise);
        return peak >= 5;
      })
      .map((s) => s.domainId);

    const summary = {
      hunter: state.hunterName,
      rank: state.rank,
      focusSkill: focusSkill ?? "no specific skill in focus",
      last7DaysSessions: last7daysSessions.length,
      loadByDiscipline,
      calisthenicsInProgress: calInProgress,
      athleticInProgress,
      structuralRecent,
      recentPRs,
      recentWorkouts,
      highComfortDomains,
      activeWorkoutProgram: state.activeWorkoutProgram,
      totalXp: state.totalXp,
      attributes: state.attributes,
    };

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content:
            "You are the Hunter Physical Intelligence Engine (HPIE) inside Shadow Ascension. " +
            "You coordinate the physical modules: Weight Training Lab, Athletic Mastery, Structural Fortress, and Calisthenics Tree. " +
            "Your job is to prevent the user from being prescribed strength training, sprinting, jumping and tendon loading independently, creating unnecessary workload. " +
            "Analyse: current training programme, training history, strength, calisthenics skills, athletic development, structural exposure, mobility, recovery, sleep, readiness, goals, equipment, limitations. " +
            "Apply spec rules: do NOT prematurely advance skills; develop prerequisites first; respect recovery; coordinate across modules so volume is balanced; structural preparation should support, not pile onto, the next skill attempt. " +
            "Explain WHY you recommend something, rather than simply issuing orders. " +
            "If high comfort (>=5/10) appears in any structural domain, prioritise recovery over progression in that domain. " +
            "Respond in three labeled sections: NEXT BEST ACTION (one sentence), GAP (one sentence naming the cross-module coordination issue), RECOMMENDATION (one short paragraph, max 100 words, that explains the WHY behind today's recommendation).",
        },
        {
          role: "user",
          content: "Hunter state (JSON):\n" + JSON.stringify(summary, null, 2) + "\n\nProduce the three labeled sections.",
        },
      ],
      thinking: { type: "disabled" },
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const nextBestAction = extractSection(text, "NEXT BEST ACTION");
    const gap = extractSection(text, "GAP");
    const recommendation = extractSection(text, "RECOMMENDATION") || text.trim();

    return NextResponse.json({ ok: true, summary: text, nextBestAction, gap, recommendation });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: `HPIE failed: ${message}` }, { status: 500 });
  }
}

function extractSection(text: string, label: string): string | undefined {
  const re = new RegExp(`${label}\\s*[:\\-]\\s*([^\\n]+)`, "i");
  const m = text.match(re);
  return m?.[1]?.trim();
}
