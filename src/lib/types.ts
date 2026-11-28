// Shadow Ascension — Core Domain Types
// Shared across Calisthenics Tree, Mastery Forge, and Gibborim Protocol.

export type DisciplineId =
  | "calisthenics"
  | "mastery_forge"
  | "gibborim"
  | "weight_training"
  | "athletic"
  | "structural";

export type ProgressionStatus =
  | "locked"
  | "available"
  | "in_progress"
  | "submitted"
  | "verified"
  | "mastered";

export type EvidenceType =
  | "performance"
  | "knowledge"
  | "video"
  | "reflection"
  | "practical"
  | "coach_review";

export type HunterAttributeId = "STR" | "END" | "VIT" | "INT" | "WIS" | "WIL";

export interface AttributeBreakdown {
  STR?: number;
  END?: number;
  VIT?: number;
  INT?: number;
  WIS?: number;
  WIL?: number;
}

export interface CapabilityNode {
  id: string;
  disciplineId: DisciplineId;
  title: string;
  subtitle?: string;
  description: string;
  branch?: string;
  difficulty: "initiate" | "adept" | "elite" | "master" | "monarch";
  prerequisites: string[];
  objectives: string[];
  attributes: AttributeBreakdown;
  assessmentId?: string;
  stages?: CapabilityStage[];
}

export interface CapabilityStage {
  id: string;
  title: string;
  objectives: string[];
  gate: string;
}

export interface Assessment {
  id: string;
  capabilityId: string;
  title: string;
  criteria: AssessmentCriterion[];
  requiredEvidence: EvidenceType[];
  passingRequirements: Record<string, number | boolean>;
  notes?: string;
}

export interface AssessmentCriterion {
  id: string;
  title: string;
  description: string;
  required: boolean;
}

export interface EvidenceRecord {
  id: string;
  capabilityId: string;
  disciplineId: DisciplineId;
  evidenceType: EvidenceType;
  submittedAt: string;
  content: Record<string, unknown>;
  status: "pending" | "approved" | "rejected";
  reviewer?: string;
  notes?: string;
}

export interface DisciplineSession {
  id: string;
  disciplineId: DisciplineId;
  capabilityId?: string;
  startedAt: string;
  completedAt?: string;
  activityType: string;
  activityData: Record<string, unknown>;
  notes?: string;
  xpAwarded: number;
}

export interface AttributeDelta {
  attribute: HunterAttributeId;
  delta: number;
  source: string;
  recordedAt: string;
}

export interface XpEntry {
  id: string;
  amount: number;
  reason: string;
  disciplineId: DisciplineId;
  recordedAt: string;
}

export interface JournalEntry {
  id: string;
  type: "decision_record" | "reflection" | "weekly_review";
  title: string;
  fields: Record<string, string>;
  createdAt: string;
  pillarId?: string;
}

export interface CommitmentEntry {
  id: string;
  date: string;
  virtueId: string;
  text: string;
  status: "active" | "completed" | "adjusted" | "deferred";
  reflection?: string;
}

export interface ScriptureStudyProgress {
  studyId: string;
  startedAt?: string;
  completedAt?: string;
  reflection?: string;
  commitment?: string;
}

export interface TrialAttempt {
  id: string;
  trialId: string;
  startedAt: string;
  completedAt?: string;
  evidence?: string;
  reflection?: string;
  status: "active" | "submitted" | "verified";
}

export interface ScenarioAttempt {
  id: string;
  scenarioId: string;
  selectedOptionId: string;
  reasoning?: string;
  reflection?: Record<string, string>;
  completedAt: string;
}

export interface NodeProgress {
  capabilityId: string;
  status: ProgressionStatus;
  attempts: number;
  lastTouchedAt?: string;
  notes?: string;
}

export interface HunterState {
  hunterName: string;
  rank: string;
  totalXp: number;
  attributes: Record<HunterAttributeId, number>;
  progression: Record<string, NodeProgress>;
  evidence: EvidenceRecord[];
  sessions: DisciplineSession[];
  xpLedger: XpEntry[];
  attributeDeltas: AttributeDelta[];
  journal: JournalEntry[];
  commitments: CommitmentEntry[];
  scriptureProgress: Record<string, ScriptureStudyProgress>;
  trialAttempts: TrialAttempt[];
  scenarioAttempts: ScenarioAttempt[];
  activeFocus: {
    calisthenics?: string;
    mastery_forge?: string;
    gibborim?: string;
  };
  unlockedAchievements: string[];
  rankAssessments: RankAssessmentRecord[];
  chronicleEntries: ChronicleEntry[];
  workoutSessions: WorkoutSession[];
  prRecords: PRRecord[];
  activeWorkoutProgram: ProgramTemplateName | null;
  customWorkouts: CustomWorkout[];
  athleticSessions: AthleticSession[];
  athleticProgress: Record<string, NodeProgress>;
  structuralSessions: StructuralSession[];
}

export type RankId = "initiate" | "adept" | "elite" | "master" | "monarch";

export interface Rank {
  id: RankId;
  number: number;
  title: string;
  tagline: string;
  description: string;
  eligibility: {
    minTotalXp: number;
    minAttributeSum: number;
    minCalisthenicsMastered: number;
    minPillarsDemonstrated: number;
    minDimensionsActive: number;
    minTrialsVerified: number;
    minScriptureStudied: number;
  };
  assessmentRequires: {
    crucibleDecisions: number;
    mightyTrials: number;
    masteryBoardObjectives: number;
  };
  rewardXp: number;
}

export interface RankAssessmentRecord {
  id: string;
  rankId: RankId;
  attemptedAt: string;
  outcome: "passed" | "failed" | "pending";
  evidenceSummary: string;
  notes?: string;
}

export type AchievementCategory =
  | "calisthenics"
  | "mastery_forge"
  | "gibborim"
  | "hunter"
  | "milestone"
  | "weight_training"
  | "athletic"
  | "structural";

export interface Achievement {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  predicateId: string;
  xpReward: number;
  iconHint?: string;
}

export interface ChronicleEntry {
  id: string;
  createdAt: string;
  type: "milestone" | "reflection" | "achievement_unlocked" | "rank_changed" | "note";
  title: string;
  body?: string;
  relatedDiscipline?: DisciplineId;
  relatedCapabilityId?: string;
}

export type ExerciseCategory =
  | "chest"
  | "back"
  | "shoulders"
  | "arms"
  | "legs"
  | "core"
  | "functional";

export type MovementPattern =
  | "horizontal_push"
  | "vertical_push"
  | "horizontal_pull"
  | "vertical_pull"
  | "squat"
  | "hinge"
  | "lunge"
  | "carry"
  | "core_anti_extension"
  | "core_anti_rotation"
  | "isolation";

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  movement: MovementPattern;
  equipment: string[];
  type: "compound" | "isolation" | "accessory";
  primaryMuscles: string[];
  secondaryMuscles: string[];
  difficulty: "initiate" | "adept" | "elite" | "master";
  skillDemand: "low" | "moderate" | "high";
  techniqueGuide: string[];
  safety: string[];
  substitutions: string[];
}

export type ProgramTemplateName =
  | "full_body"
  | "upper_lower"
  | "push_pull_legs"
  | "hybrid_performance"
  | "bodybuilding"
  | "strength";

export interface ProgramTemplate {
  id: ProgramTemplateName;
  name: string;
  shortName: string;
  daysPerWeek: string;
  description: string;
  emphasis: "strength" | "hypertrophy" | "hybrid" | "athletic";
  sampleSplits: { day: string; focus: string; exercises: string[] }[];
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  rpe?: number;
  rir?: number;
  setType: "warmup" | "working" | "drop" | "failure";
  completed: boolean;
  notes?: string;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  targetSets: number;
  targetReps: string;
  targetRpe?: number;
  restSeconds: number;
  sets: WorkoutSet[];
  notes?: string;
}

export interface CustomWorkout {
  id: string;
  name: string;
  estimatedMinutes: number;
  exerciseIds: string[];
  createdAt: string;
}

export interface WorkoutSession {
  id: string;
  programId?: string;
  programName?: string;
  sessionName: string;
  disciplineId: "weight_training";
  startedAt: string;
  completedAt?: string;
  exercises: WorkoutExercise[];
  totalVolumeKg: number;
  totalSets: number;
  totalReps: number;
  averageRpe?: number;
  prsAchieved: string[];
  notes?: string;
}

export interface PRRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  weight: number;
  reps: number;
  estimated1RM: number;
  achievedAt: string;
  sessionId?: string;
}

export type AthleticDomainId =
  | "speed"
  | "power"
  | "agility"
  | "deceleration"
  | "coordination"
  | "conditioning";

export interface AthleticDomain {
  id: AthleticDomainId;
  number: number;
  title: string;
  objective: string;
  stages: string[];
  trainingComponents: string[];
  assessments: string[];
  metrics: string[];
  attributes: { STR?: number; END?: number; VIT?: number; WIL?: number };
}

export interface AthleticSkill {
  id: string;
  disciplineId: "athletic";
  title: string;
  subtitle?: string;
  description: string;
  domain: AthleticDomainId;
  difficulty: "initiate" | "adept" | "elite" | "master";
  prerequisites: string[];
  objectives: string[];
  stages?: CapabilityStage[];
  attributes: AttributeBreakdown;
}

export interface AthleticSession {
  id: string;
  disciplineId: "athletic";
  focus: AthleticDomainId;
  focusLabel: string;
  sessionName: string;
  startedAt: string;
  completedAt?: string;
  blocks: { title: string; items: { name: string; prescription: string }[] }[];
  results?: { metric: string; value: string }[];
  notes?: string;
  xpAwarded: number;
}

export type StructuralDomainId =
  | "shoulder_scapular"
  | "elbow_wrist"
  | "achilles_calf"
  | "knee_patellar"
  | "hip_core"
  | "grip_forearm";

export interface StructuralDomain {
  id: StructuralDomainId;
  number: number;
  title: string;
  objective: string;
  develop: string[];
  protocolLibrary: { name: string; description: string }[];
  skillIntegration: string[];
}

export type ProtocolType =
  | "preparation"
  | "capacity"
  | "recovery"
  | "skill_preparation";

export interface StructuralProtocol {
  id: string;
  type: ProtocolType;
  title: string;
  domainId: StructuralDomainId;
  targetSkill?: string;
  objective: string;
  duration: string;
  blocks: { title: string; items: { name: string; prescription: string }[] }[];
  progressionCriteria: string[];
  safetyNotes: string[];
}

export interface ComfortLog {
  beforeSession: number;
  duringExercise: number;
  afterExercise: number;
  nextDay?: number;
}

export interface StructuralSession {
  id: string;
  disciplineId: "structural";
  protocolId: string;
  protocolTitle: string;
  domainId: StructuralDomainId;
  sessionName: string;
  startedAt: string;
  completedAt?: string;
  exercises: {
    name: string;
    targetSets: number;
    targetReps: string;
    sets: { reps: number; load: number; comfort: number }[];
  }[];
  comfort: ComfortLog;
  notes?: string;
  xpAwarded: number;
}

export const NODE_STATE_META: Record<ProgressionStatus, { label: string; color: string; tone: string }> = {
  locked: { label: "Locked", color: "var(--state-locked)", tone: "muted" },
  available: { label: "Available", color: "var(--state-available)", tone: "warning" },
  in_progress: { label: "In Training", color: "var(--state-training)", tone: "info" },
  submitted: { label: "Submitted", color: "var(--state-submitted)", tone: "warning" },
  verified: { label: "Verified", color: "var(--state-verified)", tone: "info" },
  mastered: { label: "Mastered", color: "var(--state-mastered)", tone: "success" },
};

export const ATTRIBUTE_META: Record<HunterAttributeId, { label: string; full: string; description: string }> = {
  STR: { label: "STR", full: "Strength", description: "Physical force and absolute capacity." },
  END: { label: "END", full: "Endurance", description: "Sustained capacity and repeatability." },
  VIT: { label: "VIT", full: "Vitality", description: "Structural resilience and physical tolerance." },
  INT: { label: "INT", full: "Intelligence", description: "Knowledge, understanding and reasoning." },
  WIS: { label: "WIS", full: "Wisdom", description: "Judgment, strategic thinking and awareness." },
  WIL: { label: "WIL", full: "Willpower", description: "Discipline, effort and self-governance." },
};

export const DISCIPLINE_META: Record<DisciplineId, { label: string; tagline: string; description: string }> = {
  calisthenics: {
    label: "Calisthenics Tree",
    tagline: "The Body is the Weapon. Mastery is the Objective.",
    description: "Demonstrated physical capability. A living skill tree where unlocks are earned through prerequisites, training and verified assessment.",
  },
  mastery_forge: {
    label: "Mastery Forge",
    tagline: "The Mind is the Commander. Self-Mastery is the Highest Discipline.",
    description: "Demonstrated self-governance. Ten pillars, tactical crucibles and strategic journals that train composure, patience and decision-making.",
  },
  gibborim: {
    label: "Gibborim Protocol",
    tagline: "Strength. Courage. Skill. Responsibility. Capacity.",
    description: "Demonstrated character and capacity. A biblical-inspired development system where might is governed by character and trained for responsibility.",
  },
  weight_training: {
    label: "Weight Training Lab",
    tagline: "Iron Path. Build the engine.",
    description: "Load and performance-driven strength development. Progressive overload, exercise arsenal, live sessions, PR tracking and an Iron Coach that reads your actual data.",
  },
  athletic: {
    label: "Athletic Mastery",
    tagline: "Speed. Power. Agility. Coordination. Performance.",
    description: "Turn strength into athletic performance. Six athletic domains, a prerequisite-based skill tree, session builder and benchmark assessments with repeatable protocols.",
  },
  structural: {
    label: "Structural Fortress",
    tagline: "Tendons. Joints. Stability. Structural Resilience.",
    description: "Build the supporting structures that allow the Hunter to train, move and perform. Six domains, four protocol types, conservative progression, comfort tracking. Safety-first, not a substitute for professional care.",
  },
};
