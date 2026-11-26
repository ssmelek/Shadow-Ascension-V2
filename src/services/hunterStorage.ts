import {
  HunterProfile,
  HunterAttributes,
  CompetencyMilestone,
  WorkoutSession,
  CalisthenicsSkillNode,
  StructuralFortressLog,
  MeditationLog,
  BookEntry,
  BiohackingMetrics,
  DailyNutritionLog,
  Quest,
  AchievementBadge,
  CognitiveJournalEntry,
  RaAlGhulScenarioQuest,
  GibborimChallenge,
  HunterRank,
  DungeonExpedition,
  RoadmapPhase,
  MonthlyTransformationReport,
  ProgressPhoto,
  TrainingProgram,
  CustomWorkout,
  ActiveWorkoutDraft,
  BodyMeasurementLog,
  UserPreferences,
  SubscriptionState
} from '../types/hunter';
import { generatePersonalizedProgram } from './programGenerator';

// Neutral default profile before Player KYC Registration
export const DEFAULT_PROFILE: HunterProfile = {
  name: '',
  codename: '',
  age: 26,
  sex: 'Male',
  heightFeet: 5,
  heightInches: 9,
  currentWeightLbs: 175,
  targetWeightLbs: 170,
  bodyFatPercentage: 20,
  waistInches: 33,
  workoutDurationMinutes: 35,
  primaryObjective: 'Total Hybrid Performance',
  trainingExperience: 'Intermediate foundation',
  previousTrainingHistory: '',
  injuriesAndLimitations: '',
  gymAccess: false,
  availableEquipment: ['Bodyweight'],
  preferredTrainingDays: 4,
  sleepHoursTarget: 7.5,
  dailyProteinTargetGrams: 145,
  dailyCaloriesTarget: 2100,
  readingInterests: ['Strategy', 'Human Performance'],
  meditationExperience: 'None',
  onboarded: false,
  currentRank: 'E',
  totalXp: 0,
  level: 1,
};

export const DEFAULT_ATTRIBUTES: HunterAttributes = {
  str: 20,
  end: 20,
  vit: 20,
  int: 20,
  wis: 20,
  wil: 20,
  explosivePower: 20,
  gripStrength: 20,
  coreStability: 20,
  jointMobility: 20,
  movementControl: 20,
  muscularEndurance: 20,
  relativeStrength: 20,
  workCapacity: 20,
};

// Competency Ladders across 7 Ranks
export const INITIAL_COMPETENCIES: CompetencyMilestone[] = [
  // RANK E -> D
  {
    id: 'e-pushup-15',
    title: 'Standard Push-Up Standard',
    category: 'calisthenics',
    targetRank: 'D',
    description: 'Demonstrate 15 consecutive strict push-ups with chest grazing ground and full scapular protraction.',
    criteria: '15 strict repetitions, full ROM, no lumbar sagging.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'e-deadhang-45',
    title: 'Dead Hang Baseline',
    category: 'structural',
    targetRank: 'D',
    description: '45-second continuous passive/active dead hang from a bar to assess grip and shoulder tendon baseline.',
    criteria: '45 seconds unassisted dead hang without dropping.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'e-squat-25',
    title: 'Bodyweight Squat Depth',
    category: 'mobility',
    targetRank: 'D',
    description: '25 consecutive bodyweight squats below parallel with upright torso and heel ground contact.',
    criteria: '25 reps hip crease below knee.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'e-reading-consistency',
    title: 'The Scholar Awakening',
    category: 'intellectual',
    targetRank: 'D',
    description: 'Log 7 consecutive days of 15+ minutes disciplined reading with chapter reflection.',
    criteria: '7-day reading streak logged in Scholar Dungeon.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'e-sleep-discipline',
    title: 'Circadian Anchor',
    category: 'lifestyle',
    targetRank: 'D',
    description: 'Maintain 7+ hours of recorded sleep for 5 consecutive training days.',
    criteria: '5-day sleep average >= 7.0 hours.',
    verified: false,
    isMandatoryForSS: false,
  },

  // RANK D -> C
  {
    id: 'd-pullup-5',
    title: 'Strict Dead-Hang Pull-Ups',
    category: 'calisthenics',
    targetRank: 'C',
    description: '5 consecutive dead-hang pull-ups with chin clearly over bar and no leg swinging or kipping.',
    criteria: '5 strict dead-hang reps.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'd-parallel-dips-8',
    title: 'Parallel Bar Dips',
    category: 'strength',
    targetRank: 'C',
    description: '8 strict dips with shoulders dropping below elbows, controlled descent.',
    criteria: '8 full-depth dips.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'd-plank-90s',
    title: 'Hollow Body Plank Hold',
    category: 'structural',
    targetRank: 'C',
    description: '90-second strict hollow body plank with posterior pelvic tilt.',
    criteria: '90s unbroken hold.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'd-tibialis-calf-resilience',
    title: 'Lower Extremity Tendon Loading',
    category: 'structural',
    targetRank: 'C',
    description: '3 weeks of consistent tibialis anterior raises and calf eccentric loading without tendonitis flare-ups.',
    criteria: '6 structural fortress sessions completed.',
    verified: false,
    isMandatoryForSS: false,
  },

  // RANK C -> B
  {
    id: 'c-pullup-12',
    title: 'Chest-to-Bar Pull-Ups',
    category: 'calisthenics',
    targetRank: 'B',
    description: '8 consecutive chest-to-bar explosive pull-ups.',
    criteria: '8 reps bar touches sternum.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'c-weighted-dip-25lb',
    title: 'Loaded Dip Strength',
    category: 'strength',
    targetRank: 'B',
    description: 'Perform 5 strict reps with +25 lbs added load.',
    criteria: '+25 lbs x 5 reps.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'c-lsit-15s',
    title: 'Floor or Parallel L-Sit',
    category: 'calisthenics',
    targetRank: 'B',
    description: '15-second unbroken L-sit hold with knees locked and feet at hip height.',
    criteria: '15s hold without foot touching floor.',
    verified: false,
    isMandatoryForSS: false,
  },
  {
    id: 'c-scholar-synthesis',
    title: 'Critical Thinking Synthesis',
    category: 'intellectual',
    targetRank: 'B',
    description: 'Complete 3 books in Strategy/Philosophy with AI comprehension quizzes scoring >= 80%.',
    criteria: '3 verified book completion assessments.',
    verified: false,
    isMandatoryForSS: false,
  },

  // RANK B -> A
  {
    id: 'b-muscleup-1',
    title: 'First Strict Muscle-Up',
    category: 'calisthenics',
    targetRank: 'A',
    description: 'Execute 1 clean, unassisted strict bar or ring muscle-up with simultaneous shoulder transition.',
    criteria: '1 clean muscle-up, no chicken-winging.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'b-pistol-squat-each',
    title: 'Pistol Squat Competence',
    category: 'calisthenics',
    targetRank: 'A',
    description: '3 full-range pistol squats per leg with heel grounded throughout.',
    criteria: '3 clean single-leg squats each leg.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'b-loaded-carry-bw',
    title: 'Bodyweight Loaded Carry',
    category: 'structural',
    targetRank: 'A',
    description: 'Trap bar or farmer carry equivalent to 100% bodyweight for 60 seconds.',
    criteria: '225 lbs carry for 60s.',
    verified: false,
    isMandatoryForSS: false,
  },

  // RANK A -> S
  {
    id: 'a-muscleup-8',
    title: 'Strict Muscle-Up Cluster (8 Reps)',
    category: 'calisthenics',
    targetRank: 'S',
    description: 'Complete 8 consecutive strict muscle-ups with controlled transitions.',
    criteria: '8 strict unbroken reps.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'a-archer-pullup-5',
    title: 'Archer Pull-Up Mastery',
    category: 'calisthenics',
    targetRank: 'S',
    description: '5 clean archer pull-ups each arm with locked straight trailing arm.',
    criteria: '5 reps/side.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'a-superman-pushup',
    title: 'Explosive Superman Push-Up',
    category: 'calisthenics',
    targetRank: 'S',
    description: 'Execute 3 consecutive controlled Superman push-ups with full flight phase and clean landing mechanics.',
    criteria: '3 reps with airborne hands and feet.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'a-demon-discipline-mastery',
    title: 'Mastery Forge Strategic Composure',
    category: 'mental',
    targetRank: 'S',
    description: 'Complete all 10 Mastery Forge tactical discipline scenarios with optimal strategic choices.',
    criteria: '10/10 strategic scenario completions.',
    verified: false,
    isMandatoryForSS: true,
  },

  // RANK S -> SS (THE ASCENDANT THRESHOLD - MANDATORY MULTIDIMENSIONAL MASTERY)
  {
    id: 'ss-muscleup-20',
    title: '20 Strict Muscle-Ups Consecutive',
    category: 'calisthenics',
    targetRank: 'SS',
    description: 'Complete 20 strict, consecutive muscle-ups with uniform pulling height, clean bilateral transition, and full dip lockout.',
    criteria: '20 consecutive unbroken strict reps.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'ss-single-arm-pullup',
    title: 'Strict Single-Arm Pull-Up (Both Sides)',
    category: 'calisthenics',
    targetRank: 'SS',
    description: 'Execute a dead-hang single-arm pull-up on the left arm AND right arm with zero kick.',
    criteria: '1 strict rep on left arm, 1 strict rep on right arm.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'ss-aztec-pushup',
    title: 'Controlled Aztec Push-Ups',
    category: 'calisthenics',
    targetRank: 'SS',
    description: 'Perform 3 consecutive technically sound Aztec push-ups (explosive launch, touching toes in mid-air, safe deceleration).',
    criteria: '3 full airborne toe-tap reps.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'ss-pistol-squat-10',
    title: 'Flawless Pistol Squats (10 reps each leg)',
    category: 'calisthenics',
    targetRank: 'SS',
    description: '10 full-range pistol squats each leg with zero knee cave or ankle collapse.',
    criteria: '10 reps left, 10 reps right.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'ss-tendon-fortress',
    title: 'Connective-Tissue Fortress Verification',
    category: 'structural',
    targetRank: 'SS',
    description: 'Demonstrated 6 months of injury-free progressive tendon loading with full joint mobility across shoulders, elbows, and ankles.',
    criteria: 'Full mobility compliance and zero chronic pain flares.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'ss-scholar-grandmaster',
    title: 'Multidisciplinary Intellectual Synthesis',
    category: 'intellectual',
    targetRank: 'SS',
    description: 'Read and defend comprehension across 10 major foundational works spanning Strategy, Biology, Leadership, and Philosophy.',
    criteria: '10 completed books with comprehensive practical synthesis notes.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'ss-gibborim-fortitude',
    title: 'Gibborim Fortitude Standard',
    category: 'mental',
    targetRank: 'SS',
    description: 'Demonstrated 60 consecutive days of unyielding habit follow-through without excuses, recovering constructively from setbacks.',
    criteria: '60-day unbroken commitment protocol.',
    verified: false,
    isMandatoryForSS: true,
  },
  {
    id: 'ss-body-recomp',
    title: 'Body Recomposition & Vitality Standard',
    category: 'lifestyle',
    targetRank: 'SS',
    description: 'Achieve athletic body-fat threshold (<15%) and target weight (205 lbs) with sustained high work capacity and HRV resilience.',
    criteria: 'Weight 205 lbs ± 3 lbs, body fat <= 15%.',
    verified: false,
    isMandatoryForSS: true,
  }
];

// Calisthenics Progression Trees with strict prerequisites
export const INITIAL_SKILL_NODES: CalisthenicsSkillNode[] = [
  // PULLING TREE
  {
    id: 'dead-hang',
    name: 'Passive & Active Dead Hang',
    tier: 'foundational',
    targetExercise: 'Dead Hang (Grip & Scapular)',
    prerequisites: [],
    strengthRequirement: 'Support bodyweight for 45 seconds',
    mobilityRequirement: 'Full overhead shoulder flexion',
    techniqueCues: ['Engage lats gently', 'Keep ribs down', 'Active vs passive transitions'],
    currentMasteryReps: 45,
    targetMasteryReps: 60,
    verified: true,
    unlocked: true,
    videoReferenceDescription: 'Hanging from standard high bar with active scapular depressions.'
  },
  {
    id: 'scapular-pullup',
    name: 'Scapular Pull-Ups',
    tier: 'foundational',
    targetExercise: 'Scapular Pull-Ups',
    prerequisites: ['dead-hang'],
    strengthRequirement: 'Dead hang > 45s',
    mobilityRequirement: 'Overhead mobility without arching back',
    techniqueCues: ['Straight arms throughout', 'Pull shoulder blades down and back', 'Hold 2s at peak'],
    currentMasteryReps: 12,
    targetMasteryReps: 15,
    verified: true,
    unlocked: true,
    videoReferenceDescription: 'Dead hang into isolated scapular depression and retraction.'
  },
  {
    id: 'strict-pullup',
    name: 'Strict Dead-Hang Pull-Up',
    tier: 'foundational',
    targetExercise: 'Dead-Hang Pull-Up',
    prerequisites: ['scapular-pullup'],
    strengthRequirement: '10 Scapular Pull-Ups',
    mobilityRequirement: 'Shoulder extension & external rotation',
    techniqueCues: ['Full dead hang at bottom', 'Chin clears bar at top', 'No leg kicking or kipping'],
    currentMasteryReps: 6,
    targetMasteryReps: 12,
    verified: false,
    unlocked: true,
    videoReferenceDescription: 'Pristine dead hang pull-up, hollow body position.'
  },
  {
    id: 'chest-to-bar',
    name: 'Chest-to-Bar Pull-Up',
    tier: 'intermediate',
    targetExercise: 'Explosive Chest-to-Bar Pull-Up',
    prerequisites: ['strict-pullup'],
    strengthRequirement: '8 strict pull-ups',
    mobilityRequirement: 'Thoracic extension',
    techniqueCues: ['Explosive pull through elbows', 'Bar touches sternum', 'Control descent'],
    currentMasteryReps: 0,
    targetMasteryReps: 8,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Explosive vertical pulling until chest contacts bar.'
  },
  {
    id: 'strict-muscle-up',
    name: 'Strict Muscle-Up',
    tier: 'advanced',
    targetExercise: 'Bar & Ring Muscle-Up',
    prerequisites: ['chest-to-bar'],
    strengthRequirement: '10 Chest-to-bar pull-ups + 15 Deep straight-bar dips',
    mobilityRequirement: 'Wrist false grip & deep shoulder internal rotation',
    techniqueCues: ['Fast lean over bar', 'Symmetrical transition', 'Lockout triceps at apex'],
    currentMasteryReps: 0,
    targetMasteryReps: 5,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Pristine strict muscle-up with zero kipping or chicken-wing.'
  },
  {
    id: 'muscle-up-20',
    name: '20 Consecutive Muscle-Ups',
    tier: 'ss_mastery',
    targetExercise: '20 Consecutive Strict Muscle-Ups',
    prerequisites: ['strict-muscle-up'],
    strengthRequirement: 'Demonstrated 10 strict muscle-ups',
    mobilityRequirement: 'Elite shoulder and elbow tendon tolerance',
    techniqueCues: ['Rhythmic breath cadence', 'Efficient transition arc', 'Zero momentum decay'],
    currentMasteryReps: 0,
    targetMasteryReps: 20,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'The pinnacle Hunter pulling test: 20 consecutive strict repetitions.'
  },

  // SINGLE ARM PULLING TREE
  {
    id: 'archer-pullup',
    name: 'Archer Pull-Ups',
    tier: 'intermediate',
    targetExercise: 'Archer Pull-Ups',
    prerequisites: ['strict-pullup'],
    strengthRequirement: '10 strict pull-ups',
    mobilityRequirement: 'Straight arm extension over bar',
    techniqueCues: ['Pull predominantly with one arm', 'Assisting arm stays straight', 'Rotate wrist smoothly'],
    currentMasteryReps: 0,
    targetMasteryReps: 6,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Side-to-side archer pulling across bar.'
  },
  {
    id: 'single-arm-pullup',
    name: 'Strict Single-Arm Pull-Up',
    tier: 'ss_mastery',
    targetExercise: 'Unassisted One-Arm Pull-Up',
    prerequisites: ['archer-pullup'],
    strengthRequirement: 'Weighted pull-up +70% bodyweight or Archer Pull-Ups 8/side',
    mobilityRequirement: 'Extreme elbow & medial epicondyle tendon preparation',
    techniqueCues: ['Engage lat before bend', 'Keep body close to pulling hand', 'Chin over bar'],
    currentMasteryReps: 0,
    targetMasteryReps: 1,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'One single arm, zero assistance, dead hang to chin above hand.'
  },

  // PUSHING & EXPLOSIVE TREE
  {
    id: 'standard-pushup',
    name: 'Strict Push-Up',
    tier: 'foundational',
    targetExercise: 'Full Range Push-Up',
    prerequisites: [],
    strengthRequirement: 'Baseline trunk stability',
    mobilityRequirement: 'Wrist 90-degree extension',
    techniqueCues: ['45-degree elbow path', 'Glutes squeezed', 'Full protraction at lock'],
    currentMasteryReps: 18,
    targetMasteryReps: 25,
    verified: true,
    unlocked: true,
    videoReferenceDescription: 'Chest to floor, rigid torso.'
  },
  {
    id: 'explosive-clapping-pushup',
    name: 'Explosive Clapping Push-Up',
    tier: 'intermediate',
    targetExercise: 'Clapping Push-Up',
    prerequisites: ['standard-pushup'],
    strengthRequirement: '20 strict push-ups',
    mobilityRequirement: 'Elastic wrist landing tolerance',
    techniqueCues: ['Explode off bottom', 'Fast hand clap', 'Absorb landing with soft elbows'],
    currentMasteryReps: 6,
    targetMasteryReps: 15,
    verified: false,
    unlocked: true,
    videoReferenceDescription: 'Upper body fully leaves ground with audible hand clap.'
  },
  {
    id: 'aztec-pushup',
    name: 'Aztec Push-Up',
    tier: 'ss_mastery',
    targetExercise: 'Airborne Aztec Push-Up',
    prerequisites: ['explosive-clapping-pushup'],
    strengthRequirement: 'Superman push-ups & explosive pike push-ups',
    mobilityRequirement: 'Pike hamstring flexibility & explosive hip flexion',
    techniqueCues: ['Explode hands and feet', 'Pike in air to touch toes', 'Instant reset for landing'],
    currentMasteryReps: 0,
    targetMasteryReps: 3,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Pike airborne jump touching toes with hands and resetting before impact.'
  },
  {
    id: 'superman-pushup',
    name: 'Superman Push-Up',
    tier: 'ss_mastery',
    targetExercise: 'Airborne Superman Push-Up',
    prerequisites: ['explosive-clapping-pushup'],
    strengthRequirement: 'Explosive clapping push-ups 10 reps',
    mobilityRequirement: 'Full shoulder flexion in flight',
    techniqueCues: ['Simultaneous launch of feet and hands', 'Arms extend forward overhead', 'Controlled landing'],
    currentMasteryReps: 0,
    targetMasteryReps: 3,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Complete horizontal flight with arms extended straight ahead.'
  },

  // LEGS & UNILATERAL TREE
  {
    id: 'bodyweight-squat',
    name: 'Full Depth Squat',
    tier: 'foundational',
    targetExercise: 'Deep Bodyweight Squat',
    prerequisites: [],
    strengthRequirement: 'None',
    mobilityRequirement: 'Ankle dorsiflexion & hip flexion',
    techniqueCues: ['Heels glued', 'Knees tracking over toes', 'Below parallel'],
    currentMasteryReps: 30,
    targetMasteryReps: 30,
    verified: true,
    unlocked: true,
    videoReferenceDescription: 'Upright deep squat.'
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    tier: 'intermediate',
    targetExercise: 'Rear Foot Elevated Split Squat',
    prerequisites: ['bodyweight-squat'],
    strengthRequirement: '25 bodyweight squats',
    mobilityRequirement: 'Hip flexor length on trailing leg',
    techniqueCues: ['Front shin relatively vertical', 'Controlled descent', 'Drive through midfoot'],
    currentMasteryReps: 10,
    targetMasteryReps: 15,
    verified: false,
    unlocked: true,
    videoReferenceDescription: 'Deep unilateral split squat.'
  },
  {
    id: 'pistol-squat',
    name: 'Full Pistol Squat (Both Legs)',
    tier: 'ss_mastery',
    targetExercise: 'Single-Leg Pistol Squat',
    prerequisites: ['bulgarian-split-squat'],
    strengthRequirement: '15 Bulgarian split squats each leg with 20% bodyweight',
    mobilityRequirement: '35+ degrees closed-chain ankle dorsiflexion',
    techniqueCues: ['Opposite leg straight forward', 'Torso counterbalance', 'No heel lift or knee collapse'],
    currentMasteryReps: 0,
    targetMasteryReps: 10,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Ass to heel single leg squat with extended non-working leg.'
  },

  // ADDITIONAL SS-RANK MASTERY OBJECTIVES (Prompt Section 8.6)
  {
    id: 'handstand-pushup',
    name: 'Strict Handstand Push-Ups',
    tier: 'ss_mastery',
    targetExercise: 'Wall & Freestanding Handstand Push-Up',
    prerequisites: ['standard-pushup'],
    strengthRequirement: 'Pike push-ups with feet elevated 15 reps + 60s handstand hold',
    mobilityRequirement: 'Full overhead shoulder flexion & 90-degree wrist extension',
    techniqueCues: ['Tripod head descent forward of hands', 'Press vertically to full lockout', 'Maintain hollow spine'],
    currentMasteryReps: 0,
    targetMasteryReps: 5,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Full depth head-to-floor vertical pressing in handstand alignment.'
  },
  {
    id: 'floor-l-sit',
    name: 'Floor L-Sit to V-Sit',
    tier: 'advanced',
    targetExercise: 'Floor L-Sit with Straight Legs',
    prerequisites: ['standard-pushup'],
    strengthRequirement: 'Hollow body hold 90 seconds',
    mobilityRequirement: 'Active pike compression and hamstring length',
    techniqueCues: ['Depress scapulae hard through palms', 'Quad lock out', 'Elevate pelvis clear off floor'],
    currentMasteryReps: 0,
    targetMasteryReps: 20,
    verified: false,
    unlocked: true,
    videoReferenceDescription: 'Pelvis and legs suspended off floor supported solely by palms.'
  },
  {
    id: 'front-lever',
    name: 'Full Front Lever Hold',
    tier: 'ss_mastery',
    targetExercise: 'Horizontal Front Lever Isometric',
    prerequisites: ['chest-to-bar'],
    strengthRequirement: '15 strict dead-hang pull-ups + Advanced tuck front lever 20s',
    mobilityRequirement: 'Thoracic extension & scapular downward rotation strength',
    techniqueCues: ['Lock elbows straight', 'Drive bar toward hips with lats', 'Body rigid as an iron plank'],
    currentMasteryReps: 0,
    targetMasteryReps: 5,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Horizontal suspension with straight arms and rigid hollow body.'
  },
  {
    id: 'back-lever',
    name: 'Full Back Lever Hold',
    tier: 'advanced',
    targetExercise: 'Horizontal Back Lever Hold',
    prerequisites: ['strict-pullup'],
    strengthRequirement: 'Skin the cat 5 reps + German hang 30s',
    mobilityRequirement: 'Elite shoulder extension and anterior bicep tendon tolerance',
    techniqueCues: ['Supinated grip for safe bicep loading', 'Posterior pelvic tilt', 'Legs joined'],
    currentMasteryReps: 0,
    targetMasteryReps: 10,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Horizontal face-down lever held with arms in extreme extension behind torso.'
  },
  {
    id: 'dragon-flag',
    name: 'Dragon Flag (Bruce Wayne Standard)',
    tier: 'advanced',
    targetExercise: 'Strict Dragon Flag Negatives & Raises',
    prerequisites: ['standard-pushup'],
    strengthRequirement: 'Hollow plank 90s + Hanging leg raises 12 reps',
    mobilityRequirement: 'Scapular contact stability on bench',
    techniqueCues: ['Pivot solely on upper back and shoulders', 'Torso and legs stay laser straight', 'Slow 4s descent'],
    currentMasteryReps: 0,
    targetMasteryReps: 8,
    verified: false,
    unlocked: true,
    videoReferenceDescription: 'Entire body raised and lowered as a rigid plank pivoting on shoulders.'
  },
  {
    id: 'human-flag',
    name: 'The Human Flag',
    tier: 'ss_mastery',
    targetExercise: 'Lateral Pole Human Flag Hold',
    prerequisites: ['archer-pullup'],
    strengthRequirement: 'Weighted pull-up +40% BW + Handstand 45s',
    mobilityRequirement: 'Extreme lateral trunk stability & asymmetrical shoulder girdle strength',
    techniqueCues: ['Bottom arm pushes violently', 'Top arm pulls bar to chest', 'Engage lateral obliques'],
    currentMasteryReps: 0,
    targetMasteryReps: 5,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Body held horizontally parallel to ground from a vertical pole.'
  },
  {
    id: 'weighted-pullup-50',
    name: 'Weighted Pull-Up (+50% Bodyweight)',
    tier: 'ss_mastery',
    targetExercise: '+50% Bodyweight Dead-Hang Pull-Up',
    prerequisites: ['chest-to-bar'],
    strengthRequirement: '15 strict bodyweight pull-ups',
    mobilityRequirement: 'Shoulder stability under heavy axial load',
    techniqueCues: ['Full dead hang', 'Explosive drive to chin clear over bar', 'Zero leg swing'],
    currentMasteryReps: 0,
    targetMasteryReps: 1,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Pulling bodyweight plus an additional 50% loaded mass on dipping belt.'
  },
  {
    id: 'weighted-dip-50',
    name: 'Weighted Dip (+50% Bodyweight)',
    tier: 'ss_mastery',
    targetExercise: '+50% Bodyweight Parallel Bar Dip',
    prerequisites: ['standard-pushup'],
    strengthRequirement: '25 bodyweight dips + 10 structural wrist protocols',
    mobilityRequirement: 'Deep shoulder extension & sternal joint comfort',
    techniqueCues: ['Descend to 90 degrees or below', 'Violent triceps lockout', 'Controlled cadence'],
    currentMasteryReps: 0,
    targetMasteryReps: 3,
    verified: false,
    unlocked: false,
    videoReferenceDescription: 'Parallel bar dip with half bodyweight additional mass on belt.'
  }
];

// Initial Ra's al Ghul Scenario Quests (All 10 Pillars - Prompt Section 17)
export const INITIAL_RAS_QUESTS: RaAlGhulScenarioQuest[] = [
  {
    id: 'ras-01',
    title: 'The Trial of Delayed Gratification',
    pillar: 'Delayed Gratification',
    scenarioText: 'You enter the training grounds feeling an urge to test your max muscle-up attempt even though your medial epicondyle feels slightly stiff and your weekly plan prescribes tempo tendon isometric work. What is your course of action?',
    choices: [
      {
        text: 'Attempt the max anyway to see if the Hunter System will grant bonus XP today.',
        isOptimal: false,
        consequenceExplanation: 'Rashness masquerading as passion. Connective tissues adapt in months, not days. Damaging the tendon sets your SS-Rank trajectory back months.',
        wisdomReward: 0
      },
      {
        text: 'Pivot strictly to the prescribed isometric holds and tendon loading. Respect biological adaptation rate.',
        isOptimal: true,
        consequenceExplanation: 'Mastery is the capacity to endure boredom and structural preparation until the body becomes indestructible. You demonstrated true hunter composure.',
        wisdomReward: 25
      },
      {
        text: 'Skip training entirely and take a rest week.',
        isOptimal: false,
        consequenceExplanation: 'Passive avoidance is not strategic patience. Tendons require active, progressive tension to stimulate collagen synthesis.',
        wisdomReward: 5
      }
    ],
    completed: false
  },
  {
    id: 'ras-02',
    title: 'The Architecture of Composure',
    pillar: 'Composure',
    scenarioText: 'A high-stress external crisis disrupts your scheduled 60-minute training block, leaving you with only 22 minutes before a mandatory obligation. What is your tactical response?',
    choices: [
      {
        text: 'Abandon the session in frustration, resolving to do double volume tomorrow.',
        isOptimal: false,
        consequenceExplanation: 'Emotional volatility. Doubling volume under fatigue invites injury and breaks recovery equilibrium.',
        wisdomReward: 0
      },
      {
        text: 'Condense into a high-density 20-minute superset circuit focusing on core compound mastery without panic.',
        isOptimal: true,
        consequenceExplanation: 'The hunter adapts to constraints without compromising standards. 20 focused minutes of execution preserves the behavioral standard.',
        wisdomReward: 30
      },
      {
        text: 'Rush the entire 60-minute session in 22 minutes by cutting all rest times to zero.',
        isOptimal: false,
        consequenceExplanation: 'Technique deterioration and form breakdown. Speed without precision is recklessness.',
        wisdomReward: 5
      }
    ],
    completed: false
  },
  {
    id: 'ras-03',
    title: 'The Crucible of Discipline',
    pillar: 'Discipline',
    scenarioText: 'Rain is falling, your energy level registers at 4/10 after poor sleep, and comfortable comfort impulses tempt you to skip your scheduled morning mobility routine. How do you govern yourself?',
    choices: [
      {
        text: 'Surrender to the mood and promise to make it up on the weekend.',
        isOptimal: false,
        consequenceExplanation: 'Allowing mood to govern action is the trait of the unawakened. Discipline is action independent of transient feelings.',
        wisdomReward: 0
      },
      {
        text: 'Execute the scheduled mobility protocol with meticulous focus, adjusting intensity to protect joints while maintaining behavioral execution.',
        isOptimal: true,
        consequenceExplanation: 'You proved that commitment outranks convenience. The nervous system learned that identity is forged in low-motivation states.',
        wisdomReward: 35
      },
      {
        text: 'Force an all-out maximum intensity plyometrics session to punish yourself for feeling tired.',
        isOptimal: false,
        consequenceExplanation: 'Punitive self-harm is not discipline. True discipline honors autonomic recovery limits with intelligent adaptation.',
        wisdomReward: 5
      }
    ],
    completed: false
  },
  {
    id: 'ras-04',
    title: 'The Fortress of Longevity',
    pillar: 'Longevity',
    scenarioText: 'You notice mild anterior shoulder clicking on rep 8 of a bench press set. Your training partner urges you to finish 4 more grinding reps with bounced momentum.',
    choices: [
      {
        text: 'Rack the bar immediately, conduct a scapular check, and substitute with neutral-grip dumbbell pressing.',
        isOptimal: true,
        consequenceExplanation: 'True power is sustainable power. A hunter trains for decades, not for a single set of ego-driven validation.',
        wisdomReward: 30
      },
      {
        text: 'Bounce 4 more reps with flared elbows to hit the target number.',
        isOptimal: false,
        consequenceExplanation: 'Sacrificing joint integrity for artificial repetition counts guarantees chronic subacromial impingement.',
        wisdomReward: 0
      },
      {
        text: 'Drop the weight to zero and leave the gym in defeat.',
        isOptimal: false,
        consequenceExplanation: 'Catastrophizing minor movement feedback. Intelligent modification preserves volume without risk.',
        wisdomReward: 5
      }
    ],
    completed: false
  },
  {
    id: 'ras-05',
    title: 'The Virtue of Strategic Patience',
    pillar: 'Strategic Patience',
    scenarioText: 'After 3 weeks of strict nutrition adherence at 175g protein, the scale weight fluctuates upward by 1.2 lbs due to water retention and glycogen loading. What conclusion do you draw?',
    choices: [
      {
        text: 'Cut daily calories drastically to 1,000 kcal and do 2 hours of desperate cardio.',
        isOptimal: false,
        consequenceExplanation: 'Reactive panic. Extreme deficits cannibalize lean myofibrillar protein and trigger metabolic slowdown.',
        wisdomReward: 0
      },
      {
        text: 'Evaluate 14-day rolling weight averages, inspect sodium/hydration balance, and stay unwavering on the prescribed recomp plan.',
        isOptimal: true,
        consequenceExplanation: 'Strategic patience recognizes signal through noise. Fat loss is physiological; day-to-day scale movement is merely fluid.',
        wisdomReward: 25
      },
      {
        text: 'Stop tracking nutrition entirely since "nothing works".',
        isOptimal: false,
        consequenceExplanation: 'All-or-nothing emotional distortion. Consistency requires trusting the underlying energy deficit math.',
        wisdomReward: 0
      }
    ],
    completed: false
  },
  {
    id: 'ras-06',
    title: 'The Crown of Self-Mastery',
    pillar: 'Self-Mastery',
    scenarioText: 'Late evening arrives. Exhaustion from a demanding work day creates strong cravings for ultra-processed sugar and mindless doom-scrolling.',
    choices: [
      {
        text: 'Execute a pre-committed implementation intention: drink 300ml cold water, prepare tomorrow protein, and initiate 10-min evening wind-down.',
        isOptimal: true,
        consequenceExplanation: 'Self-mastery is anticipating vulnerability and automating wisdom before willpower is depleted.',
        wisdomReward: 35
      },
      {
        text: 'Binge on sugar while promising to fast for 24 hours tomorrow.',
        isOptimal: false,
        consequenceExplanation: 'The binge-purge cognitive trap creates emotional turbulence and ruins circadian recovery cycles.',
        wisdomReward: 0
      },
      {
        text: 'Argue with yourself mentally for 2 hours before collapsing into bed late.',
        isOptimal: false,
        consequenceExplanation: 'Mental rumination depletes executive function without yielding productive action.',
        wisdomReward: 5
      }
    ],
    completed: false
  },
  {
    id: 'ras-07',
    title: 'The Art of Adaptability',
    pillar: 'Adaptability',
    scenarioText: 'You travel unexpectedly and find yourself in a hotel room with zero gym equipment and only 25 minutes of free time.',
    choices: [
      {
        text: 'Complain that workouts require barbells and skip training until returning home.',
        isOptimal: false,
        consequenceExplanation: 'Fragility. The hunter requires only gravity and ground to build unyielding strength.',
        wisdomReward: 0
      },
      {
        text: 'Deploy the Calisthenics Bodyweight Protocol: Tempo push-up variations, single-leg Bulgarian split squats on luggage, and doorframe isometric rows.',
        isOptimal: true,
        consequenceExplanation: 'Adaptability converts any environment into a forge. Constraints reveal true movement intelligence.',
        wisdomReward: 30
      },
      {
        text: 'Do 500 fast burpees with compromised lumbar spine mechanics.',
        isOptimal: false,
        consequenceExplanation: 'Mindless volume without movement control sacrifices technique for hollow exertion.',
        wisdomReward: 5
      }
    ],
    completed: false
  },
  {
    id: 'ras-08',
    title: 'Environmental Awareness',
    pillar: 'Environmental Awareness',
    scenarioText: 'You find your kitchen environment populated by high-calorie snack foods left by peers, presenting constant friction against your target body composition.',
    choices: [
      {
        text: 'Rely solely on raw willpower while keeping the snacks visible on the kitchen counter.',
        isOptimal: false,
        consequenceExplanation: 'Willpower is an exhaustible battery. Environmental engineering always triumphs over raw willpower.',
        wisdomReward: 0
      },
      {
        text: 'Restructure the physical environment: place snacks out of sight, prepare high-protein snacks visibly, and pre-portion whole foods.',
        isOptimal: true,
        consequenceExplanation: 'The master shapes the battlefield before fighting. Removing visual temptation preserves cognitive energy.',
        wisdomReward: 25
      },
      {
        text: 'Criticize peers aggressively for their lifestyle choices.',
        isOptimal: false,
        consequenceExplanation: 'Projecting personal discipline externally breeds resentment. Lead quietly through personal standard.',
        wisdomReward: 0
      }
    ],
    completed: false
  },
  {
    id: 'ras-09',
    title: 'The Standard of Long-Term Thinking',
    pillar: 'Long-Term Thinking',
    scenarioText: 'You achieve your first strict muscle-up. Euphoria urges you to attempt 10 more in the same session to post a video online.',
    choices: [
      {
        text: 'Celebrate the milestone, log the verified technique notes, and adhere to scheduled volume to allow tendon remodeling.',
        isOptimal: true,
        consequenceExplanation: 'Long-term thinking treats a milestone as a doorway, not a finish line. Tendons remodel over weeks.',
        wisdomReward: 30
      },
      {
        text: 'Burn out your nervous system with 10 max effort kipping attempts until elbows ache.',
        isOptimal: false,
        consequenceExplanation: 'Ego gratification at the expense of tissue integrity creates months of forced downtime.',
        wisdomReward: 0
      },
      {
        text: 'Declare yourself a master of calisthenics and stop training pull-ups.',
        isOptimal: false,
        consequenceExplanation: 'Premature complacency halts evolution. The path to SS-Rank requires 20 consecutive repetitions.',
        wisdomReward: 0
      }
    ],
    completed: false
  },
  {
    id: 'ras-10',
    title: 'Emotional Regulation Under Pressure',
    pillar: 'Emotional Regulation',
    scenarioText: 'A harsh personal insult or unfair criticism from a colleague triggers intense anger shortly before your scheduled training block.',
    choices: [
      {
        text: 'Channel rage recklessly into training, lifting with erratic speed and violent jerks.',
        isOptimal: false,
        consequenceExplanation: 'Blind anger impairs proprioception and dramatically elevates acute injury risk.',
        wisdomReward: 0
      },
      {
        text: 'Perform 4 minutes of coherent cadence breathing to reset the autonomic nervous system, then train with icy precision.',
        isOptimal: true,
        consequenceExplanation: 'Ataraxia: The state of untroubled serenity under turmoil. Channeling energy through calm precision yields master-tier execution.',
        wisdomReward: 35
      },
      {
        text: 'Send an emotional retaliatory message immediately while agitated.',
        isOptimal: false,
        consequenceExplanation: 'Emotional reactivity surrenders power to external antagonists. Silence and composure demonstrate true sovereignty.',
        wisdomReward: 0
      }
    ],
    completed: false
  }
];

// Initial Gibborim Challenges (All Fortitude Virtues - Prompt Section 18)
export const INITIAL_GIBBORIM_CHALLENGES: GibborimChallenge[] = [
  {
    id: 'gib-01',
    title: 'Unbroken Morning Anchor',
    virtue: 'Consistency',
    task: 'Wake at scheduled hour, hydrate 500ml, and complete 5 minutes of mindful posture check for 14 straight days.',
    durationDays: 14,
    progressDays: 3,
    completed: false,
    reflectionNotes: 'Building initial momentum. Day 3 completed without snooze.'
  },
  {
    id: 'gib-02',
    title: 'Setback Recovery Protocol',
    virtue: 'Recovery After Setbacks',
    task: 'When a session or nutrition mark is missed, conduct a factual review within 2 hours without guilt, and execute the next scheduled action immediately.',
    durationDays: 7,
    progressDays: 2,
    completed: false,
    reflectionNotes: 'Logged and acknowledged. No emotional spiraling.'
  },
  {
    id: 'gib-03',
    title: 'Confronting the Difficult Prerequisite',
    virtue: 'Courage',
    task: 'Address your weakest physical dimension (mobility or structural weakness) for 15 minutes before touching any favorite compound lift.',
    durationDays: 10,
    progressDays: 4,
    completed: false,
    reflectionNotes: 'Prioritizing ankle dorsiflexion and dead hangs before pressing.'
  },
  {
    id: 'gib-04',
    title: 'The Heavy Unilateral Crucible',
    virtue: 'Strength',
    task: 'Complete 3 weekly sessions of unilateral leg stability (Bulgarian split squats & single-leg balance) without complaining.',
    durationDays: 21,
    progressDays: 7,
    completed: false,
    reflectionNotes: 'Left-right symmetry closing down to within 5%.'
  },
  {
    id: 'gib-05',
    title: 'Total Nutritional Ownership',
    virtue: 'Responsibility',
    task: 'Hit 175g protein anchor and stay within daily caloric boundaries for 21 consecutive days with zero fabricated logs.',
    durationDays: 21,
    progressDays: 5,
    completed: false,
    reflectionNotes: 'Prep done ahead on Sunday. No guesswork.'
  },
  {
    id: 'gib-06',
    title: 'The Tendon Adaptation Vigil',
    virtue: 'Patience',
    task: 'Execute 30 consecutive days of tendon isometrics (wrist extension & patellar wall sits) without skipping even during deloads.',
    durationDays: 30,
    progressDays: 8,
    completed: false,
    reflectionNotes: 'Epicondyle and Achilles feeling resilient.'
  },
  {
    id: 'gib-07',
    title: 'Sensory Mastery & Focus',
    virtue: 'Self-Control',
    task: 'Conduct all training sessions with phone in Airplane Mode and complete 15 minutes daily reading without tab switching for 14 days.',
    durationDays: 14,
    progressDays: 6,
    completed: false,
    reflectionNotes: 'Cognitive presence vastly superior when notification loop is severed.'
  }
];

// Initial Books for Scholar's Dungeon
export const INITIAL_BOOKS: BookEntry[] = [
  {
    id: 'book-01',
    title: 'The 33 Strategies of War',
    author: 'Robert Greene',
    category: 'Strategy',
    totalPages: 496,
    currentPage: 120,
    chaptersCompleted: 7,
    totalChapters: 33,
    readingMinutesTotal: 180,
    keyInsights: [
      'Grand strategy is the art of looking beyond the present battle and orchestrating the campaign.',
      'Control your emotional reactions; let opponents defeat themselves through agitation.',
      'Create internal momentum through small, consistent, decisive actions.'
    ],
    vocabulary: [
      { word: 'Pyrrhic', definition: 'Won at too great a cost to be worthwhile', context: 'Avoid pyrrhic physical victories that damage joints.' }
    ],
    practicalApplicationNotes: 'Applied Grand Strategy to training: prioritize joint longevity over short-term PR ego lifting.',
    comprehensionQuizzesTaken: 2,
    lastReadDate: '2026-11-05'
  },
  {
    id: 'book-02',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    category: 'Psychology',
    totalPages: 512,
    currentPage: 85,
    chaptersCompleted: 5,
    totalChapters: 38,
    readingMinutesTotal: 140,
    keyInsights: [
      'System 1 operates automatically and quickly with little or no effort.',
      'System 2 allocates attention to effortful mental operations, including complex computations and self-control.'
    ],
    vocabulary: [
      { word: 'Heuristic', definition: 'A mental shortcut that eases the cognitive load of decision-making', context: 'Identify availability heuristics when evaluating physical fatigue.' }
    ],
    practicalApplicationNotes: 'Use implementation intentions to automate healthy food preparation before System 2 is depleted.',
    comprehensionQuizzesTaken: 1,
    lastReadDate: '2026-11-04'
  },
  {
    id: 'book-03',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    category: 'Philosophy',
    totalPages: 256,
    currentPage: 140,
    chaptersCompleted: 6,
    totalChapters: 12,
    readingMinutesTotal: 210,
    keyInsights: [
      'You have power over your mind - not outside events. Realize this, and you will find strength.',
      'The impediment to action advances action. What stands in the way becomes the way.'
    ],
    vocabulary: [
      { word: 'Ataraxia', definition: 'A state of serene calmness and untroubled mind', context: 'Cultivate ataraxia under heavy training load.' }
    ],
    practicalApplicationNotes: 'View difficulty in training not as suffering, but as the forge creating resilience.',
    comprehensionQuizzesTaken: 2,
    lastReadDate: '2026-11-06'
  }
];

// Initial Quests
export const INITIAL_QUESTS: Quest[] = [
  {
    id: 'quest-daily-pushup',
    title: 'Daily Calisthenic Standard',
    type: 'daily',
    description: 'Complete 3 sets of push-ups with perfect scapular protraction and 60s rest.',
    xpReward: 50,
    attributeTarget: 'str',
    completed: false,
    category: 'physical'
  },
  {
    id: 'quest-daily-hang',
    title: 'Structural Fortress: Scapular Hang',
    type: 'daily',
    description: 'Accumulate 90 seconds of passive and active dead hangs to condition shoulder tendons.',
    xpReward: 40,
    attributeTarget: 'vit',
    completed: false,
    category: 'physical'
  },
  {
    id: 'quest-daily-reading',
    title: 'Scholar Dungeon Study Session',
    type: 'daily',
    description: 'Read 15 minutes of your active book and record one actionable insight.',
    xpReward: 45,
    attributeTarget: 'int',
    completed: false,
    category: 'intellectual'
  },
  {
    id: 'quest-daily-breath',
    title: 'Cadence Breath Regulation',
    type: 'daily',
    description: 'Complete 5 minutes of 4-7-8 or Box Breathing down-regulation.',
    xpReward: 35,
    attributeTarget: 'wis',
    completed: false,
    category: 'mental'
  },
  {
    id: 'quest-weekly-overload',
    title: 'Progressive Overload Verification',
    type: 'weekly',
    description: 'Log 3 full training sessions with documented rep/weight progression.',
    xpReward: 150,
    attributeTarget: 'wil',
    completed: false,
    category: 'physical'
  }
];

// Initial Badges
export const INITIAL_BADGES: AchievementBadge[] = [
  {
    id: 'badge-awakened',
    title: 'System Awakening',
    description: 'Completed Player KYC & baseline personal gauge to enter the System.',
    icon: 'Zap',
    rarity: 'common',
    xpValue: 100
  },
  {
    id: 'badge-first-blood',
    title: 'Iron & Bodyweight Discipline',
    description: 'Logged your first structured training session with precise metrics.',
    icon: 'Dumbbell',
    rarity: 'common',
    xpValue: 100
  },
  {
    id: 'badge-scholar-apprentice',
    title: "Scholar's Initiate",
    description: 'Logged 3 hours in the Scholar Dungeon and completed 2 comprehension assessments.',
    icon: 'BookOpen',
    rarity: 'rare',
    xpValue: 200
  },
  {
    id: 'badge-ss-ascendant',
    title: 'SS-Rank Ascendant',
    description: 'Demonstrated complete multidimensional mastery across physical, intellectual, mental, and lifestyle domains.',
    icon: 'Crown',
    rarity: 'monarch',
    xpValue: 5000
  }
];

// Initial Biohacking Metrics
export const INITIAL_BIOHACKING: BiohackingMetrics = {
  date: new Date().toISOString().split('T')[0],
  sleepHours: 7.5,
  sleepQuality: 78,
  restingHeartRate: 62,
  hrvMs: 58,
  dailySteps: 6500,
  hydrationLiters: 2.2,
  stressScore: 5,
  energyScore: 7,
  moodScore: 7,
  recoveryReadinessScore: 78,
  readinessExplanation: 'Baseline readiness calibrated from your Player KYC intake.'
};

// Initial Dungeon Expeditions & Boss Battles
export const INITIAL_DUNGEONS: DungeonExpedition[] = [
  {
    id: 'dungeon-e',
    title: 'The Shadow Crypt',
    rankRequirement: 'E',
    bossName: 'The Golem of Inertia',
    bossDescription: 'A colossal obsidian titan forged from sedentary stagnation and reluctance. Defeated by proving baseline consistency and muscular endurance.',
    dungeonType: 'iron_crypt',
    requiredMilestone: '15 strict push-ups & 45s dead hang',
    cleared: false,
    xpReward: 300,
    unlockedRewardBadgeId: 'badge-first-blood'
  },
  {
    id: 'dungeon-d',
    title: 'The Gravity Chamber',
    rankRequirement: 'D',
    bossName: 'The Iron Behemoth',
    bossDescription: 'An armored beast whose gravitational aura tests vertical dead-hang pulling strength and core anti-extension.',
    dungeonType: 'gravity_chamber',
    requiredMilestone: '5 strict dead-hang pull-ups & 90s hollow body hold',
    cleared: false,
    xpReward: 500,
    unlockedRewardBadgeId: 'badge-iron-pull'
  },
  {
    id: 'dungeon-c',
    title: "The Scholar's Labyrinth",
    rankRequirement: 'C',
    bossName: 'The Chimera of Cognitive Drift',
    bossDescription: 'A shifting labyrinth guardian that attempts to fracture mental focus and emotional composure under intellectual strain.',
    dungeonType: 'scholars_labyrinth',
    requiredMilestone: '3 verified books read + AI comprehension synthesis score >= 80%',
    cleared: false,
    xpReward: 750,
    unlockedRewardBadgeId: 'badge-scholar-apprentice'
  },
  {
    id: 'dungeon-s',
    title: "The Monarch's Citadel",
    rankRequirement: 'S',
    bossName: 'The Shadow Monarch Shadow',
    bossDescription: 'The pinnacle sovereign reflection. Requires mastery of muscle-up clusters, archer pull-ups, and unbreakable strategic composure.',
    dungeonType: 'fortitude_trial',
    requiredMilestone: '8 strict unbroken muscle-ups & 10/10 strategic composure',
    cleared: false,
    xpReward: 1500,
    unlockedRewardBadgeId: 'badge-monarch-ascendant'
  },
  {
    id: 'dungeon-ss',
    title: 'The Ascendant Gate',
    rankRequirement: 'SS',
    bossName: 'The Sovereign Ascendant',
    bossDescription: 'The ultimate multidimensional challenge. The threshold to SS Rank where physical, intellectual, mental, and lifestyle mastery converge.',
    dungeonType: 'fortitude_trial',
    requiredMilestone: 'All 8 SS-Rank Mandatory Milestones Verified (20 muscle-ups, Aztec push-ups, pistols, single-arm pulls)',
    cleared: false,
    xpReward: 5000,
    unlockedRewardBadgeId: 'badge-ss-ascendant'
  }
];

export const INITIAL_ROADMAP: RoadmapPhase[] = [
  {
    phaseNumber: 1,
    name: 'Awakening & Structural Adaptation',
    targetRank: 'E',
    durationWeeks: 4,
    primaryFocus: 'Establishing baseline joint tolerance, 175g daily protein synthesis, 20-min daily training cadence, and circadian sleep consistency.',
    milestones: [
      '15 strict push-ups with full chest-to-ground depth',
      '45-second dead hang to establish shoulder tendon baseline',
      '25 deep bodyweight squats below parallel',
      'Initiate Scholar Dungeon with 15-min daily reading'
    ],
    workoutDurationGuideline: '20–25 minutes'
  },
  {
    phaseNumber: 2,
    name: 'Foundation & Relative Strength',
    targetRank: 'D',
    durationWeeks: 6,
    primaryFocus: 'Dead-hang vertical pulling, dip mechanics, tibialis/Achilles loading, and reducing scale weight from 225 to 218 lbs.',
    milestones: [
      '5 strict dead-hang pull-ups with zero kipping',
      '8 parallel bar dips with full elbow lockout',
      '90-second unbroken hollow body plank',
      '6 structural fortress sessions logged for lower extremity tendons'
    ],
    workoutDurationGuideline: '25–30 minutes'
  },
  {
    phaseNumber: 3,
    name: 'Power & Explosive Progression',
    targetRank: 'C',
    durationWeeks: 10,
    primaryFocus: 'Explosive chest-to-bar pulling, loaded dips (+25 lbs), floor L-sits, and reaching 212 lbs target bodyweight.',
    milestones: [
      '8 chest-to-bar pull-ups with sternum contact',
      '+25 lbs loaded parallel dips for 5 strict reps',
      '15-second floor or parallel bar L-sit',
      '3 books synthesized in Scholar Dungeon with AI quizzes'
    ],
    workoutDurationGuideline: '35–40 minutes'
  },
  {
    phaseNumber: 4,
    name: 'Elite Calisthenics & Unilateral Control',
    targetRank: 'B',
    durationWeeks: 12,
    primaryFocus: 'First strict muscle-up transition, unilateral pistol squat mechanics, bodyweight loaded carries, and reaching 208 lbs.',
    milestones: [
      'First strict bar/ring muscle-up without chicken-winging',
      '3 full-range pistol squats per leg with heel grounded',
      'Bodyweight farmer/trap bar carry for 60 seconds',
      'Full Mastery Forge scenario suite completed'
    ],
    workoutDurationGuideline: '45 minutes'
  },
  {
    phaseNumber: 5,
    name: 'SS-Rank Ascendant Multidimensional Mastery',
    targetRank: 'SS',
    durationWeeks: 16,
    primaryFocus: '20 strict consecutive muscle-ups, single-arm pull-ups, Aztec push-ups, <15% body fat at 205 lbs target weight.',
    milestones: [
      '20 consecutive strict muscle-ups',
      'Strict single-arm pull-up on both left and right arms',
      'Controlled airborne Aztec push-ups (3 reps)',
      'Scale weight 205 lbs at <15% body fat with verified HRV resilience'
    ],
    workoutDurationGuideline: 'Individualized high-density architecture'
  }
];

export const INITIAL_TRANSFORMATION_REPORTS: MonthlyTransformationReport[] = [
  {
    id: 'report-2026-11',
    month: 'November 2026',
    startWeightLbs: 225.0,
    endWeightLbs: 223.4,
    bodyFatPercent: 24.6,
    waistInches: 37.5,
    totalWorkouts: 8,
    totalVolumeTonnageLbs: 48500,
    skillsUnlocked: ['Standard Push-Up Standard', 'Dead Hang Baseline', 'Bodyweight Squat Depth'],
    readingMinutes: 530,
    meditationMinutes: 140,
    hunterAssessmentSummary: 'Initial awakening phase established. Tendon baseline active without inflammatory flares. Nutrition protein anchor maintained at 175g.'
  }
];

// Storage Keys
const KEYS = {
  PROFILE: 'shadow_ascension_profile',
  ATTRIBUTES: 'shadow_ascension_attributes',
  COMPETENCIES: 'shadow_ascension_competencies',
  SKILLS: 'shadow_ascension_skills',
  WORKOUTS: 'shadow_ascension_workouts',
  STRUCTURAL_LOGS: 'shadow_ascension_structural',
  MEDITATIONS: 'shadow_ascension_meditations',
  BOOKS: 'shadow_ascension_books',
  BIOHACKING: 'shadow_ascension_biohacking',
  NUTRITION: 'shadow_ascension_nutrition',
  QUESTS: 'shadow_ascension_quests',
  BADGES: 'shadow_ascension_badges',
  COGNITIVE: 'shadow_ascension_cognitive',
  RAS_QUESTS: 'shadow_ascension_ras',
  GIBBORIM: 'shadow_ascension_gibborim',
  DUNGEONS: 'shadow_ascension_dungeons',
  REPORTS: 'shadow_ascension_reports',
  PHOTOS: 'shadow_ascension_photos',
  PROGRAM: 'shadow_ascension_program',
  CUSTOM_WORKOUTS: 'shadow_ascension_custom_workouts',
  ACTIVE_DRAFT: 'shadow_ascension_active_workout_draft',
  MEASUREMENTS: 'shadow_ascension_measurements',
  PREFERENCES: 'shadow_ascension_preferences',
  SUBSCRIPTION: 'shadow_ascension_subscription',
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  weightUnit: 'kg',
  autoStartRestTimer: true,
  defaultRestSeconds: 90,
  soundEnabled: true,
  hapticsEnabled: true,
  reducedMotion: false,
  notifications: {
    workoutReminders: true,
    achievementAlerts: true,
    restDayReminders: true,
    streakReminders: true,
    reminderTime: '18:00',
  },
};

export const DEFAULT_SUBSCRIPTION: SubscriptionState = {
  active: false,
  plan: 'free',
};

// Safe JSON local storage helpers
function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Failed to load ${key} from storage`, e);
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to save ${key} to storage`, e);
  }
}

export const HunterStorage = {
  getProfile(): HunterProfile {
    return getItem<HunterProfile>(KEYS.PROFILE, DEFAULT_PROFILE);
  },
  saveProfile(profile: HunterProfile): void {
    setItem(KEYS.PROFILE, profile);
  },

  getAttributes(): HunterAttributes {
    return getItem<HunterAttributes>(KEYS.ATTRIBUTES, DEFAULT_ATTRIBUTES);
  },
  saveAttributes(attrs: HunterAttributes): void {
    setItem(KEYS.ATTRIBUTES, attrs);
  },

  getCompetencies(): CompetencyMilestone[] {
    return getItem<CompetencyMilestone[]>(KEYS.COMPETENCIES, INITIAL_COMPETENCIES);
  },
  saveCompetencies(competencies: CompetencyMilestone[]): void {
    setItem(KEYS.COMPETENCIES, competencies);
  },

  getSkillNodes(): CalisthenicsSkillNode[] {
    const nodes = getItem<CalisthenicsSkillNode[]>(KEYS.SKILLS, INITIAL_SKILL_NODES);
    // Recalculate unlock states based on prerequisites
    const verifiedIds = new Set(nodes.filter(n => n.verified).map(n => n.id));
    return nodes.map(node => {
      if (node.prerequisites.length === 0) {
        return { ...node, unlocked: true };
      }
      const allPrereqsMet = node.prerequisites.every(pId => verifiedIds.has(pId));
      return { ...node, unlocked: allPrereqsMet };
    });
  },
  saveSkillNodes(nodes: CalisthenicsSkillNode[]): void {
    setItem(KEYS.SKILLS, nodes);
  },

  getWorkouts(): WorkoutSession[] {
    return getItem<WorkoutSession[]>(KEYS.WORKOUTS, []);
  },
  saveWorkouts(workouts: WorkoutSession[]): void {
    setItem(KEYS.WORKOUTS, workouts);
  },
  addWorkout(workout: WorkoutSession): void {
    const current = this.getWorkouts();
    this.saveWorkouts([workout, ...current]);
    // Award XP
    this.addXp(workout.xpEarned || 50);
  },

  getStructuralLogs(): StructuralFortressLog[] {
    return getItem<StructuralFortressLog[]>(KEYS.STRUCTURAL_LOGS, []);
  },
  saveStructuralLogs(logs: StructuralFortressLog[]): void {
    setItem(KEYS.STRUCTURAL_LOGS, logs);
  },

  getMeditations(): MeditationLog[] {
    return getItem<MeditationLog[]>(KEYS.MEDITATIONS, []);
  },
  saveMeditations(meditations: MeditationLog[]): void {
    setItem(KEYS.MEDITATIONS, meditations);
  },

  getBooks(): BookEntry[] {
    return getItem<BookEntry[]>(KEYS.BOOKS, INITIAL_BOOKS);
  },
  saveBooks(books: BookEntry[]): void {
    setItem(KEYS.BOOKS, books);
  },

  getBiohacking(): BiohackingMetrics {
    return getItem<BiohackingMetrics>(KEYS.BIOHACKING, INITIAL_BIOHACKING);
  },
  saveBiohacking(bio: BiohackingMetrics): void {
    setItem(KEYS.BIOHACKING, bio);
  },

  getNutrition(): DailyNutritionLog[] {
    return getItem<DailyNutritionLog[]>(KEYS.NUTRITION, []);
  },
  saveNutrition(nutrition: DailyNutritionLog[]): void {
    setItem(KEYS.NUTRITION, nutrition);
  },

  getQuests(): Quest[] {
    return getItem<Quest[]>(KEYS.QUESTS, INITIAL_QUESTS);
  },
  saveQuests(quests: Quest[]): void {
    setItem(KEYS.QUESTS, quests);
  },

  getBadges(): AchievementBadge[] {
    return getItem<AchievementBadge[]>(KEYS.BADGES, INITIAL_BADGES);
  },
  saveBadges(badges: AchievementBadge[]): void {
    setItem(KEYS.BADGES, badges);
  },

  getCognitiveJournal(): CognitiveJournalEntry[] {
    return getItem<CognitiveJournalEntry[]>(KEYS.COGNITIVE, []);
  },
  saveCognitiveJournal(entries: CognitiveJournalEntry[]): void {
    setItem(KEYS.COGNITIVE, entries);
  },

  getRasQuests(): RaAlGhulScenarioQuest[] {
    return getItem<RaAlGhulScenarioQuest[]>(KEYS.RAS_QUESTS, INITIAL_RAS_QUESTS);
  },
  saveRasQuests(quests: RaAlGhulScenarioQuest[]): void {
    setItem(KEYS.RAS_QUESTS, quests);
  },

  getGibborimChallenges(): GibborimChallenge[] {
    return getItem<GibborimChallenge[]>(KEYS.GIBBORIM, INITIAL_GIBBORIM_CHALLENGES);
  },
  saveGibborimChallenges(challenges: GibborimChallenge[]): void {
    setItem(KEYS.GIBBORIM, challenges);
  },

  // XP & Rank Evaluation
  addXp(amount: number): HunterProfile {
    const profile = this.getProfile();
    const newTotal = (profile.totalXp || 0) + amount;
    const newLevel = Math.floor(newTotal / 250) + 1;
    const updated = { ...profile, totalXp: newTotal, level: newLevel };
    this.saveProfile(updated);
    return updated;
  },

  // Evaluates whether Hunter meets criteria for next rank
  evaluateRankAdvancement(): {
    currentRank: HunterRank;
    eligibleRank: HunterRank;
    unmetMilestones: CompetencyMilestone[];
    metMilestones: CompetencyMilestone[];
    isEligible: boolean;
  } {
    const profile = this.getProfile();
    const competencies = this.getCompetencies();
    const rankOrder: HunterRank[] = ['E', 'D', 'C', 'B', 'A', 'S', 'SS'];
    const currentIndex = rankOrder.indexOf(profile.currentRank);
    const nextRank = rankOrder[Math.min(currentIndex + 1, rankOrder.length - 1)];

    if (profile.currentRank === 'SS') {
      return {
        currentRank: 'SS',
        eligibleRank: 'SS',
        unmetMilestones: [],
        metMilestones: competencies.filter(c => c.verified),
        isEligible: false
      };
    }

    // Required competencies for next rank
    const nextRankMilestones = competencies.filter(c => c.targetRank === nextRank);
    const unmet = nextRankMilestones.filter(c => !c.verified);
    const met = nextRankMilestones.filter(c => c.verified);
    const isEligible = unmet.length === 0 && nextRankMilestones.length > 0;

    return {
      currentRank: profile.currentRank,
      eligibleRank: nextRank,
      unmetMilestones: unmet,
      metMilestones: met,
      isEligible
    };
  },

  promoteRank(rank: HunterRank): HunterProfile {
    const profile = this.getProfile();
    const updated = { ...profile, currentRank: rank };
    this.saveProfile(updated);
    return updated;
  },

  getDungeons(): DungeonExpedition[] {
    return getItem<DungeonExpedition[]>(KEYS.DUNGEONS, INITIAL_DUNGEONS);
  },
  saveDungeons(dungeons: DungeonExpedition[]): void {
    setItem(KEYS.DUNGEONS, dungeons);
  },

  getRoadmap(): RoadmapPhase[] {
    return INITIAL_ROADMAP;
  },

  getTransformationReports(): MonthlyTransformationReport[] {
    return getItem<MonthlyTransformationReport[]>(KEYS.REPORTS, []);
  },
  saveTransformationReports(reports: MonthlyTransformationReport[]): void {
    setItem(KEYS.REPORTS, reports);
  },
  addTransformationReport(report: MonthlyTransformationReport): void {
    const current = this.getTransformationReports();
    this.saveTransformationReports([report, ...current]);
  },

  getProgressPhotos(): ProgressPhoto[] {
    return getItem<ProgressPhoto[]>(KEYS.PHOTOS, []);
  },
  saveProgressPhotos(photos: ProgressPhoto[]): void {
    setItem(KEYS.PHOTOS, photos);
  },
  addProgressPhoto(photo: ProgressPhoto): void {
    const current = this.getProgressPhotos();
    this.saveProgressPhotos([photo, ...current]);
  },

  getTrainingProgram(): TrainingProgram {
    const saved = getItem<TrainingProgram | null>(KEYS.PROGRAM, null);
    if (saved) return saved;
    const generated = generatePersonalizedProgram(this.getProfile(), ['Mon', 'Tue', 'Thu', 'Fri']);
    setItem(KEYS.PROGRAM, generated);
    return generated;
  },
  saveTrainingProgram(program: TrainingProgram): void {
    setItem(KEYS.PROGRAM, program);
  },

  getCustomWorkouts(): CustomWorkout[] {
    return getItem<CustomWorkout[]>(KEYS.CUSTOM_WORKOUTS, []);
  },
  saveCustomWorkouts(workouts: CustomWorkout[]): void {
    setItem(KEYS.CUSTOM_WORKOUTS, workouts);
  },

  getActiveWorkoutDraft(): ActiveWorkoutDraft | null {
    return getItem<ActiveWorkoutDraft | null>(KEYS.ACTIVE_DRAFT, null);
  },
  saveActiveWorkoutDraft(draft: ActiveWorkoutDraft): void {
    setItem(KEYS.ACTIVE_DRAFT, draft);
  },
  clearActiveWorkoutDraft(): void {
    try {
      localStorage.removeItem(KEYS.ACTIVE_DRAFT);
    } catch {
      // Ignore storage error
    }
  },

  getMeasurements(): BodyMeasurementLog[] {
    return getItem<BodyMeasurementLog[]>(KEYS.MEASUREMENTS, []);
  },
  saveMeasurements(logs: BodyMeasurementLog[]): void {
    setItem(KEYS.MEASUREMENTS, logs);
  },
  addMeasurement(log: BodyMeasurementLog): void {
    const current = this.getMeasurements();
    this.saveMeasurements([...current, log]);
  },

  getPreferences(): UserPreferences {
    return getItem<UserPreferences>(KEYS.PREFERENCES, DEFAULT_PREFERENCES);
  },
  savePreferences(prefs: UserPreferences): void {
    setItem(KEYS.PREFERENCES, prefs);
  },

  getSubscription(): SubscriptionState {
    return getItem<SubscriptionState>(KEYS.SUBSCRIPTION, DEFAULT_SUBSCRIPTION);
  },
  saveSubscription(sub: SubscriptionState): void {
    setItem(KEYS.SUBSCRIPTION, sub);
  },

  resetAllData(): void {
    Object.values(KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  }
};

