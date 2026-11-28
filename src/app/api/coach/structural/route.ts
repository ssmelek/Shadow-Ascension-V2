// Structural Coach — server-side route using z-ai-web-dev-sdk.
// CRITICAL: must NOT diagnose tendon/ligament/joint conditions.

import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import type { HunterState } from "@/lib/types";
import { STRUCTURAL_DOMAINS } from "@/data/structural/domains";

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

    const sessionsByDomain: Record<string, number> = {};
    const peakComfortByDomain: Record<string, number> = {};
    for (const s of state.structuralSessions) {
      sessionsByDomain[s.domainId] = (sessionsByDomain[s.domainId] ?? 0) + 1;
      const peak = Math.max(s.comfort.beforeSession, s.comfort.duringExercise, s.comfort.afterExercise);
      peakComfortByDomain[s.domainId] = Math.max(peakComfortByDomain[s.domainId] ?? 0, peak);
    }

    const summary = {
      hunter: state.hunterName,
      rank: state.rank,
      structuralSessions: state.structuralSessions.length,
      sessionsByDomain,
      peakComfortByDomain,
      recentStructuralSessions: state.structuralSessions.slice(0, 5).map((s) => ({
        protocol: s.protocolTitle,
        domain: s.domainId,
        date: s.startedAt.slice(0, 10),
        comfort: s.comfort,
      })),
      totalDomains: STRUCTURAL_DOMAINS.length,
      domainsTrained: Object.keys(sessionsByDomain).length,
      highComfortDomains: Object.entries(peakComfortByDomain)
        .filter(([, peak]) => peak >= 5)
        .map(([d]) => d),
      recentWorkoutSessions: state.workoutSessions.length,
      recentAthleticSessions: state.athleticSessions.length,
      recentCalisthenicsSkillsInProgress: Object.entries(state.progression)
        .filter(([id, p]) => id.startsWith("skill_") && p.status === "in_progress")
        .map(([id]) => id),
    };

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content:
            "You are the Structural Coach inside Shadow Ascension's Structural Fortress module. " +
            "You review training volume, skill prerequisites, athletic demands, structural exposure, training history, comfort logs and recovery. " +
            "CRITICAL: You MUST NOT diagnose tendon, ligament, joint or other medical conditions. " +
            "You are not a substitute for professional rehabilitation. " +
            "If the user reports persistent, worsening, or significant pain (comfort ratings >=5/10 across multiple sessions), you MUST recommend appropriate professional evaluation rather than generating rehabilitation instructions. " +
            "Comfort ratings are subjective tolerance markers, NOT diagnostic measurements, never invent a 'tendon health percentage.' " +
            "Progression recommendations must be conservative. The user should not be allowed to progress simply because they have completed a fixed number of days. " +
            "Respond in three labeled sections: NEXT BEST ACTION (one sentence), GAP (one sentence naming the structural priority), RECOMMENDATION (one short paragraph, max 80 words, specific to the data).",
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
    return NextResponse.json({ ok: false, error: `Structural Coach failed: ${message}` }, { status: 500 });
  }
}

function extractSection(text: string, label: string): string | undefined {
  const re = new RegExp(`${label}\\s*[:\\-]\\s*([^\\n]+)`, "i");
  const m = text.match(re);
  return m?.[1]?.trim();
}
