export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS';

export interface HunterProfile {
  name: string;
  codename: string;
  age: number;
  sex: string;
  heightFeet: number;
  heightInches: number;
  currentWeightLbs: number;
  targetWeightLbs: number;
  bodyFatPercentage: number;
  waistInches: number;
  workoutDurationMinutes: number;
  primaryObjective: string;
  trainingExperience: string;
  previousTrainingHistory?: string;
  injuriesAndLimitations?: string;
  gymAccess: boolean;
  availableEquipment: string[];
  preferredTrainingDays: number;
  sleepHoursTarget: number;
  dailyProteinTargetGrams: number;
  dailyCaloriesTarget: number;
  readingInterests: string[];
  meditationExperience: string;
  onboarded: boolean;
  avatarUrl?: string;
  currentRank: HunterRank;
  totalXp: number;
  level: number;
  primaryBottleneck?: string;
  cardioBaseline?: string;
  mobilityFlags?: string[];
  hydrationTargetLiters?: number;
  dailyReadingMinutesTarget?: number;
  stressBaseline?: number;
  archetype?: string;
}

export interface HunterAttributes {
  str: number; // Strength (0-100)
  end: number; // Endurance (0-100)
  vit: number; // Vitality (0-100)
  int: number; // Intelligence (0-100)
  wis: number; // Wisdom (0-100)
  wil: number; // Willpower (0-100)
  // Secondary Performance Metrics
  explosivePower: number;
  gripStrength: number;
  coreStability: number;
  jointMobility: number;
  movementControl: number;
  muscularEndurance: number;
  relativeStrength: number;
  workCapacity: number;
}

export interface CompetencyMilestone {
  id: string;
  title: string;
  category: 'strength' | 'calisthenics' | 'endurance' | 'mobility' | 'structural' | 'intellectual' | 'mental' | 'lifestyle';
  targetRank: HunterRank;
  description: string;
  criteria: string;
  verified: boolean;
  verifiedDate?: string;
  proofNote?: string;
  prerequisites?: string[];
  isMandatoryForSS: boolean;
}

export interface WorkoutSet {
  setNumber: number;
  reps: number;
  weightLbs: number;
  rpe?: number;
  completed: boolean;
}

export interface WorkoutExerciseLog {
  exerciseId: string;
  exerciseName: string;
  targetMuscle: string;
  sets: WorkoutSet[];
  techniqueNotes?: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  title: string;
  mode: 'iron' | 'calisthenics' | 'athletic' | 'structural' | 'mobility';
  durationMinutes: number;
  exercises: WorkoutExerciseLog[];
  rpe: number;
  notes: string;
  xpEarned: number;
  fatigueScore: number;
  jointPainScore: number; // 0 (none) to 10
}

export interface CalisthenicsSkillNode {
  id: string;
  name: string;
  tier: 'foundational' | 'intermediate' | 'advanced' | 'ss_mastery';
  targetExercise: string;
  prerequisites: string[];
  strengthRequirement: string;
  mobilityRequirement: string;
  techniqueCues: string[];
  currentMasteryReps: number;
  targetMasteryReps: number;
  verified: boolean;
  unlocked: boolean;
  videoReferenceDescription: string;
}

export interface StructuralFortressLog {
  id: string;
  date: string;
  area: 'achilles_patella' | 'elbow_wrist' | 'shoulder_scapula' | 'hip_spine' | 'grip_forearm';
  protocolType: 'isometric' | 'slow_eccentric' | 'loaded_carry' | 'mobility_control';
  exerciseName: string;
  holdTimeSeconds?: number;
  reps?: number;
  loadLbs?: number;
  tissueComfortScore: number; // 1-10 (10 = fully resilient, 1 = acute pain)
  notes: string;
}

export interface MobilityRoutine {
  id: string;
  name: string;
  targetArea: string;
  durationMinutes: number;
  movements: { name: string; durationOrReps: string; cues: string }[];
}

export interface MeditationLog {
  id: string;
  date: string;
  type: 'box_breathing' | '4_7_8' | 'mindfulness' | 'visualization' | 'evening_winddown';
  durationMinutes: number;
  preStressLevel: number; // 1-10
  postStressLevel: number; // 1-10
  notes: string;
  xpEarned: number;
}

export interface BookEntry {
  id: string;
  title: string;
  author: string;
  category: 'Strategy' | 'Psychology' | 'Philosophy' | 'Theology' | 'Biology' | 'Business' | 'Economics' | 'Leadership' | 'Military History' | 'Human Performance';
  totalPages: number;
  currentPage: number;
  chaptersCompleted: number;
  totalChapters: number;
  readingMinutesTotal: number;
  keyInsights: string[];
  vocabulary: { word: string; definition: string; context: string }[];
  practicalApplicationNotes: string;
  comprehensionQuizzesTaken: number;
  lastReadDate: string;
}

export interface BiohackingMetrics {
  date: string;
  sleepHours: number;
  sleepQuality: number; // 1-100
  restingHeartRate?: number;
  hrvMs?: number;
  dailySteps: number;
  hydrationLiters: number;
  stressScore: number; // 1-10
  energyScore: number; // 1-10
  moodScore: number; // 1-10
  recoveryReadinessScore: number; // 1-100 composite
  readinessExplanation: string;
}

export interface MealLogItem {
  id: string;
  name: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

export interface DailyNutritionLog {
  date: string;
  meals: {
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    items: MealLogItem[];
  }[];
  waterLiters: number;
  bodyWeightLbs?: number;
  notes?: string;
}

export interface Quest {
  id: string;
  title: string;
  type: 'daily' | 'weekly' | 'dungeon_expedition' | 'boss_battle';
  description: string;
  xpReward: number;
  attributeTarget: keyof HunterAttributes;
  completed: boolean;
  category: 'physical' | 'intellectual' | 'mental' | 'recovery';
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'monarch';
  unlockedAt?: string;
  xpValue: number;
}

export interface CognitiveJournalEntry {
  id: string;
  date: string;
  triggerEvent: string;
  automaticThought: string;
  detectedDistortion?: string;
  reframedPerspective: string;
  actionProtocol: string;
  emotionalShift: string;
}

export interface RaAlGhulScenarioQuest {
  id: string;
  title: string;
  pillar: 'Discipline' | 'Longevity' | 'Strategic Patience' | 'Composure' | 'Self-Mastery' | 'Adaptability' | 'Environmental Awareness' | 'Delayed Gratification' | 'Long-Term Thinking' | 'Emotional Regulation';
  scenarioText: string;
  choices: {
    text: string;
    isOptimal: boolean;
    consequenceExplanation: string;
    wisdomReward: number;
  }[];
  completed: boolean;
  selectedChoiceIndex?: number;
}

export interface GibborimChallenge {
  id: string;
  title: string;
  virtue: 'Courage' | 'Strength' | 'Consistency' | 'Responsibility' | 'Patience' | 'Self-Control' | 'Recovery After Setbacks';
  task: string;
  durationDays: number;
  progressDays: number;
  completed: boolean;
  reflectionNotes: string;
}

export interface DungeonExpedition {
  id: string;
  title: string;
  rankRequirement: HunterRank;
  bossName: string;
  bossDescription: string;
  dungeonType: 'iron_crypt' | 'gravity_chamber' | 'scholars_labyrinth' | 'fortitude_trial';
  requiredMilestone: string;
  cleared: boolean;
  clearedDate?: string;
  xpReward: number;
  unlockedRewardBadgeId: string;
}

export interface MonthlyTransformationReport {
  id: string;
  month: string;
  startWeightLbs: number;
  endWeightLbs: number;
  bodyFatPercent: number;
  waistInches: number;
  totalWorkouts: number;
  totalVolumeTonnageLbs: number;
  skillsUnlocked: string[];
  readingMinutes: number;
  meditationMinutes: number;
  hunterAssessmentSummary: string;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  pose: 'front' | 'side' | 'back';
  imageUrl: string;
  weightLbs: number;
  waistInches?: number;
  bodyFatPercent?: number;
  notes?: string;
}

export interface RoadmapPhase {
  phaseNumber: number;
  name: string;
  targetRank: HunterRank;
  durationWeeks: number;
  primaryFocus: string;
  milestones: string[];
  workoutDurationGuideline: string;
}

export type WeekdayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface ProgramExercise {
  id: string;
  name: string;
  muscleGroups: string;
  equipment: string;
  sets: number;
  targetReps: string;
  defaultWeightLbs: number;
  restSeconds: number;
  instructions: string[];
  mediaType: 'upper_strength' | 'pull_calisthenics' | 'crest';
  isBodyweight?: boolean;
}

export interface ProgramDay {
  day: WeekdayKey;
  title: string;
  focus: string;
  muscleGroups: string;
  estimatedMinutes: number;
  difficulty: 'Foundation' | 'Intermediate' | 'Advanced';
  isRestDay: boolean;
  xpReward: number;
  exercises: ProgramExercise[];
}

export interface TrainingProgram {
  id: string;
  name: string;
  goal: string;
  durationWeeks: number;
  trainingDays: WeekdayKey[];
  days: ProgramDay[];
  generatedAt: string;
}

export interface CustomWorkout {
  id: string;
  name: string;
  description: string;
  estimatedMinutes: number;
  exercises: ProgramExercise[];
  createdAt: string;
}

export interface ActiveSetState {
  setNumber: number;
  weightLbs: number;
  reps: number;
  completed: boolean;
}

export interface ActiveExerciseState {
  exercise: ProgramExercise;
  sets: ActiveSetState[];
}

export interface ActiveWorkoutDraft {
  id: string;
  title: string;
  muscleGroups: string;
  xpReward: number;
  startedAt: string;
  elapsedSeconds: number;
  currentExerciseIndex: number;
  exercises: ActiveExerciseState[];
  sourceDay?: WeekdayKey;
}

export interface BodyMeasurementLog {
  id: string;
  date: string;
  weightLbs: number;
  bodyFatPercent?: number;
  waistInches?: number;
  chestInches?: number;
  armsInches?: number;
  thighsInches?: number;
}

export interface UserPreferences {
  weightUnit: 'kg' | 'lbs';
  autoStartRestTimer: boolean;
  defaultRestSeconds: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
  notifications: {
    workoutReminders: boolean;
    achievementAlerts: boolean;
    restDayReminders: boolean;
    streakReminders: boolean;
    reminderTime: string;
  };
}

export interface SubscriptionState {
  active: boolean;
  plan: 'free' | 'monthly' | 'annual';
  renewalDate?: string;
}
