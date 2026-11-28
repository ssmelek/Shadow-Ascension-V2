// Athletic Coach — server-side route using z-ai-web-dev-sdk.

import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import type { HunterState } from "@/lib/types";
import { ATHLETIC_DOMAINS } from "@/data/athletic/domains";
import { ATHLETIC_SKILLS } from "@/data/athletic/skills";

export const runtime = "nodejs";

interface CoachResponse {
  ok: boolean;
  nextBestAction?: string;
  gap?: string;
  recommendation?: string;
  error?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse<CoachResponse>> {
  try {
    const body = (await req.json()) as { state: HunterState };
    const state = body.state;
    if (!state) {
      return NextResponse.json({ ok: false, error: "Missing state" }, { status: 400 });
    }

    const athleticProgressMap = state.athleticProgress;
    const masteredAthletic = ATHLETIC_SKILLS.filter(
      (s) => athleticProgressMap[s.id]?.status === "mastered",
    ).map((s) => s.title);
    const inProgressAthletic = ATHLETIC_SKILLS.filter(
      (s) => athleticProgressMap[s.id]?.status === "in_progress",
    ).map((s) => s.title);
    const sessionsByDomain: Record<string, number> = {};
    for (const s of state.athleticSessions) {
      sessionsByDomain[s.focus] = (sessionsByDomain[s.focus] ?? 0) + 1;
    }

    const calSkillsMastered = Object.entries(state.progression)
      .filter(([id, p]) => id.startsWith("skill_") && (p.status === "mastered" || p.status === "verified"))
      .map(([id]) => id);

    const summary = {
      hunter: state.hunterName,
      rank: state.rank,
      athleticSessions: state.athleticSessions.length,
      recentAthleticSessions: state.athleticSessions.slice(0, 5).map((s) => ({
        focus: s.focusLabel,
        date: s.startedAt.slice(0, 10),
        name: s.sessionName,
      })),
      sessionsByDomain,
      athleticSkillsMastered: masteredAthletic,
      athleticSkillsInProgress: inProgressAthletic,
      domainsCovered: Object.keys(sessionsByDomain).length,
      totalDomains: ATHLETIC_DOMAINS.length,
      calisthenicsMasteredCount: calSkillsMastered.length,
      recentStructuralSessions: state.structuralSessions.length,
      workoutSessions: state.workoutSessions.length,
    };

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content:
            "You are the Athletic Coach inside Shadow Ascension's Athletic Mastery module. " +
            "You analyse training history, athletic performance, calisthenics prerequisites, movement quality, structural readiness, conditioning exposure and recovery. " +
            "Never invent facts not in state. " +
            "Apply spec rules: do NOT auto-progress users to high-impact drills (jumps, depth jumps, single-leg landings) just because a lower-level drill was completed. " +
            "Be conservative for technically demanding training. " +
            "Recognise that one better test result does not prove the user is faster, require repeatability and consistent conditions. " +
            "Respond in three labeled sections: NEXT BEST ACTION (one sentence), GAP (one sentence naming the biggest athletic weakness), RECOMMENDATION (one short paragraph, max 80 words, specific to the data).",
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
    return NextResponse.json({ ok: false, error: `Athletic Coach failed: ${message}` }, { status: 500 });
  }
}

function extractSection(text: string, label: string): string | undefined {
  const re = new RegExp(`${label}\\s*[:\\-]\\s*([^\\n]+)`, "i");
  const m = text.match(re);
  return m?.[1]?.trim();
}
