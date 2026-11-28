// Athletic Mastery — Six Athletic Domains.

import type { AthleticDomain } from "@/lib/types";

export const ATHLETIC_DOMAINS: AthleticDomain[] = [
  {
    id: "speed",
    number: 1,
    title: "Speed",
    objective: "Develop the ability to accelerate, reach velocity and move efficiently.",
    stages: ["Movement fundamentals.", "Posture and mechanics.", "Acceleration technique.", "Progressive acceleration.", "Maximum velocity mechanics.", "Advanced speed development."],
    trainingComponents: ["Sprint mechanics.", "Acceleration.", "Posture.", "Arm action.", "Stride mechanics.", "Ground-contact awareness.", "Appropriate rest between high-quality efforts."],
    assessments: ["Timed short-distance acceleration.", "Flying sprint assessments where suitable.", "Mechanics review.", "Consistency."],
    metrics: ["Time (s)", "Stride frequency", "Ground contact time", "Mechanics quality"],
    attributes: { STR: 1, END: 1, WIL: 1 },
  },
  {
    id: "power",
    number: 2,
    title: "Explosive Power",
    objective: "Develop the ability to produce force rapidly.",
    stages: ["Foundational strength.", "Force production.", "Jump mechanics.", "Low-intensity power.", "Intermediate explosive movement.", "Advanced power."],
    trainingComponents: ["Squat jumps.", "Broad jumps.", "Vertical jumps.", "Medicine ball throws.", "Olympic-lift derivatives (if trained competently).", "Explosive bodyweight movements."],
    assessments: ["Jump height (cm)", "Jump distance (cm)", "Throw distance (m)", "Technique quality"],
    metrics: ["Jump height", "Jump distance", "Throw distance", "Consistency"],
    attributes: { STR: 2, WIL: 1 },
  },
  {
    id: "agility",
    number: 3,
    title: "Agility",
    objective: "Movement, control, perception and the ability to adapt direction. Not merely running through cones.",
    stages: ["Basic movement.", "Planned direction changes.", "Braking.", "Reacceleration.", "Reactive agility.", "Perceptual decision-making."],
    trainingComponents: ["Lateral movement.", "Change-of-direction drills.", "Deceleration.", "Reactive signals.", "Directional decision drills.", "Movement under controlled constraints."],
    assessments: ["Planned COD tests", "Reactive agility tests", "Movement quality"],
    metrics: ["Time (s)", "Decision accuracy", "Movement quality"],
    attributes: { STR: 1, WIL: 1 },
  },
  {
    id: "deceleration",
    number: 4,
    title: "Deceleration & Landing",
    objective: "Develop the capacity to control and absorb force before being asked to produce more force. One of the most important athletic qualities.",
    stages: ["Landing posture.", "Bilateral landing progression.", "Single-leg landing.", "Deceleration mechanics.", "Lateral deceleration.", "Controlled direction change.", "Advanced braking."],
    trainingComponents: ["Bilateral landing drills.", "Single-leg landing.", "Deceleration sprints.", "Lateral stops.", "Braking mechanics."],
    assessments: ["Landing control", "Knee alignment", "Repeatability"],
    metrics: ["Landing quality", "Knee alignment", "Stability"],
    attributes: { VIT: 1, WIL: 1 },
  },
  {
    id: "coordination",
    number: 5,
    title: "Coordination & Movement Control",
    objective: "Develop the ability to coordinate the body effectively.",
    stages: ["Balance.", "Rhythm.", "Cross-body coordination.", "Footwork.", "Hand-eye coordination.", "Movement transitions.", "Multidirectional control."],
    trainingComponents: ["Skipping.", "Coordination drills.", "Balance progressions.", "Footwork patterns.", "Controlled movement combinations.", "Reaction drills."],
    assessments: ["Movement proficiency", "Balance tests", "Reaction time"],
    metrics: ["Quality", "Reaction time", "Balance duration"],
    attributes: { WIL: 1, END: 1 },
  },
  {
    id: "conditioning",
    number: 6,
    title: "Conditioning & Work Capacity",
    objective: "Develop the ability to sustain appropriate effort and recover between efforts.",
    stages: ["Aerobic base.", "Continuous conditioning.", "Intervals.", "Repeated effort.", "Muscular work capacity.", "Recovery between efforts."],
    trainingComponents: ["Aerobic base building.", "Interval training.", "Repeated sprints.", "Muscular endurance.", "Recovery protocols."],
    assessments: ["Repeatable conditioning benchmarks", "Recovery between efforts"],
    metrics: ["Time", "Distance", "Recovery time", "Heart rate response"],
    attributes: { END: 2, WIL: 1 },
  },
];

export const ATHLETIC_DOMAINS_BY_ID: Record<string, AthleticDomain> = Object.fromEntries(
  ATHLETIC_DOMAINS.map((d) => [d.id, d]),
);
