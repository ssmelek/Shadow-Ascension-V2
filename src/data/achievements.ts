// Shadow Ascension — Achievements catalog and auto-detection engine.

import type { Achievement, HunterState } from "@/lib/types";
import {
  calisthenicsMasteredCount,
  pillarsDemonstratedCount,
  dimensionsActiveCount,
  trialsVerifiedCount,
  scriptureStudiedCount,
  crucibleDecisionsCount,
  masteryBoardObjectivesCompletedCount,
} from "./ranks";

type Predicate = (s: HunterState) => boolean;

export const ACHIEVEMENTS: Achievement[] = [
  { id: "ach_cal_first_mastered", category: "calisthenics", title: "First Skill Mastered", description: "Verify your first calisthenics skill as Mastered.", predicateId: "cal_first_mastered", xpReward: 50, iconHint: "Medal" },
  { id: "ach_cal_strict_pullup", category: "calisthenics", title: "The Strict Pull-Up", description: "Master the Strict Pull-Up — the gateway to advanced pulling.", predicateId: "cal_strict_pullup", xpReward: 75, iconHint: "ArrowBigDown" },
  { id: "ach_cal_muscle_up", category: "calisthenics", title: "The Muscle-Up", description: "Master the Bar Muscle-Up. The signature dynamic skill.", predicateId: "cal_muscle_up", xpReward: 200, iconHint: "Zap" },
  { id: "ach_cal_handstand", category: "calisthenics", title: "Inverted", description: "Master the Freestanding Handstand.", predicateId: "cal_handstand", xpReward: 150, iconHint: "ArrowBigUp" },
  { id: "ach_cal_5_mastered", category: "calisthenics", title: "Five Skills", description: "Master 5 distinct calisthenics skills.", predicateId: "cal_5_mastered", xpReward: 100, iconHint: "Trophy" },
  { id: "ach_cal_mastery_board_1", category: "calisthenics", title: "Board Eligible", description: "Complete your first SS Mastery Board objective.", predicateId: "cal_mastery_board_1", xpReward: 250, iconHint: "Crown" },

  { id: "ach_mf_first_scenario", category: "mastery_forge", title: "First Crucible", description: "Complete your first Tactical Crucible scenario with reasoning and reflection.", predicateId: "mf_first_scenario", xpReward: 50, iconHint: "Compass" },
  { id: "ach_mf_5_scenarios", category: "mastery_forge", title: "Five Decisions", description: "Complete 5 Tactical Crucible scenarios.", predicateId: "mf_5_scenarios", xpReward: 100, iconHint: "FlaskConical" },
  { id: "ach_mf_all_scenarios", category: "mastery_forge", title: "The Strategist", description: "Complete all 10 Tactical Crucible scenarios.", predicateId: "mf_all_scenarios", xpReward: 300, iconHint: "ScrollText" },
  { id: "ach_mf_first_journal", category: "mastery_forge", title: "First Decision Recorded", description: "Save your first Decision Record in the Strategic Journal.", predicateId: "mf_first_journal", xpReward: 30, iconHint: "BookOpen" },
  { id: "ach_mf_5_pillars", category: "mastery_forge", title: "Five Pillars Demonstrated", description: "Demonstrate capability in 5 of the Ten Pillars.", predicateId: "mf_5_pillars", xpReward: 150, iconHint: "Columns3" },

  { id: "ach_gib_first_scripture", category: "gibborim", title: "First Word", description: "Complete your first Scripture Codex study.", predicateId: "gib_first_scripture", xpReward: 50, iconHint: "BookOpen" },
  { id: "ach_gib_all_scripture", category: "gibborim", title: "Scripture Scholar", description: "Complete all 7 Scripture Codex studies.", predicateId: "gib_all_scripture", xpReward: 300, iconHint: "GraduationCap" },
  { id: "ach_gib_first_trial", category: "gibborim", title: "First Trial", description: "Verify your first Mighty Men Trial.", predicateId: "gib_first_trial", xpReward: 75, iconHint: "Sword" },
  { id: "ach_gib_3_trials", category: "gibborim", title: "Three Trials", description: "Verify 3 Mighty Men Trials.", predicateId: "gib_3_trials", xpReward: 150, iconHint: "Swords" },
  { id: "ach_gib_5_commitments", category: "gibborim", title: "Five Commitments", description: "Complete 5 virtue commitments.", predicateId: "gib_5_commitments", xpReward: 50, iconHint: "Heart" },

  { id: "ach_hun_first_session", category: "milestone", title: "First Session", description: "Log your first training session.", predicateId: "hun_first_session", xpReward: 25, iconHint: "Dumbbell" },
  { id: "ach_hun_10_sessions", category: "milestone", title: "Ten Sessions", description: "Log 10 training sessions.", predicateId: "hun_10_sessions", xpReward: 100, iconHint: "Activity" },
  { id: "ach_hun_xp_500", category: "milestone", title: "500 XP", description: "Accumulate 500 total XP.", predicateId: "hun_xp_500", xpReward: 50, iconHint: "Sparkles" },
  { id: "ach_hun_xp_2000", category: "milestone", title: "2000 XP", description: "Accumulate 2000 total XP.", predicateId: "hun_xp_2000", xpReward: 200, iconHint: "Star" },
  { id: "ach_hun_adept", category: "hunter", title: "Adept", description: "Be assessed and pass the Adept rank.", predicateId: "hun_adept", xpReward: 100, iconHint: "Shield" },
  { id: "ach_hun_master", category: "hunter", title: "Master", description: "Be assessed and pass the Master rank.", predicateId: "hun_master", xpReward: 500, iconHint: "Crown" },

  { id: "ach_wt_first_session", category: "milestone", title: "First Blood", description: "Complete your first logged strength session.", predicateId: "wt_first_session", xpReward: 50, iconHint: "Dumbbell" },
  { id: "ach_wt_10_sessions", category: "milestone", title: "The Foundation", description: "Complete 10 training sessions.", predicateId: "wt_10_sessions", xpReward: 100, iconHint: "Activity" },
  { id: "ach_wt_first_pr", category: "weight_training", title: "First PR", description: "Record your first personal record.", predicateId: "wt_first_pr", xpReward: 75, iconHint: "Award" },
  { id: "ach_wt_5_prs", category: "weight_training", title: "The Iron Standard", description: "Record 5 personal records across multiple movement patterns.", predicateId: "wt_5_prs", xpReward: 200, iconHint: "Trophy" },
  { id: "ach_wt_volume_10k", category: "weight_training", title: "Ten Tonne", description: "Accumulate 10,000 kg total training volume.", predicateId: "wt_volume_10k", xpReward: 150, iconHint: "BarChart3" },

  { id: "ach_at_first_session", category: "milestone", title: "First Flight", description: "Complete your first athletic session.", predicateId: "at_first_session", xpReward: 50, iconHint: "Zap" },
  { id: "ach_at_5_sessions", category: "milestone", title: "Five Athletic Sessions", description: "Complete 5 athletic training sessions.", predicateId: "at_5_sessions", xpReward: 100, iconHint: "Activity" },
  { id: "ach_at_first_skill", category: "athletic", title: "First Skill", description: "Mark your first athletic skill as In Training.", predicateId: "at_first_skill", xpReward: 50, iconHint: "GitBranch" },
  { id: "ach_at_3_domains", category: "athletic", title: "The Athlete", description: "Train across 3 or more athletic domains.", predicateId: "at_3_domains", xpReward: 150, iconHint: "Medal" },
  { id: "ach_at_broad_jump", category: "athletic", title: "The Spring", description: "Mark Broad Jump as Mastered (full pathway complete).", predicateId: "at_broad_jump", xpReward: 200, iconHint: "ArrowUpRight" },

  { id: "ach_sf_first_session", category: "milestone", title: "Fortress Builder", description: "Complete your first structural session.", predicateId: "sf_first_session", xpReward: 50, iconHint: "Shield" },
  { id: "ach_sf_10_sessions", category: "milestone", title: "Patient Builder", description: "Complete 10 structural sessions with consistent tracking.", predicateId: "sf_10_sessions", xpReward: 100, iconHint: "Award" },
  { id: "ach_sf_3_domains", category: "structural", title: "The Reinforced Hunter", description: "Train across 3 or more structural domains.", predicateId: "sf_3_domains", xpReward: 150, iconHint: "ShieldCheck" },
  { id: "ach_sf_skill_prep", category: "structural", title: "Skill Support", description: "Complete a skill preparation protocol (muscle-up, handstand, or pistol).", predicateId: "sf_skill_prep", xpReward: 100, iconHint: "Sword" },
];

const PREDICATES: Record<string, Predicate> = {
  cal_first_mastered: (s) => calisthenicsMasteredCount(s) >= 1,
  cal_strict_pullup: (s) => s.progression["skill_strict_pullup"]?.status === "mastered",
  cal_muscle_up: (s) => s.progression["skill_muscle_up"]?.status === "mastered",
  cal_handstand: (s) => s.progression["skill_handstand"]?.status === "mastered",
  cal_5_mastered: (s) => calisthenicsMasteredCount(s) >= 5,
  cal_mastery_board_1: (s) => masteryBoardObjectivesCompletedCount(s) >= 1,

  mf_first_scenario: (s) => crucibleDecisionsCount(s) >= 1,
  mf_5_scenarios: (s) => crucibleDecisionsCount(s) >= 5,
  mf_all_scenarios: (s) => crucibleDecisionsCount(s) >= 10,
  mf_first_journal: (s) => s.journal.some((j) => j.type === "decision_record"),
  mf_5_pillars: (s) => pillarsDemonstratedCount(s) >= 5,

  gib_first_scripture: (s) => scriptureStudiedCount(s) >= 1,
  gib_all_scripture: (s) => scriptureStudiedCount(s) >= 7,
  gib_first_trial: (s) => trialsVerifiedCount(s) >= 1,
  gib_3_trials: (s) => trialsVerifiedCount(s) >= 3,
  gib_5_commitments: (s) => s.commitments.filter((c) => c.status === "completed").length >= 5,

  hun_first_session: (s) => s.sessions.length >= 1,
  hun_10_sessions: (s) => s.sessions.length >= 10,
  hun_xp_500: (s) => s.totalXp >= 500,
  hun_xp_2000: (s) => s.totalXp >= 2000,
  hun_adept: (s) => s.rankAssessments.some((r) => r.rankId === "adept" && r.outcome === "passed"),
  hun_master: (s) => s.rankAssessments.some((r) => r.rankId === "master" && r.outcome === "passed"),

  wt_first_session: (s) => s.workoutSessions.length >= 1,
  wt_10_sessions: (s) => s.workoutSessions.length >= 10,
  wt_first_pr: (s) => s.prRecords.length >= 1,
  wt_5_prs: (s) => s.prRecords.length >= 5,
  wt_volume_10k: (s) => s.workoutSessions.reduce((sum, w) => sum + w.totalVolumeKg, 0) >= 10000,

  at_first_session: (s) => s.athleticSessions.length >= 1,
  at_5_sessions: (s) => s.athleticSessions.length >= 5,
  at_first_skill: (s) => Object.values(s.athleticProgress).some((p) => p.status === "in_progress" || p.status === "verified" || p.status === "mastered"),
  at_3_domains: (s) => { const domains = new Set(s.athleticSessions.map((sess) => sess.focus)); return domains.size >= 3; },
  at_broad_jump: (s) => s.athleticProgress["askill_broad_jump"]?.status === "mastered",

  sf_first_session: (s) => s.structuralSessions.length >= 1,
  sf_10_sessions: (s) => s.structuralSessions.length >= 10,
  sf_3_domains: (s) => { const domains = new Set(s.structuralSessions.map((sess) => sess.domainId)); return domains.size >= 3; },
  sf_skill_prep: (s) => s.structuralSessions.some((sess) => ["skill_prep_muscle_up", "skill_prep_handstand", "skill_prep_pistol"].includes(sess.protocolId)),
};

export const ACHIEVEMENTS_BY_ID: Record<string, Achievement> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

export function detectNewlyEarned(state: HunterState): string[] {
  const unlocked = new Set(state.unlockedAchievements);
  return ACHIEVEMENTS.filter((a) => {
    if (unlocked.has(a.id)) return false;
    const pred = PREDICATES[a.predicateId];
    return pred ? pred(state) : false;
  }).map((a) => a.id);
}

export function getUnlockedAchievements(state: HunterState): Achievement[] {
  return state.unlockedAchievements.map((id) => ACHIEVEMENTS_BY_ID[id]).filter(Boolean);
}

export function getLockedAchievements(state: HunterState): Achievement[] {
  const unlocked = new Set(state.unlockedAchievements);
  return ACHIEVEMENTS.filter((a) => !unlocked.has(a.id));
}
