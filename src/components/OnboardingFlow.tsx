import React, { useState, useEffect, useMemo } from 'react';
import {
  BiohackingMetrics,
  HunterProfile,
  Quest,
  WeekdayKey,
} from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import {
  generatePersonalizedProgram,
  WEEKDAYS,
  triggerHaptic,
  convertWeightValue,
  toLbsFromDisplay,
} from '../services/programGenerator';
import { SYSTEM_MEDIA } from '../utils/mediaAssets';
import { ResilientImage } from './ResilientImage';
import { playSound } from '../utils/soundEffects';
import {
  ChevronLeft,
  Check,
  ArrowRight,
  Dumbbell,
  Flame,
  Activity,
  Zap,
  Shield,
  Sparkles,
  CheckCircle2,
  Plus,
  Minus,
  AlertTriangle,
  Brain,
  HeartPulse,
  Clock,
} from 'lucide-react';

interface OnboardingFlowProps {
  initialProfile: HunterProfile;
  onComplete: () => void;
  onSkip?: () => void;
}

type StepId =
  | 'welcome'
  | 'identity'
  | 'biometrics'
  | 'objectives'
  | 'physical_gauge'
  | 'mind_lifestyle'
  | 'equipment'
  | 'schedule'
  | 'diagnostic'
  | 'generating';

const EXPERIENCE_OPTIONS = [
  {
    id: 'Beginner foundation',
    title: 'Starting Fresh',
    subtitle: 'Rank E · Foundation',
    description: 'New to structured training or restarting after 6+ months away.',
  },
  {
    id: 'Returning foundation',
    title: 'Inconsistent / Returning',
    subtitle: 'Rank E–D · Rebuilding',
    description: 'Trained on and off; ready for a sustainable weekly cadence.',
  },
  {
    id: 'Intermediate foundation',
    title: 'Consistent Mover',
    subtitle: 'Rank D–C · Structured',
    description: 'Trains 2–4x/week with solid familiarity in core compound movements.',
  },
  {
    id: 'Advanced athlete',
    title: 'Experienced Athlete',
    subtitle: 'Rank B+ · High Capacity',
    description: 'Multi-year training background ready for higher density and skill work.',
  },
];

const JOINT_ZONES = [
  'No Joint Restrictions',
  'Shoulders / Rotator',
  'Lower Back',
  'Knees / Patella',
  'Wrists / Elbows',
  'Ankles / Achilles',
];

const GOALS = [
  {
    id: 'Strength & Hypertrophy',
    title: 'Build Strength & Muscle',
    description: 'Progressive resistance training paired with high-protein recomposition.',
    icon: Dumbbell,
  },
  {
    id: 'Fat Loss & Conditioning',
    title: 'Fat Loss & Conditioning',
    description: 'Sustainable energy balance, work capacity, and lean mass retention.',
    icon: Flame,
  },
  {
    id: 'Calisthenics & Body Control',
    title: 'Calisthenics Mastery',
    description: 'Strict pull-ups, dips, L-sit, and progressive bodyweight skill trees.',
    icon: Activity,
  },
  {
    id: 'Total Hybrid Performance',
    title: 'Total Hybrid Performance',
    description: 'Balanced strength, structural tendon health, mobility, and focus.',
    icon: Zap,
  },
];

const BOTTLENECKS = [
  {
    id: 'Consistency & Time',
    title: 'Consistency & Time',
    detail: 'Starting strong, then losing rhythm mid-week when schedule gets tight.',
  },
  {
    id: 'Recovery & Energy',
    title: 'Recovery & Energy',
    detail: 'Poor sleep quality, lingering soreness, or afternoon energy drops.',
  },
  {
    id: 'Nutrition Discipline',
    title: 'Nutrition Discipline',
    detail: 'Falling short on daily protein or over/under-eating under stress.',
  },
  {
    id: 'Mobility & Joint Stiffness',
    title: 'Mobility & Joint Stiffness',
    detail: 'Tight hips, stiff shoulders, or tendon discomfort limiting full range.',
  },
  {
    id: 'Focus & Mental Stress',
    title: 'Focus & Mental Stress',
    detail: 'High daily stress or mental fatigue breaking evening/morning routines.',
  },
];

const SESSION_DURATIONS = [20, 30, 45, 60];

const READING_TOPICS = [
  'Strategy',
  'Philosophy',
  'Psychology',
  'Human Performance',
  'Biology',
  'Leadership',
  'Economics',
];

const EQUIPMENT_OPTIONS = [
  { id: 'Bodyweight', label: 'No Equipment (Bodyweight)' },
  { id: 'Dumbbells', label: 'Dumbbells' },
  { id: 'Resistance bands', label: 'Resistance Bands' },
  { id: 'Barbell & Bench', label: 'Barbell & Bench' },
  { id: 'Pull-up bar', label: 'Pull-Up Bar' },
  { id: 'Dip bars', label: 'Dip Bars' },
  { id: 'Gymnastic rings', label: 'Gymnastic Rings' },
  { id: 'Full Gym Access', label: 'Full Gym Access' },
];

function suggestCodename(rawName: string): string {
  const cleaned = rawName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  if (!cleaned) return 'PLAYER-01';
  return `${cleaned.slice(0, 6)}-01`;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialProfile,
  onComplete,
  onSkip,
}) => {
  const isReturningUser = initialProfile.onboarded;
  const [step, setStep] = useState<StepId>('welcome');
  const [unit, setUnit] = useState<'kg' | 'lbs'>(
    HunterStorage.getPreferences().weightUnit || 'lbs'
  );

  // Step 1: Identity & Background KYC
  const [name, setName] = useState(
    initialProfile.name === 'Hunter Shadow' ? '' : initialProfile.name || ''
  );
  const [codename, setCodename] = useState(
    initialProfile.codename === 'SHADOW-01' ? '' : initialProfile.codename || ''
  );
  const [age, setAge] = useState<number>(initialProfile.age || 26);
  const [sex, setSex] = useState<string>(initialProfile.sex || 'Male');
  const [experience, setExperience] = useState<string>(
    EXPERIENCE_OPTIONS.find((e) => e.id === initialProfile.trainingExperience)?.id ||
      EXPERIENCE_OPTIONS[2].id
  );
  const [historyNote, setHistoryNote] = useState<string>(
    initialProfile.previousTrainingHistory || ''
  );

  // Step 2: Physical Frame & Joint Screening
  const [heightFeet, setHeightFeet] = useState<number>(initialProfile.heightFeet || 5);
  const [heightInches, setHeightInches] = useState<number>(initialProfile.heightInches || 9);
  const [heightCm, setHeightCm] = useState<number>(() =>
    Math.round(((initialProfile.heightFeet || 5) * 12 + (initialProfile.heightInches || 9)) * 2.54)
  );
  const [currentWeightDisplay, setCurrentWeightDisplay] = useState<number>(() =>
    convertWeightValue(initialProfile.currentWeightLbs || 175, unit)
  );
  const [targetWeightDisplay, setTargetWeightDisplay] = useState<number>(() =>
    convertWeightValue(initialProfile.targetWeightLbs || 170, unit)
  );
  const [waistInches, setWaistInches] = useState<number>(initialProfile.waistInches || 33);
  const [bodyFatPercentage, setBodyFatPercentage] = useState<number>(
    initialProfile.bodyFatPercentage || 20
  );
  const [selectedJointZones, setSelectedJointZones] = useState<string[]>(() => {
    const raw = initialProfile.injuriesAndLimitations || '';
    const matched = JOINT_ZONES.filter((z) => raw.toLowerCase().includes(z.split(' ')[0].toLowerCase()));
    return matched.length ? matched : ['No Joint Restrictions'];
  });
  const [injuriesNote, setInjuriesNote] = useState<string>(
    initialProfile.injuriesAndLimitations || ''
  );

  // Step 3: Mission, Session Budget & Primary Bottleneck
  const [goal, setGoal] = useState<string>(
    GOALS.find((g) => g.id === initialProfile.primaryObjective)?.id || GOALS[3].id
  );
  const [sessionMinutes, setSessionMinutes] = useState<number>(
    SESSION_DURATIONS.includes(initialProfile.workoutDurationMinutes)
      ? initialProfile.workoutDurationMinutes
      : 30
  );
  const [primaryBottleneck, setPrimaryBottleneck] = useState<string>(
    initialProfile.primaryBottleneck || BOTTLENECKS[0].id
  );

  // Step 4: Physical, Cardio & Mobility Gauge
  const [basePushups, setBasePushups] = useState<number>(12);
  const [basePullups, setBasePullups] = useState<number>(2);
  const [baseSquats, setBaseSquats] = useState<number>(20);
  const [basePlankSec, setBasePlankSec] = useState<number>(45);
  const [baseDeadHangSec, setBaseDeadHangSec] = useState<number>(35);
  const [deepSquatOk, setDeepSquatOk] = useState<boolean>(true);
  const [overheadReachOk, setOverheadReachOk] = useState<boolean>(true);
  const [cardioBaseline, setCardioBaseline] = useState<'low' | 'moderate' | 'high'>('moderate');

  // Step 5: Recovery, Stress & Mind Gauge
  const [sleepHours, setSleepHours] = useState<number>(initialProfile.sleepHoursTarget || 7.5);
  const [stressLevel, setStressLevel] = useState<number>(initialProfile.stressBaseline || 5);
  const [hydrationLiters, setHydrationLiters] = useState<number>(
    initialProfile.hydrationTargetLiters || 2.2
  );
  const [meditationExperience, setMeditationExperience] = useState<string>(
    initialProfile.meditationExperience || 'Occasional / Beginner'
  );
  const [readingMinutes, setReadingMinutes] = useState<number>(
    initialProfile.dailyReadingMinutesTarget ?? 15
  );
  const [readingTopics, setReadingTopics] = useState<string[]>(
    initialProfile.readingInterests?.length
      ? initialProfile.readingInterests
      : ['Strategy', 'Human Performance']
  );

  // Step 6 & 7: Equipment & Schedule
  const [equipment, setEquipment] = useState<string[]>(
    initialProfile.availableEquipment?.length && isReturningUser
      ? initialProfile.availableEquipment
      : ['Dumbbells', 'Pull-up bar']
  );
  const [frequency, setFrequency] = useState<number>(
    Math.min(6, Math.max(2, initialProfile.preferredTrainingDays || 4))
  );
  const [selectedDays, setSelectedDays] = useState<WeekdayKey[]>(['Mon', 'Tue', 'Thu', 'Fri']);

  // Generation progress
  const [genStep, setGenStep] = useState<number>(0);

  const orderedSteps: StepId[] = [
    'identity',
    'biometrics',
    'objectives',
    'physical_gauge',
    'mind_lifestyle',
    'equipment',
    'schedule',
    'diagnostic',
  ];

  const currentIdx = orderedSteps.indexOf(step);
  const progressPct =
    currentIdx >= 0 ? Math.round(((currentIdx + 1) / orderedSteps.length) * 100) : 0;

  // Derived Gauge & Diagnostic Calculations
  const currentLbsPreview = toLbsFromDisplay(currentWeightDisplay, unit);
  const targetLbsPreview = toLbsFromDisplay(targetWeightDisplay, unit);

  const recommendedProtein = Math.max(
    105,
    Math.round(Math.min(currentLbsPreview, Math.max(targetLbsPreview, 130)) * 0.88)
  );
  const recommendedCalories = useMemo(() => {
    const baseMultiplier = goal.includes('Fat Loss')
      ? 11
      : goal.includes('Strength')
      ? 13.5
      : 12.2;
    const activityAdjustment = frequency >= 5 ? 150 : frequency <= 2 ? -100 : 0;
    return Math.max(1550, Math.round(currentLbsPreview * baseMultiplier + activityAdjustment));
  }, [currentLbsPreview, goal, frequency]);

  const recommendedHydration = useMemo(() => {
    const kg = currentLbsPreview * 0.453592;
    return Math.max(hydrationLiters, Math.round((kg * 0.035) * 10) / 10);
  }, [currentLbsPreview, hydrationLiters]);

  const cardioBonus = cardioBaseline === 'high' ? 16 : cardioBaseline === 'moderate' ? 8 : 0;
  const mobilityScore = Math.min(
    85,
    Math.max(
      18,
      26 + (deepSquatOk ? 18 : 4) + (overheadReachOk ? 16 : 4) + (selectedJointZones.includes('No Joint Restrictions') ? 10 : 0)
    )
  );
  const calibratedStrength = Math.min(
    85,
    Math.max(16, Math.round(14 + basePushups * 0.75 + basePullups * 2.6 + Math.min(baseDeadHangSec, 90) * 0.12))
  );
  const calibratedEndurance = Math.min(
    85,
    Math.max(16, Math.round(14 + baseSquats * 0.55 + basePlankSec * 0.2 + cardioBonus))
  );
  const calibratedVitality = Math.min(
    85,
    Math.max(18, Math.round(sleepHours * 6 + hydrationLiters * 4 - stressLevel * 1.1))
  );
  const calibratedIntelligence = Math.min(
    85,
    Math.max(18, Math.round(20 + readingMinutes * 1.1 + readingTopics.length * 3))
  );
  const meditationBonus = meditationExperience.includes('Consistent')
    ? 16
    : meditationExperience.includes('Occasional')
    ? 8
    : 2;
  const calibratedWisdom = Math.min(
    85,
    Math.max(18, Math.round(20 + meditationBonus + (10 - stressLevel) * 2))
  );
  const calibratedWillpower = Math.min(
    85,
    Math.max(20, Math.round(18 + selectedDays.length * 4 + (experience.includes('Advanced') ? 14 : experience.includes('Intermediate') ? 8 : 3)))
  );

  const qualifiesForRankD =
    basePushups >= 15 &&
    basePullups >= 5 &&
    baseSquats >= 25 &&
    basePlankSec >= 60 &&
    baseDeadHangSec >= 45 &&
    deepSquatOk;

  const preVerifiedCount = [
    basePushups >= 15,
    baseDeadHangSec >= 45,
    baseSquats >= 25 && deepSquatOk,
    basePullups >= 5,
    basePlankSec >= 90,
  ].filter(Boolean).length;

  const derivedArchetype = useMemo(() => {
    if (goal.includes('Calisthenics')) return 'Gravity Tactician';
    if (goal.includes('Fat Loss')) return 'Metabolic Striker';
    if (goal.includes('Strength')) return 'Iron Architect';
    return 'Hybrid Ascendant';
  }, [goal]);

  const effectiveCodename = codename.trim() || suggestCodename(name);

  const handleToggleUnit = (nextUnit: 'kg' | 'lbs') => {
    if (nextUnit === unit) return;
    playSound('click');
    if (nextUnit === 'kg') {
      setCurrentWeightDisplay(Math.round(currentWeightDisplay * 0.453592));
      setTargetWeightDisplay(Math.round(targetWeightDisplay * 0.453592));
      setHeightCm(Math.round((heightFeet * 12 + heightInches) * 2.54));
    } else {
      setCurrentWeightDisplay(Math.round(currentWeightDisplay / 0.453592));
      setTargetWeightDisplay(Math.round(targetWeightDisplay / 0.453592));
      const totalIn = Math.round(heightCm / 2.54);
      setHeightFeet(Math.floor(totalIn / 12));
      setHeightInches(totalIn % 12);
    }
    setUnit(nextUnit);
  };

  const handleToggleJointZone = (zone: string) => {
    playSound('click');
    if (zone === 'No Joint Restrictions') {
      setSelectedJointZones(['No Joint Restrictions']);
      return;
    }
    const withoutNone = selectedJointZones.filter((z) => z !== 'No Joint Restrictions');
    if (withoutNone.includes(zone)) {
      const next = withoutNone.filter((z) => z !== zone);
      setSelectedJointZones(next.length ? next : ['No Joint Restrictions']);
    } else {
      setSelectedJointZones([...withoutNone, zone]);
    }
  };

  const handleToggleReadingTopic = (topic: string) => {
    playSound('click');
    if (readingTopics.includes(topic)) {
      if (readingTopics.length > 1) {
        setReadingTopics(readingTopics.filter((t) => t !== topic));
      }
    } else {
      setReadingTopics([...readingTopics, topic]);
    }
  };

  const handleToggleEquipment = (item: string) => {
    playSound('click');
    triggerHaptic(10);
    if (item === 'Bodyweight') {
      setEquipment(['Bodyweight']);
      return;
    }
    if (item === 'Full Gym Access') {
      setEquipment(['Full Gym Access', 'Dumbbells', 'Barbell & Bench', 'Pull-up bar', 'Dip bars']);
      return;
    }
    const filtered = equipment.filter((e) => e !== 'Bodyweight');
    if (filtered.includes(item)) {
      const next = filtered.filter((e) => e !== item);
      setEquipment(next.length ? next : ['Bodyweight']);
    } else {
      setEquipment([...filtered, item]);
    }
  };

  const handleFrequencyChange = (daysCount: number) => {
    playSound('click');
    setFrequency(daysCount);
    const presets: Record<number, WeekdayKey[]> = {
      2: ['Mon', 'Thu'],
      3: ['Mon', 'Wed', 'Fri'],
      4: ['Mon', 'Tue', 'Thu', 'Fri'],
      5: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'],
      6: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    };
    setSelectedDays(presets[daysCount] || ['Mon', 'Tue', 'Thu', 'Fri']);
  };

  const handleToggleDay = (day: WeekdayKey) => {
    playSound('click');
    if (selectedDays.includes(day)) {
      if (selectedDays.length > 2) {
        const next = selectedDays.filter((d) => d !== day);
        setSelectedDays(next);
        setFrequency(next.length);
      }
    } else if (selectedDays.length < 6) {
      const next = WEEKDAYS.filter((w) => w === day || selectedDays.includes(w));
      setSelectedDays(next);
      setFrequency(next.length);
    }
  };

  const finishGeneration = () => {
    const currentLbs = toLbsFromDisplay(currentWeightDisplay, unit);
    const targetLbs = toLbsFromDisplay(targetWeightDisplay, unit);
    const todayStr = new Date().toISOString().split('T')[0];

    const finalHeightFeet = unit === 'kg' ? Math.floor(Math.round(heightCm / 2.54) / 12) : heightFeet;
    const finalHeightInches = unit === 'kg' ? Math.round(heightCm / 2.54) % 12 : heightInches;

    const jointSummaryParts = selectedJointZones.filter((z) => z !== 'No Joint Restrictions');
    const combinedInjuryNote = [
      jointSummaryParts.length ? jointSummaryParts.join(', ') : '',
      injuriesNote.trim(),
    ]
      .filter(Boolean)
      .join(': ');

    const mobilityFlags: string[] = [];
    if (!deepSquatOk) mobilityFlags.push('Limited deep squat depth');
    if (!overheadReachOk) mobilityFlags.push('Tight overhead shoulder reach');

    const updatedProfile: HunterProfile = {
      ...initialProfile,
      name: name.trim(),
      codename: effectiveCodename,
      age,
      sex,
      heightFeet: finalHeightFeet,
      heightInches: finalHeightInches,
      currentWeightLbs: currentLbs,
      targetWeightLbs: targetLbs,
      bodyFatPercentage,
      waistInches,
      workoutDurationMinutes: sessionMinutes,
      primaryObjective: goal,
      trainingExperience: experience,
      previousTrainingHistory: historyNote.trim() || experience,
      injuriesAndLimitations: combinedInjuryNote || undefined,
      availableEquipment: equipment,
      gymAccess: equipment.some((e) => e.includes('Gym') || e.includes('Barbell')),
      preferredTrainingDays: selectedDays.length,
      sleepHoursTarget: sleepHours,
      dailyProteinTargetGrams: recommendedProtein,
      dailyCaloriesTarget: recommendedCalories,
      readingInterests: readingTopics,
      meditationExperience,
      primaryBottleneck,
      cardioBaseline,
      mobilityFlags,
      hydrationTargetLiters: recommendedHydration,
      dailyReadingMinutesTarget: readingMinutes,
      stressBaseline: stressLevel,
      archetype: derivedArchetype,
      currentRank: qualifiesForRankD ? 'D' : 'E',
      totalXp: isReturningUser ? initialProfile.totalXp : 100,
      level: isReturningUser ? initialProfile.level : 1,
      onboarded: true,
    };

    // Calibrate all attributes from real personal gauge
    const existingAttrs = HunterStorage.getAttributes();
    HunterStorage.saveAttributes({
      ...existingAttrs,
      str: calibratedStrength,
      end: calibratedEndurance,
      vit: calibratedVitality,
      int: calibratedIntelligence,
      wis: calibratedWisdom,
      wil: calibratedWillpower,
      jointMobility: mobilityScore,
      gripStrength: Math.min(85, Math.max(20, Math.round(18 + baseDeadHangSec * 0.7))),
      coreStability: Math.min(85, Math.max(20, Math.round(18 + basePlankSec * 0.45))),
      movementControl: Math.min(85, Math.max(20, Math.round((mobilityScore + basePushups) / 1.4))),
      muscularEndurance: calibratedEndurance,
      relativeStrength: Math.min(85, Math.max(20, Math.round((calibratedStrength + basePullups * 3) / 1.35))),
      workCapacity: Math.min(85, Math.max(20, calibratedEndurance + (cardioBaseline === 'high' ? 8 : 0))),
    });

    // Auto-verify matching baseline competencies based strictly on gauge inputs
    const currentComps = HunterStorage.getCompetencies();
    const updatedComps = currentComps.map((c) => {
      if (c.id === 'e-pushup-15') {
        return basePushups >= 15
          ? { ...c, verified: true, verifiedDate: todayStr, proofNote: `KYC Gauge: ${basePushups} strict reps` }
          : { ...c, verified: false, verifiedDate: undefined, proofNote: undefined };
      }
      if (c.id === 'e-deadhang-45') {
        return baseDeadHangSec >= 45
          ? { ...c, verified: true, verifiedDate: todayStr, proofNote: `KYC Gauge: ${baseDeadHangSec}s hold` }
          : { ...c, verified: false, verifiedDate: undefined, proofNote: undefined };
      }
      if (c.id === 'e-squat-25') {
        return baseSquats >= 25 && deepSquatOk
          ? { ...c, verified: true, verifiedDate: todayStr, proofNote: `KYC Gauge: ${baseSquats} below-parallel reps` }
          : { ...c, verified: false, verifiedDate: undefined, proofNote: undefined };
      }
      if (c.id === 'd-pullup-5' && basePullups >= 5) {
        return { ...c, verified: true, verifiedDate: todayStr, proofNote: `KYC Gauge: ${basePullups} strict reps` };
      }
      if (c.id === 'd-plank-90s' && basePlankSec >= 90) {
        return { ...c, verified: true, verifiedDate: todayStr, proofNote: `KYC Gauge: ${basePlankSec}s hold` };
      }
      return c;
    });
    HunterStorage.saveCompetencies(updatedComps);

    // Calibrate Biohacking baseline from real intake
    const readinessScore = Math.min(
      95,
      Math.max(52, Math.round(58 + sleepHours * 4.5 - stressLevel * 2 + hydrationLiters * 3))
    );
    const bioPayload: BiohackingMetrics = {
      date: todayStr,
      sleepHours,
      sleepQuality: Math.min(95, Math.max(55, Math.round(sleepHours * 10.5))),
      restingHeartRate: cardioBaseline === 'high' ? 56 : cardioBaseline === 'moderate' ? 63 : 71,
      hrvMs: Math.max(38, Math.round(72 - stressLevel * 2.5)),
      dailySteps: cardioBaseline === 'high' ? 9500 : cardioBaseline === 'moderate' ? 7000 : 4500,
      hydrationLiters,
      stressScore: stressLevel,
      energyScore: Math.max(4, Math.min(9, Math.round(10 - stressLevel * 0.45))),
      moodScore: Math.max(5, Math.min(9, Math.round(9.5 - stressLevel * 0.35))),
      recoveryReadinessScore: readinessScore,
      readinessExplanation: `Calibrated from your ${sleepHours}h sleep baseline, ${stressLevel}/10 stress load, and ${primaryBottleneck.toLowerCase()} priority.`,
    };
    HunterStorage.saveBiohacking(bioPayload);

    // Seed tailored starter quests if initial KYC registration
    if (!isReturningUser) {
      const tailoredQuests: Quest[] = [
        {
          id: `kyc-q1-${todayStr}`,
          title: `${sessionMinutes}-Min Awakening Session`,
          type: 'daily',
          description: combinedInjuryNote
            ? `Complete today's ${sessionMinutes}-minute session with controlled tempo protecting: ${combinedInjuryNote}.`
            : `Complete today's ${sessionMinutes}-minute structured ${goal.toLowerCase()} session.`,
          xpReward: 65,
          attributeTarget: 'str',
          completed: false,
          category: 'physical',
        },
        {
          id: `kyc-q2-${todayStr}`,
          title:
            primaryBottleneck === 'Nutrition Discipline'
              ? `Protein Anchor: Hit ${recommendedProtein}g`
              : primaryBottleneck === 'Recovery & Energy'
              ? `Circadian Anchor: ${sleepHours}h Sleep & ${recommendedHydration}L Water`
              : primaryBottleneck === 'Mobility & Joint Stiffness'
              ? 'Mobility & Tendon Prep: 10-Min Joint Reset'
              : primaryBottleneck === 'Focus & Mental Stress'
              ? 'Autonomic Reset: 6-Min Box Breathing'
              : `Rhythm Lock: Log Today's Core Check-In`,
          type: 'daily',
          description: `Directly targets your #1 stated bottleneck (${primaryBottleneck}) to unlock steady momentum.`,
          xpReward: 50,
          attributeTarget:
            primaryBottleneck === 'Focus & Mental Stress' ? 'wis' : 'vit',
          completed: false,
          category:
            primaryBottleneck === 'Focus & Mental Stress' ? 'mental' : 'recovery',
        },
        {
          id: `kyc-q3-${todayStr}`,
          title: `Scholar Focus: ${Math.max(10, readingMinutes || 10)}-Min Study`,
          type: 'daily',
          description: `Explore ${readingTopics[0] || 'Strategy'} in the Comprehensive Reader and capture 1 insight.`,
          xpReward: 45,
          attributeTarget: 'int',
          completed: false,
          category: 'intellectual',
        },
      ];
      HunterStorage.saveQuests(tailoredQuests);

      // Unlock Awakening badge on Day 1
      const badges = HunterStorage.getBadges().map((b) =>
        b.id === 'badge-awakened' ? { ...b, unlockedAt: todayStr } : b
      );
      HunterStorage.saveBadges(badges);
    }

    // Record baseline measurement
    const existingMeasurements = HunterStorage.getMeasurements();
    const todayLogExists = existingMeasurements.some((m) => m.date === todayStr);
    if (!todayLogExists || !isReturningUser) {
      HunterStorage.saveMeasurements([
        ...(isReturningUser ? existingMeasurements : []),
        {
          id: `bm-init-${Date.now()}`,
          date: todayStr,
          weightLbs: currentLbs,
          bodyFatPercent: bodyFatPercentage,
          waistInches,
        },
      ]);
    }

    const prefs = HunterStorage.getPreferences();
    HunterStorage.savePreferences({ ...prefs, weightUnit: unit });
    HunterStorage.saveProfile(updatedProfile);

    const newProgram = generatePersonalizedProgram(updatedProfile, selectedDays);
    HunterStorage.saveTrainingProgram(newProgram);

    playSound('quest_complete');
    onComplete();
  };

  useEffect(() => {
    if (step !== 'generating') return;
    setGenStep(1);
    const t1 = setTimeout(() => setGenStep(2), 480);
    const t2 = setTimeout(() => setGenStep(3), 960);
    const t3 = setTimeout(() => setGenStep(4), 1440);
    const t4 = setTimeout(() => finishGeneration(), 2000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [step]);

  const goBack = () => {
    playSound('click');
    if (currentIdx <= 0) {
      setStep('welcome');
    } else {
      setStep(orderedSteps[currentIdx - 1]);
    }
  };

  const goNext = () => {
    playSound('click');
    triggerHaptic(12);
    if (step === 'diagnostic') {
      setStep('generating');
    } else if (currentIdx >= 0 && currentIdx < orderedSteps.length - 1) {
      setStep(orderedSteps[currentIdx + 1]);
    }
  };

  // Welcome Gate
  if (step === 'welcome') {
    return (
      <div className="fixed inset-0 z-50 bg-[#070B12] flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <ResilientImage
            src={SYSTEM_MEDIA.welcomeBg}
            alt="Shadow Ascension System Sanctuary"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B12] via-[#070B12]/80 to-[#070B12]/55" />
        </div>

        <div className="relative z-10 max-w-2xl w-full mx-auto px-6 pt-8 flex items-center justify-between">
          <span className="text-sm font-bold tracking-wider text-[#F5F8FC]">
            SHADOW ASCENSION
          </span>
          {onSkip && (
            <button
              onClick={() => {
                playSound('click');
                onSkip();
              }}
              className="min-h-[44px] px-3 text-xs font-medium text-[#B7C3D2] hover:text-[#F5F8FC] transition-colors"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="relative z-10 max-w-xl w-full mx-auto px-6 pb-10 space-y-6">
          <div className="space-y-3">
            <span className="system-label text-[#37B7FF] block">
              Welcome to the Crucible of Living Legends
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F5F8FC] leading-tight text-balance">
              Register Before You Enter
            </h1>
            <p className="text-base text-[#B7C3D2] leading-relaxed">
              The System does not guess who you are. Complete your personal intake covering body frame, joint safeguards, physical capability, sleep, stress, and bottlenecks so every target and workout is built around you.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-left">
            <div className="p-3 rounded-xl bg-[#0D1420]/85 border border-[#29384A]">
              <div className="text-xs font-semibold text-[#F5F8FC]">Body & Joints</div>
              <div className="text-[11px] text-[#8291A5] mt-0.5">Frame & safeguards</div>
            </div>
            <div className="p-3 rounded-xl bg-[#0D1420]/85 border border-[#29384A]">
              <div className="text-xs font-semibold text-[#F5F8FC]">Skill Gauge</div>
              <div className="text-[11px] text-[#8291A5] mt-0.5">Strength & mobility</div>
            </div>
            <div className="p-3 rounded-xl bg-[#0D1420]/85 border border-[#29384A]">
              <div className="text-xs font-semibold text-[#F5F8FC]">Mind & Recovery</div>
              <div className="text-[11px] text-[#8291A5] mt-0.5">Sleep, stress & focus</div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                playSound('system_alert');
                setStep('identity');
              }}
              className="w-full min-h-[54px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] font-semibold text-base transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-[#1688E8]/25"
            >
              <span>Begin Player Registration</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-center text-xs text-[#8291A5]">
              8 concise checks · Personalized diagnostic verdict before entering
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Generating Screen
  if (step === 'generating') {
    const checklist = [
      { label: `Identity registered for ${name.trim()} (${effectiveCodename})`, done: genStep >= 1 },
      { label: 'Physical, cardio & mobility gauge scored', done: genStep >= 2 },
      { label: `Fuel (${recommendedCalories} kcal / ${recommendedProtein}g) & recovery calibrated`, done: genStep >= 3 },
      { label: `${selectedDays.length}-day ${sessionMinutes}-min program generated`, done: genStep >= 4 },
    ];

    return (
      <div className="fixed inset-0 z-50 bg-[#070B12] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-deep-system-gradient border border-[#29384A] rounded-[20px] p-8 space-y-6 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#151F2E] border border-[#37B7FF]/40 flex items-center justify-center">
            <Sparkles className="w-7 h-7 text-[#37B7FF]" />
          </div>

          <div className="space-y-1.5">
            <span className="system-label text-[#37B7FF]">Activating Player System</span>
            <h2 className="text-2xl font-bold text-[#F5F8FC]">Building Your Profile</h2>
            <p className="text-sm text-[#B7C3D2]">
              Locking in your Rank {qualifiesForRankD ? 'D' : 'E'} baseline, starter quests, and weekly split.
            </p>
          </div>

          <div className="space-y-3 text-left bg-[#0D1420]/90 border border-[#29384A] rounded-2xl p-4">
            {checklist.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3 text-sm">
                <span className={item.done ? 'text-[#F5F8FC] font-medium' : 'text-[#8291A5]'}>
                  {item.label}
                </span>
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#36D399] shrink-0" />
                ) : (
                  <span className="text-xs font-mono text-[#4B5A6D] shrink-0">Pending</span>
                )}
              </div>
            ))}
          </div>

          <div className="h-2 w-full bg-[#0D1420] rounded-full overflow-hidden border border-[#29384A]">
            <div
              className="h-full bg-energy-gradient transition-all duration-500 rounded-full"
              style={{ width: `${Math.min(100, genStep * 25)}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  const canContinue =
    step === 'identity'
      ? name.trim().length >= 2 && age >= 13 && age <= 95
      : step === 'biometrics'
      ? currentWeightDisplay > 30 && targetWeightDisplay > 30
      : step === 'equipment'
      ? equipment.length > 0
      : step === 'schedule'
      ? selectedDays.length >= 2
      : true;

  return (
    <div className="fixed inset-0 z-50 bg-[#070B12] flex flex-col">
      {/* Top Progress Header */}
      <div className="max-w-2xl w-full mx-auto px-5 pt-4 pb-2 flex items-center justify-between gap-4 shrink-0">
        <button
          onClick={goBack}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#B7C3D2] hover:text-[#F5F8FC] hover:bg-[#151F2E] transition-colors"
          aria-label="Go Back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 flex items-center gap-3">
          <div className="h-1.5 flex-1 bg-[#151F2E] rounded-full overflow-hidden">
            <div
              className="h-full bg-energy-gradient transition-all duration-300 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-mono tabular-nums text-[#8291A5] w-12 text-right">
            {currentIdx + 1}/{orderedSteps.length}
          </span>
        </div>

        {onSkip ? (
          <button
            onClick={() => {
              playSound('click');
              onSkip();
            }}
            className="min-h-[44px] px-2.5 text-xs font-medium text-[#8291A5] hover:text-[#F5F8FC]"
          >
            Cancel
          </button>
        ) : (
          <div className="w-11" />
        )}
      </div>

      {/* Main Step Viewport */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="max-w-xl mx-auto space-y-6 pb-4">
          {/* STEP 1: IDENTITY & TRAINING HISTORY */}
          {step === 'identity' && (
            <>
              <div className="space-y-2">
                <span className="system-label text-[#37B7FF]">Step 1 · Identity & Background</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
                  Who is registering in the System?
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Tell the System what to call you and your real training history before any plan is assigned.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      autoFocus
                      className="w-full h-12 px-4 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] text-base focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Player Callsign (Optional)
                    </label>
                    <input
                      type="text"
                      value={codename}
                      onChange={(e) => setCodename(e.target.value.toUpperCase())}
                      placeholder={suggestCodename(name)}
                      className="w-full h-12 px-4 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#37B7FF] font-mono text-sm uppercase focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Age
                    </label>
                    <input
                      type="number"
                      min={13}
                      max={95}
                      value={age}
                      onChange={(e) => setAge(parseInt(e.target.value, 10) || 18)}
                      className="w-full h-12 px-4 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] font-mono tabular-nums text-base focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Sex (for recovery/fuel math)
                    </label>
                    <select
                      value={sex}
                      onChange={(e) => setSex(e.target.value)}
                      className="w-full h-12 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] text-sm focus:outline-none"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-xs font-medium text-[#B7C3D2]">
                    Current Training Background
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {EXPERIENCE_OPTIONS.map((opt) => {
                      const active = experience === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            playSound('click');
                            setExperience(opt.id);
                          }}
                          className={`p-3.5 rounded-xl border text-left transition-all ${
                            active
                              ? 'bg-[#203B55] border-[#37B7FF]'
                              : 'bg-[#151F2E] border-[#29384A] hover:bg-[#1C2B3D]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#F5F8FC]">{opt.title}</span>
                            {active && <Check className="w-4 h-4 text-[#37B7FF] shrink-0" />}
                          </div>
                          <div className="text-[11px] font-mono text-[#37B7FF] mt-0.5">
                            {opt.subtitle}
                          </div>
                          <p className="text-xs text-[#8291A5] mt-1 leading-snug">
                            {opt.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                    What have you trained before? (Optional)
                  </label>
                  <input
                    type="text"
                    value={historyNote}
                    onChange={(e) => setHistoryNote(e.target.value)}
                    placeholder="e.g., Played basketball in college, 6 months home dumbbells, runner"
                    className="w-full h-12 px-4 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* STEP 2: BIOMETRICS & JOINT SCREENING */}
          {step === 'biometrics' && (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="system-label text-[#37B7FF]">Step 2 · Body & Joint Screening</span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
                    Frame & Injury Safeguards
                  </h2>
                  <p className="text-sm text-[#B7C3D2]">
                    Establishes accurate calorie/protein anchors and protects sensitive joints.
                  </p>
                </div>

                <div className="flex items-center p-1 rounded-xl bg-[#151F2E] border border-[#29384A] shrink-0">
                  {(['kg', 'lbs'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => handleToggleUnit(u)}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold uppercase transition-colors ${
                        unit === u
                          ? 'bg-[#1688E8] text-[#F5F8FC]'
                          : 'text-[#8291A5] hover:text-[#F5F8FC]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {unit === 'lbs' ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                        Height (Feet)
                      </label>
                      <input
                        type="number"
                        min={4}
                        max={7}
                        value={heightFeet}
                        onChange={(e) => setHeightFeet(parseInt(e.target.value, 10) || 5)}
                        className="w-full h-12 px-4 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] font-mono tabular-nums text-base focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                        Height (Inches)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={11}
                        value={heightInches}
                        onChange={(e) => setHeightInches(parseInt(e.target.value, 10) || 0)}
                        className="w-full h-12 px-4 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] font-mono tabular-nums text-base focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      min={130}
                      max={230}
                      value={heightCm}
                      onChange={(e) => setHeightCm(parseInt(e.target.value, 10) || 175)}
                      className="w-full h-12 px-4 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] font-mono tabular-nums text-base focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Current ({unit})
                    </label>
                    <input
                      type="number"
                      min={35}
                      max={450}
                      value={currentWeightDisplay}
                      onChange={(e) => setCurrentWeightDisplay(parseFloat(e.target.value) || 0)}
                      className="w-full h-12 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] font-mono tabular-nums text-base focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Target ({unit})
                    </label>
                    <input
                      type="number"
                      min={35}
                      max={450}
                      value={targetWeightDisplay}
                      onChange={(e) => setTargetWeightDisplay(parseFloat(e.target.value) || 0)}
                      className="w-full h-12 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#36D399] font-mono tabular-nums text-base focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Waist (in)
                    </label>
                    <input
                      type="number"
                      min={20}
                      max={65}
                      step="0.5"
                      value={waistInches}
                      onChange={(e) => setWaistInches(parseFloat(e.target.value) || 32)}
                      className="w-full h-12 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] font-mono tabular-nums text-base focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Est. Body Fat (%)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={50}
                      value={bodyFatPercentage}
                      onChange={(e) => setBodyFatPercentage(parseInt(e.target.value, 10) || 20)}
                      className="w-full h-12 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-[#F5F8FC] font-mono tabular-nums text-base focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-xs font-medium text-[#B7C3D2]">
                    Any sensitive joints, tightness, or past injuries?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {JOINT_ZONES.map((zone) => {
                      const active = selectedJointZones.includes(zone);
                      return (
                        <button
                          key={zone}
                          type="button"
                          onClick={() => handleToggleJointZone(zone)}
                          className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium text-left flex items-center justify-between gap-2 transition-colors ${
                            active
                              ? zone === 'No Joint Restrictions'
                                ? 'bg-[#16362C] border-[#36D399] text-[#F5F8FC]'
                                : 'bg-[#2E2518] border-[#F6B84A] text-[#F5F8FC]'
                              : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:bg-[#1C2B3D]'
                          }`}
                        >
                          <span>{zone}</span>
                          {active && (
                            <Check
                              className={`w-3.5 h-3.5 shrink-0 ${
                                zone === 'No Joint Restrictions'
                                  ? 'text-[#36D399]'
                                  : 'text-[#F6B84A]'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!selectedJointZones.includes('No Joint Restrictions') && (
                  <div>
                    <label className="block text-xs font-medium text-[#B7C3D2] mb-1.5">
                      Specific Injury / Movement Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={injuriesNote}
                      onChange={(e) => setInjuriesNote(e.target.value)}
                      placeholder="e.g., Pinch on overhead pressing, avoid deep knee flexion under heavy load"
                      className="w-full h-12 px-4 rounded-xl bg-[#151F2E] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {/* STEP 3: PRIMARY OBJECTIVE, SESSION TIME & #1 BOTTLENECK */}
          {step === 'objectives' && (
            <>
              <div className="space-y-2">
                <span className="system-label text-[#37B7FF]">Step 3 · Mission & Bottleneck</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
                  What matters most and what slows you down?
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Shapes your training split, workout length, and daily System quests.
                </p>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-medium text-[#B7C3D2]">
                  Primary Training Focus
                </label>
                <div className="grid grid-cols-1 gap-2.5">
                  {GOALS.map((g) => {
                    const Icon = g.icon;
                    const active = goal === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setGoal(g.id);
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                          active
                            ? 'bg-[#203B55] border-[#37B7FF]'
                            : 'bg-[#151F2E] border-[#29384A] hover:bg-[#1C2B3D]'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#37B7FF]/20 text-[#37B7FF]'
                              : 'bg-[#0D1420] text-[#8291A5]'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-base text-[#F5F8FC]">{g.title}</div>
                          <div className="text-xs text-[#B7C3D2] mt-0.5 leading-relaxed">
                            {g.description}
                          </div>
                        </div>
                        {active && <Check className="w-5 h-5 text-[#37B7FF] shrink-0 mt-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#B7C3D2]">
                  <Clock className="w-3.5 h-3.5 text-[#37B7FF]" />
                  <span>Realistic Session Duration</span>
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {SESSION_DURATIONS.map((mins) => {
                    const active = sessionMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setSessionMinutes(mins);
                        }}
                        className={`min-h-[48px] rounded-xl border font-mono tabular-nums text-sm font-bold transition-all ${
                          active
                            ? 'bg-[#1688E8] border-[#37B7FF] text-[#F5F8FC]'
                            : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:bg-[#1C2B3D]'
                        }`}
                      >
                        {mins} min
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#B7C3D2]">
                  Your #1 Current Bottleneck
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {BOTTLENECKS.map((b) => {
                    const active = primaryBottleneck === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setPrimaryBottleneck(b.id);
                        }}
                        className={`p-3.5 rounded-xl border text-left flex items-start justify-between gap-3 transition-all ${
                          active
                            ? 'bg-[#203B55] border-[#37B7FF]'
                            : 'bg-[#151F2E] border-[#29384A] hover:bg-[#1C2B3D]'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#F5F8FC]">{b.title}</div>
                          <div className="text-xs text-[#8291A5] mt-0.5">{b.detail}</div>
                        </div>
                        {active && <Check className="w-4 h-4 text-[#37B7FF] shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* STEP 4: PHYSICAL, CARDIO & MOBILITY GAUGE */}
          {step === 'physical_gauge' && (
            <>
              <div className="space-y-2">
                <span className="system-label text-[#37B7FF]">
                  Step 4 · Physical, Cardio & Mobility Gauge
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
                  Gauge your real capability today
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Enter realistic clean maxes today. This directly computes your starting Rank, attributes, and verified competencies.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    label: 'Strict Push-Ups',
                    unitLabel: 'reps',
                    val: basePushups,
                    stepAmt: 1,
                    set: setBasePushups,
                    max: 100,
                  },
                  {
                    label: 'Dead-Hang Pull-Ups',
                    unitLabel: 'reps',
                    val: basePullups,
                    stepAmt: 1,
                    set: setBasePullups,
                    max: 40,
                  },
                  {
                    label: 'Bodyweight Squats',
                    unitLabel: 'reps',
                    val: baseSquats,
                    stepAmt: 5,
                    set: setBaseSquats,
                    max: 120,
                  },
                  {
                    label: 'Hollow Plank Hold',
                    unitLabel: 'sec',
                    val: basePlankSec,
                    stepAmt: 15,
                    set: setBasePlankSec,
                    max: 300,
                  },
                  {
                    label: 'Active Dead Hang',
                    unitLabel: 'sec',
                    val: baseDeadHangSec,
                    stepAmt: 10,
                    set: setBaseDeadHangSec,
                    max: 180,
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#F5F8FC]">
                        {metric.label}
                      </span>
                      <span className="text-[11px] text-[#8291A5]">{metric.unitLabel}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          metric.set(Math.max(0, metric.val - metric.stepAmt));
                        }}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0D1420] border border-[#29384A] hover:border-[#37B7FF] flex items-center justify-center text-[#F5F8FC]"
                        aria-label={`Decrease ${metric.label}`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <span className="text-2xl font-extrabold font-mono tabular-nums text-[#F5F8FC]">
                        {metric.val}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          metric.set(Math.min(metric.max, metric.val + metric.stepAmt));
                        }}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0D1420] border border-[#29384A] hover:border-[#37B7FF] flex items-center justify-center text-[#F5F8FC]"
                        aria-label={`Increase ${metric.label}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobility & Cardio Checks */}
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2.5">
                    <span className="text-xs font-semibold text-[#F5F8FC] block">
                      Deep Squat Below Parallel
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'Yes, clean', val: true },
                        { label: 'Working on it', val: false },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            playSound('click');
                            setDeepSquatOk(opt.val);
                          }}
                          className={`min-h-[44px] rounded-xl border text-xs font-medium transition-colors ${
                            deepSquatOk === opt.val
                              ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                              : 'bg-[#0D1420] border-[#29384A] text-[#8291A5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2.5">
                    <span className="text-xs font-semibold text-[#F5F8FC] block">
                      Pain-Free Overhead Reach
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'Yes, smooth', val: true },
                        { label: 'Tight / Restricted', val: false },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            playSound('click');
                            setOverheadReachOk(opt.val);
                          }}
                          className={`min-h-[44px] rounded-xl border text-xs font-medium transition-colors ${
                            overheadReachOk === opt.val
                              ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                              : 'bg-[#0D1420] border-[#29384A] text-[#8291A5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2.5">
                  <span className="text-xs font-semibold text-[#F5F8FC] block">
                    20-Minute Continuous Cardio Effort (Brisk Walk / Run / Cycle)
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'low', label: 'Winded early' },
                      { id: 'moderate', label: 'Steady pace' },
                      { id: 'high', label: 'Strong stamina' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setCardioBaseline(opt.id as 'low' | 'moderate' | 'high');
                        }}
                        className={`min-h-[44px] rounded-xl border text-xs font-medium transition-colors ${
                          cardioBaseline === opt.id
                            ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                            : 'bg-[#0D1420] border-[#29384A] text-[#8291A5]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Gauged Standing Preview */}
              <div className="p-4 rounded-2xl bg-[#0D1420] border border-[#29384A] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[#8291A5] block">Live Gauged Starting Rank</span>
                  <span className="text-sm font-bold text-[#37B7FF] mt-0.5 block">
                    {qualifiesForRankD
                      ? 'Rank D · Initiate (E Standards Verified)'
                      : 'Rank E · Awakening'}
                  </span>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-[#8291A5] block">STR / END / MOB</span>
                  <span className="text-sm font-bold text-[#F5F8FC]">
                    {calibratedStrength} / {calibratedEndurance} / {mobilityScore}
                  </span>
                </div>
              </div>
            </>
          )}

          {/* STEP 5: RECOVERY, STRESS & INTELLECTUAL GAUGE */}
          {step === 'mind_lifestyle' && (
            <>
              <div className="space-y-2">
                <span className="system-label text-[#37B7FF]">Step 5 · Mind & Recovery Gauge</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
                  Sleep, Stress & Focus Habits
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Training fails without recovery. Help the System calibrate your Vitality, Wisdom, and Intelligence baselines.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2">
                  <label className="text-xs font-semibold text-[#B7C3D2] block">
                    Avg Sleep (hrs/night)
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setSleepHours(Math.max(4, Math.round((sleepHours - 0.5) * 10) / 10));
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center text-[#F5F8FC]"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-xl font-bold font-mono tabular-nums text-[#F5F8FC]">
                      {sleepHours}h
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setSleepHours(Math.min(10.5, Math.round((sleepHours + 0.5) * 10) / 10));
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center text-[#F5F8FC]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2">
                  <label className="text-xs font-semibold text-[#B7C3D2] block">
                    Daily Stress (1–10)
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setStressLevel(Math.max(1, stressLevel - 1));
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center text-[#F5F8FC]"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span
                      className={`text-xl font-bold font-mono tabular-nums ${
                        stressLevel >= 7
                          ? 'text-[#F6B84A]'
                          : stressLevel <= 4
                          ? 'text-[#36D399]'
                          : 'text-[#F5F8FC]'
                      }`}
                    >
                      {stressLevel}/10
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setStressLevel(Math.min(10, stressLevel + 1));
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center text-[#F5F8FC]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2">
                  <label className="text-xs font-semibold text-[#B7C3D2] block">
                    Current Water (L/day)
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setHydrationLiters(Math.max(0.5, Math.round((hydrationLiters - 0.5) * 10) / 10));
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center text-[#F5F8FC]"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-xl font-bold font-mono tabular-nums text-[#37B7FF]">
                      {hydrationLiters}L
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setHydrationLiters(Math.min(5, Math.round((hydrationLiters + 0.5) * 10) / 10));
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center text-[#F5F8FC]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#B7C3D2]">
                  <HeartPulse className="w-3.5 h-3.5 text-[#37B7FF]" />
                  <span>Breathwork & Meditation Experience</span>
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Never tried', 'Occasional / Beginner', 'Consistent practice'].map((opt) => {
                    const active = meditationExperience === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setMeditationExperience(opt);
                        }}
                        className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                            : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:bg-[#1C2B3D]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#B7C3D2]">
                  <Brain className="w-3.5 h-3.5 text-[#37B7FF]" />
                  <span>Daily Study / Reading Commitment</span>
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[0, 10, 15, 20, 30].map((mins) => {
                    const active = readingMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setReadingMinutes(mins);
                        }}
                        className={`min-h-[44px] rounded-xl border font-mono tabular-nums text-xs font-bold transition-colors ${
                          active
                            ? 'bg-[#1688E8] border-[#37B7FF] text-[#F5F8FC]'
                            : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:bg-[#1C2B3D]'
                        }`}
                      >
                        {mins === 0 ? 'None' : `${mins}m`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#B7C3D2]">
                  Subjects That Sharpen You (Scholar Dungeon)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {READING_TOPICS.map((topic) => {
                    const active = readingTopics.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => handleToggleReadingTopic(topic)}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                            : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:bg-[#1C2B3D]'
                        }`}
                      >
                        <span>{topic}</span>
                        {active && <Check className="w-3.5 h-3.5 text-[#37B7FF] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* STEP 6: EQUIPMENT */}
          {step === 'equipment' && (
            <>
              <div className="space-y-2">
                <span className="system-label text-[#37B7FF]">Step 6 · Training Environment</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
                  What equipment do you have access to?
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Every movement in your program adapts directly to your selected gear.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const active = equipment.includes(eq.id);
                  return (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => handleToggleEquipment(eq.id)}
                      className={`min-h-[56px] p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                          : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:bg-[#1C2B3D]'
                      }`}
                    >
                      <span className="text-sm font-medium">{eq.label}</span>
                      {active && <Check className="w-4 h-4 text-[#37B7FF] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* STEP 7: WEEKLY SCHEDULE */}
          {step === 'schedule' && (
            <>
              <div className="space-y-2">
                <span className="system-label text-[#37B7FF]">Step 7 · Weekly Rhythm</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
                  Which days can you commit to {sessionMinutes} min?
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Recovery and mobility days are scheduled around your active training days automatically.
                </p>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {[2, 3, 4, 5, 6].map((num) => {
                  const active = frequency === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleFrequencyChange(num)}
                      className={`h-14 rounded-2xl border font-mono tabular-nums text-lg font-bold transition-all ${
                        active
                          ? 'bg-[#1688E8] border-[#37B7FF] text-[#F5F8FC]'
                          : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:bg-[#1C2B3D]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#8291A5]">
                  <span>Tap days to customize your split</span>
                  <span className="font-mono tabular-nums text-[#37B7FF]">
                    {selectedDays.length} training days / week
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {WEEKDAYS.map((day) => {
                    const active = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleToggleDay(day)}
                        className={`h-14 rounded-xl border text-xs font-semibold transition-all flex flex-col items-center justify-center gap-1 ${
                          active
                            ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                            : 'bg-[#151F2E] border-[#29384A] text-[#8291A5]'
                        }`}
                      >
                        <span>{day}</span>
                        <span className="text-[10px] font-normal">
                          {active ? 'Train' : 'Rest'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* STEP 8: PERSONALIZED KYC DIAGNOSTIC VERDICT */}
          {step === 'diagnostic' && (
            <div className="space-y-5">
              <div className="bg-deep-system-gradient border border-[#29384A] rounded-[20px] p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="system-label text-[#37B7FF]">
                      Step 8 · Personal Diagnostic Verdict
                    </span>
                    <h2 className="text-2xl font-bold text-[#F5F8FC]">
                      {name.trim()} · {effectiveCodename}
                    </h2>
                    <p className="text-xs text-[#B7C3D2]">
                      Archetype: <span className="text-[#F5F8FC] font-semibold">{derivedArchetype}</span> ·{' '}
                      {selectedDays.length}x {sessionMinutes}-min sessions/wk
                    </p>
                  </div>

                  <div className="px-3.5 py-2 rounded-xl bg-[#0D1420] border border-[#37B7FF]/40 text-right shrink-0">
                    <span className="text-[10px] font-mono uppercase text-[#8291A5] block">
                      Gauged Rank
                    </span>
                    <span className="text-lg font-extrabold text-[#37B7FF] font-mono">
                      Rank {qualifiesForRankD ? 'D' : 'E'}
                    </span>
                  </div>
                </div>

                {/* Calibrated 6-Attribute Matrix */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#B7C3D2]">
                    Calibrated Starting Attributes (from your gauge)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { label: 'Strength', val: calibratedStrength, color: 'bg-[#37B7FF]' },
                      { label: 'Endurance', val: calibratedEndurance, color: 'bg-[#36D399]' },
                      { label: 'Vitality', val: calibratedVitality, color: 'bg-[#36D399]' },
                      { label: 'Intelligence', val: calibratedIntelligence, color: 'bg-[#55B9FF]' },
                      { label: 'Wisdom', val: calibratedWisdom, color: 'bg-[#B69CFF]' },
                      { label: 'Willpower', val: calibratedWillpower, color: 'bg-[#F6B84A]' },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A] space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#B7C3D2]">{stat.label}</span>
                          <span className="font-mono font-bold tabular-nums text-[#F5F8FC]">
                            {stat.val}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#151F2E] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${stat.color}`}
                            style={{ width: `${Math.min(100, stat.val)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* System Adaptation Summary */}
                <div className="space-y-2.5 pt-1">
                  <div className="p-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] flex items-start gap-3">
                    <Shield className="w-4 h-4 text-[#37B7FF] shrink-0 mt-0.5" />
                    <div className="text-xs text-[#B7C3D2] leading-relaxed">
                      <span className="text-[#F5F8FC] font-semibold">Primary Focus & Bottleneck:</span>{' '}
                      Your plan addresses <span className="text-[#37B7FF] font-medium">{primaryBottleneck}</span> with {sessionMinutes}-minute focused sessions and {preVerifiedCount}/5 foundational standards already verified.
                    </div>
                  </div>

                  {(!selectedJointZones.includes('No Joint Restrictions') || !deepSquatOk || !overheadReachOk) && (
                    <div className="p-3.5 rounded-xl bg-[#1F1A12] border border-[#F6B84A]/40 flex items-start gap-3">
                      <AlertTriangle className="w-4 h-4 text-[#F6B84A] shrink-0 mt-0.5" />
                      <div className="text-xs text-[#E7D8B9] leading-relaxed">
                        <span className="text-[#F6B84A] font-semibold">Joint Safeguards Active:</span>{' '}
                        {[
                          ...selectedJointZones.filter((z) => z !== 'No Joint Restrictions'),
                          !deepSquatOk ? 'Squat depth prep' : '',
                          !overheadReachOk ? 'Overhead mobility prep' : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                        . Structural Fortress warm-ups prioritized.
                      </div>
                    </div>
                  )}
                </div>

                {/* Daily Targets Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 border-t border-[#29384A]">
                  <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
                    <div className="text-[11px] text-[#8291A5]">Calories</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[#F5F8FC] mt-0.5">
                      {recommendedCalories} kcal
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
                    <div className="text-[11px] text-[#8291A5]">Protein</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[#36D399] mt-0.5">
                      {recommendedProtein} g
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
                    <div className="text-[11px] text-[#8291A5]">Hydration</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[#37B7FF] mt-0.5">
                      {recommendedHydration} L
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
                    <div className="text-[11px] text-[#8291A5]">Sleep Anchor</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[#F5F8FC] mt-0.5">
                      {sleepHours} hrs
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Primary Action Bar */}
      <div className="border-t border-[#29384A] bg-[#070B12]/95 px-5 py-4 shrink-0">
        <div className="max-w-xl mx-auto">
          <button
            type="button"
            disabled={!canContinue}
            onClick={goNext}
            className="w-full min-h-[52px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] disabled:opacity-40 disabled:pointer-events-none text-[#F5F8FC] hover:text-[#070B12] font-semibold text-base transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <span>
              {step === 'diagnostic'
                ? 'Confirm & Enter System'
                : step === 'identity'
                ? 'Continue to Body & Joints'
                : step === 'physical_gauge'
                ? 'Lock Physical Gauge'
                : 'Continue'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
