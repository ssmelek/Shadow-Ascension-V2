// Calisthenics Tree — SS Mastery Board.
// Long-term physical objectives with full pathways linked to skill catalog.

import type { CapabilityNode } from "@/lib/types";

export interface MasteryObjective {
  id: string;
  title: string;
  description: string;
  branch: string;
  difficulty: "elite" | "master" | "monarch";
  primarySkillId: string;
  supportingSkillIds: string[];
  standard: string;
}

export const MASTERY_BOARD: MasteryObjective[] = [
  { id: "mb_20_muscleups", title: "20 Strict Muscle-Ups", description: "Twenty consecutive strict bar muscle-ups at consistent quality.", branch: "dynamic", difficulty: "master", primarySkillId: "skill_muscle_up", supportingSkillIds: ["skill_chest_to_bar", "skill_dip_support", "skill_strict_pullup"], standard: "20 reps · video verified · no kip" },
  { id: "mb_one_arm_pullup", title: "One-Arm Pull-Up", description: "A single strict one-arm pull-up on each arm.", branch: "pulling", difficulty: "monarch", primarySkillId: "skill_one_arm_pullup", supportingSkillIds: ["skill_weighted_pullup", "skill_chest_to_bar"], standard: "1 rep each arm · strict · video verified" },
  { id: "mb_front_lever", title: "Front Lever", description: "A 5-second full front lever hold.", branch: "static", difficulty: "master", primarySkillId: "skill_front_lever", supportingSkillIds: ["skill_dragon_flag", "skill_strict_pullup"], standard: "5s hold · straight body · locked elbows" },
  { id: "mb_back_lever", title: "Back Lever", description: "A 5-second full back lever hold.", branch: "static", difficulty: "master", primarySkillId: "skill_back_lever", supportingSkillIds: ["skill_dip_support"], standard: "5s hold · straight body · locked elbows" },
  { id: "mb_human_flag", title: "Human Flag", description: "A 5-second full human flag hold.", branch: "static", difficulty: "master", primarySkillId: "skill_human_flag", supportingSkillIds: ["skill_dip_support", "skill_strict_pullup"], standard: "5s hold · straight body" },
  { id: "mb_handstand_pushup", title: "Handstand Push-Up", description: "Three strict wall-supported deficit handstand push-ups.", branch: "pushing", difficulty: "master", primarySkillId: "skill_handstand_pushup", supportingSkillIds: ["skill_handstand", "skill_pike_pushup"], standard: "3 strict reps · full ROM · wall" },
  { id: "mb_planche", title: "Full Planche", description: "A 5-second full planche hold.", branch: "static", difficulty: "monarch", primarySkillId: "skill_full_planche", supportingSkillIds: ["skill_tuck_planche", "skill_planche_lean"], standard: "5s hold · straight body · straight arms" },
  { id: "mb_pistol_squat", title: "Pistol Squat", description: "Five pistol squats per leg at consistent depth.", branch: "unilateral_lower", difficulty: "elite", primarySkillId: "skill_pistol_squat", supportingSkillIds: ["skill_shrimp_squat"], standard: "5 reps/leg · full depth · controlled" },
  { id: "mb_weighted_pullup", title: "Weighted Pull-Up — Bodyweight", description: "A strict pull-up with additional load equal to bodyweight.", branch: "pulling", difficulty: "elite", primarySkillId: "skill_weighted_pullup", supportingSkillIds: ["skill_strict_pullup"], standard: "1 rep at +100% BW · strict form" },
  { id: "mb_v_sit", title: "V-Sit Hold", description: "A 10-second V-sit hold at full compression.", branch: "core", difficulty: "master", primarySkillId: "skill_v_sit", supportingSkillIds: ["skill_l_sit", "skill_hollow_body"], standard: "10s hold · legs past vertical" },
];

export const MASTERY_BOARD_BY_ID: Record<string, MasteryObjective> = Object.fromEntries(
  MASTERY_BOARD.map((o) => [o.id, o]),
);

export function masteryObjectiveSkills(obj: MasteryObjective): string[] {
  return [obj.primarySkillId, ...obj.supportingSkillIds];
}

export type { CapabilityNode };
