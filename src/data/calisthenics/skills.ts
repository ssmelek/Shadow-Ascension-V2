// Calisthenics Tree — Skill Catalog.
// Each skill is a CapabilityNode with prerequisites, objectives, attributes.
// The Muscle-Up node includes the full Stage 0 to 7 pathway; other advanced
// skills include a condensed stage list to demonstrate extensibility.

import type { CapabilityNode, CapabilityStage } from "@/lib/types";
import { MUSCLE_UP_NODE } from "./muscle-up";

const activeHang: CapabilityNode = {
  id: "skill_active_hang",
  disciplineId: "calisthenics",
  title: "Active Hang",
  subtitle: "Structural readiness",
  description: "Shoulder-engaged hang from a bar. The foundation of all pulling work.",
  branch: "pulling",
  difficulty: "initiate",
  prerequisites: [],
  objectives: ["Maintain shoulder packed position.", "Sustain 30+ seconds without pain.", "Build grip tolerance."],
  attributes: { END: 1, VIT: 1, WIL: 1 },
  stages: [{ id: "ah_s1", title: "Stage 1 · Position", objectives: ["Dead hang with relaxed shoulders.", "Engage scapulae downward.", "Sustain."], gate: "30s hold, no discomfort." }],
};

const scapularPullup: CapabilityNode = {
  id: "skill_scapular_pullup",
  disciplineId: "calisthenics",
  title: "Scapular Pull-Up",
  subtitle: "Pulling initiation",
  description: "Pull from a dead hang using only scapular retraction and depression. No arm bend.",
  branch: "pulling",
  difficulty: "initiate",
  prerequisites: ["skill_active_hang"],
  objectives: ["Initiate pull from scapulae, not arms.", "Full range depression and retraction.", "Controlled return to dead hang."],
  attributes: { STR: 1, WIL: 1 },
};

const invertedRow: CapabilityNode = {
  id: "skill_inverted_row",
  disciplineId: "calisthenics",
  title: "Inverted Row",
  subtitle: "Horizontal pulling",
  description: "Bodyweight row from a bar or rings. Develops horizontal pulling strength.",
  branch: "pulling",
  difficulty: "initiate",
  prerequisites: ["skill_active_hang"],
  objectives: ["Maintain rigid body line.", "Pull chest to bar.", "Full scapular retraction at top."],
  attributes: { STR: 1, END: 1, VIT: 1 },
};

const strictPullup: CapabilityNode = {
  id: "skill_strict_pullup",
  disciplineId: "calisthenics",
  title: "Strict Pull-Up",
  subtitle: "Vertical pulling",
  description: "Chin over bar, full hang start, no kip. The gateway to advanced pulling.",
  branch: "pulling",
  difficulty: "adept",
  prerequisites: ["skill_scapular_pullup", "skill_inverted_row"],
  objectives: ["Pull from full dead hang.", "Chin clears bar.", "Lower under control.", "Achieve 5 strict reps."],
  attributes: { STR: 2, END: 1, WIL: 1 },
};

const chinUp: CapabilityNode = {
  id: "skill_chinup",
  disciplineId: "calisthenics",
  title: "Chin-Up",
  subtitle: "Supine vertical pulling",
  description: "Pull-up with supinated grip. Emphasises biceps and shorter lever mechanics.",
  branch: "pulling",
  difficulty: "adept",
  prerequisites: ["skill_scapular_pullup"],
  objectives: ["Full range chin-over-bar.", "Controlled tempo.", "5+ reps."],
  attributes: { STR: 2, END: 1 },
};

const chestToBar: CapabilityNode = {
  id: "skill_chest_to_bar",
  disciplineId: "calisthenics",
  title: "Chest-to-Bar Pull-Up",
  subtitle: "Explosive pulling",
  description: "Pull chest (not just chin) to contact the bar. Required height for muscle-up transition.",
  branch: "pulling",
  difficulty: "elite",
  prerequisites: ["skill_strict_pullup"],
  objectives: ["Develop higher pulling trajectory.", "Maintain controlled scapular mechanics.", "Avoid uncontrolled swinging."],
  attributes: { STR: 2, WIL: 1 },
};

const explosivePullup: CapabilityNode = {
  id: "skill_explosive_pullup",
  disciplineId: "calisthenics",
  title: "Explosive Pull-Up",
  subtitle: "Dynamic pulling",
  description: "Fast concentric pull-up driving the chest above bar height.",
  branch: "dynamic",
  difficulty: "elite",
  prerequisites: ["skill_strict_pullup"],
  objectives: ["Maximise concentric velocity.", "Maintain full range.", "Land softly in dead hang."],
  attributes: { STR: 2, END: 1 },
};

const weightedPullup: CapabilityNode = {
  id: "skill_weighted_pullup",
  disciplineId: "calisthenics",
  title: "Weighted Pull-Up",
  subtitle: "Loaded pulling",
  description: "Strict pull-up with additional loading. Builds absolute pulling strength.",
  branch: "pulling",
  difficulty: "elite",
  prerequisites: ["skill_strict_pullup"],
  objectives: ["Maintain strict form under load.", "Progress loading gradually.", "1RM testing."],
  attributes: { STR: 3, VIT: 1 },
};

const oneArmPullup: CapabilityNode = {
  id: "skill_one_arm_pullup",
  disciplineId: "calisthenics",
  title: "One-Arm Pull-Up",
  subtitle: "Unilateral pulling",
  description: "Strict single-arm pull-up. The apex of relative pulling strength.",
  branch: "pulling",
  difficulty: "monarch",
  prerequisites: ["skill_weighted_pullup", "skill_chest_to_bar"],
  objectives: ["Control negative phase.", "Assisted single-arm reps.", "First strict rep."],
  attributes: { STR: 3, WIL: 2 },
};

const pushup: CapabilityNode = {
  id: "skill_pushup",
  disciplineId: "calisthenics",
  title: "Push-Up",
  subtitle: "Horizontal pushing",
  description: "Strict push-up with body line and full range.",
  branch: "pushing",
  difficulty: "initiate",
  prerequisites: [],
  objectives: ["Body line.", "Chest to floor.", "Full lockout.", "20+ reps."],
  attributes: { STR: 1, END: 1 },
};

const pikePushup: CapabilityNode = {
  id: "skill_pike_pushup",
  disciplineId: "calisthenics",
  title: "Pike Push-Up",
  subtitle: "Vertical pushing intro",
  description: "Pike-position push-up loading shoulders vertically. Gateway to handstand push-ups.",
  branch: "pushing",
  difficulty: "adept",
  prerequisites: ["skill_pushup"],
  objectives: ["Stack hips over shoulders.", "Control descent to head.", "Drive through full lockout."],
  attributes: { STR: 1, VIT: 1 },
};

const dipSupport: CapabilityNode = {
  id: "skill_dip_support",
  disciplineId: "calisthenics",
  title: "Dip Support Hold",
  subtitle: "Vertical support",
  description: "Stable top-of-dip support hold. Foundation for dips, muscle-up finishing and ring work.",
  branch: "pushing",
  difficulty: "adept",
  prerequisites: ["skill_pushup"],
  objectives: ["Locked elbows.", "Depressed scapulae.", "15s+ hold."],
  attributes: { STR: 1, VIT: 1, WIL: 1 },
};

const parallelDip: CapabilityNode = {
  id: "skill_parallel_dip",
  disciplineId: "calisthenics",
  title: "Parallel Bar Dip",
  subtitle: "Vertical pushing",
  description: "Full range dip on parallel bars with shoulder below elbow at bottom.",
  branch: "pushing",
  difficulty: "adept",
  prerequisites: ["skill_dip_support"],
  objectives: ["Full shoulder below elbow.", "Drive to locked support.", "8+ reps."],
  attributes: { STR: 2, END: 1 },
};

const handstand: CapabilityNode = {
  id: "skill_handstand",
  disciplineId: "calisthenics",
  title: "Freestanding Handstand",
  subtitle: "Balance & inversion",
  description: "Freestanding inverted balance hold against the wall, then free.",
  branch: "pushing",
  difficulty: "elite",
  prerequisites: ["skill_pike_pushup", "skill_dip_support"],
  objectives: ["Wall hold 60s.", "Chest-to-wall alignment.", "Freestanding 30s."],
  attributes: { VIT: 2, WIL: 2, END: 1 },
};

const handstandPushup: CapabilityNode = {
  id: "skill_handstand_pushup",
  disciplineId: "calisthenics",
  title: "Handstand Push-Up",
  subtitle: "Vertical pushing mastery",
  description: "Strict handstand push-up against wall, progressing to freestanding and full ROM.",
  branch: "pushing",
  difficulty: "master",
  prerequisites: ["skill_handstand", "skill_pike_pushup"],
  objectives: ["Wall HSPU full ROM.", "Freestanding HSPU.", "Deficit HSPU."],
  attributes: { STR: 3, VIT: 2, WIL: 2 },
};

const plancheLean: CapabilityNode = {
  id: "skill_planche_lean",
  disciplineId: "calisthenics",
  title: "Planche Lean",
  subtitle: "Planche preparation",
  description: "Forward lean in support hold. Builds straight-arm pushing and shoulder lean tolerance.",
  branch: "static",
  difficulty: "elite",
  prerequisites: ["skill_dip_support"],
  objectives: ["Lean shoulders past wrists.", "Hold 30s.", "Progressive forward lean."],
  attributes: { STR: 2, VIT: 2, WIL: 1 },
};

const tuckPlanche: CapabilityNode = {
  id: "skill_tuck_planche",
  disciplineId: "calisthenics",
  title: "Tuck Planche",
  subtitle: "Isometric pushing",
  description: "Tuck planche hold with knees tucked, hips at shoulder height.",
  branch: "static",
  difficulty: "elite",
  prerequisites: ["skill_planche_lean"],
  objectives: ["Hips level with shoulders.", "Locked elbows.", "Hold 15s."],
  attributes: { STR: 2, VIT: 2, WIL: 2 },
};

const fullPlanche: CapabilityNode = {
  id: "skill_full_planche",
  disciplineId: "calisthenics",
  title: "Full Planche",
  subtitle: "Isometric pushing mastery",
  description: "Body extended parallel to floor on straight arms. The apex of straight-arm pushing.",
  branch: "static",
  difficulty: "monarch",
  prerequisites: ["skill_tuck_planche"],
  objectives: ["Straight body line.", "Locked elbows.", "Hold 5s+"],
  attributes: { STR: 3, VIT: 3, WIL: 3 },
};

const hollowBody: CapabilityNode = {
  id: "skill_hollow_body",
  disciplineId: "calisthenics",
  title: "Hollow Body Hold",
  subtitle: "Core compression foundation",
  description: "Hollow body position on the floor. The shape beneath every compression skill.",
  branch: "core",
  difficulty: "initiate",
  prerequisites: [],
  objectives: ["Lower back pressed to floor.", "Straight body line.", "60s hold."],
  attributes: { END: 1, VIT: 1, WIL: 1 },
};

const hangingLegRaise: CapabilityNode = {
  id: "skill_hanging_leg_raise",
  disciplineId: "calisthenics",
  title: "Hanging Leg Raise",
  subtitle: "Vertical compression",
  description: "Strict toes-to-bar from a dead hang. Builds compression strength in extension.",
  branch: "core",
  difficulty: "adept",
  prerequisites: ["skill_hollow_body", "skill_active_hang"],
  objectives: ["Toes to bar.", "No swing.", "8+ reps."],
  attributes: { STR: 2, END: 1, VIT: 1 },
};

const lSit: CapabilityNode = {
  id: "skill_l_sit",
  disciplineId: "calisthenics",
  title: "L-Sit",
  subtitle: "Compression hold",
  description: "L-sit hold on floor, parallettes or rings.",
  branch: "core",
  difficulty: "elite",
  prerequisites: ["skill_hollow_body"],
  objectives: ["Legs fully extended.", "Hips above hands.", "Hold 20s."],
  attributes: { STR: 2, VIT: 2, WIL: 1 },
};

const vSit: CapabilityNode = {
  id: "skill_v_sit",
  disciplineId: "calisthenics",
  title: "V-Sit",
  subtitle: "Advanced compression",
  description: "V-sit hold with legs raised past vertical toward the head.",
  branch: "core",
  difficulty: "master",
  prerequisites: ["skill_l_sit"],
  objectives: ["Legs past vertical.", "Locked knees.", "Hold 10s."],
  attributes: { STR: 2, VIT: 2, WIL: 2 },
};

const dragonFlag: CapabilityNode = {
  id: "skill_dragon_flag",
  disciplineId: "calisthenics",
  title: "Dragon Flag",
  subtitle: "Anti-extension core",
  description: "Bruce Lee's signature hold. Body inverted on shoulders, supported by one post.",
  branch: "core",
  difficulty: "elite",
  prerequisites: ["skill_hollow_body"],
  objectives: ["Straight body line.", "Slow negatives.", "Hold 15s."],
  attributes: { STR: 2, VIT: 2, WIL: 1 },
};

const frontLever: CapabilityNode = {
  id: "skill_front_lever",
  disciplineId: "calisthenics",
  title: "Front Lever",
  subtitle: "Isometric pulling",
  description: "Body held horizontal face-up, suspended from a bar by straight arms.",
  branch: "static",
  difficulty: "master",
  prerequisites: ["skill_strict_pullup", "skill_dragon_flag"],
  objectives: ["Tuck to adv tuck to straddle to full.", "Locked elbows.", "Hold 5s full."],
  attributes: { STR: 3, VIT: 3, WIL: 2 },
};

const backLever: CapabilityNode = {
  id: "skill_back_lever",
  disciplineId: "calisthenics",
  title: "Back Lever",
  subtitle: "Isometric pulling",
  description: "Body held horizontal face-down, suspended by straight arms.",
  branch: "static",
  difficulty: "master",
  prerequisites: ["skill_dip_support"],
  objectives: ["Skin-the-cat tolerance.", "Tuck progression.", "Hold 5s full."],
  attributes: { STR: 2, VIT: 3, WIL: 2 },
};

const humanFlag: CapabilityNode = {
  id: "skill_human_flag",
  disciplineId: "calisthenics",
  title: "Human Flag",
  subtitle: "Lateral isometric",
  description: "Body held vertical sideways against a pole, supported by one arm.",
  branch: "static",
  difficulty: "master",
  prerequisites: ["skill_dip_support", "skill_strict_pullup"],
  objectives: ["Stable top-arm push.", "Bottom-arm pull.", "Hold 5s+."],
  attributes: { STR: 3, VIT: 2, WIL: 2 },
};

const muscleUpTransition: CapabilityNode = {
  id: "skill_mu_transition",
  disciplineId: "calisthenics",
  title: "Transition Drill",
  subtitle: "Muscle-up transition",
  description: "Low-bar and assisted transition drills that move the body from above-pull to support.",
  branch: "dynamic",
  difficulty: "elite",
  prerequisites: ["skill_chest_to_bar", "skill_dip_support"],
  objectives: ["Smooth elbow rotation.", "Maintain height through transition.", "Land in support."],
  attributes: { STR: 2, WIL: 1 },
};

const ringMuscleUp: CapabilityNode = {
  id: "skill_ring_muscle_up",
  disciplineId: "calisthenics",
  title: "Ring Muscle-Up",
  subtitle: "Dynamic mastery",
  description: "Muscle-up on rings, deeper transition, false grip, higher rotational demand.",
  branch: "dynamic",
  difficulty: "master",
  prerequisites: ["skill_muscle_up"],
  objectives: ["False grip setup.", "Deep ring transition.", "Stable support on rings."],
  attributes: { STR: 3, VIT: 2, WIL: 2 },
};

const shrimpSquat: CapabilityNode = {
  id: "skill_shrimp_squat",
  disciplineId: "calisthenics",
  title: "Shrimp Squat",
  subtitle: "Unilateral lower",
  description: "Heel-grab back squat. Builds unilateral strength and balance.",
  branch: "unilateral_lower",
  difficulty: "adept",
  prerequisites: [],
  objectives: ["Heel grab.", "Full depth.", "8+ reps per leg."],
  attributes: { STR: 2, VIT: 1, WIL: 1 },
};

const pistolSquat: CapabilityNode = {
  id: "skill_pistol_squat",
  disciplineId: "calisthenics",
  title: "Pistol Squat",
  subtitle: "Unilateral mastery",
  description: "Single-leg squat with the other leg extended forward.",
  branch: "unilateral_lower",
  difficulty: "elite",
  prerequisites: ["skill_shrimp_squat"],
  objectives: ["Extended front leg.", "Full depth.", "5+ reps per leg."],
  attributes: { STR: 2, VIT: 2, WIL: 1, END: 1 },
};

export const SKILL_CATALOG: CapabilityNode[] = [
  activeHang, scapularPullup, invertedRow, strictPullup, chinUp, chestToBar, explosivePullup, weightedPullup, oneArmPullup,
  pushup, pikePushup, dipSupport, parallelDip, handstand, handstandPushup,
  plancheLean, tuckPlanche, fullPlanche,
  hollowBody, hangingLegRaise, lSit, vSit, dragonFlag,
  frontLever, backLever, humanFlag,
  muscleUpTransition, MUSCLE_UP_NODE, ringMuscleUp,
  shrimpSquat, pistolSquat,
];

export const SKILLS_BY_ID: Record<string, CapabilityNode> = Object.fromEntries(
  SKILL_CATALOG.map((s) => [s.id, s]),
);

export const SKILLS_BY_BRANCH: Record<string, CapabilityNode[]> = SKILL_CATALOG.reduce(
  (acc, s) => {
    const b = s.branch ?? "misc";
    if (!acc[b]) acc[b] = [];
    acc[b].push(s);
    return acc;
  },
  {} as Record<string, CapabilityNode[]>,
);

export const MUSCLE_UP_ASSESSMENT = {
  id: "assess_muscle_up",
  capabilityId: "skill_muscle_up",
  title: "Bar Muscle-Up Verification",
  criteria: [
    { id: "c1", title: "Strict Execution", description: "No kip, no excessive swing.", required: true },
    { id: "c2", title: "Full Transition", description: "Smooth rotation through the transition.", required: true },
    { id: "c3", title: "Stable Support", description: "Locked support above bar at finish.", required: true },
    { id: "c4", title: "Repeatable", description: "Two consecutive reps at the same quality.", required: true },
  ],
  requiredEvidence: ["video", "performance"] as const,
  passingRequirements: { minReps: 2, verifiedByCoach: true },
};
