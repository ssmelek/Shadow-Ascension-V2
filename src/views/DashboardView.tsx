import React, { useState } from 'react';
import {
  ActiveWorkoutDraft,
  CompetencyMilestone,
  HunterAttributes,
  HunterProfile,
  ProgramDay,
  Quest,
  TrainingProgram,
  WorkoutSession,
} from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { getTodayWeekdayKey, WEEKDAYS } from '../services/programGenerator';
import { SYSTEM_MEDIA } from '../utils/mediaAssets';
import { ResilientImage } from '../components/ResilientImage';
import { DailySystemNotificationModal } from '../components/DailySystemNotificationModal';
import { playSound } from '../utils/soundEffects';
import {
  Play,
  CheckCircle2,
  ChevronRight,
  Calendar,
  TrendingUp,
  Dumbbell,
  Sparkles,
  Moon,
  Bell,
  Shield,
  X,
} from 'lucide-react';

interface DashboardViewProps {
  profile: HunterProfile;
  attributes: HunterAttributes;
  quests: Quest[];
  competencies: CompetencyMilestone[];
  program: TrainingProgram;
  workouts: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  onStartDayWorkout: (day: ProgramDay) => void;
  onViewDayDetail: (day: ProgramDay) => void;
  onResumeWorkout: () => void;
  onNavigateTab: (tab: 'home' | 'train' | 'progress' | 'profile') => void;
  onOpenSubView: (subView: string) => void;
  onRefresh: () => void;
}

const RANK_INFO: Record<string, { title: string; summary: string }> = {
  E: { title: 'Awakening', summary: 'Building baseline consistency and joint resilience.' },
  D: { title: 'Initiate', summary: 'Developing structured strength and work capacity.' },
  C: { title: 'Adept', summary: 'Demonstrated foundational strength and control.' },
  B: { title: 'Elite', summary: 'Advanced physical capacity and disciplined recovery.' },
  A: { title: 'Master', summary: 'High-level strength, skill, and endurance mastery.' },
  S: { title: 'Monarch', summary: 'Exceptional mastery across training disciplines.' },
  SS: { title: 'Ascendant', summary: 'Complete multidimensional mastery.' },
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  attributes,
  quests,
  competencies,
  program,
  workouts,
  activeDraft,
  onStartDayWorkout,
  onViewDayDetail,
  onResumeWorkout,
  onNavigateTab,
  onOpenSubView,
  onRefresh,
}) => {
  const [systemModalOpen, setSystemModalOpen] = useState(false);
  const [rankInfoOpen, setRankInfoOpen] = useState(false);

  const todayKey = getTodayWeekdayKey();
  const todayProgramDay =
    program.days.find((d) => d.day === todayKey) || program.days[0];
  const todayDateStr = new Date().toISOString().split('T')[0];

  const completedToday = workouts.some((w) => w.date === todayDateStr);

  // Compute weekly completion count (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const sevenDaysStr = sevenDaysAgo.toISOString().split('T')[0];
  const workoutsThisWeek = workouts.filter((w) => w.date >= sevenDaysStr).length;
  const weeklyGoal = Math.max(1, program.trainingDays?.length || profile.preferredTrainingDays || 4);

  // Compute real streak / active days count
  const uniqueActiveDays = new Set(workouts.map((w) => w.date)).size;

  // XP & Level math
  const xpPerLevel = 250;
  const xpIntoLevel = profile.totalXp % xpPerLevel;
  const xpProgressPct = Math.min(100, Math.round((xpIntoLevel / xpPerLevel) * 100));

  // Rank competency progress
  const rankOrder = ['E', 'D', 'C', 'B', 'A', 'S', 'SS'];
  const currIdx = rankOrder.indexOf(profile.currentRank);
  const nextRank = rankOrder[Math.min(currIdx + 1, rankOrder.length - 1)];
  const nextMilestones = competencies.filter((c) => c.targetRank === nextRank);
  const verifiedMilestones = nextMilestones.filter((c) => c.verified).length;
  const rankMeta = RANK_INFO[profile.currentRank] || RANK_INFO.E;

  // Next scheduled training day
  const todayIdx = WEEKDAYS.indexOf(todayKey);
  const orderedUpcoming = [
    ...program.days.slice(todayIdx + 1),
    ...program.days.slice(0, todayIdx + 1),
  ];
  const nextTrainingDay = orderedUpcoming.find((d) => !d.isRestDay) || program.days[0];

  const handleAcceptDailyQuests = (newQuests: Quest[]) => {
    const existingIds = new Set(quests.map((q) => q.id));
    const uniqueNew = newQuests.filter((q) => !existingIds.has(q.id));
    HunterStorage.saveQuests([...uniqueNew, ...quests]);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-in">
      {/* Header Row: Greeting + Player Avatar */}
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#8291A5]">
            {getGreeting()}, {profile.name}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC] truncate">
            {activeDraft
              ? 'Continue your mission'
              : completedToday
              ? 'Quest complete'
              : 'Ready to level up?'}
          </h1>
        </div>

        <button
          onClick={() => {
            playSound('click');
            onNavigateTab('profile');
          }}
          className="w-12 h-12 rounded-2xl overflow-hidden border border-[#29384A] hover:border-[#37B7FF] transition-colors shrink-0"
          aria-label="Open Player Profile"
        >
          <ResilientImage
            src={SYSTEM_MEDIA.playerAvatar}
            alt={`${profile.name} avatar`}
            className="w-full h-full object-cover"
          />
        </button>
      </div>

      {/* Main Responsive Grid (Single Column Mobile, 2-Column Balanced Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Primary Focus Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Player Status Card (Deep System Gradient) */}
          <div className="bg-deep-system-gradient border border-[#29384A] rounded-[20px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <button
                onClick={() => {
                  playSound('click');
                  onNavigateTab('profile');
                }}
                className="text-left space-y-0.5 group"
              >
                <span className="system-label text-[#77DAFF]">Player Rank</span>
                <div className="text-2xl font-extrabold text-[#F5F8FC] group-hover:text-[#37B7FF] transition-colors flex items-baseline gap-2.5">
                  <span>Rank {profile.currentRank}</span>
                  <span className="text-sm font-medium text-[#B7C3D2]">
                    Level {profile.level}
                  </span>
                </div>
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  setRankInfoOpen(true);
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#151F2E]/90 border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#B7C3D2] hover:text-[#F5F8FC] transition-colors flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5 text-[#37B7FF]" />
                <span>{rankMeta.title}</span>
              </button>
            </div>

            {/* Compact 8px XP Bar (§9.4) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="system-label text-[#B7C3D2]">Level Progress</span>
                <span className="font-mono tabular-nums text-[#F5F8FC] font-medium">
                  {xpIntoLevel} / {xpPerLevel} XP
                </span>
              </div>
              <div className="h-2 w-full bg-[#070B12]/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-energy-gradient rounded-full transition-all duration-500"
                  style={{ width: `${xpProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* 2. Dominant Card: Daily Quest (§9.3 & §10 B4 6 States) */}
          {activeDraft ? (
            /* State 3: Workout In Progress */
            <div className="bg-[#151F2E] border border-[#37B7FF] rounded-[20px] p-6 space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="system-label text-[#37B7FF]">Quest In Progress</span>
                <span className="font-mono tabular-nums text-[#B7C3D2]">
                  {activeDraft.exercises.reduce(
                    (a, ex) => a + ex.sets.filter((s) => s.completed).length,
                    0
                  )}{' '}
                  sets completed
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-[#F5F8FC]">{activeDraft.title}</h2>
                <p className="text-sm text-[#B7C3D2]">
                  {activeDraft.muscleGroups}
                </p>
                <p className="text-xs text-[#8291A5]">
                  Current exercise: {activeDraft.exercises[activeDraft.currentExerciseIndex]?.exercise.name}
                </p>
              </div>

              <button
                onClick={() => {
                  playSound('system_alert');
                  onResumeWorkout();
                }}
                className="w-full min-h-[54px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] font-semibold text-base transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                <span>Resume Workout</span>
              </button>
            </div>
          ) : completedToday ? (
            /* State 4: Quest Completed */
            <div className="bg-[#151F2E] border border-[#36D399]/50 rounded-[20px] p-6 space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="system-label text-[#36D399]">Daily Quest Completed</span>
                <CheckCircle2 className="w-5 h-5 text-[#36D399]" />
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-[#F5F8FC]">
                  {todayProgramDay.title}
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Quest complete. Progress earned. Next session: {nextTrainingDay.day} · {nextTrainingDay.title}.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    playSound('click');
                    onStartDayWorkout(todayProgramDay);
                  }}
                  className="min-h-[48px] rounded-[14px] bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-sm font-semibold text-[#F5F8FC] transition-colors"
                >
                  Train Again
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    onNavigateTab('progress');
                  }}
                  className="min-h-[48px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-sm font-semibold text-[#F5F8FC] hover:text-[#070B12] transition-colors"
                >
                  View Progress
                </button>
              </div>
            </div>
          ) : todayProgramDay.isRestDay ? (
            /* State 5: Rest Day */
            <div className="bg-[#151F2E] border border-[#29384A] rounded-[20px] p-6 space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="system-label text-[#B69CFF]">Recovery Day</span>
                <Moon className="w-4 h-4 text-[#B69CFF]" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold text-[#F5F8FC]">
                  Active Recovery & Mobility
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Recovery is part of your progression. Complete light mobility today or prepare for {nextTrainingDay.day}&apos;s {nextTrainingDay.title}.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#8291A5] font-mono tabular-nums">
                <span>{todayProgramDay.estimatedMinutes} min</span>
                <span aria-hidden="true">·</span>
                <span>+{todayProgramDay.xpReward} XP</span>
              </div>

              <button
                onClick={() => {
                  playSound('click');
                  onStartDayWorkout(todayProgramDay);
                }}
                className="w-full min-h-[52px] rounded-[14px] bg-[#1C2B3D] border border-[#29384A] hover:border-[#B69CFF] text-[#F5F8FC] font-semibold text-base transition-all active:scale-[0.98]"
              >
                Start Light Recovery Session
              </button>
            </div>
          ) : (
            /* State 2: Quest Available (Primary Hero Action Card) */
            <div
              onClick={() => {
                playSound('click');
                onViewDayDetail(todayProgramDay);
              }}
              className="bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF]/60 rounded-[20px] p-6 space-y-5 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="system-label text-[#37B7FF]">Daily Quest</span>
                <span className="font-mono tabular-nums text-[#B7C3D2] font-semibold">
                  {todayProgramDay.estimatedMinutes} MIN
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold text-[#F5F8FC]">
                  {todayProgramDay.title}
                </h2>
                <p className="text-sm text-[#B7C3D2]">{todayProgramDay.muscleGroups}</p>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#8291A5] font-mono tabular-nums">
                <span>{todayProgramDay.exercises.length} exercises</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#37B7FF] font-semibold">+{todayProgramDay.xpReward} XP</span>
              </div>

              <div className="space-y-1.5">
                <div className="h-1.5 w-full bg-[#0D1420] rounded-full overflow-hidden">
                  <div className="h-full w-0 bg-energy-gradient rounded-full" />
                </div>
                <div className="text-xs text-[#8291A5] font-mono tabular-nums">
                  0 of {todayProgramDay.exercises.length} exercises completed
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('system_alert');
                  onStartDayWorkout(todayProgramDay);
                }}
                className="w-full min-h-[54px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] font-semibold text-base transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>Start Quest</span>
              </button>
            </div>
          )}
        </div>

        {/* Right / Supporting Metrics & Schedule Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* 3. Weekly Progress & Consistency (2-Column Grid) */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                playSound('click');
                onNavigateTab('progress');
              }}
              className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF]/50 text-left transition-colors space-y-2"
            >
              <span className="system-label text-[#8291A5]">This Week</span>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#F5F8FC] font-mono tabular-nums">
                {workoutsThisWeek} / {weeklyGoal}
              </div>
              <div className="text-xs text-[#B7C3D2]">Workouts complete</div>
            </button>

            <button
              onClick={() => {
                playSound('click');
                onNavigateTab('progress');
              }}
              className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF]/50 text-left transition-colors space-y-2"
            >
              <span className="system-label text-[#8291A5]">Consistency</span>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#36D399] font-mono tabular-nums">
                {uniqueActiveDays} {uniqueActiveDays === 1 ? 'DAY' : 'DAYS'}
              </div>
              <div className="text-xs text-[#B7C3D2]">Active training days</div>
            </button>
          </div>

          {/* 4. Weekly Schedule Strip */}
          <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#F5F8FC]">Weekly Schedule</h3>
                <p className="text-xs text-[#8291A5]">
                  Next workout · {nextTrainingDay.day} ({nextTrainingDay.title})
                </p>
              </div>
              <button
                onClick={() => {
                  playSound('click');
                  onNavigateTab('train');
                }}
                className="text-xs font-semibold text-[#37B7FF] hover:text-[#77DAFF] flex items-center gap-0.5"
              >
                <span>Program</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {program.days.map((d) => {
                const isToday = d.day === todayKey;
                return (
                  <button
                    key={d.day}
                    onClick={() => {
                      playSound('click');
                      onViewDayDetail(d);
                    }}
                    className={`min-h-[52px] rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-colors ${
                      isToday
                        ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                        : d.isRestDay
                        ? 'bg-[#0D1420] border-[#29384A] text-[#8291A5]'
                        : 'bg-[#0D1420] border-[#29384A] text-[#B7C3D2] hover:border-[#37B7FF]/40'
                    }`}
                  >
                    <span className="text-[11px] font-bold">{d.day}</span>
                    <span className="text-[10px]">
                      {d.isRestDay ? 'Rest' : isToday ? 'Today' : 'Train'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                playSound('click');
                onNavigateTab('train');
              }}
              className="min-h-[56px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-2 transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-[#F5F8FC]">View Program</div>
                <div className="text-xs text-[#8291A5]">{program.trainingDays.length} days / wk</div>
              </div>
              <Dumbbell className="w-4 h-4 text-[#37B7FF] shrink-0" />
            </button>

            <button
              onClick={() => {
                playSound('click');
                onNavigateTab('progress');
              }}
              className="min-h-[56px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-2 transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-[#F5F8FC]">Log Progress</div>
                <div className="text-xs text-[#8291A5]">Stats & body</div>
              </div>
              <TrendingUp className="w-4 h-4 text-[#36D399] shrink-0" />
            </button>

            <button
              onClick={() => {
                playSound('system_alert');
                setSystemModalOpen(true);
              }}
              className="min-h-[56px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-2 transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-[#F5F8FC]">Daily Briefing</div>
                <div className="text-xs text-[#8291A5]">View objectives</div>
              </div>
              <Bell className="w-4 h-4 text-[#55B9FF] shrink-0" />
            </button>

            <button
              onClick={() => {
                playSound('click');
                onOpenSubView('rank_assessment');
              }}
              className="min-h-[56px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-2 transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-[#F5F8FC]">Rank Trials</div>
                <div className="text-xs text-[#8291A5] font-mono tabular-nums">
                  {verifiedMilestones}/{nextMilestones.length || 1} verified
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-[#F6B84A] shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Rank Explanation Sheet */}
      {rankInfoOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => setRankInfoOpen(false)}
          />
          <div className="relative w-full max-w-md bg-[#202C3D] border border-[#29384A] rounded-3xl p-6 space-y-4 z-10 animate-sheet-up">
            <div className="flex items-center justify-between">
              <span className="system-label text-[#37B7FF]">Rank Progression</span>
              <button
                onClick={() => setRankInfoOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#8291A5] hover:text-[#F5F8FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-[#F5F8FC]">
                Rank {profile.currentRank} · {rankMeta.title}
              </h3>
              <p className="text-sm text-[#B7C3D2]">{rankMeta.summary}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2 text-xs">
              <div className="flex justify-between text-[#B7C3D2]">
                <span>Next Rank Target</span>
                <span className="font-semibold text-[#F5F8FC]">Rank {nextRank}</span>
              </div>
              <div className="flex justify-between text-[#B7C3D2]">
                <span>Competencies Verified</span>
                <span className="font-mono tabular-nums text-[#36D399] font-semibold">
                  {verifiedMilestones} / {nextMilestones.length}
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                setRankInfoOpen(false);
                onOpenSubView('rank_assessment');
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-sm font-semibold transition-colors"
            >
              Open Rank Assessment
            </button>
          </div>
        </div>
      )}

      {/* Daily Briefing Modal (Opens only on user click, never on initial arrival) */}
      <DailySystemNotificationModal
        isOpen={systemModalOpen}
        onClose={() => setSystemModalOpen(false)}
        profile={profile}
        attributes={attributes}
        competencies={competencies}
        onAcceptQuests={handleAcceptDailyQuests}
      />
    </div>
  );
};
