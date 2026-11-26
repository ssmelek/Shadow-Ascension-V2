import {
  HunterProfile,
  ProgramDay,
  ProgramExercise,
  TrainingProgram,
  WeekdayKey,
} from '../types/hunter';

export const WEEKDAYS: WeekdayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const EXERCISE_LIBRARY: ProgramExercise[] = [
  {
    id: 'ex-incline-db-press',
    name: 'Incline Dumbbell Press',
    muscleGroups: 'Upper Chest · Triceps · Shoulders',
    equipment: 'Dumbbells · Bench',
    sets: 3,
    targetReps: '8-12',
    defaultWeightLbs: 45,
    restSeconds: 90,
    instructions: [
      'Set bench to a 30-degree incline and plant feet firmly on the floor.',
      'Retract shoulder blades slightly and lower dumbbells with a 2-second controlled descent.',
      'Press powerfully upward while keeping wrists stacked vertically over elbows.'
    ],
    mediaType: 'upper_strength',
    isBodyweight: false,
  },
  {
    id: 'ex-flat-db-bench',
    name: 'Dumbbell Bench Press',
    muscleGroups: 'Chest · Triceps',
    equipment: 'Dumbbells · Bench',
    sets: 3,
    targetReps: '8-12',
    defaultWeightLbs: 50,
    restSeconds: 90,
    instructions: [
      'Lie flat with glutes and upper back anchored on the bench.',
      'Lower dumbbells outside chest line at a 45-degree elbow angle.',
      'Drive through the chest to full lockout without shrugging shoulders.'
    ],
    mediaType: 'upper_strength',
    isBodyweight: false,
  },
  {
    id: 'ex-strict-pushups',
    name: 'Strict Tempo Push-Ups',
    muscleGroups: 'Chest · Triceps · Core',
    equipment: 'Bodyweight',
    sets: 3,
    targetReps: '10-15',
    defaultWeightLbs: 0,
    restSeconds: 75,
    instructions: [
      'Lock ribs down and squeeze glutes to maintain a rigid plank line.',
      'Lower chest to 1 inch above the floor with elbows tucked at 45 degrees.',
      'Press through palms and protract scapulae cleanly at the top.'
    ],
    mediaType: 'upper_strength',
    isBodyweight: true,
  },
  {
    id: 'ex-pullups',
    name: 'Strict Dead-Hang Pull-Ups',
    muscleGroups: 'Lats · Upper Back · Biceps',
    equipment: 'Pull-up bar',
    sets: 4,
    targetReps: '5-8',
    defaultWeightLbs: 0,
    restSeconds: 120,
    instructions: [
      'Begin from a full dead hang with arms straight and lats engaged.',
      'Pull shoulder blades down and back, driving elbows toward hips.',
      'Clear chin over the bar without swinging legs, then lower with control.'
    ],
    mediaType: 'pull_calisthenics',
    isBodyweight: true,
  },
  {
    id: 'ex-db-row',
    name: 'Single-Arm Dumbbell Row',
    muscleGroups: 'Lats · Rhomboids · Forearms',
    equipment: 'Dumbbells · Bench',
    sets: 3,
    targetReps: '10-12',
    defaultWeightLbs: 55,
    restSeconds: 75,
    instructions: [
      'Brace non-working hand on bench with neutral spine.',
      'Pull dumbbell toward your hip pocket rather than straight up to the chest.',
      'Pause briefly at peak contraction, then stretch the lat fully at the bottom.'
    ],
    mediaType: 'pull_calisthenics',
    isBodyweight: false,
  },
  {
    id: 'ex-ohp',
    name: 'Standing Overhead Press',
    muscleGroups: 'Shoulders · Triceps · Core',
    equipment: 'Barbell',
    sets: 3,
    targetReps: '6-8',
    defaultWeightLbs: 95,
    restSeconds: 120,
    instructions: [
      'Grip slightly outside shoulder width with forearms vertical.',
      'Brace core and glutes, press bar straight overhead clearing your chin.',
      'Lock out with biceps aligned beside ears.'
    ],
    mediaType: 'upper_strength',
    isBodyweight: false,
  },
  {
    id: 'ex-parallel-dips',
    name: 'Parallel Bar Dips',
    muscleGroups: 'Lower Chest · Triceps · Front Delts',
    equipment: 'Dip bars',
    sets: 3,
    targetReps: '8-12',
    defaultWeightLbs: 0,
    restSeconds: 90,
    instructions: [
      'Support bodyweight with depressed shoulders and locked elbows.',
      'Lean torso slightly forward and descend until upper arms are parallel.',
      'Drive upward cleanly without flaring elbows.'
    ],
    mediaType: 'upper_strength',
    isBodyweight: true,
  },
  {
    id: 'ex-goblet-squat',
    name: 'Deep Tempo Squat',
    muscleGroups: 'Quads · Glutes · Core',
    equipment: 'Dumbbells',
    sets: 4,
    targetReps: '8-12',
    defaultWeightLbs: 60,
    restSeconds: 90,
    instructions: [
      'Hold weight close to sternum with elbows tucked inward.',
      'Descend deliberately over 3 seconds until hips break parallel.',
      'Drive evenly through mid-foot and heel to stand tall.'
    ],
    mediaType: 'upper_strength',
    isBodyweight: false,
  },
  {
    id: 'ex-rdl',
    name: 'Romanian Deadlift',
    muscleGroups: 'Hamstrings · Glutes · Lower Back',
    equipment: 'Barbell',
    sets: 3,
    targetReps: '8-10',
    defaultWeightLbs: 135,
    restSeconds: 120,
    instructions: [
      'Keep soft bend in knees and push hips horizontally backward.',
      'Slide weight tight along thighs until hamstrings reach full tension.',
      'Drive hips forward to stand without hyperextending lower back.'
    ],
    mediaType: 'pull_calisthenics',
    isBodyweight: false,
  },
  {
    id: 'ex-dead-hang',
    name: 'Scapular Dead Hang',
    muscleGroups: 'Grip · Forearms · Shoulder Tendons',
    equipment: 'Pull-up bar',
    sets: 3,
    targetReps: '45s',
    defaultWeightLbs: 0,
    restSeconds: 60,
    instructions: [
      'Grip bar firmly with thumbs wrapped around.',
      'Alternate between relaxed decompression and active scapular depression.',
      'Breathe steadily through the diaphragm for the full duration.'
    ],
    mediaType: 'pull_calisthenics',
    isBodyweight: true,
  },
  {
    id: 'ex-hollow-plank',
    name: 'Hollow Body Core Hold',
    muscleGroups: 'Deep Core · Hip Flexors',
    equipment: 'Bodyweight',
    sets: 3,
    targetReps: '45-60s',
    defaultWeightLbs: 0,
    restSeconds: 60,
    instructions: [
      'Press lower back flat against the floor with zero gap.',
      'Extend arms overhead and legs forward as low as lumbar control allows.',
      'Hold steady tension with smooth nasal breathing.'
    ],
    mediaType: 'crest',
    isBodyweight: true,
  },
  {
    id: 'ex-inverted-row',
    name: 'Bodyweight Inverted Row',
    muscleGroups: 'Upper Back · Rear Delts · Biceps',
    equipment: 'Gymnastic rings',
    sets: 3,
    targetReps: '10-14',
    defaultWeightLbs: 0,
    restSeconds: 75,
    instructions: [
      'Set bar or rings around waist height and brace body in a straight line.',
      'Pull chest directly toward hands while squeezing shoulder blades together.',
      'Lower smoothly to full arm extension.'
    ],
    mediaType: 'pull_calisthenics',
    isBodyweight: true,
  },
];

function pickAvailableExercises(equipment: string[]): ProgramExercise[] {
  const eqLower = equipment.map((e) => e.toLowerCase());
  const hasGym = eqLower.some((e) => e.includes('gym') || e.includes('barbell'));
  const hasDumbbells = eqLower.some((e) => e.includes('dumbbell'));
  const hasPullupBar = eqLower.some((e) => e.includes('pull-up') || e.includes('pullup') || e.includes('gym'));
  const hasDipBar = eqLower.some((e) => e.includes('dip') || e.includes('gym'));

  return EXERCISE_LIBRARY.filter((ex) => {
    if (ex.equipment === 'Bodyweight') return true;
    if (ex.equipment.includes('Pull-up bar') && !hasPullupBar) return false;
    if (ex.equipment.includes('Dip bars') && !hasDipBar) return false;
    if (ex.equipment.includes('Barbell') && !hasGym) return false;
    if (ex.equipment.includes('Dumbbell') && !hasDumbbells && !hasGym) return false;
    return true;
  });
}

export function generatePersonalizedProgram(
  profile: HunterProfile,
  selectedDays: WeekdayKey[] = ['Mon', 'Tue', 'Thu', 'Fri']
): TrainingProgram {
  const pool = pickAvailableExercises(profile.availableEquipment || []);
  const findOrFallback = (id: string, fallbackId = 'ex-strict-pushups') =>
    pool.find((e) => e.id === id) ||
    EXERCISE_LIBRARY.find((e) => e.id === id) ||
    EXERCISE_LIBRARY.find((e) => e.id === fallbackId)!;

  const upperPush: ProgramExercise[] = [
    findOrFallback('ex-incline-db-press', 'ex-strict-pushups'),
    findOrFallback('ex-flat-db-bench', 'ex-strict-pushups'),
    findOrFallback('ex-parallel-dips', 'ex-strict-pushups'),
    findOrFallback('ex-ohp', 'ex-strict-pushups'),
  ];

  const upperPull: ProgramExercise[] = [
    findOrFallback('ex-pullups', 'ex-inverted-row'),
    findOrFallback('ex-db-row', 'ex-inverted-row'),
    findOrFallback('ex-inverted-row'),
    findOrFallback('ex-dead-hang'),
  ];

  const lowerCore: ProgramExercise[] = [
    findOrFallback('ex-goblet-squat', 'ex-hollow-plank'),
    findOrFallback('ex-rdl', 'ex-hollow-plank'),
    findOrFallback('ex-hollow-plank'),
    findOrFallback('ex-dead-hang'),
  ];

  const fullUpper: ProgramExercise[] = [
    findOrFallback('ex-flat-db-bench', 'ex-strict-pushups'),
    findOrFallback('ex-pullups', 'ex-inverted-row'),
    findOrFallback('ex-incline-db-press', 'ex-strict-pushups'),
    findOrFallback('ex-db-row', 'ex-inverted-row'),
    findOrFallback('ex-dead-hang'),
    findOrFallback('ex-hollow-plank'),
  ];

  const difficulty: 'Foundation' | 'Intermediate' | 'Advanced' =
    profile.trainingExperience.toLowerCase().includes('advanced')
      ? 'Advanced'
      : profile.trainingExperience.toLowerCase().includes('beginner')
      ? 'Foundation'
      : 'Intermediate';

  const templates = [
    {
      title: 'Upper Body Training',
      focus: 'Strength & Hypertrophy',
      muscleGroups: 'Chest · Back · Shoulders · Arms',
      exercises: fullUpper,
      xpReward: 120,
    },
    {
      title: 'Lower Body & Core',
      focus: 'Force & Stability',
      muscleGroups: 'Quads · Hamstrings · Core',
      exercises: lowerCore,
      xpReward: 110,
    },
    {
      title: 'Push & Overhead Control',
      focus: 'Pressing Power',
      muscleGroups: 'Chest · Shoulders · Triceps',
      exercises: upperPush,
      xpReward: 115,
    },
    {
      title: 'Pull & Calisthenics',
      focus: 'Relative Strength & Grip',
      muscleGroups: 'Lats · Upper Back · Forearms',
      exercises: upperPull,
      xpReward: 120,
    },
  ];

  let activeIdx = 0;
  const days: ProgramDay[] = WEEKDAYS.map((day) => {
    if (!selectedDays.includes(day)) {
      return {
        day,
        title: 'Active Recovery',
        focus: 'Mobility & Nervous System Reset',
        muscleGroups: 'Joints · Breathwork · Mobility',
        estimatedMinutes: 15,
        difficulty: 'Foundation',
        isRestDay: true,
        xpReward: 40,
        exercises: [findOrFallback('ex-dead-hang'), findOrFallback('ex-hollow-plank')],
      };
    }

    const template = templates[activeIdx % templates.length];
    activeIdx++;
    return {
      day,
      title: template.title,
      focus: template.focus,
      muscleGroups: template.muscleGroups,
      estimatedMinutes: Math.max(20, profile.workoutDurationMinutes || 35),
      difficulty,
      isRestDay: false,
      xpReward: template.xpReward,
      exercises: template.exercises,
    };
  });

  return {
    id: `prog-${Date.now()}`,
    name: `${profile.primaryObjective.split(',')[0].trim() || 'Upper / Lower Split'}`,
    goal: profile.primaryObjective || 'Strength & Physical Mastery',
    durationWeeks: 8,
    trainingDays: selectedDays,
    days,
    generatedAt: new Date().toISOString().split('T')[0],
  };
}

export function formatWeight(weightLbs: number, unit: 'kg' | 'lbs'): string {
  if (unit === 'kg') {
    const kg = Math.round(weightLbs * 0.453592 * 2) / 2;
    return `${kg} kg`;
  }
  return `${weightLbs} lbs`;
}

export function convertWeightValue(weightLbs: number, unit: 'kg' | 'lbs'): number {
  if (unit === 'kg') {
    return Math.round(weightLbs * 0.453592 * 2) / 2;
  }
  return Math.round(weightLbs * 2) / 2;
}

export function toLbsFromDisplay(val: number, unit: 'kg' | 'lbs'): number {
  if (unit === 'kg') {
    return Math.round((val / 0.453592) * 2) / 2;
  }
  return val;
}

export function triggerHaptic(pattern: number | number[] = 12, enabled = true): void {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore on unsupported browsers
  }
}

export function getTodayWeekdayKey(): WeekdayKey {
  const map: WeekdayKey[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[new Date().getDay()];
}
