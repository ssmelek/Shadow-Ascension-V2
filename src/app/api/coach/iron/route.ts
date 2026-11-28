// Iron Coach — server-side route using z-ai-web-dev-sdk.

import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import type { HunterState } from "@/lib/types";

export const runtime = "nodejs";

interface IronCoachResponse {
  ok: boolean;
  nextBestAction?: string;
  gap?: string;
  recommendation?: string;
  error?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse<IronCoachResponse>> {
  try {
    const body = (await req.json()) as { state: HunterState };
    const state = body.state;
    if (!state) {
      return NextResponse.json({ ok: false, error: "Missing state" }, { status: 400 });
    }

    const summary = {
      hunter: state.hunterName,
      rank: state.rank,
      activeProgram: state.activeWorkoutProgram,
      workoutSessions: state.workoutSessions.length,
      recentWorkouts: state.workoutSessions.slice(0, 5).map((w) => ({
        name: w.sessionName,
        date: w.startedAt.slice(0, 10),
        volume: w.totalVolumeKg,
        sets: w.totalSets,
        avgRpe: w.averageRpe,
        prs: w.prsAchieved.length,
      })),
      prs: state.prRecords.slice(0, 10).map((p) => ({
        exercise: p.exerciseName,
        weight: p.weight,
        reps: p.reps,
        e1rm: p.estimated1RM,
        date: p.achievedAt.slice(0, 10),
      })),
      muscleBalance: (() => {
        const counts: Record<string, number> = {};
        for (const w of state.workoutSessions) {
          for (const ex of w.exercises) {
            const cat = ex.exerciseName.toLowerCase();
            let key = "other";
            if (/bench|press|push-up|fly/.test(cat)) key = "Chest";
            else if (/row|pull|pulldown|deadlift/.test(cat)) key = "Back";
            else if (/overhead|shoulder|lateral|face pull/.test(cat)) key = "Shoulders";
            else if (/curl|triceps|hammer/.test(cat)) key = "Arms";
            else if (/squat|leg|lunge|calf|rdl/.test(cat)) key = "Legs";
            else if (/plank|crunch|raise|pallof|core/.test(cat)) key = "Core";
            counts[key] = (counts[key] ?? 0) + ex.sets.length;
          }
        }
        return counts;
      })(),
    };

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content:
            "You are the Iron Coach inside Shadow Ascension's Weight Training Lab. " +
            "You analyse training history, exercise performance, strength progression, weekly volume, fatigue, recovery and limitations. " +
            "Never invent records or facts not present in the state. " +
            "Apply the spec's progressive overload philosophy: the system must not confuse a completed set with a successful set. " +
            "Technique, effort, range of motion, pain and recovery matter. Never simply say 'add 5kg next week', evaluate actual performance. " +
            "Be conservative for injury-prone patterns and recommend deload when fatigue is high. " +
            "Respond in three labeled sections: NEXT BEST ACTION (one sentence), GAP (one sentence naming the biggest training issue), RECOMMENDATION (one short paragraph, max 80 words, specific to the data).",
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

    return NextResponse.json({ ok: true, nextBestAction, gap, recommendation });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: `Iron Coach failed: ${message}` }, { status: 500 });
  }
}

function extractSection(text: string, label: string): string | undefined {
  const re = new RegExp(`${label}\\s*[:\\-]\\s*([^\\n]+)`, "i");
  const m = text.match(re);
  return m?.[1]?.trim();
}
