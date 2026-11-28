// Calisthenics Tree — Bar Muscle-Up complete development pathway.
// Demonstrates the depth every advanced skill should reach:
// Stage 0 to 7 with gates between each stage.

import type { CapabilityNode, CapabilityStage } from "@/lib/types";

export const MUSCLE_UP_STAGES: CapabilityStage[] = [
  {
    id: "mu_s0",
    title: "Stage 0 · Structural Readiness",
    objectives: [
      "Active hang with scapular engagement.",
      "Comfortable overhead positioning.",
      "Grip capacity for sustained hangs.",
      "Wrist preparation and shoulder tolerance.",
    ],
    gate: "Demonstrate control and appropriate tolerance before advanced pulling or transition work.",
  },
  {
    id: "mu_s1",
    title: "Stage 1 · Pulling Foundation",
    objectives: [
      "Dead hangs (30s+).",
      "Scapular pull-ups (sets of 8).",
      "Inverted rows with full range.",
      "Strict pull-ups, chin over bar.",
      "Chin-ups.",
    ],
    gate: "Consistent strict pulling with full, controlled range of motion. Standard configurable to the user's level and coaching protocol.",
  },
  {
    id: "mu_s2",
    title: "Stage 2 · Explosive Pulling",
    objectives: [
      "Fast concentric pull-ups.",
      "High pull-ups (chest to bar).",
      "Chest-to-bar pull-ups.",
      "Explosive pull-ups with controlled descent.",
    ],
    gate: "Sufficient height and control in the pulling movement, not merely repetitions completed.",
  },
  {
    id: "mu_s3",
    title: "Stage 3 · Dip & Support Mastery",
    objectives: [
      "Support holds on bar/rings (15s+).",
      "Controlled dips with full range.",
      "Stable top position.",
      "Progressive shoulder and elbow loading.",
    ],
    gate: "Demonstrated stable support and sufficient pushing strength for the transition and finishing phase.",
  },
  {
    id: "mu_s4",
    title: "Stage 4 · Transition",
    objectives: [
      "Low-bar transitions.",
      "Assisted transitions.",
      "False-grip practice where appropriate.",
      "Band-assisted transition drills.",
      "Controlled transition negatives.",
    ],
    gate: "Smooth transition mechanics and controlled positions.",
  },
  {
    id: "mu_s5",
    title: "Stage 5 · Assisted Muscle-Up",
    objectives: [
      "Appropriate band-assisted muscle-up.",
      "Technique rehearsal.",
      "Transition coordination.",
      "Controlled finishing position.",
    ],
    gate: "Consistent controlled repetitions without relying on uncontrolled momentum or painful movement.",
  },
  {
    id: "mu_s6",
    title: "Stage 6 · Strict Muscle-Up",
    objectives: [
      "First strict muscle-up.",
      "Repeatable strict muscle-up.",
      "Multiple repetitions.",
      "Sets of strict muscle-ups (3+).",
    ],
    gate: "Repeatable strict execution verified by video and assessment.",
  },
  {
    id: "mu_s7",
    title: "Stage 7 · Advanced Mastery",
    objectives: [
      "Higher repetition sets (5+).",
      "Weighted muscle-ups where appropriate.",
      "Ring muscle-up pathway initiated.",
      "Advanced variations with control.",
    ],
    gate: "Sustained quality across volume and loading. Mastery Board eligibility.",
  },
];

export const MUSCLE_UP_NODE: CapabilityNode = {
  id: "skill_muscle_up",
  disciplineId: "calisthenics",
  title: "Bar Muscle-Up",
  subtitle: "Advanced Dynamic Skill",
  description:
    "Transition from below the bar to stable support above it with control. The signature dynamic skill of the pulling pathway.",
  branch: "dynamic",
  difficulty: "elite",
  prerequisites: ["skill_strict_pullup", "skill_chest_to_bar", "skill_dip_support"],
  objectives: [
    "Develop the explosive pulling height required to clear the bar.",
    "Establish stable support and dip strength above the bar.",
    "Train the transition, the technical heart of the movement.",
    "Produce a strict, repeatable muscle-up without momentum reliance.",
  ],
  attributes: { STR: 3, END: 2, VIT: 1, WIL: 2 },
  stages: MUSCLE_UP_STAGES,
  assessmentId: "assess_muscle_up",
};
