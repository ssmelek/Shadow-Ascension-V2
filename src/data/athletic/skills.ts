// Athletic Mastery — Athletic Skill Tree.

import type { AthleticSkill } from "@/lib/types";
import type { CapabilityStage } from "@/lib/types";

const broadJumpStages: CapabilityStage[] = [
  { id: "bj_s1", title: "Stage 1 · Foundation", objectives: ["Squat pattern competency.", "Balance.", "Basic landing control.", "Lower-body strength foundation."], gate: "Demonstrate controlled squat to depth and stable bilateral landing." },
  { id: "bj_s2", title: "Stage 2 · Landing Mastery", objectives: ["Controlled jump and landing.", "Stable posture.", "Appropriate knee, hip and ankle control.", "Consistent technique."], gate: "Repeated bilateral landings without valgus collapse or loss of balance." },
  { id: "bj_s3", title: "Stage 3 · Horizontal Power", objectives: ["Progressive horizontal jumping.", "Appropriate force production.", "Landing mechanics maintained."], gate: "Controlled broad jumps at moderate distance with stable landings." },
  { id: "bj_s4", title: "Stage 4 · Broad Jump Assessment", objectives: ["Standardised measurement.", "Consistent starting conditions.", "Multiple attempts with appropriate rest.", "Record best result and consistency."], gate: "Three measured attempts with consistent protocol and repeatable technique." },
  { id: "bj_s5", title: "Stage 5 · Advanced Development", objectives: ["Power training integration.", "Technique refinement.", "Improved performance.", "Reassessment under consistent conditions."], gate: "Documented improvement under repeatable measurement conditions." },
];

export const ATHLETIC_SKILLS: AthleticSkill[] = [
  { id: "askill_sprint_mechanics", disciplineId: "athletic", title: "Sprint Mechanics", subtitle: "Movement fundamentals", description: "Foundational sprint posture, arm action and ground-contact awareness.", domain: "speed", difficulty: "initiate", prerequisites: [], objectives: ["Posture.", "Arm action.", "Foot strike awareness.", "Relaxed upper body."], attributes: { END: 1, WIL: 1 } },
  { id: "askill_acceleration", disciplineId: "athletic", title: "Acceleration", subtitle: "First 10-20 metres", description: "Drive phase mechanics: forward lean, low heel recovery, aggressive arm action.", domain: "speed", difficulty: "adept", prerequisites: ["askill_sprint_mechanics"], objectives: ["Forward body angle.", "Aggressive drive.", "Low heel recovery.", "Ground force production."], attributes: { STR: 1, END: 1, WIL: 1 } },
  { id: "askill_max_velocity", disciplineId: "athletic", title: "Maximum Velocity Sprint", subtitle: "Top-speed mechanics", description: "Upright sprint mechanics at maximum velocity with efficient ground contact.", domain: "speed", difficulty: "elite", prerequisites: ["askill_acceleration"], objectives: ["Upright posture.", "High knee drive.", "Short ground contact.", "Front-side mechanics."], attributes: { STR: 1, END: 2, WIL: 1 } },
  { id: "askill_squat_jump", disciplineId: "athletic", title: "Squat Jump", subtitle: "Vertical power intro", description: "Vertical jump from a static squat start. Develops force production.", domain: "power", difficulty: "initiate", prerequisites: [], objectives: ["Full hip drive.", "Arm swing coordination.", "Stable landing."], attributes: { STR: 1, WIL: 1 } },
  { id: "askill_broad_jump", disciplineId: "athletic", title: "Broad Jump", subtitle: "Horizontal power", description: "Maximum horizontal jump from a standing start. The example pathway demonstrating full athletic skill progression.", domain: "power", difficulty: "elite", prerequisites: ["askill_squat_jump", "askill_landing_bilateral"], objectives: ["Maximise horizontal distance.", "Maintain landing control.", "Consistent starting position."], attributes: { STR: 2, WIL: 1 }, stages: broadJumpStages },
  { id: "askill_vertical_jump", disciplineId: "athletic", title: "Vertical Jump (Counter-Movement)", subtitle: "Vertical power", description: "Counter-movement vertical jump for maximum height.", domain: "power", difficulty: "elite", prerequisites: ["askill_squat_jump"], objectives: ["Quick counter-movement.", "Full extension.", "Arm coordination."], attributes: { STR: 2, WIL: 1 } },
  { id: "askill_med_ball_throw", disciplineId: "athletic", title: "Medicine Ball Throw", subtitle: "Power expression", description: "Various throw patterns (chest pass, rotational, slam) expressing force production.", domain: "power", difficulty: "adept", prerequisites: [], objectives: ["Full-body coordination.", "Force transfer.", "Release mechanics."], attributes: { STR: 1, WIL: 1 } },
  { id: "askill_landing_bilateral", disciplineId: "athletic", title: "Bilateral Landing Control", subtitle: "Landing fundamentals", description: "Controlled landing from a jump with stable knee, hip and ankle alignment.", domain: "deceleration", difficulty: "initiate", prerequisites: [], objectives: ["Soft landing.", "Knee tracking over toes.", "Hip absorption.", "Stable posture."], attributes: { VIT: 1, WIL: 1 } },
  { id: "askill_landing_single_leg", disciplineId: "athletic", title: "Single-Leg Landing", subtitle: "Advanced landing", description: "Controlled single-leg landing — demands stability and deceleration capacity.", domain: "deceleration", difficulty: "elite", prerequisites: ["askill_landing_bilateral"], objectives: ["Single-leg absorption.", "Knee control.", "Stable hip."], attributes: { VIT: 1, WIL: 1 } },
  { id: "askill_deceleration_sprint", disciplineId: "athletic", title: "Sprint Deceleration", subtitle: "Braking capacity", description: "Controlled deceleration from sprint — stop on demand without losing balance.", domain: "deceleration", difficulty: "elite", prerequisites: ["askill_acceleration", "askill_landing_bilateral"], objectives: ["Short stopping distance.", "Body control.", "No collapse."], attributes: { VIT: 1, STR: 1, WIL: 1 } },
  { id: "askill_cod_planned", disciplineId: "athletic", title: "Planned Change of Direction", subtitle: "COD mechanics", description: "Pre-planned directional changes — develop braking and reacceleration.", domain: "agility", difficulty: "adept", prerequisites: ["askill_deceleration_sprint"], objectives: ["Sharp cut.", "Reacceleration.", "Body angle."], attributes: { STR: 1, WIL: 1 } },
  { id: "askill_reactive_agility", disciplineId: "athletic", title: "Reactive Agility", subtitle: "Perceptual COD", description: "Direction changes triggered by an external signal — perceptual + movement demand.", domain: "agility", difficulty: "master", prerequisites: ["askill_cod_planned"], objectives: ["Quick perception.", "Decision execution.", "Movement quality under uncertainty."], attributes: { WIL: 1, STR: 1 } },
  { id: "askill_skip", disciplineId: "athletic", title: "Skipping", subtitle: "Rhythm & coordination", description: "Basic and progressive skipping patterns for rhythm and footwork.", domain: "coordination", difficulty: "initiate", prerequisites: [], objectives: ["Rhythm.", "Foot strike.", "Variations."], attributes: { END: 1, WIL: 1 } },
  { id: "askill_footwork", disciplineId: "athletic", title: "Footwork Patterns", subtitle: "Agility ladder & patterns", description: "Ladder drills and footwork patterns for multidirectional coordination.", domain: "coordination", difficulty: "adept", prerequisites: ["askill_skip"], objectives: ["Quick feet.", "Pattern accuracy.", "Body control."], attributes: { END: 1, WIL: 1 } },
  { id: "askill_aerobic_base", disciplineId: "athletic", title: "Aerobic Base", subtitle: "Conditioning foundation", description: "Sustained low-intensity aerobic work to build the base for higher-intensity conditioning.", domain: "conditioning", difficulty: "initiate", prerequisites: [], objectives: ["Sustained effort.", "Breath control.", "Progressive duration."], attributes: { END: 2, WIL: 1 } },
  { id: "askill_intervals", disciplineId: "athletic", title: "Interval Training", subtitle: "Repeated effort capacity", description: "Work-rest intervals to develop repeated effort capacity and recovery between efforts.", domain: "conditioning", difficulty: "adept", prerequisites: ["askill_aerobic_base"], objectives: ["Quality intervals.", "Recovery between efforts.", "Progressive volume."], attributes: { END: 2, WIL: 1 } },
];

export const ATHLETIC_SKILLS_BY_ID: Record<string, AthleticSkill> = Object.fromEntries(
  ATHLETIC_SKILLS.map((s) => [s.id, s]),
);

export const ATHLETIC_SKILLS_BY_DOMAIN: Record<string, AthleticSkill[]> = ATHLETIC_SKILLS.reduce(
  (acc, s) => {
    if (!acc[s.domain]) acc[s.domain] = [];
    acc[s.domain].push(s);
    return acc;
  },
  {} as Record<string, AthleticSkill[]>,
);
