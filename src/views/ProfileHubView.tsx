import React, { useState } from 'react';
import {
  AchievementBadge,
  BiohackingMetrics,
  DailyNutritionLog,
  HunterAttributes,
  HunterProfile,
  SubscriptionState,
  TrainingProgram,
  UserPreferences,
  WeekdayKey,
  WorkoutSession,
} from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import {
  generatePersonalizedProgram,
  WEEKDAYS,
} from '../services/programGenerator';
import { SYSTEM_MEDIA } from '../utils/mediaAssets';
import { ResilientImage } from '../components/ResilientImage';
import { playSound } from '../utils/soundEffects';
import {
  Award,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  Crown,
  Download,
  Droplets,
  Flame,
  HelpCircle,
  Lock,
  RefreshCw,
  RotateCcw,
  Settings,
  Shield,
  Sliders,
  Sparkles,
  Trash2,
  User,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';

interface ProfileHubViewProps {
  profile: HunterProfile;
  attributes: HunterAttributes;
  badges: AchievementBadge[];
  workouts: WorkoutSession[];
  program: TrainingProgram;
  preferences: UserPreferences;
  onRefresh: () => void;
  onOpenSubView: (subView: string) => void;
  onRerunOnboarding: () => void;
}

type AchievementFilter = 'All' | 'Training' | 'Consistency' | 'Strength' | 'Milestones' | 'Recovery';

const ACHIEVEMENT_CATEGORIES: AchievementFilter[] = [
  'All',
  'Training',
  'Consistency',
  'Strength',
  'Milestones',
  'Recovery',
];

function classifyBadgeCategory(badge: AchievementBadge): AchievementFilter {
  const txt = `${badge.title} ${badge.description}`.toLowerCase();
  if (txt.includes('streak') || txt.includes('day') || txt.includes('week') || txt.includes('consisten')) {
    return 'Consistency';
  }
  if (txt.includes('pull') || txt.includes('muscle') || txt.includes('squat') || txt.includes('lift') || txt.includes('strength')) {
    return 'Strength';
  }
  if (txt.includes('sleep') || txt.includes('recovery') || txt.includes('breath') || txt.includes('meditat') || txt.includes('tendon')) {
    return 'Recovery';
  }
  if (txt.includes('rank') || txt.includes('level') || txt.includes('ss')) {
    return 'Milestones';
  }
  return 'Training';
}

export const ProfileHubView: React.FC<ProfileHubViewProps> = ({
  profile,
  attributes,
  badges,
  workouts,
  program,
  preferences,
  onRefresh,
  onOpenSubView,
  onRerunOnboarding,
}) => {
  const [subscription, setSubscription] = useState<SubscriptionState>(() =>
    HunterStorage.getSubscription()
  );
  const [nutritionLogs] = useState<DailyNutritionLog[]>(() => HunterStorage.getNutrition());
  const [biohacking] = useState<BiohackingMetrics>(() => HunterStorage.getBiohacking());

  // Modals / Sheets
  const [achievementsModalOpen, setAchievementsModalOpen] = useState(false);
  const [selectedBadgeFilter, setSelectedBadgeFilter] = useState<AchievementFilter>('All');
  const [selectedBadge, setSelectedBadge] = useState<AchievementBadge | null>(null);

  const [membershipModalOpen, setMembershipModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');
  const [membershipProcessing, setMembershipProcessing] = useState(false);
  const [membershipStatusMsg, setMembershipStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleDraft, setScheduleDraft] = useState<WeekdayKey[]>(
    program.trainingDays?.length ? program.trainingDays : ['Mon', 'Tue', 'Thu', 'Fri']
  );

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Derived real-world metrics for Player Card explained attributes (§10F)
  const xpPerLevel = 250;
  const xpIntoLevel = profile.totalXp % xpPerLevel;
  const xpPct = Math.min(100, Math.round((xpIntoLevel / xpPerLevel) * 100));

  const strengthScore = Math.min(99, Math.round((attributes.str + attributes.relativeStrength) / 2));
  const vitalityScore = Math.min(99, Math.round((attributes.vit + biohacking.recoveryReadinessScore * 0.5) / 1.5));
  const disciplineScore = Math.min(99, Math.round((attributes.wil + Math.min(40, workouts.length * 4)) * 0.85));
  const agilityScore = Math.min(99, Math.round((attributes.end + attributes.jointMobility + attributes.movementControl) / 3));

  const explainedAttributes = [
    {
      label: 'Strength',
      value: strengthScore,
      color: 'bg-[#37B7FF]',
      explanation: 'Derived from logged compound lifts, calisthenics mastery, and relative force.',
    },
    {
      label: 'Vitality',
      value: vitalityScore,
      color: 'bg-[#36D399]',
      explanation: `Driven by sleep readiness (${biohacking.sleepHours}h) and hydration recovery.`,
    },
    {
      label: 'Discipline',
      value: disciplineScore,
      color: 'bg-[#F6B84A]',
      explanation: `Built through ${workouts.length} logged sessions and consistent weekly adherence.`,
    },
    {
      label: 'Agility',
      value: agilityScore,
      color: 'bg-[#B69CFF]',
      explanation: 'Reflects conditioning work capacity, joint mobility, and movement control.',
    },
  ];

  // Nutrition quick summary (§10J)
  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayNutrition =
    nutritionLogs.find((n) => n.date === todayDateStr) || nutritionLogs[0];
  const todayCalories = todayNutrition
    ? todayNutrition.meals.reduce(
        (sum, meal) => sum + meal.items.reduce((ms, item) => ms + item.calories, 0),
        0
      )
    : 0;
  const todayProtein = todayNutrition
    ? todayNutrition.meals.reduce(
        (sum, meal) => sum + meal.items.reduce((ms, item) => ms + item.proteinGrams, 0),
        0
      )
    : 0;
  const todayWater = todayNutrition ? todayNutrition.waterLiters : biohacking.hydrationLiters;

  // Achievements counts
  const unlockedBadges = badges.filter((b) => Boolean(b.unlockedAt));
  const filteredBadges = badges.filter(
    (b) => selectedBadgeFilter === 'All' || classifyBadgeCategory(b) === selectedBadgeFilter
  );

  // Preference mutator helper
  const updatePrefs = (updater: (prev: UserPreferences) => UserPreferences) => {
    playSound('click');
    const next = updater(preferences);
    HunterStorage.savePreferences(next);
    onRefresh();
  };

  const handleSaveSchedule = () => {
    if (scheduleDraft.length < 2) return;
    playSound('quest_complete');
    const updatedProfile = {
      ...profile,
      preferredTrainingDays: scheduleDraft.length,
    };
    HunterStorage.saveProfile(updatedProfile);
    const updatedProgram = generatePersonalizedProgram(updatedProfile, scheduleDraft);
    HunterStorage.saveTrainingProgram(updatedProgram);
    setScheduleModalOpen(false);
    onRefresh();
  };

  const handleSubscribe = () => {
    setMembershipProcessing(true);
    setMembershipStatusMsg(null);
    setTimeout(() => {
      const renewal = new Date();
      renewal.setDate(renewal.getDate() + (selectedPlan === 'annual' ? 365 : 30));
      const nextSub: SubscriptionState = {
        active: true,
        plan: selectedPlan,
        renewalDate: renewal.toISOString().split('T')[0],
      };
      HunterStorage.saveSubscription(nextSub);
      setSubscription(nextSub);
      setMembershipProcessing(false);
      playSound('quest_complete');
      setMembershipStatusMsg({
        type: 'success',
        text: `Ascendant ${selectedPlan === 'annual' ? 'Annual' : 'Monthly'} membership activated.`,
      });
    }, 650);
  };

  const handleRestorePurchases = () => {
    setMembershipProcessing(true);
    setMembershipStatusMsg(null);
    setTimeout(() => {
      const existing = HunterStorage.getSubscription();
      setMembershipProcessing(false);
      if (existing.active) {
        setSubscription(existing);
        playSound('quest_complete');
        setMembershipStatusMsg({
          type: 'success',
          text: `Restored active ${existing.plan} membership (renews ${existing.renewalDate}).`,
        });
      } else {
        setMembershipStatusMsg({
          type: 'error',
          text: 'No previous active membership found on this device.',
        });
      }
    }, 550);
  };

  const handleCancelSubscription = () => {
    playSound('click');
    const nextSub: SubscriptionState = { active: false, plan: 'free' };
    HunterStorage.saveSubscription(nextSub);
    setSubscription(nextSub);
    setMembershipStatusMsg({
      type: 'success',
      text: 'Membership reverted to Free tier. Your training data remains preserved.',
    });
  };

  const handleExportData = () => {
    playSound('click');
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      attributes,
      workouts,
      measurements: HunterStorage.getMeasurements(),
      program,
      preferences,
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `shadow-ascension-backup-${todayDateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportNotice('Training archive downloaded as JSON.');
    } catch {
      setExportNotice('Export prepared locally.');
    }
    setTimeout(() => setExportNotice(null), 4000);
  };

  const handleConfirmResetData = () => {
    playSound('click');
    HunterStorage.resetAllData();
    setResetConfirmOpen(false);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* 1. PLAYER CARD (§10F: Visually distinct gradient + subtle #37B7FF border) */}
      <div className="bg-deep-system-gradient border border-[#37B7FF]/45 rounded-[24px] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-[#37B7FF]/60 bg-[#0D1420] shrink-0">
              <ResilientImage
                src={SYSTEM_MEDIA.playerAvatar}
                alt={`${profile.name} Player Avatar`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <span className="system-label text-[#77DAFF]">Player Card</span>
                {subscription.active && (
                  <>
                    <span aria-hidden="true" className="text-[#4B5A6D]">·</span>
                    <span className="text-[11px] font-semibold text-[#F6B84A]">Ascendant</span>
                  </>
                )}
              </div>
              <h1 className="text-2xl font-extrabold text-[#F5F8FC] truncate">
                {profile.name}
              </h1>
              <div className="text-xs text-[#B7C3D2] font-mono tabular-nums">
                Rank {profile.currentRank} · Level {profile.level} · {profile.totalXp} Total XP
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                playSound('click');
                onOpenSubView('profile_edit');
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#151F2E]/90 border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#F5F8FC] flex items-center justify-center gap-2 shrink-0 transition-colors"
            >
              <User className="w-4 h-4 text-[#37B7FF]" />
              <span>Edit Profile</span>
            </button>

            <button
              onClick={() => {
                playSound('system_alert');
                onOpenSubView('rank_assessment');
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-xs font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
            >
              <Shield className="w-4 h-4" />
              <span>Rank Assessment</span>
            </button>
          </div>
        </div>

        {/* XP Progress */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="system-label text-[#B7C3D2]">Level {profile.level} Progression</span>
            <span className="font-mono tabular-nums text-[#F5F8FC]">
              {xpIntoLevel} / {xpPerLevel} XP
            </span>
          </div>
          <div className="h-2 w-full bg-[#070B12]/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-energy-gradient rounded-full transition-all duration-500"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>

        {/* Explained Attributes (§10F: Clear calculation basis) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {explainedAttributes.map((attr) => (
            <div
              key={attr.label}
              className="p-3.5 rounded-2xl bg-[#0D1420]/75 border border-[#29384A] space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#F5F8FC]">{attr.label}</span>
                <span className="text-sm font-extrabold font-mono tabular-nums text-[#F5F8FC]">
                  {attr.value}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#070B12] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${attr.color}`}
                  style={{ width: `${attr.value}%` }}
                />
              </div>
              <p className="text-[11px] text-[#8291A5] leading-snug">{attr.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. ACHIEVEMENTS & NUTRITION QUICK ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Achievements Showcase Card (§10G) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="system-label text-[#F6B84A]">Achievements</span>
              <h2 className="text-lg font-bold text-[#F5F8FC] mt-0.5">
                {unlockedBadges.length} of {badges.length} Unlocked
              </h2>
            </div>
            <button
              onClick={() => {
                playSound('click');
                setAchievementsModalOpen(true);
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#37B7FF] flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {badges.slice(0, 4).map((b) => {
              const unlocked = Boolean(b.unlockedAt);
              return (
                <button
                  key={b.id}
                  onClick={() => {
                    playSound('click');
                    setSelectedBadge(b);
                  }}
                  className={`p-3 rounded-xl border text-left transition-colors space-y-1 ${
                    unlocked
                      ? 'bg-[#0D1420] border-[#F6B84A]/45 hover:border-[#F6B84A]'
                      : 'bg-[#0D1420]/60 border-[#29384A] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {unlocked ? (
                      <Award className="w-4 h-4 text-[#F6B84A]" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#8291A5]" />
                    )}
                    <span className="text-[11px] font-mono tabular-nums text-[#8291A5]">
                      +{b.xpValue} XP
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#F5F8FC] truncate">
                    {b.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Nutrition & Recovery Quick Summary (§10J) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="system-label text-[#36D399]">Fuel & Recovery</span>
              <h2 className="text-lg font-bold text-[#F5F8FC] mt-0.5">Daily Targets</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playSound('click');
                  onOpenSubView('nutrition');
                }}
                className="min-h-[40px] px-3 rounded-xl bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#37B7FF]"
              >
                Nutrition
              </button>
              <button
                onClick={() => {
                  playSound('click');
                  onOpenSubView('biohacking');
                }}
                className="min-h-[40px] px-3 rounded-xl bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#B7C3D2]"
              >
                Biohacking
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 font-mono tabular-nums">
            <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
              <div className="text-[11px] text-[#8291A5] flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#F6B84A]" />
                <span>Calories</span>
              </div>
              <div className="text-sm font-bold text-[#F5F8FC] mt-1">
                {todayCalories}
              </div>
              <div className="text-[10px] text-[#8291A5]">
                / {profile.dailyCaloriesTarget} kcal
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
              <div className="text-[11px] text-[#8291A5] flex items-center gap-1">
                <Utensils className="w-3 h-3 text-[#36D399]" />
                <span>Protein</span>
              </div>
              <div className="text-sm font-bold text-[#36D399] mt-1">
                {todayProtein}g
              </div>
              <div className="text-[10px] text-[#8291A5]">
                / {profile.dailyProteinTargetGrams}g
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
              <div className="text-[11px] text-[#8291A5] flex items-center gap-1">
                <Droplets className="w-3 h-3 text-[#37B7FF]" />
                <span>Hydration</span>
              </div>
              <div className="text-sm font-bold text-[#37B7FF] mt-1">
                {todayWater}L
              </div>
              <div className="text-[10px] text-[#8291A5]">Daily intake</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. ASCENDANT MEMBERSHIP BANNER (§10K) */}
      <button
        onClick={() => {
          playSound('click');
          setMembershipStatusMsg(null);
          setMembershipModalOpen(true);
        }}
        className="w-full p-5 rounded-2xl bg-[#151F2E] border border-[#F6B84A]/40 hover:border-[#F6B84A] text-left flex items-center justify-between gap-4 transition-colors"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#F6B84A]/15 border border-[#F6B84A]/40 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5 text-[#F6B84A]" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#F5F8FC]">
              {subscription.active
                ? `Ascendant Membership (${subscription.plan === 'annual' ? 'Annual' : 'Monthly'})`
                : 'Ascendant Membership'}
            </div>
            <div className="text-xs text-[#B7C3D2] truncate">
              {subscription.active
                ? `Active · Renews ${subscription.renewalDate}`
                : 'Unlimited adaptive splits, full SS-Rank archives & analytics'}
            </div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-[#F6B84A] shrink-0" />
      </button>

      {/* 4. GROUPED SETTINGS (§10H: Account, Training, Preferences, Data & Support) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account & Training Settings */}
        <div className="space-y-6">
          {/* Group: Account */}
          <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#8291A5]">
              <Shield className="w-3.5 h-3.5 text-[#37B7FF]" />
              <span className="system-label">Account</span>
            </div>

            <div className="divide-y divide-[#29384A]">
              <button
                onClick={() => {
                  playSound('click');
                  onOpenSubView('profile_edit');
                }}
                className="w-full min-h-[50px] py-2.5 flex items-center justify-between text-left"
              >
                <div>
                  <div className="text-sm font-semibold text-[#F5F8FC]">
                    Identity & Biometrics
                  </div>
                  <div className="text-xs text-[#8291A5]">
                    {profile.name} · {profile.primaryObjective}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8291A5]" />
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  onOpenSubView('quests_badges');
                }}
                className="w-full min-h-[50px] py-2.5 flex items-center justify-between text-left"
              >
                <div>
                  <div className="text-sm font-semibold text-[#F5F8FC]">
                    Quests & Milestones
                  </div>
                  <div className="text-xs text-[#8291A5]">
                    Manage active quests and rank goals
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8291A5]" />
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  onRerunOnboarding();
                }}
                className="w-full min-h-[50px] py-2.5 flex items-center justify-between text-left"
              >
                <div>
                  <div className="text-sm font-semibold text-[#F5F8FC]">
                    Run Awakening Setup
                  </div>
                  <div className="text-xs text-[#8291A5]">
                    Revisit goals, equipment, and program setup
                  </div>
                </div>
                <RefreshCw className="w-4 h-4 text-[#37B7FF]" />
              </button>
            </div>
          </div>

          {/* Group: Training */}
          <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#8291A5]">
              <Sliders className="w-3.5 h-3.5 text-[#37B7FF]" />
              <span className="system-label">Training</span>
            </div>

            {/* Weight Units */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#F5F8FC]">Weight Units</div>
                <div className="text-xs text-[#8291A5]">Applies to lifts and bodyweight</div>
              </div>
              <div className="flex items-center p-1 rounded-xl bg-[#0D1420] border border-[#29384A]">
                {(['lbs', 'kg'] as const).map((unitOpt) => (
                  <button
                    key={unitOpt}
                    onClick={() =>
                      updatePrefs((p) => ({ ...p, weightUnit: unitOpt }))
                    }
                    className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold uppercase transition-colors ${
                      preferences.weightUnit === unitOpt
                        ? 'bg-[#1688E8] text-[#F5F8FC]'
                        : 'text-[#8291A5] hover:text-[#F5F8FC]'
                    }`}
                  >
                    {unitOpt}
                  </button>
                ))}
              </div>
            </div>

            {/* Auto-Start Rest Timer */}
            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#29384A]">
              <div>
                <div className="text-sm font-semibold text-[#F5F8FC]">Auto-Start Rest Timer</div>
                <div className="text-xs text-[#8291A5]">Launch timer automatically after a set</div>
              </div>
              <button
                onClick={() =>
                  updatePrefs((p) => ({
                    ...p,
                    autoStartRestTimer: !p.autoStartRestTimer,
                  }))
                }
                aria-pressed={preferences.autoStartRestTimer}
                className={`w-12 h-7 rounded-full transition-colors p-1 flex items-center ${
                  preferences.autoStartRestTimer ? 'bg-[#1688E8] justify-end' : 'bg-[#0D1420] border border-[#29384A] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-[#F5F8FC] block" />
              </button>
            </div>

            {/* Default Rest Timer Duration */}
            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#29384A]">
              <div>
                <div className="text-sm font-semibold text-[#F5F8FC]">Default Rest Timer</div>
                <div className="text-xs text-[#8291A5]">Baseline recovery between sets</div>
              </div>
              <div className="flex items-center gap-1.5">
                {[60, 90, 120].map((sec) => (
                  <button
                    key={sec}
                    onClick={() =>
                      updatePrefs((p) => ({ ...p, defaultRestSeconds: sec }))
                    }
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-mono tabular-nums font-semibold transition-colors ${
                      preferences.defaultRestSeconds === sec
                        ? 'bg-[#1688E8] text-[#F5F8FC]'
                        : 'bg-[#0D1420] border border-[#29384A] text-[#B7C3D2]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            {/* Edit Training Days Schedule */}
            <button
              onClick={() => {
                playSound('click');
                setScheduleDraft(program.trainingDays);
                setScheduleModalOpen(true);
              }}
              className="w-full pt-3 border-t border-[#29384A] flex items-center justify-between text-left"
            >
              <div>
                <div className="text-sm font-semibold text-[#F5F8FC]">Weekly Training Days</div>
                <div className="text-xs text-[#8291A5]">
                  {program.trainingDays.join(' · ')} ({program.trainingDays.length} days/wk)
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8291A5]" />
            </button>
          </div>
        </div>

        {/* Preferences & Data / Support */}
        <div className="space-y-6">
          {/* Group: Preferences & Notifications */}
          <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#8291A5]">
              <Settings className="w-3.5 h-3.5 text-[#37B7FF]" />
              <span className="system-label">Preferences</span>
            </div>

            {[
              {
                key: 'soundEnabled' as const,
                label: 'Sound Effects',
                desc: 'System chimes on set completion & rewards',
                value: preferences.soundEnabled,
              },
              {
                key: 'hapticsEnabled' as const,
                label: 'Haptic Feedback',
                desc: 'Tactile pulses during workout tracking',
                value: preferences.hapticsEnabled,
              },
              {
                key: 'reducedMotion' as const,
                label: 'Reduced Motion',
                desc: 'Minimize animations across screens',
                value: preferences.reducedMotion,
              },
            ].map((item, idx) => (
              <div
                key={item.key}
                className={`flex items-center justify-between gap-4 ${
                  idx > 0 ? 'pt-3 border-t border-[#29384A]' : ''
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-[#F5F8FC]">{item.label}</div>
                  <div className="text-xs text-[#8291A5]">{item.desc}</div>
                </div>
                <button
                  onClick={() =>
                    updatePrefs((p) => ({ ...p, [item.key]: !p[item.key] }))
                  }
                  aria-pressed={item.value}
                  className={`w-12 h-7 rounded-full transition-colors p-1 flex items-center ${
                    item.value ? 'bg-[#1688E8] justify-end' : 'bg-[#0D1420] border border-[#29384A] justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-[#F5F8FC] block" />
                </button>
              </div>
            ))}

            {/* Notifications Sub-section (§10I) */}
            <div className="pt-3 border-t border-[#29384A] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#B7C3D2]">
                  <Bell className="w-3.5 h-3.5 text-[#37B7FF]" />
                  <span>Reminders & Alerts</span>
                </div>
                <input
                  type="time"
                  value={preferences.notifications.reminderTime}
                  onChange={(e) =>
                    updatePrefs((p) => ({
                      ...p,
                      notifications: {
                        ...p.notifications,
                        reminderTime: e.target.value,
                      },
                    }))
                  }
                  className="h-9 px-2.5 rounded-lg bg-[#0D1420] border border-[#29384A] text-xs font-mono text-[#F5F8FC]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: 'workoutReminders' as const, label: 'Workouts' },
                  { key: 'achievementAlerts' as const, label: 'Achievements' },
                  { key: 'restDayReminders' as const, label: 'Rest Days' },
                  { key: 'streakReminders' as const, label: 'Consistency' },
                ].map((n) => {
                  const active = preferences.notifications[n.key];
                  return (
                    <button
                      key={n.key}
                      onClick={() =>
                        updatePrefs((p) => ({
                          ...p,
                          notifications: {
                            ...p.notifications,
                            [n.key]: !p.notifications[n.key],
                          },
                        }))
                      }
                      className={`min-h-[40px] px-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors ${
                        active
                          ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                          : 'bg-[#0D1420] border-[#29384A] text-[#8291A5]'
                      }`}
                    >
                      <span>{n.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#37B7FF]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Group: Data & Support */}
          <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-3">
            <span className="system-label text-[#8291A5] block">Data & Support</span>

            <div className="divide-y divide-[#29384A]">
              <button
                onClick={handleExportData}
                className="w-full min-h-[48px] py-2 flex items-center justify-between text-left"
              >
                <div>
                  <div className="text-sm font-semibold text-[#F5F8FC]">Export Training Archive</div>
                  <div className="text-xs text-[#8291A5]">Download workouts, stats & program (JSON)</div>
                </div>
                <Download className="w-4 h-4 text-[#37B7FF]" />
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  setFaqOpen(true);
                }}
                className="w-full min-h-[48px] py-2 flex items-center justify-between text-left"
              >
                <div>
                  <div className="text-sm font-semibold text-[#F5F8FC]">System Guide & FAQ</div>
                  <div className="text-xs text-[#8291A5]">How Ranks, XP & Real Metrics work</div>
                </div>
                <HelpCircle className="w-4 h-4 text-[#B7C3D2]" />
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  setResetConfirmOpen(true);
                }}
                className="w-full min-h-[48px] py-2 flex items-center justify-between text-left"
              >
                <div>
                  <div className="text-sm font-semibold text-[#FF5C6C]">Reset Local Data</div>
                  <div className="text-xs text-[#8291A5]">Restore defaults and clear history</div>
                </div>
                <Trash2 className="w-4 h-4 text-[#FF5C6C]" />
              </button>
            </div>

            {exportNotice && (
              <div className="p-3 rounded-xl bg-[#36D399]/15 border border-[#36D399]/40 text-xs text-[#36D399] font-medium">
                {exportNotice}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievements Showcase Modal (§10G) */}
      {achievementsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/85 backdrop-blur-sm"
            onClick={() => setAchievementsModalOpen(false)}
          />
          <div className="relative w-full max-w-2xl bg-[#202C3D] border-t sm:border border-[#29384A] rounded-t-3xl sm:rounded-3xl p-6 space-y-5 z-10 max-h-[90vh] flex flex-col animate-sheet-up">
            <div className="flex items-center justify-between shrink-0">
              <div>
                <span className="system-label text-[#F6B84A]">Player Achievements</span>
                <h3 className="text-xl font-bold text-[#F5F8FC] mt-0.5">
                  {unlockedBadges.length} of {badges.length} Unlocked
                </h3>
              </div>
              <button
                onClick={() => setAchievementsModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#8291A5] hover:text-[#F5F8FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0">
              {ACHIEVEMENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    playSound('click');
                    setSelectedBadgeFilter(cat);
                  }}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedBadgeFilter === cat
                      ? 'bg-[#1688E8] text-[#F5F8FC]'
                      : 'bg-[#151F2E] border border-[#29384A] text-[#B7C3D2]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Achievement Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
              {filteredBadges.map((b) => {
                const unlocked = Boolean(b.unlockedAt);
                const category = classifyBadgeCategory(b);
                return (
                  <button
                    key={b.id}
                    onClick={() => {
                      playSound('click');
                      setSelectedBadge(b);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-colors space-y-2 ${
                      unlocked
                        ? 'bg-[#151F2E] border-[#F6B84A]/50'
                        : 'bg-[#151F2E]/70 border-[#29384A]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#8291A5]">{category}</span>
                      <span className="font-mono tabular-nums text-[#F6B84A]">
                        +{b.xpValue} XP
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {unlocked ? (
                        <CheckCircle2 className="w-5 h-5 text-[#36D399] shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-[#8291A5] shrink-0" />
                      )}
                      <div className="font-semibold text-sm text-[#F5F8FC]">
                        {b.title}
                      </div>
                    </div>
                    <p className="text-xs text-[#B7C3D2] line-clamp-2">{b.description}</p>
                    <div className="text-[11px] font-mono text-[#8291A5]">
                      {unlocked ? `Unlocked ${b.unlockedAt}` : 'In Progress'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Individual Achievement Detail Sheet */}
      {selectedBadge && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => setSelectedBadge(null)}
          />
          <div className="relative w-full max-w-sm bg-[#202C3D] border border-[#29384A] rounded-3xl p-6 space-y-4 z-10 animate-sheet-up">
            <div className="flex items-center justify-between">
              <span className="system-label text-[#F6B84A]">
                {selectedBadge.rarity.toUpperCase()} ACHIEVEMENT
              </span>
              <button
                onClick={() => setSelectedBadge(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#8291A5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-[#F5F8FC]">{selectedBadge.title}</h3>
              <p className="text-sm text-[#B7C3D2]">{selectedBadge.description}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#151F2E] border border-[#29384A] flex justify-between text-xs font-mono tabular-nums">
              <span className="text-[#8291A5]">
                {selectedBadge.unlockedAt ? `Unlocked ${selectedBadge.unlockedAt}` : 'Locked · Complete milestone'}
              </span>
              <span className="text-[#F6B84A] font-semibold">+{selectedBadge.xpValue} XP</span>
            </div>
          </div>
        </div>
      )}

      {/* Ascendant Membership Modal (§10K) */}
      {membershipModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/85 backdrop-blur-sm"
            onClick={() => setMembershipModalOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-[#202C3D] border-t sm:border border-[#29384A] rounded-t-3xl sm:rounded-3xl p-6 space-y-5 z-10 max-h-[90vh] overflow-y-auto animate-sheet-up">
            <div className="flex items-start justify-between">
              <div>
                <span className="system-label text-[#F6B84A]">Ascendant Membership</span>
                <h3 className="text-2xl font-extrabold text-[#F5F8FC] mt-0.5">
                  Unlock Full Potential
                </h3>
              </div>
              <button
                onClick={() => setMembershipModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#8291A5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-[#B7C3D2]">
              {[
                'Unlimited adaptive training splits & custom workouts',
                'Full SS-Rank calisthenics skill & mobility progressions',
                'Deep transformation reports & body measurement analytics',
                'AI System Coach briefings tailored to your recovery',
              ].map((benefit) => (
                <div key={benefit} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#36D399] shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>

            {/* Pricing Plan Comparison */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedPlan('monthly')}
                className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                  selectedPlan === 'monthly'
                    ? 'bg-[#203B55] border-[#37B7FF]'
                    : 'bg-[#151F2E] border-[#29384A]'
                }`}
              >
                <div className="text-xs font-semibold text-[#B7C3D2]">Monthly</div>
                <div className="text-xl font-extrabold text-[#F5F8FC] font-mono tabular-nums">
                  $9.99<span className="text-xs font-normal text-[#8291A5]">/mo</span>
                </div>
                <div className="text-[11px] text-[#8291A5]">Cancel anytime</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPlan('annual')}
                className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                  selectedPlan === 'annual'
                    ? 'bg-[#203B55] border-[#37B7FF]'
                    : 'bg-[#151F2E] border-[#29384A]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#36D399]">Annual</span>
                  <span className="text-[10px] font-bold text-[#F6B84A]">Save 33%</span>
                </div>
                <div className="text-xl font-extrabold text-[#F5F8FC] font-mono tabular-nums">
                  $79.99<span className="text-xs font-normal text-[#8291A5]">/yr</span>
                </div>
                <div className="text-[11px] text-[#8291A5]">$6.67 / month</div>
              </button>
            </div>

            {membershipStatusMsg && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-medium ${
                  membershipStatusMsg.type === 'success'
                    ? 'bg-[#36D399]/15 border-[#36D399]/50 text-[#36D399]'
                    : 'bg-[#FF5C6C]/15 border-[#FF5C6C]/50 text-[#FF5C6C]'
                }`}
              >
                {membershipStatusMsg.text}
              </div>
            )}

            <div className="space-y-2.5">
              {!subscription.active ? (
                <button
                  onClick={handleSubscribe}
                  disabled={membershipProcessing}
                  className="w-full min-h-[52px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {membershipProcessing
                    ? 'Activating Membership...'
                    : `Activate ${selectedPlan === 'annual' ? 'Annual' : 'Monthly'} Plan`}
                </button>
              ) : (
                <button
                  onClick={handleCancelSubscription}
                  className="w-full min-h-[48px] rounded-xl bg-[#151F2E] border border-[#29384A] text-sm font-semibold text-[#B7C3D2] hover:text-[#FF5C6C]"
                >
                  Revert to Free Tier
                </button>
              )}

              <button
                onClick={handleRestorePurchases}
                disabled={membershipProcessing}
                className="w-full min-h-[44px] rounded-xl text-xs font-medium text-[#8291A5] hover:text-[#F5F8FC]"
              >
                Restore Purchases
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Schedule Days Modal */}
      {scheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => setScheduleModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-[#202C3D] border border-[#29384A] rounded-3xl p-6 space-y-5 z-10 animate-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#F5F8FC]">Edit Training Schedule</h3>
              <button
                onClick={() => setScheduleModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#8291A5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#B7C3D2]">
              Select 2 to 6 active training days per week. Unselected days become recovery days.
            </p>

            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAYS.map((day) => {
                const selected = scheduleDraft.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      if (selected) {
                        if (scheduleDraft.length <= 2) return;
                        setScheduleDraft(scheduleDraft.filter((d) => d !== day));
                      } else {
                        if (scheduleDraft.length >= 6) return;
                        setScheduleDraft(
                          WEEKDAYS.filter((w) => w === day || scheduleDraft.includes(w))
                        );
                      }
                    }}
                    className={`min-h-[54px] rounded-xl border text-xs font-bold transition-colors ${
                      selected
                        ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                        : 'bg-[#151F2E] border-[#29384A] text-[#8291A5]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleSaveSchedule}
              className="w-full min-h-[48px] rounded-xl bg-[#1688E8] text-sm font-semibold text-[#F5F8FC]"
            >
              Save Weekly Schedule ({scheduleDraft.length} days)
            </button>
          </div>
        </div>
      )}

      {/* System Guide & FAQ Modal */}
      {faqOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => setFaqOpen(false)}
          />
          <div className="relative w-full max-w-md bg-[#202C3D] border border-[#29384A] rounded-3xl p-6 space-y-4 z-10 animate-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#F5F8FC]">How the System Works</h3>
              <button
                onClick={() => setFaqOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#8291A5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#B7C3D2] leading-relaxed">
              <div>
                <strong className="text-[#F5F8FC] block">Physical vs Game Metrics</strong>
                Your bodyweight, reps, weights, and consistency are tracked independently from your Level, XP, and Hunter Rank so real progress stays crystal clear.
              </div>
              <div>
                <strong className="text-[#F5F8FC] block">Non-Punitive Progression</strong>
                Rest days and missed sessions never strip XP or penalize your Rank. Your progression remains intact whenever you return.
              </div>
              <div>
                <strong className="text-[#F5F8FC] block">Offline Workout Persistence</strong>
                Every completed set is saved immediately on-device so you never lose a session if connectivity drops.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reset Data Confirmation Modal */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => setResetConfirmOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-[#202C3D] border border-[#29384A] rounded-3xl p-6 space-y-4 z-10 animate-sheet-up">
            <div className="flex items-center gap-2 text-[#FF5C6C]">
              <RotateCcw className="w-5 h-5" />
              <h3 className="text-lg font-bold text-[#F5F8FC]">Reset All Data?</h3>
            </div>
            <p className="text-sm text-[#B7C3D2]">
              This restores default baseline profile data and clears locally saved workouts, measurements, and custom splits.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setResetConfirmOpen(false)}
                className="min-h-[44px] rounded-xl bg-[#151F2E] border border-[#29384A] text-sm font-medium text-[#B7C3D2]"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResetData}
                className="min-h-[44px] rounded-xl bg-[#FF5C6C] text-sm font-semibold text-[#F5F8FC]"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
