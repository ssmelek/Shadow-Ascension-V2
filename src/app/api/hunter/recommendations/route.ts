// Hunter AI Recommendations — server-side route that uses z-ai-web-dev-sdk.

import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import type { HunterState } from "@/lib/types";
import {
  calisthenicsMasteredCount,
  pillarsDemonstratedCount,
  dimensionsActiveCount,
  trialsVerifiedCount,
  scriptureStudiedCount,
  crucibleDecisionsCount,
  masteryBoardObjectivesCompletedCount,
  attributeSum,
  nextRankAbove,
  computeRankEligibility,
} from "@/data/ranks";
import { detectNewlyEarned, getLockedAchievements } from "@/data/achievements";
import { SKILL_CATALOG } from "@/data/calisthenics/skills";
import { resolveStatus } from "@/lib/progression";

export const runtime = "nodejs";

interface RecommendationResponse {
  ok: boolean;
  summary?: string;
  nextBestAction?: string;
  gap?: string;
  recommendation?: string;
  error?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse<RecommendationResponse>> {
  try {
    const body = (await req.json()) as { state: HunterState };
    const state = body.state;
    if (!state) {
      return NextResponse.json({ ok: false, error: "Missing state" }, { status: 400 });
    }

    const masteredSkills = SKILL_CATALOG.filter(
      (s) => resolveStatus(s, state.progression) === "mastered",
    ).map((s) => s.title);
    const inProgressSkills = SKILL_CATALOG.filter(
      (s) => resolveStatus(s, state.progression) === "in_progress",
    ).map((s) => s.title);

    const nextRank = nextRankAbove(state.rank);
    const nextRankEligibility = nextRank
      ? computeRankEligibility(state, nextRank.id)
      : null;

    const lockedAchievementsNear = getLockedAchievements(state)
      .slice(0, 5)
      .map((a) => ({ id: a.id, title: a.title, description: a.description, category: a.category }));

    const newlyEarned = detectNewlyEarned(state);

    const summary = {
      hunter: state.hunterName,
      rank: state.rank,
      totalXp: state.totalXp,
      attributes: state.attributes,
      attributeSum: attributeSum(state),
      counts: {
        calisthenicsMastered: calisthenicsMasteredCount(state),
        pillarsDemonstrated: pillarsDemonstratedCount(state),
        dimensionsActive: dimensionsActiveCount(state),
        trialsVerified: trialsVerifiedCount(state),
        scriptureStudied: scriptureStudiedCount(state),
        crucibleDecisions: crucibleDecisionsCount(state),
        masteryBoardObjectives: masteryBoardObjectivesCompletedCount(state),
        sessions: state.sessions.length,
        journalEntries: state.journal.length,
        commitmentsCompleted: state.commitments.filter((c) => c.status === "completed").length,
      },
      masteredSkills,
      inProgressSkills,
      activeFocus: state.activeFocus,
      nextRank: nextRank
        ? {
            id: nextRank.id,
            title: nextRank.title,
            tagline: nextRank.tagline,
            eligible: nextRankEligibility?.eligible,
            unmetCriteria: nextRankEligibility?.criteria
              .filter((c) => !c.met)
              .map((c) => `${c.label} (${c.current}/${c.required})`),
            unmetAssessment: nextRankEligibility?.assessment
              .filter((a) => !a.met)
              .map((a) => `${a.label} (${a.current}/${a.required})`),
          }
        : null,
      newlyEarnedAchievements: newlyEarned,
      nearAchievements: lockedAchievementsNear,
    };

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content:
            "You are the Hunter System advisor inside Shadow Ascension, a development app for the whole person (body, mind, character). " +
            "You give concise, grounded, actionable advice. Never invent facts about the hunter that are not in the state. " +
            "Treat strength, courage, skill, responsibility and capacity as the goal, not vanity metrics. " +
            "Honor the spec's principle: do not rush advanced capability; build prerequisites first. " +
            "Respond in three short labeled sections: NEXT BEST ACTION (one sentence), GAP (one sentence naming what's blocking the next rank or achievement), RECOMMENDATION (one short paragraph, max 60 words, specific to the data).",
        },
        {
          role: "user",
          content:
            "Hunter state (JSON):\n" +
            JSON.stringify(summary, null, 2) +
            "\n\nProduce the three labeled sections.",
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
    return NextResponse.json({ ok: false, error: `Recommendation failed: ${message}` }, { status: 500 });
  }
}

function extractSection(text: string, label: string): string | undefined {
  const re = new RegExp(`${label}\\s*[:\\-]\\s*([^\\n]+)`, "i");
  const m = text.match(re);
  return m?.[1]?.trim();
}
