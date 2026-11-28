// Shadow Ascension — Five Hunter Ranks.

import type { Rank, RankId, HunterState } from "@/lib/types";
import { SKILL_CATALOG } from "./calisthenics/skills";
import { resolveStatus } from "@/lib/progression";
import { MASTERY_BOARD } from "./calisthenics/mastery-board";
import { PILLARS } from "./mastery-forge/pillars";
import { SCENARIOS } from "./mastery-forge/scenarios";
import { DIMENSIONS } from "./gibborim/dimensions";
import { MIGHTY_TRIALS } from "./gibborim/trials";
import { SCRIPTURE_STUDIES } from "./gibborim/scripture";

export const RANKS: Rank[] = [
  {
    id: "initiate",
    number: 0,
    title: "Initiate",
    tagline: "The journey begins.",
    description: "The starting rank. No requirements. Begin anywhere — body, mind, or character. The directive is simply to begin.",
    eligibility: { minTotalXp: 0, minAttributeSum: 60, minCalisthenicsMastered: 0, minPillarsDemonstrated: 0, minDimensionsActive: 0, minTrialsVerified: 0, minScriptureStudied: 0 },
    assessmentRequires: { crucibleDecisions: 0, mightyTrials: 0, masteryBoardObjectives: 0 },
    rewardXp: 0,
  },
  {
    id: "adept",
    number: 1,
    title: "Adept",
    tagline: "Demonstrated capability across all three systems.",
    description: "The hunter has shown genuine engagement across body, mind and character — not in one alone. Adept is earned when the foundation is laid in every flagship module, not mastered in any.",
    eligibility: { minTotalXp: 200, minAttributeSum: 80, minCalisthenicsMastered: 1, minPillarsDemonstrated: 2, minDimensionsActive: 2, minTrialsVerified: 1, minScriptureStudied: 1 },
    assessmentRequires: { crucibleDecisions: 3, mightyTrials: 1, masteryBoardObjectives: 0 },
    rewardXp: 100,
  },
  {
    id: "elite",
    number: 2,
    title: "Elite",
    tagline: "Capability that holds under assessment.",
    description: "The hunter has demonstrated competency that survives verification — not just participation, but produced evidence across multiple systems. Elite is where the hunter stops being a beginner in any module.",
    eligibility: { minTotalXp: 600, minAttributeSum: 110, minCalisthenicsMastered: 3, minPillarsDemonstrated: 4, minDimensionsActive: 4, minTrialsVerified: 2, minScriptureStudied: 3 },
    assessmentRequires: { crucibleDecisions: 6, mightyTrials: 2, masteryBoardObjectives: 1 },
    rewardXp: 250,
  },
  {
    id: "master",
    number: 3,
    title: "Master",
    tagline: "Mastery is demonstrated, not claimed.",
    description: "The hunter has produced verified mastery in at least one flagship module, and substantial demonstrated capability in the others. Master is the rank where depth appears alongside breadth.",
    eligibility: { minTotalXp: 1500, minAttributeSum: 150, minCalisthenicsMastered: 6, minPillarsDemonstrated: 6, minDimensionsActive: 5, minTrialsVerified: 4, minScriptureStudied: 5 },
    assessmentRequires: { crucibleDecisions: 8, mightyTrials: 4, masteryBoardObjectives: 2 },
    rewardXp: 500,
  },
  {
    id: "monarch",
    number: 4,
    title: "Monarch",
    tagline: "The whole person, developed.",
    description: "The hunter has demonstrated exceptional, verified capability across body, mind and character — a person whose strength is governed by judgment and character. The apex rank. Reserved for those who have truly become mighty in the biblical sense: capable, courageous, responsible.",
    eligibility: { minTotalXp: 3000, minAttributeSum: 200, minCalisthenicsMastered: 10, minPillarsDemonstrated: 8, minDimensionsActive: 6, minTrialsVerified: 6, minScriptureStudied: 7 },
    assessmentRequires: { crucibleDecisions: 10, mightyTrials: 6, masteryBoardObjectives: 4 },
    rewardXp: 1000,
  },
];

export const RANKS_BY_ID: Record<RankId, Rank> = Object.fromEntries(
  RANKS.map((r) => [r.id, r]),
);

export interface RankEligibility {
  rankId: RankId;
  eligible: boolean;
  criteria: { label: string; required: number; current: number; met: boolean }[];
  assessment: { label: string; required: number; current: number; met: boolean }[];
}

export function attributeSum(state: HunterState): number {
  return Object.values(state.attributes).reduce((a, b) => a + b, 0);
}

export function calisthenicsMasteredCount(state: HunterState): number {
  return SKILL_CATALOG.filter((s) => resolveStatus(s, state.progression) === "mastered").length;
}

export function pillarsDemonstratedCount(state: HunterState): number {
  return PILLARS.filter((p) => {
    const node = state.progression[`pillar_node_${p.id}`];
    return node && (node.status === "verified" || node.status === "mastered");
  }).length;
}

export function dimensionsActiveCount(state: HunterState): number {
  return DIMENSIONS.filter((d) => {
    const node = state.progression[`dim_node_${d.id}`];
    return node && node.status !== "locked" && node.status !== "available";
  }).length;
}

export function trialsVerifiedCount(state: HunterState): number {
  return state.trialAttempts.filter((t) => t.status === "verified").length;
}

export function scriptureStudiedCount(state: HunterState): number {
  return Object.values(state.scriptureProgress).filter((s) => s.completedAt).length;
}

export function crucibleDecisionsCount(state: HunterState): number {
  return state.scenarioAttempts.length;
}

export function mightyTrialsVerifiedCount(state: HunterState): number {
  return state.trialAttempts.filter((t) => t.status === "verified").length;
}

export function masteryBoardObjectivesCompletedCount(state: HunterState): number {
  return MASTERY_BOARD.filter((obj) => {
    const all = [obj.primarySkillId, ...obj.supportingSkillIds];
    return all.every((id) => {
      const node = state.progression[id];
      return node && (node.status === "verified" || node.status === "mastered");
    });
  }).length;
}

export function computeRankEligibility(state: HunterState, rankId: RankId): RankEligibility {
  const rank = RANKS_BY_ID[rankId];
  const attrSum = attributeSum(state);
  const calMastered = calisthenicsMasteredCount(state);
  const pillarsDemo = pillarsDemonstratedCount(state);
  const dimActive = dimensionsActiveCount(state);
  const trialsVer = trialsVerifiedCount(state);
  const scripture = scriptureStudiedCount(state);

  const criteria = [
    { label: "Total XP", required: rank.eligibility.minTotalXp, current: state.totalXp, met: state.totalXp >= rank.eligibility.minTotalXp },
    { label: "Attribute Sum", required: rank.eligibility.minAttributeSum, current: attrSum, met: attrSum >= rank.eligibility.minAttributeSum },
    { label: "Calisthenics Mastered", required: rank.eligibility.minCalisthenicsMastered, current: calMastered, met: calMastered >= rank.eligibility.minCalisthenicsMastered },
    { label: "Pillars Demonstrated", required: rank.eligibility.minPillarsDemonstrated, current: pillarsDemo, met: pillarsDemo >= rank.eligibility.minPillarsDemonstrated },
    { label: "Dimensions Active", required: rank.eligibility.minDimensionsActive, current: dimActive, met: dimActive >= rank.eligibility.minDimensionsActive },
    { label: "Trials Verified", required: rank.eligibility.minTrialsVerified, current: trialsVer, met: trialsVer >= rank.eligibility.minTrialsVerified },
    { label: "Scripture Studied", required: rank.eligibility.minScriptureStudied, current: scripture, met: scripture >= rank.eligibility.minScriptureStudied },
  ];

  const crucible = crucibleDecisionsCount(state);
  const mightyTrials = mightyTrialsVerifiedCount(state);
  const masteryObjs = masteryBoardObjectivesCompletedCount(state);

  const assessment = [
    { label: "Crucible Decisions", required: rank.assessmentRequires.crucibleDecisions, current: crucible, met: crucible >= rank.assessmentRequires.crucibleDecisions },
    { label: "Mighty Trials Verified", required: rank.assessmentRequires.mightyTrials, current: mightyTrials, met: mightyTrials >= rank.assessmentRequires.mightyTrials },
    { label: "Mastery Board Objectives", required: rank.assessmentRequires.masteryBoardObjectives, current: masteryObjs, met: masteryObjs >= rank.assessmentRequires.masteryBoardObjectives },
  ];

  const eligible = criteria.every((c) => c.met) && assessment.every((a) => a.met);
  return { rankId, eligible, criteria, assessment };
}

export function highestEligibleRank(state: HunterState): RankId {
  let highest: RankId = "initiate";
  for (const rank of RANKS) {
    if (rank.id === "initiate") continue;
    const e = computeRankEligibility(state, rank.id);
    if (e.eligible) highest = rank.id;
  }
  return highest;
}

export function parseRankId(rankStr: string): RankId {
  const lower = rankStr.toLowerCase();
  if (lower.includes("monarch")) return "monarch";
  if (lower.includes("master")) return "master";
  if (lower.includes("elite")) return "elite";
  if (lower.includes("adept")) return "adept";
  return "initiate";
}

export function nextRankAbove(currentRankStr: string): Rank | null {
  const current = parseRankId(currentRankStr);
  const idx = RANKS.findIndex((r) => r.id === current);
  if (idx < 0 || idx + 1 >= RANKS.length) return null;
  return RANKS[idx + 1];
}
