// Mastery Forge — The Ten Pillars.
// Each pillar is a complete development system with doctrine, development
// targets, training exercises, and assessment criteria.

import type { CapabilityNode } from "@/lib/types";

export interface Pillar {
  id: string;
  number: number;
  title: string;
  doctrine: string;
  develop: string[];
  exercises: { title: string; description: string }[];
  assessment: string;
  attributes: { WIS?: number; WIL?: number; INT?: number };
}

export const PILLARS: Pillar[] = [
  {
    id: "pillar_discipline",
    number: 1,
    title: "Discipline",
    doctrine: "Unflinching adherence to chosen principles and commitments.",
    develop: ["Commitment integrity.", "Planned-action execution.", "Habit consistency.", "Personal standards.", "Resistance to distraction."],
    exercises: [
      { title: "Commitment Contract", description: "Write a single non-negotiable commitment for the day and sign it." },
      { title: "One Non-Negotiable Daily Practice", description: "Identify and execute one action that happens regardless of mood." },
      { title: "Distraction Elimination", description: "Audit and remove a recurring distraction source for one week." },
      { title: "Weekly Standards Audit", description: "Review maintained standards, deviations, and corrections." },
    ],
    assessment: "Record commitments, execution, reasons for deviations and corrective decisions. Demonstrate sustained adherence over a defined window.",
    attributes: { WIL: 3 },
  },
  {
    id: "pillar_longevity",
    number: 2,
    title: "Longevity",
    doctrine: "Prioritising sustainable vitality and long-term capability.",
    develop: ["Recovery literacy.", "Sleep discipline.", "Sustainable physical loading.", "Health maintenance.", "Long-term thinking."],
    exercises: [
      { title: "Recovery Audit", description: "Map sleep, stress, soreness, and readiness for one week." },
      { title: "Sustainable Training Plan", description: "Redesign one training block to be repeatable for 12 weeks." },
      { title: "Sleep Routine Experiment", description: "Implement and measure a consistent sleep window for 14 days." },
      { title: "Long-Term Health Strategy", description: "Write a one-year physical and mental health plan." },
    ],
    assessment: "Build and maintain a sustainable personal development strategy.",
    attributes: { WIS: 2, WIL: 1 },
  },
  {
    id: "pillar_strategic_patience",
    number: 3,
    title: "Strategic Patience",
    doctrine: "Allowing worthwhile outcomes to compound through intelligent persistence.",
    develop: ["Delayed gratification.", "Patience with progress.", "Long-horizon execution.", "Avoidance of premature decisions."],
    exercises: [
      { title: "Long-Term Project", description: "Commit to a 90-day project with no early shortcuts." },
      { title: "Deliberate Waiting Exercise", description: "Wait 24 hours before acting on any non-urgent impulse." },
      { title: "Compounding Effort Challenge", description: "Perform a small action daily that only pays off after 30 days." },
      { title: "Decision-Delay Practice", description: "Delay one significant decision by a defined period and observe." },
    ],
    assessment: "Demonstrate the ability to pursue a long-term objective without impulsively abandoning or destabilising it.",
    attributes: { WIS: 2, WIL: 1 },
  },
  {
    id: "pillar_composure",
    number: 4,
    title: "Composure",
    doctrine: "Maintaining sound judgment and appropriate control under pressure.",
    develop: ["Emotional awareness.", "Calm response.", "Stress management.", "Conflict composure.", "Decision clarity."],
    exercises: [
      { title: "Pause-and-Assess Protocol", description: "Insert a deliberate breath and observation before any response under pressure." },
      { title: "Pressure Scenario", description: "Rehearse a stressful scenario and execute a measured response." },
      { title: "Difficult-Conversation Rehearsal", description: "Plan and conduct a difficult conversation calmly." },
      { title: "Post-Event Reflection", description: "After a high-pressure event, write what was felt, decided, and learned." },
    ],
    assessment: "Demonstrate an appropriate response to a challenging scenario and explain the decision.",
    attributes: { WIS: 2, WIL: 1 },
  },
  {
    id: "pillar_self_mastery",
    number: 5,
    title: "Self-Mastery",
    doctrine: "Governance over one's actions, attention, appetites and impulses.",
    develop: ["Self-awareness.", "Impulse control.", "Attention governance.", "Values alignment.", "Responsible choices."],
    exercises: [
      { title: "Impulse Observation", description: "For one day, log every impulse without acting on it." },
      { title: "Environment Redesign", description: "Modify your environment so the desired behaviour is the default." },
      { title: "Personal Rule Development", description: "Write three personal rules with consequences for breach." },
      { title: "Values-Based Decision Exercise", description: "Make a significant decision explicitly against a stated value." },
    ],
    assessment: "Create a personal governance framework and demonstrate its application.",
    attributes: { WIL: 2, WIS: 1 },
  },
  {
    id: "pillar_adaptability",
    number: 6,
    title: "Adaptability",
    doctrine: "Changing tactics when conditions change while preserving the objective.",
    develop: ["Flexibility.", "Problem-solving.", "Improvisation.", "Learning from feedback.", "Plan revision."],
    exercises: [
      { title: "Constraint-Based Challenge", description: "Complete a planned task with one expected resource removed." },
      { title: "Unexpected-Change Scenario", description: "Re-plan an activity after a deliberate mid-execution disruption." },
      { title: "Resource-Limited Problem Solving", description: "Solve a recurring problem with a constrained toolkit." },
      { title: "Plan B Development", description: "Pre-build a contingency plan for a high-stakes commitment." },
    ],
    assessment: "Adapt an existing strategy to changed circumstances without losing sight of the objective.",
    attributes: { WIS: 2, INT: 1 },
  },
  {
    id: "pillar_environmental_awareness",
    number: 7,
    title: "Environmental Awareness",
    doctrine: "Recognising context, opportunities, changes, risks and relevant information.",
    develop: ["Observation.", "Context awareness.", "Situational analysis.", "Risk recognition.", "Opportunity recognition."],
    exercises: [
      { title: "Observation Journal", description: "Record ten specific observations of your environment daily." },
      { title: "Environment Analysis", description: "Map the conditions of a recurring environment and its influences." },
      { title: "Context-Switching Awareness", description: "Notice and record three context switches and their effect on behaviour." },
      { title: "Opportunity Mapping", description: "Identify three latent opportunities in your current environment." },
    ],
    assessment: "Produce a structured observation and explain the implications for a decision.",
    attributes: { INT: 2, WIS: 1 },
  },
  {
    id: "pillar_delayed_gratification",
    number: 8,
    title: "Delayed Gratification",
    doctrine: "Choosing enduring value over immediate reward.",
    develop: ["Impulse awareness.", "Reward management.", "Friction design.", "Patience.", "Long-term value recognition."],
    exercises: [
      { title: "Reward-Delay Challenge", description: "Delay a planned reward by 24 hours and observe the impulse." },
      { title: "Spending Reflection", description: "Audit one week of discretionary spending against stated values." },
      { title: "Digital Distraction Experiment", description: "Remove one digital distraction source for seven days." },
      { title: "Immediate-vs-Long-Term Decision Analysis", description: "Examine three decisions where short-term comfort won over long-term value." },
    ],
    assessment: "Demonstrate a deliberate choice that aligns immediate behaviour with a longer-term objective.",
    attributes: { WIL: 2, WIS: 1 },
  },
  {
    id: "pillar_long_term_thinking",
    number: 9,
    title: "Long-Term Thinking",
    doctrine: "Evaluating decisions across extended timelines and consequences.",
    develop: ["Strategic foresight.", "Second-order thinking.", "Planning.", "Consequence analysis.", "Resource allocation."],
    exercises: [
      { title: "Five-Year Scenario", description: "Write a five-year scenario for your life with three branches." },
      { title: "Consequence Tree", description: "Map a current decision's second- and third-order consequences." },
      { title: "Backcasting", description: "Define a target outcome and work backward to today's required actions." },
      { title: "Strategic Planning", description: "Produce a 12-month strategic plan with milestones and review points." },
    ],
    assessment: "Analyse a significant decision through short-, medium- and long-term consequences.",
    attributes: { WIS: 3 },
  },
  {
    id: "pillar_emotional_regulation",
    number: 10,
    title: "Emotional Regulation",
    doctrine: "Recognising emotions and directing actions constructively.",
    develop: ["Emotion identification.", "Trigger recognition.", "Regulation strategies.", "Response flexibility.", "Emotional awareness."],
    exercises: [
      { title: "Emotion Journal", description: "Name, intensity, trigger, response, for one significant emotion daily." },
      { title: "Trigger Mapping", description: "Identify recurring triggers and write a planned response for each." },
      { title: "Reframing", description: "Take a current frustration and reframe it through three alternative lenses." },
      { title: "Regulation Selection", description: "Build a personal menu of regulation strategies tagged to emotion types." },
    ],
    assessment: "Identify an emotional response, choose an appropriate regulation strategy and reflect on its application.",
    attributes: { WIS: 2, WIL: 1 },
  },
];

export const PILLARS_BY_ID: Record<string, Pillar> = Object.fromEntries(
  PILLARS.map((p) => [p.id, p]),
);

export const PILLAR_NODES: CapabilityNode[] = PILLARS.map((p) => ({
  id: `pillar_node_${p.id}`,
  disciplineId: "mastery_forge",
  title: `Pillar ${String(p.number).padStart(2, "0")} · ${p.title}`,
  subtitle: "Mastery Forge Pillar",
  description: p.doctrine,
  branch: "pillars",
  difficulty: p.number <= 3 ? "initiate" : p.number <= 7 ? "adept" : "elite",
  prerequisites: [],
  objectives: p.develop,
  attributes: p.attributes,
}));
