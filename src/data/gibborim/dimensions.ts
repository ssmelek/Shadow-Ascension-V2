// Gibborim Protocol — Seven Dimensions of the Mighty.

import type { CapabilityNode } from "@/lib/types";

export interface Dimension {
  id: string;
  number: number;
  title: string;
  objective: string;
  tracks: string[];
  challenges: string[];
  evidence: string;
  attributes: { STR?: number; END?: number; VIT?: number; WIL?: number; WIS?: number; INT?: number };
}

export const DIMENSIONS: Dimension[] = [
  {
    id: "dim_strength",
    number: 1,
    title: "Strength",
    objective: "Develop exceptional physical strength and functional capacity.",
    tracks: ["Absolute strength.", "Relative strength.", "Muscular development.", "Grip.", "Core.", "Carrying capacity.", "Calisthenics mastery."],
    challenges: ["Strength assessments.", "Relative-strength milestones.", "Carry progressions.", "Calisthenics skill demonstrations."],
    evidence: "Logged performance, assessment records and verified demonstrations.",
    attributes: { STR: 3, VIT: 1 },
  },
  {
    id: "dim_courage",
    number: 2,
    title: "Courage",
    objective: "Develop the ability to take constructive, appropriate action despite uncertainty, discomfort or fear.",
    tracks: ["Initiative.", "Responsible confrontation.", "Difficult conversations.", "Fear recognition.", "Action under uncertainty.", "Commitment to purpose."],
    challenges: ["Complete a meaningful task you've been avoiding.", "Initiate an important conversation.", "Take responsibility for a difficult decision.", "Speak up constructively when appropriate."],
    evidence: "Challenge completion and written reflection. Courage is not reckless risk-taking.",
    attributes: { WIL: 2, WIS: 1 },
  },
  {
    id: "dim_skill",
    number: 3,
    title: "Skill",
    objective: "Develop mastery through instruction, practice, precision and refinement.",
    tracks: ["Technical skills.", "Physical technique.", "Athletic movement.", "Tactical reasoning.", "Professional skills.", "Communication.", "Applied knowledge."],
    challenges: ["Learn a new skill.", "Demonstrate proficiency.", "Refine a technique.", "Teach someone else.", "Produce a tangible result."],
    evidence: "Demonstrations, practical assessments, records and outcomes.",
    attributes: { INT: 2, WIL: 1 },
  },
  {
    id: "dim_endurance",
    number: 4,
    title: "Endurance",
    objective: "Develop the capacity to sustain appropriate effort.",
    tracks: ["Aerobic capacity.", "Muscular endurance.", "Work capacity.", "Consistency.", "Sustained concentration.", "Recovery-aware effort."],
    challenges: ["Progressive conditioning programme.", "Sustained activity.", "Muscular endurance assessments.", "Consistent training blocks."],
    evidence: "Measured performance and completion history.",
    attributes: { END: 3, WIL: 1 },
  },
  {
    id: "dim_leadership",
    number: 5,
    title: "Leadership & Responsibility",
    objective: "Become dependable, accountable and capable of guiding, supporting and serving others.",
    tracks: ["Ownership.", "Accountability.", "Initiative.", "Service.", "Decision-making.", "Supporting others.", "Team contribution."],
    challenges: ["Own a project.", "Lead an initiative.", "Help someone develop.", "Take responsibility for a difficult task.", "Complete a service commitment."],
    evidence: "Outcomes, commitments and reflection.",
    attributes: { WIS: 2, WIL: 1 },
  },
  {
    id: "dim_self_control",
    number: 6,
    title: "Self-Control",
    objective: "Govern impulses and direct behaviour with sound judgment.",
    tracks: ["Impulse control.", "Emotional regulation.", "Discipline.", "Appetite governance.", "Attention.", "Delayed gratification."],
    challenges: ["Execute a considered commitment.", "Respond constructively to frustration.", "Establish a personal boundary.", "Make a values-aligned decision."],
    evidence: "Personal reflections and behavioural commitments.",
    attributes: { WIL: 2, WIS: 1 },
  },
  {
    id: "dim_resilience",
    number: 7,
    title: "Resilience & Recovery",
    objective: "Recover, adapt, learn and continue constructive development.",
    tracks: ["Setback recovery.", "Adaptability.", "Emotional resilience.", "Problem-solving.", "Routine restoration.", "Recovery intelligence."],
    challenges: ["Rebuild a routine following disruption.", "Develop a setback response plan.", "Review a difficult experience.", "Adjust and execute a new strategy."],
    evidence: "Recovery plan, application and follow-up reflection.",
    attributes: { VIT: 2, WIL: 1, WIS: 1 },
  },
];

export const DIMENSIONS_BY_ID: Record<string, Dimension> = Object.fromEntries(
  DIMENSIONS.map((d) => [d.id, d]),
);

export const DIMENSION_NODES: CapabilityNode[] = DIMENSIONS.map((d) => ({
  id: `dim_node_${d.id}`,
  disciplineId: "gibborim",
  title: `Dimension ${String(d.number).padStart(2, "0")} · ${d.title}`,
  subtitle: "Gibborim Dimension",
  description: d.objective,
  branch: "dimensions",
  difficulty: d.number <= 2 ? "initiate" : d.number <= 5 ? "adept" : "elite",
  prerequisites: [],
  objectives: d.tracks,
  attributes: d.attributes,
}));
