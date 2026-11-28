// Mastery Forge — Tactical Crucible scenario library.
// Each scenario follows: situation to options A/B/C to strategic analysis
// to reflection prompts to field application.

export type Difficulty = "initiate" | "adept" | "elite" | "master" | "monarch";

export interface ScenarioOption {
  id: "A" | "B" | "C";
  label: string;
  title: string;
  description: string;
}

export interface ScenarioAnalysis {
  optionId: "A" | "B" | "C";
  points: string[];
}

export interface Scenario {
  id: string;
  pillarId: string;
  title: string;
  difficulty: Difficulty;
  situation: string;
  options: ScenarioOption[];
  analysis: ScenarioAnalysis[];
  reflection: string[];
  fieldApplication: string;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "scen_commitment_under_pressure",
    pillarId: "pillar_discipline",
    title: "The Commitment Under Pressure",
    difficulty: "adept",
    situation: "You committed to a 6am training session every weekday for the next 30 days. Today is day 12. You slept poorly, your workload doubled yesterday, and a colleague has invited you to an early breakfast meeting that conflicts with the session. The commitment was non-negotiable when you wrote it. The temptation to renegotiate is strong.",
    options: [
      { id: "A", label: "The Renegotiation", title: "Move the session to evening", description: "Attend the breakfast and shift training to evening, telling yourself flexibility is maturity." },
      { id: "B", label: "The Standard", title: "Keep the session, decline breakfast", description: "Execute the 6am session as written and decline or reschedule the breakfast with a brief, honest explanation." },
      { id: "C", label: "The Avoidance", title: "Skip both and rest", description: "Decide that today is a write-off, skip training and the breakfast, recover quietly." },
    ],
    analysis: [
      { optionId: "A", points: ["Renames compromise as flexibility.", "Establishes a precedent: poor sleep = void commitment.", "Erodes the integrity of the contract over time.", "May still produce a workout but not the discipline."] },
      { optionId: "B", points: ["Honours the written contract.", "Demonstrates that the standard survives friction.", "Builds the identity that produces future consistency.", "Communicates the standard honestly to others."] },
      { optionId: "C", points: ["Confuses recovery with avoidance.", "Voids both the commitment and the opportunity.", "Sets a pattern of using fatigue to escape obligation.", "Trains the mind to default to withdrawal."] },
    ],
    reflection: [
      "What was I actually optimising for when I considered renegotiating?",
      "What is the long-term cost of making exceptions on day 12?",
      "Where else in my life does this same pattern appear?",
      "What standard do I want to be true of me 12 months from now?",
    ],
    fieldApplication: "Identify one current non-negotiable commitment. Write the conditions under which it would be renegotiated, the conditions under which it would hold, and one observable behaviour that demonstrates the standard this week.",
  },
  {
    id: "scen_cost_of_excess",
    pillarId: "pillar_longevity",
    title: "The Cost of Excess",
    difficulty: "elite",
    situation: "You are four weeks into a 12-week training block. Progress is visible and motivating. You feel tempted to add a fifth weekly session and double the volume of two lifts to accelerate results. Recovery markers (sleep quality, resting readiness, joint tolerance) have begun to degrade.",
    options: [
      { id: "A", label: "The Surge", title: "Add the volume now", description: "Capitalise on momentum; add session five and double volume; reassess in two weeks." },
      { id: "B", label: "The Sustainable", title: "Hold the plan and recover", description: "Keep the prescribed volume, address the degrading recovery markers, and let adaptation accumulate." },
      { id: "C", label: "The Pullback", title: "Drop a session instead", description: "Reduce to three sessions and prioritise recovery; assume the current plan is too aggressive." },
    ],
    analysis: [
      { optionId: "A", points: ["Confuses motivation with capacity.", "Ignores early warning signals.", "Increases injury and burnout probability.", "Trains the habit of overriding intelligence with intensity."] },
      { optionId: "B", points: ["Respects the 12-week horizon.", "Treats recovery markers as primary data.", "Allows supercompensation to occur.", "Builds the discipline of intelligent restraint."] },
      { optionId: "C", points: ["May be appropriate if markers are severe.", "If chosen reactively, masks avoidance as wisdom.", "Should follow a structured review, not impulse.", "Loses stimulus if not needed."] },
    ],
    reflection: [
      "What recovery markers am I treating as data?",
      "Where do I confuse visible progress with sustainable progress?",
      "What would the version of me in 12 months choose?",
      "What is the cost of impatience in this specific case?",
    ],
    fieldApplication: "Build a one-page recovery audit: sleep, readiness, joint tolerance, mood. Review it weekly for four weeks. Adjust training only against the audit, not against motivation.",
  },
  {
    id: "scen_unfinished_investment",
    pillarId: "pillar_strategic_patience",
    title: "The Unfinished Investment",
    difficulty: "master",
    situation: "You have spent six months developing a difficult skill. Visible progress has plateaued for the past five weeks. A peer who started later than you has begun surpassing you. The instinct is to switch to a different skill where progress would feel more immediate.",
    options: [
      { id: "A", label: "The Pivot", title: "Switch to the new skill", description: "Move to a different skill where progress is faster and morale is higher." },
      { id: "B", label: "The Patience", title: "Diagnose and stay the course", description: "Diagnose the plateau, adjust the method, and continue the original skill with revised strategy." },
      { id: "C", label: "The Both", title: "Add the new skill alongside", description: "Keep the original skill as primary and add the new one as a secondary, lower-volume pursuit." },
    ],
    analysis: [
      { optionId: "A", points: ["Treats a plateau as failure rather than a normal phase.", "Trains the habit of abandoning at the threshold of mastery.", "Compounds the cost of switching repeatedly.", "Allows comparison to govern strategy."] },
      { optionId: "B", points: ["Recognises plateaus as diagnostic opportunities.", "Preserves the compounding effect of sustained work.", "Replaces emotional response with method.", "Develops the capacity most people never build."] },
      { optionId: "C", points: ["Can be valid if the secondary is genuinely compatible.", "Risks diluting focus and under-recovering.", "Only works with explicit volume limits.", "Often masks option A in a more sophisticated form."] },
    ],
    reflection: [
      "What is the actual cause of the plateau, method, recovery, or perception?",
      "Am I responding to the skill or to comparison with another?",
      "What does the next 90 days look like if I stay vs if I switch?",
      "What pattern does this choice establish for future plateaus?",
    ],
    fieldApplication: "Pick one current plateau. Write three diagnostic hypotheses, the test for each, and a 30-day commitment to one revision before any decision to abandon.",
  },
  {
    id: "scen_provocation",
    pillarId: "pillar_composure",
    title: "The Provocation",
    difficulty: "elite",
    situation: "A colleague publicly questions your competence in a meeting, with a tone that suggests personal animosity. Your reputation is on the line. The room is watching. The instinctive response is sharp, defensive, and immediate.",
    options: [
      { id: "A", label: "The Counter", title: "Respond sharply in the moment", description: "Defend yourself publicly and forcefully to demonstrate strength." },
      { id: "B", label: "The Measured", title: "Acknowledge, then take it offline", description: "Acknowledge briefly, defer the substantive response, and address it privately and directly afterward." },
      { id: "C", label: "The Silent", title: "Ignore and move on", description: "Say nothing and continue as if it did not happen." },
    ],
    analysis: [
      { optionId: "A", points: ["Escalates in front of an audience.", "Rewards the provocation with a reaction.", "Frames you as reactive rather than composed.", "May feel strong but reads as defensive."] },
      { optionId: "B", points: ["Preserves dignity without escalation.", "Moves substance to the right context.", "Signals composure to observers.", "Creates accountability for the provocateur privately."] },
      { optionId: "C", points: ["May appear above the fray but can read as weakness.", "Leaves the substance unaddressed.", "Allows the comment to stand as the last word.", "Often stored as resentment."] },
    ],
    reflection: [
      "What was the provocateur actually seeking from me?",
      "What was my body telling me to do, and was it reliable?",
      "What response would I respect in someone I admire?",
      "What does composure cost me here, and what does it buy?",
    ],
    fieldApplication: "Identify one recurring provocation in your life. Write the pause-and-assess protocol, the measured public response, and the private follow-up, rehearse it before the next occurrence.",
  },
  {
    id: "scen_uncontrolled_impulse",
    pillarId: "pillar_self_mastery",
    title: "The Uncontrolled Impulse",
    difficulty: "adept",
    situation: "You are midway through a planned focused work block. An impulse appears to check a notification that has just lit up your phone. The work is going well. The notification is non-urgent. The impulse is strong, automatic, and immediate.",
    options: [
      { id: "A", label: "The Glance", title: "Check it quickly", description: "Just look, you can return to the work in a moment." },
      { id: "B", label: "The Hold", title: "Stay with the work, check at the break", description: "Continue the work block; check notifications at the scheduled break in 25 minutes." },
      { id: "C", label: "The Surrender", title: "End the work block entirely", description: "The impulse has broken focus; abandon the block and 'restart later'." },
    ],
    analysis: [
      { optionId: "A", points: ["Trains the habit that impulses dictate attention.", "Single-task focus erodes over time.", "Cost is invisible but compounding.", "Reframes impulse as efficiency."] },
      { optionId: "B", points: ["Trains attention governance as a skill.", "Builds the muscle of refusing low-value impulses.", "Notification waits, work continues.", "Establishes the standard for the next impulse."] },
      { optionId: "C", points: ["Confuses a single impulse with a system failure.", "Trains abandonment as the response to friction.", "Costs the entire block, not just the glance.", "Often leads to not restarting."] },
    ],
    reflection: [
      "What was the actual content of the impulse?",
      "What did I lose by acting on it, and what would I have lost by refusing?",
      "Where else does this same pattern dominate my attention?",
      "What environment change would reduce this impulse at the source?",
    ],
    fieldApplication: "For one week, place the phone in another room during any focused work block of 25+ minutes. Log every impulse to retrieve it and what you did instead.",
  },
  {
    id: "scen_changing_battlefield",
    pillarId: "pillar_adaptability",
    title: "The Changing Battlefield",
    difficulty: "master",
    situation: "You have prepared for a presentation for three weeks. Twenty minutes before delivery, the audience composition changes: the senior stakeholder you prepared for is replaced by two technical reviewers with different priorities. Your prepared structure is now partly mismatched.",
    options: [
      { id: "A", label: "The Plan", title: "Deliver as prepared", description: "Trust the preparation; deliver the original presentation in full." },
      { id: "B", label: "The Adapt", title: "Re-prioritise on the fly", description: "Reorder sections to lead with the technical material, defer the strategic narrative, and address new priorities." },
      { id: "C", label: "The Reset", title: "Reschedule the meeting", description: "Declare the new context unsuitable for the prepared material and request a new slot." },
    ],
    analysis: [
      { optionId: "A", points: ["Honours preparation but ignores the audience.", "Risks irrelevance and lost credibility.", "Confuses fidelity to the plan with effectiveness.", "May read as tone-deaf."] },
      { optionId: "B", points: ["Preserves the objective while changing the method.", "Demonstrates real-time adaptability.", "Uses the preparation as raw material, not script.", "Builds trust with the actual audience."] },
      { optionId: "C", points: ["Valid if the new context is genuinely unsuitable.", "Often a disguise for avoidance.", "Costs momentum and signals inflexibility.", "Should be a last resort, not a default."] },
    ],
    reflection: [
      "What was invariant, the objective or the method?",
      "Where in life do I treat my plan as more important than the outcome?",
      "What would I need to have prepared to be ready for this change?",
      "How do I train the capacity to adapt without panic?",
    ],
    fieldApplication: "Take one recurring plan in your life. Identify the three things that would have to change for the plan to be useless as written, and the three adjustments that would let you preserve the objective under each.",
  },
  {
    id: "scen_hidden_variable",
    pillarId: "pillar_environmental_awareness",
    title: "The Hidden Variable",
    difficulty: "elite",
    situation: "A pattern has emerged: your training quality drops sharply every third week. You have attributed this to motivation, recovery, and discipline in turn, but none of the interventions has held. You have not yet examined the environment around those weeks.",
    options: [
      { id: "A", label: "The Willpower", title: "Push harder on discipline", description: "Treat the dips as motivational failures and increase discipline measures." },
      { id: "B", label: "The Observation", title: "Map the third-week environment", description: "Audit the calendar, environment, sleep, social load, and stress markers of the third week specifically." },
      { id: "C", label: "The Cycle", title: "Accept the pattern as cyclical", description: "Treat the third week as a planned deload and stop fighting it." },
    ],
    analysis: [
      { optionId: "A", points: ["Treats symptom as cause.", "Ignores the data the environment is providing.", "Burns willpower against a structural issue.", "Repeats the failure with more guilt."] },
      { optionId: "B", points: ["Treats observation as primary action.", "Surfaces the actual cause, not the assumed one.", "Leads to targeted intervention rather than generic effort.", "Builds the meta-skill of pattern recognition."] },
      { optionId: "C", points: ["May eventually be correct but is premature without diagnosis.", "Risks normalising a problem that could be fixed.", "Removes agency unnecessarily.", "Should follow option B, not precede it."] },
    ],
    reflection: [
      "What variable have I refused to look at?",
      "Where have I assumed internal cause for what is environmental?",
      "What patterns am I currently explaining with the wrong variable?",
      "What observation practice would surface the real cause?",
    ],
    fieldApplication: "Pick one recurring negative pattern. Spend seven days observing only, no intervention. Write the actual conditions, not the assumed cause, of each instance.",
  },
  {
    id: "scen_immediate_reward",
    pillarId: "pillar_delayed_gratification",
    title: "The Immediate Reward",
    difficulty: "initiate",
    situation: "You are saving for a long-term objective. A desirable purchase appears at a significant discount for a limited time. The discount creates urgency. The purchase would set the savings goal back by six weeks but feels justifiable as 'a smart buy'.",
    options: [
      { id: "A", label: "The Buy", title: "Take the discount", description: "Justify the purchase as financially rational given the discount." },
      { id: "B", label: "The Hold", title: "Protect the long-term objective", description: "Decline the purchase and preserve the savings timeline." },
      { id: "C", label: "The Defer", title: "Buy it later at full price", description: "Promise yourself the same item after the savings goal is met." },
    ],
    analysis: [
      { optionId: "A", points: ["Confuses a discount with a need.", "Allows urgency framing to override the long-term objective.", "Establishes the pattern that 'deals' justify deviation.", "Six-week delay compounds if repeated."] },
      { optionId: "B", points: ["Treats the long-term objective as the primary data.", "Recognises that discount value is irrelevant to non-need.", "Builds the identity that protects commitments.", "Frees attention from the temptation cycle."] },
      { optionId: "C", points: ["Often a disguised option A.", "Defers rather than refuses.", "Keeps the desire alive as a future obligation.", "Useful only if the item is a genuine deferred need."] },
    ],
    reflection: [
      "What was the actual cost, six weeks, or the pattern it would establish?",
      "Where do I let urgency override importance?",
      "What would the person who has already achieved the goal do?",
      "What am I optimising for, the item or the identity?",
    ],
    fieldApplication: "Identify three 'deals' you have considered this month. For each, write whether the item was a need, the cost to your long-term objective, and the pattern acting on it would establish.",
  },
  {
    id: "scen_five_year_decision",
    pillarId: "pillar_long_term_thinking",
    title: "The Five-Year Decision",
    difficulty: "monarch",
    situation: "You are offered a role with a 30% compensation increase, in a domain adjacent to your current expertise. The role is demanding and would consume most of your cognitive bandwidth for the next two years. It would delay a long-term personal project by approximately three years.",
    options: [
      { id: "A", label: "The Compensation", title: "Take the role, defer the project", description: "Accept the compensation and prestige; restart the project later." },
      { id: "B", label: "The Horizon", title: "Decline and protect the project", description: "Stay the course on the long-term project, decline the role." },
      { id: "C", label: "The Negotiation", title: "Restructure the role to fit both", description: "Negotiate a version of the role that preserves bandwidth for the project." },
    ],
    analysis: [
      { optionId: "A", points: ["Optimises for the visible, immediate gain.", "Treats 'later' as a real date rather than an undefined future.", "Often results in the project never restarting.", "Builds a life organised around compensation."] },
      { optionId: "B", points: ["Honours the long-term objective as primary.", "Recognises the cost of bandwidth, not just time.", "Trains the rare capacity to refuse prestigious distractions.", "May be the right call but should not be reflexive."] },
      { optionId: "C", points: ["Often the optimal path if achievable.", "Requires clarity about the non-negotiables.", "Forces the negotiation muscle.", "If used as avoidance of A or B, becomes its own trap."] },
    ],
    reflection: [
      "What does my five-year self need me to refuse?",
      "What is the actual second-order cost of this role?",
      "Where have I traded long-term capacity for short-term compensation?",
      "What would I regret more in ten years, taking or declining?",
    ],
    fieldApplication: "Take a current significant decision. Write the first-, second-, and third-order consequences of each option across 1, 5, and 10 years. Decide against the 10-year horizon.",
  },
  {
    id: "scen_emotional_storm",
    pillarId: "pillar_emotional_regulation",
    title: "The Emotional Storm",
    difficulty: "master",
    situation: "You receive a message containing significant personal disappointment from someone you respect. The emotional response is immediate and intense, a mix of hurt, anger, and self-doubt. The instinct is to respond immediately and substantively. The relationship is one you want to preserve.",
    options: [
      { id: "A", label: "The Reply", title: "Respond immediately", description: "Reply while the emotion is alive; trust the intensity to produce honesty." },
      { id: "B", label: "The Pause", title: "Name, regulate, then respond", description: "Identify the emotions explicitly, apply a regulation strategy, and respond within 24 hours." },
      { id: "C", label: "The Withdraw", title: "Do not respond", description: "Withdraw from the exchange entirely to avoid further hurt." },
    ],
    analysis: [
      { optionId: "A", points: ["Lets the emotion choose the words.", "Often produces a response that compounds the problem.", "Confuses intensity with truth.", "Damages the very relationship you want to preserve."] },
      { optionId: "B", points: ["Separates emotion from action.", "Uses the storm as data rather than directive.", "Preserves the substance of the response.", "Builds the capacity to feel without obeying."] },
      { optionId: "C", points: ["Protects against immediate harm but withdraws from the relationship.", "Stores the emotion as unfinished business.", "Often reads as dismissal to the other party.", "Valid for a brief window, destructive as a strategy."] },
    ],
    reflection: [
      "What were the actual emotions, named precisely?",
      "What did the emotion want me to do, and why?",
      "What response would my values require, and when?",
      "What would I have lost by acting on the storm?",
    ],
    fieldApplication: "Build a personal regulation menu: name three recurring intense emotions, the trigger for each, and the strategy you will apply before responding. Use it for the next occurrence.",
  },
];

export const SCENARIOS_BY_ID: Record<string, Scenario> = Object.fromEntries(
  SCENARIOS.map((s) => [s.id, s]),
);

export const SCENARIOS_BY_PILLAR: Record<string, Scenario[]> = SCENARIOS.reduce(
  (acc, s) => {
    if (!acc[s.pillarId]) acc[s.pillarId] = [];
    acc[s.pillarId].push(s);
    return acc;
  },
  {} as Record<string, Scenario[]>,
);

export interface TrainingTrial {
  id: string;
  category: "discipline" | "composure" | "patience" | "adaptability" | "awareness" | "strategic";
  title: string;
  instruction: string;
  duration: string;
}

export const TRAINING_TRIALS: TrainingTrial[] = [
  { id: "tt_disc_1", category: "discipline", title: "One Non-Negotiable", instruction: "Define one action that happens today regardless of mood. Execute it. Record the obstacle.", duration: "1 day" },
  { id: "tt_disc_2", category: "discipline", title: "Standards Audit", instruction: "List five personal standards and the last time each was upheld or breached.", duration: "30 min" },
  { id: "tt_comp_1", category: "composure", title: "Pause-and-Assess", instruction: "Insert one deliberate breath and observation before any response under pressure today.", duration: "1 day" },
  { id: "tt_comp_2", category: "composure", title: "Difficult Conversation Rehearsal", instruction: "Plan and rehearse a difficult conversation before conducting it.", duration: "20 min" },
  { id: "tt_pat_1", category: "patience", title: "Compounding Effort", instruction: "Identify one small action whose payoff arrives after 30 days. Begin it.", duration: "30 days" },
  { id: "tt_pat_2", category: "patience", title: "Decision-Delay", instruction: "Delay one significant non-urgent decision by 48 hours. Observe the impulse.", duration: "48 hours" },
  { id: "tt_adp_1", category: "adaptability", title: "Constraint Challenge", instruction: "Complete a planned task with one expected resource removed.", duration: "1 session" },
  { id: "tt_adp_2", category: "adaptability", title: "Plan B Build", instruction: "Pre-build a contingency plan for a high-stakes commitment this week.", duration: "30 min" },
  { id: "tt_awr_1", category: "awareness", title: "Observation Journal", instruction: "Record ten specific environmental observations daily for seven days.", duration: "7 days" },
  { id: "tt_awr_2", category: "awareness", title: "Opportunity Mapping", instruction: "Identify three latent opportunities in your current environment.", duration: "1 hour" },
  { id: "tt_str_1", category: "strategic", title: "Consequence Tree", instruction: "Map a current decision's second- and third-order consequences.", duration: "45 min" },
  { id: "tt_str_2", category: "strategic", title: "Five-Year Scenario", instruction: "Write a five-year scenario for your life with three branches.", duration: "1 hour" },
];
