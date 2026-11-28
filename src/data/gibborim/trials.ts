// Gibborim Protocol — Seven Mighty Men Trials.

import type { Difficulty } from "../mastery-forge/scenarios";

export interface MightyTrial {
  id: string;
  number: number;
  title: string;
  scriptureHook: string;
  objective: string;
  difficulty: Difficulty;
  requiredCapabilities: string[];
  dimensions: string[];
  preparation: string[];
  mission: string[];
  safety: string[];
  completion: string[];
  reflection: string[];
  evidence: string[];
  rankContribution: number;
}

export const MIGHTY_TRIALS: MightyTrial[] = [
  {
    id: "trial_trained_hands",
    number: 1,
    title: "The Trained Hands",
    scriptureHook: "Psalm 144:1 — 'which teacheth my hands to war.'",
    objective: "Develop, practise and demonstrate a specific skill with quality and control over a defined training cycle.",
    difficulty: "adept",
    requiredCapabilities: ["Disciplined daily practice.", "Receptivity to instruction.", "Documented progression.", "Quality of execution at assessment."],
    dimensions: ["dim_skill", "dim_self_control", "dim_endurance"],
    preparation: ["Select one specific skill (physical, professional, or technical).", "Identify a qualified instruction method — coach, curriculum, or established program.", "Set measurable quality and control criteria.", "Schedule a 30-day training cycle."],
    mission: ["Train the skill daily for 30 days under the chosen instruction method.", "Record each session: volume, quality observations, and corrections received.", "Submit at least one mid-cycle check with the instructor or peer reviewer.", "Demonstrate the skill at the end of the cycle under the defined criteria."],
    safety: ["Do not skip warm-up or recovery protocols for the chosen skill.", "Stop immediately on sharp pain or structural discomfort.", "Do not accelerate progression beyond the instruction method's plan."],
    completion: ["30 documented training days.", "Mid-cycle check completed.", "Final demonstration meeting quality criteria.", "Reflection submitted."],
    reflection: ["What did 'trained hands' mean in practice over these 30 days?", "Where did instruction change what mere repetition would have produced?", "What capability did you develop that you did not have before?", "What did the discipline reveal about your character?"],
    evidence: ["Training log (30 entries).", "Mid-cycle check record.", "Final demonstration (video or coach verification).", "Written reflection."],
    rankContribution: 1,
  },
  {
    id: "trial_wall_leaper",
    number: 2,
    title: "The Wall-Leaper",
    scriptureHook: "Psalm 18:29 — 'by my God have I leaped over a wall.'",
    objective: "Identify a specific obstacle you currently face and develop the capacity to overcome it through deliberate preparation, applied across physical, professional, intellectual or personal domains.",
    difficulty: "elite",
    requiredCapabilities: ["Honest obstacle identification.", "Preparation planning.", "Persistent execution.", "Capacity to act under pressure."],
    dimensions: ["dim_strength", "dim_courage", "dim_resilience"],
    preparation: ["Name the wall precisely — physical, professional, intellectual, or personal.", "Identify what capability would be required to overcome it.", "Build a 60-day preparation plan that develops that specific capability.", "Define what 'leaping the wall' looks like in observable terms."],
    mission: ["Execute the 60-day preparation plan.", "Identify three intermediary obstacles that train the same capability.", "Address each intermediary in sequence.", "Attempt the wall at the end of the cycle."],
    safety: ["Do not attempt a wall that requires skills you have not prepared.", "For physical walls, ensure safety protocols and spotters as appropriate.", "For relational or professional walls, do not act destructively.", "If the wall is not overcome on first attempt, that is data — not failure."],
    completion: ["60-day preparation plan executed.", "Three intermediary obstacles addressed.", "Wall attempted with documented outcome.", "Reflection submitted regardless of outcome."],
    reflection: ["What did the wall reveal about your current capacity?", "Where did preparation and dependence on God meet?", "What was the cost of the leap — and was it worth paying?", "What new wall did this leap make visible?"],
    evidence: ["Preparation plan.", "Log of intermediary obstacles.", "Documentation of the wall attempt (video, written outcome, witness).", "Written reflection."],
    rankContribution: 2,
  },
  {
    id: "trial_shield_bearer",
    number: 3,
    title: "The Shield-Bearer",
    scriptureHook: "Romans 15:1–2 — 'we that are strong ought to bear the infirmities of the weak.'",
    objective: "Demonstrate dependable support, ownership and constructive contribution to another person or team over a sustained period.",
    difficulty: "elite",
    requiredCapabilities: ["Reliability.", "Service orientation.", "Constructive contribution under load.", "Willingness to bear weight not your own."],
    dimensions: ["dim_leadership", "dim_self_control", "dim_endurance"],
    preparation: ["Identify a person or team you can serve over a defined period.", "Define what dependable support means in their context.", "Commit to a specific window (recommended: 30–90 days).", "Identify three concrete ways to bear their load constructively."],
    mission: ["Show up consistently for the defined window.", "Take ownership of one significant obligation on their behalf.", "Provide constructive contribution, not passive support.", "Refuse to abandon when it becomes inconvenient."],
    safety: ["Do not take on responsibility that exceeds your capacity — it harms both parties.", "Distinguish bearing burdens from absorbing destructive patterns.", "Maintain your own recovery; you cannot serve from depletion.", "If the relationship becomes harmful, exit wisely and document."],
    completion: ["Defined window completed.", "Significant obligation owned throughout.", "Three constructive contributions documented.", "Reflection submitted."],
    reflection: ["What did bearing another's weight reveal about your own strength?", "Where did you confuse service with self-abandonment?", "What did the experience teach you about leadership?", "How did your strength edify (Romans 15:2)?"],
    evidence: ["Commitment and timeline record.", "Documentation of obligation owned.", "Witness or recipient confirmation.", "Written reflection."],
    rankContribution: 2,
  },
  {
    id: "trial_courage",
    number: 4,
    title: "The Courage Trial",
    scriptureHook: "Joshua 1:9 — 'be strong and of a good courage; be not afraid.'",
    objective: "Take appropriate action in a meaningful situation where hesitation, uncertainty or discomfort is present.",
    difficulty: "elite",
    requiredCapabilities: ["Honest identification of the avoided action.", "Conviction grounded in promise and presence.", "Decisive execution.", "Willingness to act before feeling ready."],
    dimensions: ["dim_courage", "dim_self_control", "dim_leadership"],
    preparation: ["Identify the specific situation requiring courage (not recklessness).", "Name the conviction that grounds the action.", "Define the smallest meaningful first step.", "Rehearse the action if possible."],
    mission: ["Take the smallest meaningful step within 7 days.", "Execute the full action within 30 days.", "Maintain composure throughout.", "Record the outcome without dramatising it."],
    safety: ["Courage is not recklessness — do not endanger yourself or others unjustifiably.", "If the situation involves abuse or threat, prioritise safety over courage framing.", "Distinguish courage from confrontation; some situations call for restraint.", "Do not act to prove courage; act because the action is right."],
    completion: ["Action executed.", "Conviction documented.", "Outcome recorded honestly.", "Reflection submitted."],
    reflection: ["What made this act courageous rather than routine?", "What was the conviction that grounded your action?", "Where did you confuse feeling ready with being commanded?", "What did the act reveal about your character?"],
    evidence: ["Description of the situation and avoided action.", "Statement of grounding conviction.", "Description of the action taken.", "Written reflection."],
    rankContribution: 2,
  },
  {
    id: "trial_endurance",
    number: 5,
    title: "The Endurance Trial",
    scriptureHook: "2 Timothy 2:5 — 'strive lawfully.'",
    objective: "Complete a progressive, appropriately designed physical or cognitive development challenge that requires sustained effort across an extended period.",
    difficulty: "master",
    requiredCapabilities: ["Sustainable planning.", "Recovery-aware execution.", "Consistency under fatigue.", "Lawful striving."],
    dimensions: ["dim_endurance", "dim_self_control", "dim_resilience"],
    preparation: ["Select a progressive challenge (physical conditioning block, cognitive training cycle, or skill acquisition arc).", "Plan recovery and deload weeks from the start.", "Define weekly milestones and lawful rules of the sport.", "Commit to a minimum 60-day window."],
    mission: ["Execute the prescribed progression without unauthorised acceleration.", "Honour recovery weeks even when motivation is high.", "Maintain the prescribed weekly volume.", "Complete the full 60-day cycle."],
    safety: ["Do not train through sharp pain, illness, or severe sleep deprivation.", "Adjust volume on the recovery audit, not on impulse.", "Do not use the trial to justify overtraining.", "Stop and reassess if recovery markers degrade significantly."],
    completion: ["60-day cycle completed as prescribed.", "Recovery weeks honoured.", "Weekly milestones met (or honestly explained).", "Reflection submitted."],
    reflection: ["What did 'lawful striving' require of you?", "Where did you want to accelerate and what would it have cost?", "What did endurance reveal about your character?", "What capacity did you build that did not exist before?"],
    evidence: ["Training plan.", "Weekly logs.", "Recovery audit records.", "Final outcome and reflection."],
    rankContribution: 3,
  },
  {
    id: "trial_strategic_warrior",
    number: 6,
    title: "The Strategic Warrior",
    scriptureHook: "Proverbs 21:5 — 'the thoughts of the diligent tend only to plenteousness.'",
    objective: "Plan and execute a challenge requiring preparation, resource management, judgment, adaptability and follow-through.",
    difficulty: "master",
    requiredCapabilities: ["Strategic planning.", "Resource allocation.", "Real-time judgment.", "Adaptability under changed conditions.", "Follow-through."],
    dimensions: ["dim_leadership", "dim_skill", "dim_courage", "dim_endurance"],
    preparation: ["Define a significant objective requiring multi-week execution.", "Map resources: time, energy, skill, capital, relationships.", "Identify three likely disruption scenarios and the response to each.", "Build a milestone plan with review points."],
    mission: ["Execute the plan against milestones.", "Adapt method when conditions change without losing the objective.", "Document each adaptation and its reasoning.", "Complete the objective."],
    safety: ["Do not commit resources you cannot afford to lose.", "Maintain margin for recovery throughout.", "Do not sacrifice relationships for execution.", "If the objective becomes unwise, exit on judgment, not on fatigue."],
    completion: ["Objective achieved or responsibly exited.", "Adaptations documented with reasoning.", "Review points honoured.", "Reflection submitted."],
    reflection: ["Where did preparation most differ from execution?", "Which disruption tested your judgment most?", "What did you preserve — objective or method?", "What would you do differently with the same challenge again?"],
    evidence: ["Strategic plan.", "Milestone logs.", "Adaptation record.", "Final outcome and reflection."],
    rankContribution: 3,
  },
  {
    id: "trial_recovery",
    number: 7,
    title: "The Recovery Trial",
    scriptureHook: "Proverbs 24:16 — 'a just man falleth seven times, and riseth up again.'",
    objective: "Recover from a setback through deliberate response, learning, adaptation and constructive re-engagement.",
    difficulty: "elite",
    requiredCapabilities: ["Honest assessment of the setback.", "Response planning.", "Adaptation.", "Re-engagement without denial."],
    dimensions: ["dim_resilience", "dim_self_control", "dim_leadership"],
    preparation: ["Identify a recent setback (or recognise one when it occurs).", "Honest assessment: what happened, what was your contribution, what was not.", "Build a response plan with three time horizons: immediate, short-term, long-term.", "Identify what adaptation the setback requires."],
    mission: ["Execute the immediate response within 48 hours.", "Execute the short-term response within 14 days.", "Begin the long-term response within 30 days.", "Re-engage constructively with the area of the setback."],
    safety: ["Do not use 'recovery' to avoid responsibility for harm caused.", "If the setback involves harm to others, restitution precedes recovery framing.", "Maintain recovery practices throughout — sleep, nutrition, support.", "If the setback reveals deeper patterns, seek counsel rather than self-isolation."],
    completion: ["Three-horizon response plan executed.", "Re-engagement documented.", "Adaptation integrated into practice.", "Reflection submitted."],
    reflection: ["What did the setback reveal that success would not have?", "What did recovery cost — and what did it build?", "Where did you confuse bouncing back with bouncing forward?", "What pattern does this trial address for the future?"],
    evidence: ["Setback assessment.", "Three-horizon response plan.", "Re-engagement record.", "Written reflection."],
    rankContribution: 2,
  },
];

export const MIGHTY_TRIALS_BY_ID: Record<string, MightyTrial> = Object.fromEntries(
  MIGHTY_TRIALS.map((t) => [t.id, t]),
);

export interface VirtueDefault {
  id: string;
  title: string;
  defaultCommitment: string;
}

export const VIRTUE_DEFAULTS: VirtueDefault[] = [
  { id: "virtue_courage", title: "Courage", defaultCommitment: "Take the appropriate action I have been avoiding." },
  { id: "virtue_strength", title: "Strength", defaultCommitment: "Complete today's capacity development." },
  { id: "virtue_responsibility", title: "Responsibility", defaultCommitment: "Own and complete a priority obligation." },
  { id: "virtue_self_control", title: "Self-Control", defaultCommitment: "Execute a deliberate response to an impulse." },
  { id: "virtue_patience", title: "Patience", defaultCommitment: "Respect the process and long-term objective." },
  { id: "virtue_consistency", title: "Consistency", defaultCommitment: "Maintain a meaningful commitment." },
  { id: "virtue_resilience", title: "Resilience", defaultCommitment: "Respond constructively to a setback." },
];

export const VIRTUE_BY_ID: Record<string, VirtueDefault> = Object.fromEntries(
  VIRTUE_DEFAULTS.map((v) => [v.id, v]),
);
