// Weight Training Lab — Programme templates.

import type { ProgramTemplate } from "@/lib/types";

export const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    id: "full_body",
    name: "Full Body",
    shortName: "FB",
    daysPerWeek: "2 to 4 days",
    description: "Each session trains the whole body. Best for beginners, low-frequency trainees, or those seeking general strength and muscle with minimal time investment.",
    emphasis: "strength",
    sampleSplits: [
      { day: "Day A", focus: "Full body strength", exercises: ["Back Squat", "Bench Press", "Barbell Row", "Overhead Press assistance", "Hanging Leg Raise"] },
      { day: "Day B", focus: "Full body — hinge emphasis", exercises: ["Deadlift", "Incline Press", "Lat Pulldown", "Lateral Raise", "Plank"] },
    ],
  },
  {
    id: "upper_lower",
    name: "Upper / Lower",
    shortName: "U/L",
    daysPerWeek: "4 days",
    description: "Two upper and two lower sessions per week. The classic strength and hypertrophy split. Allows higher per-muscle volume without sacrificing frequency.",
    emphasis: "strength",
    sampleSplits: [
      { day: "Upper A", focus: "Horizontal push / vertical pull", exercises: ["Bench Press", "Barbell Row", "Overhead Press", "Cable Fly", "Triceps Pushdown"] },
      { day: "Lower A", focus: "Squat emphasis", exercises: ["Back Squat", "Romanian Deadlift", "Walking Lunge", "Standing Calf Raise"] },
      { day: "Upper B", focus: "Vertical push / horizontal pull", exercises: ["Overhead Press", "Lat Pulldown", "Incline Press", "Face Pull", "Biceps Curl"] },
      { day: "Lower B", focus: "Hinge emphasis", exercises: ["Deadlift", "Front Squat", "Bulgarian Split Squat", "Lying Leg Curl"] },
    ],
  },
  {
    id: "push_pull_legs",
    name: "Push / Pull / Legs",
    shortName: "PPL",
    daysPerWeek: "3 to 6 days",
    description: "Cycles push, pull, and leg days. Popular for hypertrophy and recovery flexibility. Can be run 3-on/1-off or 6-on/1-off depending on recovery.",
    emphasis: "hypertrophy",
    sampleSplits: [
      { day: "Push", focus: "Chest / shoulders / triceps", exercises: ["Bench Press", "Overhead Press", "Incline Dumbbell Press", "Lateral Raise", "Triceps Pushdown"] },
      { day: "Pull", focus: "Back / biceps", exercises: ["Deadlift", "Pull-Up", "Barbell Row", "Face Pull", "Biceps Curl"] },
      { day: "Legs", focus: "Quads / hamstrings / calves", exercises: ["Back Squat", "Romanian Deadlift", "Leg Press", "Lying Leg Curl", "Calf Raise"] },
    ],
  },
  {
    id: "hybrid_performance",
    name: "Hybrid Performance",
    shortName: "HYB",
    daysPerWeek: "4 to 5 days",
    description: "Strength + calisthenics + athletic training. Designed for hunters who want to develop muscle alongside bodyweight skill and athletic performance. Integrates with Calisthenics Tree and Athletic Mastery.",
    emphasis: "hybrid",
    sampleSplits: [
      { day: "Strength", focus: "Compound strength", exercises: ["Back Squat", "Bench Press", "Barbell Row", "Overhead Press"] },
      { day: "Calisthenics", focus: "Skill work", exercises: ["Pull-Up", "Dip", "Handstand", "Muscle-up drills"] },
      { day: "Athletic", focus: "Speed / power", exercises: ["Broad Jump", "Sprint", "Lateral drills", "Deceleration work"] },
      { day: "Volume", focus: "Hypertrophy assistance", exercises: ["Incline Dumbbell Press", "Cable Row", "Lateral Raise", "Hammer Curl", "Triceps Pushdown"] },
    ],
  },
  {
    id: "bodybuilding",
    name: "Bodybuilding",
    shortName: "BB",
    daysPerWeek: "4 to 6 days",
    description: "Hypertrophy-oriented training with higher volume per muscle group and shorter rest periods. Emphasis on muscle isolation and metabolic stress.",
    emphasis: "hypertrophy",
    sampleSplits: [
      { day: "Chest / Triceps", focus: "Push hypertrophy", exercises: ["Bench Press", "Incline Dumbbell Bench", "Cable Fly", "Overhead Triceps Extension", "Triceps Pushdown"] },
      { day: "Back / Biceps", focus: "Pull hypertrophy", exercises: ["Lat Pulldown", "Barbell Row", "Cable Row", "Hammer Curl", "Biceps Curl"] },
      { day: "Legs", focus: "Lower-body volume", exercises: ["Back Squat", "Leg Press", "Lying Leg Curl", "Calf Raise", "Walking Lunge"] },
      { day: "Shoulders / Abs", focus: "Shoulders + core", exercises: ["Overhead Press", "Lateral Raise", "Face Pull", "Hanging Leg Raise", "Pallof Press"] },
    ],
  },
  {
    id: "strength",
    name: "Strength",
    shortName: "STR",
    daysPerWeek: "3 to 4 days",
    description: "Strength development with heavy loads on the big compound lifts. Lower rep ranges, longer rest, progressive overload as the central driver.",
    emphasis: "strength",
    sampleSplits: [
      { day: "Squat day", focus: "Lower-body max strength", exercises: ["Back Squat", "Front Squat", "Romanian Deadlift", "Standing Calf Raise"] },
      { day: "Bench day", focus: "Press max strength", exercises: ["Bench Press", "Overhead Press", "Incline Press", "Triceps Pushdown"] },
      { day: "Deadlift day", focus: "Pull max strength", exercises: ["Deadlift", "Barbell Row", "Pull-Up", "Face Pull"] },
    ],
  },
];

export const PROGRAM_BY_ID: Record<string, ProgramTemplate> = Object.fromEntries(
  PROGRAM_TEMPLATES.map((p) => [p.id, p]),
);
