// Weekly training program for the Train hub.
// Mirrors the original Shadow Ascension program contract:
// one active program, seven calendar days, sessions with muscle-group
// summaries, recovery days, and a regenerate cycle.

import type { WorkoutExercise } from "@/lib/types";
import { EXERCISES_BY_ID } from "@/data/weight-training/exercises";

export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export interface ProgramDay {
  day: Weekday;
  title: string;
  muscleGroups: string;
  estimatedMinutes: number;
  isRestDay: boolean;
  exerciseIds: string[];
}

export interface TrainingProgram {
  id: string;
  name: string;
  durationWeeks: number;
  days: ProgramDay[];
}

const PROGRAM_A: TrainingProgram = {
  id: "prog_calisthenics_body_control",
  name: "Calisthenics & Body Control",
  durationWeeks: 8,
  days: [
    { day: "Mon", title: "Upper Body Training", muscleGroups: "Chest · Back · Shoulders · Arms", estimatedMinutes: 30, isRestDay: false, exerciseIds: ["ex_bench_press", "ex_barbell_row", "ex_ohp", "ex_hammer_curl"] },
    { day: "Tue", title: "Lower Body & Core", muscleGroups: "Quads · Hamstrings · Core", estimatedMinutes: 30, isRestDay: false, exerciseIds: ["ex_back_squat", "ex_rdl", "ex_hanging_leg_raise", "ex_plank"] },
    { day: "Wed", title: "Active Recovery", muscleGroups: "Joints · Breathwork · Mobility", estimatedMinutes: 15, isRestDay: true, exerciseIds: ["ex_farmer_carry", "ex_pallof_press"] },
    { day: "Thu", title: "Push & Overhead Control", muscleGroups: "Chest · Shoulders · Triceps", estimatedMinutes: 30, isRestDay: false, exerciseIds: ["ex_dumbbell_bench", "ex_dumbbell_shoulder_press", "ex_lateral_raise", "ex_triceps_pushdown"] },
    { day: "Fri", title: "Pull & Calisthenics", muscleGroups: "Lats · Upper Back · Forearms", estimatedMinutes: 30, isRestDay: false, exerciseIds: ["ex_pullup", "ex_dumbbell_row", "ex_cable_row", "ex_face_pull"] },
    { day: "Sat", title: "Active Recovery", muscleGroups: "Joints · Breathwork · Mobility", estimatedMinutes: 15, isRestDay: true, exerciseIds: ["ex_farmer_carry", "ex_plank"] },
    { day: "Sun", title: "Active Recovery", muscleGroups: "Joints · Breathwork · Mobility", estimatedMinutes: 15, isRestDay: true, exerciseIds: ["ex_pallof_press", "ex_farmer_carry"] },
  ],
};

const PROGRAM_B: TrainingProgram = {
  id: "prog_strength_control",
  name: "Strength & Overhead Control",
  durationWeeks: 8,
  days: [
    { day: "Mon", title: "Upper Body Strength", muscleGroups: "Chest · Back · Shoulders · Arms", estimatedMinutes: 30, isRestDay: false, exerciseIds: ["ex_incline_press", "ex_pullup", "ex_dumbbell_row", "ex_biceps_curl"] },
    { day: "Tue", title: "Lower Body Power", muscleGroups: "Quads · Glutes · Core", estimatedMinutes: 30, isRestDay: false, exerciseIds: ["ex_front_squat", "ex_deadlift", "ex_split_squat", "ex_hanging_leg_raise"] },
    { day: "Wed", title: "Active Recovery", muscleGroups: "Joints · Breathwork · Mobility", estimatedMinutes: 15, isRestDay: true, exerciseIds: ["ex_pallof_press", "ex_farmer_carry"] },
    { day: "Thu", title: "Push & Press Volume", muscleGroups: "Chest · Shoulders · Triceps", estimatedMinutes: 30, isRestDay: false, exerciseIds: ["ex_dumbbell_bench", "ex_ohp", "ex_cable_fly", "ex_overhead_triceps"] },
    { day: "Fri", title: "Pull & Grip Control", muscleGroups: "Lats · Upper Back · Forearms", estimatedMinutes: 30, isRestDay: false, exerciseIds: ["ex_lat_pulldown", "ex_cable_row", "ex_face_pull", "ex_farmer_carry"] },
    { day: "Sat", title: "Active Recovery", muscleGroups: "Joints · Breathwork · Mobility", estimatedMinutes: 15, isRestDay: true, exerciseIds: ["ex_plank", "ex_pallof_press"] },
    { day: "Sun", title: "Active Recovery", muscleGroups: "Joints · Breathwork · Mobility", estimatedMinutes: 15, isRestDay: true, exerciseIds: ["ex_farmer_carry", "ex_plank"] },
  ],
};

export const PROGRAM_VARIANTS: TrainingProgram[] = [PROGRAM_A, PROGRAM_B];

export function getProgram(variantIndex = 0): TrainingProgram {
  return PROGRAM_VARIANTS[variantIndex % PROGRAM_VARIANTS.length];
}

export function buildSessionExercises(day: ProgramDay): WorkoutExercise[] {
  return day.exerciseIds
    .map((id) => EXERCISES_BY_ID[id])
    .filter(Boolean)
    .map((ex, i) => {
      const compound = ex.type === "compound";
      return {
        id: `we_${day.day}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        exerciseId: ex.id,
        exerciseName: ex.name,
        targetSets: compound ? 4 : 3,
        targetReps: compound ? "6-8" : "10-12",
        targetRpe: compound ? 8 : 7,
        restSeconds: compound ? 180 : 90,
        sets: [],
      } satisfies WorkoutExercise;
    });
}
