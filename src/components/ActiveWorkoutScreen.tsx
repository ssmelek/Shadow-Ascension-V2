import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  ActiveWorkoutDraft,
  HunterProfile,
  ProgramExercise,
  WorkoutSession,
} from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import {
  convertWeightValue,
  toLbsFromDisplay,
  triggerHaptic,
} from '../services/programGenerator';
import { getExerciseMedia, SYSTEM_MEDIA } from '../utils/mediaAssets';
import { ResilientImage } from './ResilientImage';
import { playSound } from '../utils/soundEffects';
import {
  X,
  MoreVertical,
  Check,
  Plus,
  Minus,
  Trash2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SkipForward,
  RotateCcw,
  Award,
  CheckCircle2,
  Maximize2,
  Minimize2,
  BookOpen,
} from 'lucide-react';

interface ActiveWorkoutScreenProps {
  draft: ActiveWorkoutDraft;
  profile: HunterProfile;
  onSaveDraft: (draft: ActiveWorkoutDraft) => void;
  onExitPause: () => void;
  onComplete: () => void;
}

export const ActiveWorkoutScreen: React.FC<ActiveWorkoutScreenProps> = ({
  draft: initialDraft,
  profile,
  onSaveDraft,
  onExitPause,
  onComplete,
}) => {
  const [prefs, setPrefs] = useState(HunterStorage.getPreferences());
  const [draft, setDraft] = useState<ActiveWorkoutDraft>(initialDraft);

  // Elapsed workout timer
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(initialDraft.elapsedSeconds || 0);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [compactMedia, setCompactMedia] = useState<boolean>(false);

  // Rest timer state
  const [restActive, setRestActive] = useState<boolean>(false);
  const [restSeconds, setRestSeconds] = useState<number>(prefs.defaultRestSeconds || 90);
  const [restPaused, setRestPaused] = useState<boolean>(false);

  // Modals / Sheets
  const [pauseSheetOpen, setPauseSheetOpen] = useState<boolean>(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState<boolean>(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState<boolean>(false);

  // Completion Reward State
  const [completionData, setCompletionData] = useState<{
    xpEarned: number;
    durationMinutes: number;
    completedSets: number;
    totalExercises: number;
    totalVolumeLbs: number;
    leveledUp: boolean;
    newLevel: number;
  } | null>(null);
  const [displayedXp, setDisplayedXp] = useState<number>(0);

  const unit = prefs.weightUnit;
  const activeExIdx = Math.min(draft.currentExerciseIndex, draft.exercises.length - 1);
  const activeExState = draft.exercises[activeExIdx];
  const activeSetIdx = activeExState.sets.findIndex((s) => !s.completed);
  const effectiveSetIdx = activeSetIdx >= 0 ? activeSetIdx : activeExState.sets.length - 1;
  const currentSet = activeExState.sets[effectiveSetIdx];

  const [inputWeightDisplay, setInputWeightDisplay] = useState<number>(() =>
    convertWeightValue(currentSet?.weightLbs || 0, unit)
  );
  const [inputReps, setInputReps] = useState<number>(() => currentSet?.reps || 10);

  const completedRef = useRef(false);

  // Sync stepper inputs when changing exercise or active set
  useEffect(() => {
    const s = activeExState.sets[effectiveSetIdx];
    if (s) {
      setInputWeightDisplay(convertWeightValue(s.weightLbs, unit));
      setInputReps(s.reps);
    }
  }, [activeExIdx, effectiveSetIdx, unit]);

  // Persist draft immediately on any update
  useEffect(() => {
    if (!completionData) {
      onSaveDraft({ ...draft, elapsedSeconds });
    }
  }, [draft]);

  // Workout elapsed clock
  useEffect(() => {
    if (completionData || pauseSheetOpen) return;
    const t = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [completionData, pauseSheetOpen]);

  // Rest countdown timer
  useEffect(() => {
    if (!restActive || restPaused) return;
    const t = setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setRestActive(false);
          playSound('system_alert');
          triggerHaptic([30, 50, 30], prefs.hapticsEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [restActive, restPaused, prefs.hapticsEnabled]);

  // XP counter animation on completion screen
  useEffect(() => {
    if (!completionData) return;
    let frame = 0;
    const target = completionData.xpEarned;
    const steps = 20;
    const timer = setInterval(() => {
      frame++;
      setDisplayedXp(Math.round((frame / steps) * target));
      if (frame >= steps) clearInterval(timer);
    }, 28);
    return () => clearInterval(timer);
  }, [completionData]);

  const totalSetsAll = draft.exercises.reduce((acc, ex) => acc + ex.sets.length, 0) || 1;
  const completedSetsAll = draft.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const overallProgressPct = Math.round((completedSetsAll / totalSetsAll) * 100);

  const adjustWeight = (deltaDisplay: number) => {
    playSound('click');
    triggerHaptic(8, prefs.hapticsEnabled);
    setInputWeightDisplay((prev) => Math.max(0, Math.round((prev + deltaDisplay) * 2) / 2));
  };

  const adjustReps = (delta: number) => {
    playSound('click');
    triggerHaptic(8, prefs.hapticsEnabled);
    setInputReps((prev) => Math.max(1, prev + delta));
  };

  const handleCompleteSet = () => {
    playSound('click');
    triggerHaptic(18, prefs.hapticsEnabled);

    const weightLbs = activeExState.exercise.isBodyweight
      ? 0
      : toLbsFromDisplay(inputWeightDisplay, unit);

    const nextExercises = draft.exercises.map((exItem, idx) => {
      if (idx !== activeExIdx) return exItem;
      const updatedSets = exItem.sets.map((s, sIdx) => {
        if (sIdx === effectiveSetIdx) {
          return { ...s, weightLbs, reps: inputReps, completed: true };
        }
        // Auto-prefill next pending set with this set's weight/reps (§9.8)
        if (sIdx === effectiveSetIdx + 1 && !s.completed) {
          return { ...s, weightLbs, reps: inputReps };
        }
        return s;
      });
      return { ...exItem, sets: updatedSets };
    });

    const allDoneInCurrent = nextExercises[activeExIdx].sets.every((s) => s.completed);
    const allDoneWorkout = nextExercises.every((ex) => ex.sets.every((s) => s.completed));

    setDraft((prev) => ({
      ...prev,
      exercises: nextExercises,
      currentExerciseIndex:
        allDoneInCurrent && activeExIdx < nextExercises.length - 1
          ? activeExIdx + 1
          : activeExIdx,
    }));

    if (allDoneWorkout) {
      finalizeWorkout(nextExercises);
    } else if (prefs.autoStartRestTimer) {
      setRestSeconds(activeExState.exercise.restSeconds || prefs.defaultRestSeconds || 90);
      setRestPaused(false);
      setRestActive(true);
    }
  };

  const handleToggleSetDirect = (setIdx: number) => {
    playSound('click');
    triggerHaptic(10, prefs.hapticsEnabled);
    const nextExercises = draft.exercises.map((exItem, idx) => {
      if (idx !== activeExIdx) return exItem;
      return {
        ...exItem,
        sets: exItem.sets.map((s, sIdx) =>
          sIdx === setIdx ? { ...s, completed: !s.completed } : s
        ),
      };
    });
    setDraft((prev) => ({ ...prev, exercises: nextExercises }));
  };

  const handleAddSet = () => {
    playSound('click');
    const lastSet = activeExState.sets[activeExState.sets.length - 1];
    const nextExercises = draft.exercises.map((exItem, idx) => {
      if (idx !== activeExIdx) return exItem;
      return {
        ...exItem,
        sets: [
          ...exItem.sets,
          {
            setNumber: exItem.sets.length + 1,
            weightLbs: lastSet ? lastSet.weightLbs : 0,
            reps: lastSet ? lastSet.reps : 10,
            completed: false,
          },
        ],
      };
    });
    setDraft((prev) => ({ ...prev, exercises: nextExercises }));
  };

  const handleDeleteSet = (setIdx: number) => {
    if (activeExState.sets.length <= 1) return;
    playSound('click');
    const nextExercises = draft.exercises.map((exItem, idx) => {
      if (idx !== activeExIdx) return exItem;
      const filtered = exItem.sets
        .filter((_, i) => i !== setIdx)
        .map((s, i) => ({ ...s, setNumber: i + 1 }));
      return { ...exItem, sets: filtered };
    });
    setDraft((prev) => ({ ...prev, exercises: nextExercises }));
  };

  const finalizeWorkout = (finalExercises = draft.exercises) => {
    if (completedRef.current) return;
    completedRef.current = true;
    setRestActive(false);

    const completedSetsCount = finalExercises.reduce(
      (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
      0
    );
    const totalVolumeLbs = finalExercises.reduce(
      (acc, ex) =>
        acc +
        ex.sets
          .filter((s) => s.completed)
          .reduce((sAcc, s) => sAcc + (s.weightLbs || 0) * s.reps, 0),
      0
    );
    const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
    const xpEarned = Math.max(50, draft.xpReward || 120);

    const oldLevel = profile.level;

    const session: WorkoutSession = {
      id: `ws-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      title: draft.title,
      mode: finalExercises.some((e) => !e.exercise.isBodyweight) ? 'iron' : 'calisthenics',
      durationMinutes,
      exercises: finalExercises.map((ex) => ({
        exerciseId: ex.exercise.id,
        exerciseName: ex.exercise.name,
        targetMuscle: ex.exercise.muscleGroups,
        sets: ex.sets.map((s) => ({
          setNumber: s.setNumber,
          reps: s.reps,
          weightLbs: s.weightLbs,
          completed: s.completed,
        })),
      })),
      rpe: 8,
      notes: 'Completed via Active Workout Session.',
      xpEarned,
      fatigueScore: 6,
      jointPainScore: 0,
    };

    HunterStorage.addWorkout(session);
    HunterStorage.clearActiveWorkoutDraft();

    // Also mark daily physical quest completed if applicable
    const quests = HunterStorage.getQuests();
    const updatedQuests = quests.map((q) =>
      q.category === 'physical' ? { ...q, completed: true } : q
    );
    HunterStorage.saveQuests(updatedQuests);

    const updatedProfile = HunterStorage.getProfile();
    const leveledUp = updatedProfile.level > oldLevel;

    playSound(leveledUp ? 'rank_up' : 'quest_complete');
    triggerHaptic([40, 60, 80], prefs.hapticsEnabled);

    if (!prefs.reducedMotion) {
      try {
        confetti({
          particleCount: 65,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#37B7FF', '#77DAFF', '#36D399', '#1688E8'],
        });
      } catch {
        // Ignore confetti failures
      }
    }

    setCompletionData({
      xpEarned,
      durationMinutes,
      completedSets: completedSetsCount,
      totalExercises: finalExercises.length,
      totalVolumeLbs,
      leveledUp,
      newLevel: updatedProfile.level,
    });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const updatedProfileForDisplay = HunterStorage.getProfile();
  const xpIntoLevel = updatedProfileForDisplay.totalXp % 250;
  const levelPct = Math.min(100, Math.round((xpIntoLevel / 250) * 100));

  // D7. Workout Completion & Reward Screen
  if (completionData) {
    return (
      <div className="fixed inset-0 z-50 bg-[#070B12] flex flex-col justify-between overflow-y-auto animate-fade-in">
        <div className="max-w-lg w-full mx-auto px-6 py-8 my-auto space-y-6 text-center">
          <div className="relative rounded-2xl overflow-hidden border border-[#29384A] bg-[#0D1420]">
            <ResilientImage
              src={SYSTEM_MEDIA.completionCrest}
              alt="Quest Complete Crest"
              className="w-full h-40 object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1420] via-transparent to-transparent" />
            <div className="relative -mt-8 pb-5 px-4 space-y-2">
              <span className="system-label text-[#36D399]">Quest Complete</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F5F8FC]">
                Workout Completed
              </h2>
              <p className="text-sm text-[#B7C3D2] max-w-sm mx-auto">
                You showed up. You completed the mission. Your progression continues.
              </p>
            </div>
          </div>

          {completionData.leveledUp && (
            <div className="p-4 rounded-2xl bg-deep-system-gradient border border-[#37B7FF] space-y-1">
              <div className="system-label text-[#77DAFF]">Level Increased</div>
              <div className="text-xl font-bold text-[#F5F8FC]">
                Level {completionData.newLevel} Reached
              </div>
              <div className="text-xs text-[#B7C3D2]">Your effort has been recognized.</div>
            </div>
          )}

          {/* Rewards & Summary Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8291A5]">
                XP Earned
              </div>
              <div className="text-xl font-bold text-[#37B7FF] font-mono tabular-nums mt-1">
                +{displayedXp}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8291A5]">
                Duration
              </div>
              <div className="text-xl font-bold text-[#F5F8FC] font-mono tabular-nums mt-1">
                {completionData.durationMinutes} min
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8291A5]">
                Exercises
              </div>
              <div className="text-xl font-bold text-[#36D399] font-mono tabular-nums mt-1">
                {completionData.totalExercises}/{completionData.totalExercises}
              </div>
            </div>
          </div>

          {/* Animated XP Progress Bar */}
          <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] text-left space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#F5F8FC]">
                Level {updatedProfileForDisplay.level}
              </span>
              <span className="font-mono tabular-nums text-[#B7C3D2]">
                {xpIntoLevel} / 250 XP
              </span>
            </div>
            <div className="h-2 w-full bg-[#070B12] rounded-full overflow-hidden">
              <div
                className="h-full bg-energy-gradient transition-all duration-700 rounded-full"
                style={{ width: `${levelPct}%` }}
              />
            </div>
          </div>

          <button
            onClick={() => {
              playSound('click');
              onComplete();
            }}
            className="w-full min-h-[54px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] font-semibold text-base transition-all active:scale-[0.98]"
          >
            Claim Reward
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#070B12] flex flex-col">
      {/* D1. Session Header */}
      <header className="bg-[#0D1420] border-b border-[#29384A] px-4 py-2.5 shrink-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={() => { playSound('click'); setPauseSheetOpen(true); }}
            className="min-h-[44px] px-3 rounded-xl text-sm font-medium text-[#B7C3D2] hover:text-[#F5F8FC] hover:bg-[#1C2B3D] transition-colors"
          >
            Exit
          </button>

          <div className="text-center min-w-0">
            <div className="text-sm font-bold text-[#F5F8FC] truncate">
              {draft.title}
            </div>
            <div className="text-xs text-[#8291A5] font-mono tabular-nums">
              Exercise {activeExIdx + 1} of {draft.exercises.length} · {formatTimer(elapsedSeconds)}
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => { playSound('click'); setMoreMenuOpen(!moreMenuOpen); }}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#B7C3D2] hover:text-[#F5F8FC] hover:bg-[#1C2B3D] transition-colors"
              aria-label="Workout Options"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {moreMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#202C3D] border border-[#29384A] shadow-2xl p-2 z-50 space-y-1 text-xs">
                <button
                  onClick={() => {
                    const nextPrefs = { ...prefs, autoStartRestTimer: !prefs.autoStartRestTimer };
                    setPrefs(nextPrefs);
                    HunterStorage.savePreferences(nextPrefs);
                    setMoreMenuOpen(false);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-[#F5F8FC] hover:bg-[#1C2B3D] flex items-center justify-between"
                >
                  <span>Auto-Start Rest Timer</span>
                  <span className="text-[#37B7FF] font-semibold">
                    {prefs.autoStartRestTimer ? 'ON' : 'OFF'}
                  </span>
                </button>
                <button
                  onClick={() => {
                    const nextUnit: 'kg' | 'lbs' = prefs.weightUnit === 'kg' ? 'lbs' : 'kg';
                    const nextPrefs = { ...prefs, weightUnit: nextUnit };
                    setPrefs(nextPrefs);
                    HunterStorage.savePreferences(nextPrefs);
                    setMoreMenuOpen(false);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-[#F5F8FC] hover:bg-[#1C2B3D] flex items-center justify-between"
                >
                  <span>Weight Unit</span>
                  <span className="text-[#37B7FF] font-semibold uppercase">
                    {prefs.weightUnit}
                  </span>
                </button>
                <button
                  onClick={() => {
                    setMoreMenuOpen(false);
                    finalizeWorkout();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-[#36D399] hover:bg-[#1C2B3D] font-semibold"
                >
                  Finish & Log Workout Now
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Workout Overall Progress Line */}
        <div className="max-w-6xl mx-auto mt-2">
          <div className="h-1.5 w-full bg-[#151F2E] rounded-full overflow-hidden">
            <div
              className="h-full bg-energy-gradient transition-all duration-300 rounded-full"
              style={{ width: `${overallProgressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Content Area: Tablet/Desktop Split (§15.4) + Mobile Focused Column */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel (Desktop/Tablet): Exercise Queue */}
          <aside className="hidden lg:block lg:col-span-4 space-y-2.5">
            <div className="system-label text-[#8291A5] px-1">Workout Sequence</div>
            {draft.exercises.map((item, idx) => {
              const doneSets = item.sets.filter((s) => s.completed).length;
              const isAllDone = doneSets === item.sets.length;
              const isCurrent = idx === activeExIdx;
              return (
                <button
                  key={`${item.exercise.id}-${idx}`}
                  onClick={() => {
                    playSound('click');
                    setDraft((prev) => ({ ...prev, currentExerciseIndex: idx }));
                  }}
                  className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-[#203B55] border-[#37B7FF]'
                      : 'bg-[#151F2E] border-[#29384A] hover:bg-[#1C2B3D]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#F5F8FC] truncate">
                      {idx + 1}. {item.exercise.name}
                    </div>
                    <div className="text-xs text-[#8291A5] font-mono tabular-nums mt-0.5">
                      {doneSets} / {item.sets.length} sets · {item.exercise.targetReps} reps
                    </div>
                  </div>
                  {isAllDone && <CheckCircle2 className="w-5 h-5 text-[#36D399] shrink-0" />}
                </button>
              );
            })}
          </aside>

          {/* Right Panel / Mobile Main Area */}
          <div className="lg:col-span-8 space-y-5 pb-8">
            {/* Rest Timer Banner (when active) */}
            {restActive && (
              <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#37B7FF] space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="system-label text-[#37B7FF]">Rest Period</span>
                    <div className="text-4xl font-extrabold text-[#F5F8FC] font-mono tabular-nums mt-0.5">
                      {formatTimer(restSeconds)}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      playSound('click');
                      setRestPaused(!restPaused);
                    }}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-[#1C2B3D] border border-[#29384A] text-[#F5F8FC] flex items-center gap-1.5 text-xs font-semibold"
                  >
                    {restPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    <span>{restPaused ? 'Resume' : 'Pause'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    onClick={() => {
                      playSound('click');
                      setRestSeconds((prev) => Math.max(5, prev - 15));
                    }}
                    className="min-h-[48px] rounded-xl bg-[#0D1420] border border-[#29384A] text-xs font-semibold font-mono tabular-nums text-[#B7C3D2] hover:text-[#F5F8FC]"
                  >
                    -15 SEC
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setRestSeconds((prev) => prev + 15);
                    }}
                    className="min-h-[48px] rounded-xl bg-[#0D1420] border border-[#29384A] text-xs font-semibold font-mono tabular-nums text-[#B7C3D2] hover:text-[#F5F8FC]"
                  >
                    +15 SEC
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setRestActive(false);
                    }}
                    className="min-h-[48px] rounded-xl bg-[#1688E8] text-xs font-semibold text-[#F5F8FC] hover:bg-[#37B7FF] hover:text-[#070B12]"
                  >
                    Skip Rest
                  </button>
                </div>
              </div>
            )}

            {/* Exercise Visual & Details Card */}
            <div className="rounded-2xl bg-[#151F2E] border border-[#29384A] overflow-hidden">
              {!compactMedia && (
                <div className="relative h-48 sm:h-56 bg-[#0D1420]">
                  <ResilientImage
                    src={getExerciseMedia(activeExState.exercise.mediaType)}
                    alt={activeExState.exercise.name}
                    className="w-full h-full object-cover"
                    fallbackLabel={activeExState.exercise.name}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#151F2E] via-transparent to-transparent" />
                  <button
                    onClick={() => setCompactMedia(true)}
                    className="absolute top-3 right-3 min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-[#070B12]/75 border border-[#29384A] text-[#B7C3D2] hover:text-[#F5F8FC] flex items-center gap-1.5 text-xs"
                    aria-label="Minimize Media"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#F5F8FC]">
                      {activeExState.exercise.name}
                    </h2>
                    <div className="text-sm text-[#B7C3D2] mt-0.5">
                      {activeExState.exercise.muscleGroups}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {compactMedia && (
                      <button
                        onClick={() => setCompactMedia(false)}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#1C2B3D] border border-[#29384A] text-[#B7C3D2]"
                        aria-label="Show Media"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setShowInstructions(!showInstructions)}
                      className="min-h-[44px] px-3 rounded-xl bg-[#1C2B3D] border border-[#29384A] text-xs font-medium text-[#B7C3D2] hover:text-[#F5F8FC] flex items-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#37B7FF]" />
                      <span>Form</span>
                    </button>
                  </div>
                </div>

                {/* Target & Rest Strip */}
                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[#29384A] text-xs">
                  <div className="pt-2">
                    <span className="text-[#8291A5] uppercase tracking-wider font-bold text-[10px] block">
                      Target
                    </span>
                    <span className="text-sm font-semibold text-[#F5F8FC] font-mono tabular-nums">
                      {activeExState.sets.length} sets × {activeExState.exercise.targetReps} reps
                    </span>
                  </div>
                  <div className="pt-2">
                    <span className="text-[#8291A5] uppercase tracking-wider font-bold text-[10px] block">
                      Rest Interval
                    </span>
                    <span className="text-sm font-semibold text-[#F5F8FC] font-mono tabular-nums">
                      {activeExState.exercise.restSeconds} seconds
                    </span>
                  </div>
                </div>

                {showInstructions && (
                  <div className="p-4 rounded-xl bg-[#0D1420] border border-[#29384A] space-y-2 text-xs text-[#B7C3D2]">
                    <div className="font-semibold text-[#F5F8FC]">Execution Cues</div>
                    <ul className="space-y-1.5 list-disc pl-4">
                      {activeExState.exercise.instructions.map((cue, i) => (
                        <li key={i}>{cue}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Set Tracker Table (§9.8) */}
            <div className="rounded-2xl bg-[#151F2E] border border-[#29384A] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="system-label text-[#8291A5]">Sets</span>
                <button
                  onClick={handleAddSet}
                  className="min-h-[40px] px-3 rounded-xl bg-[#1C2B3D] border border-[#29384A] text-xs font-semibold text-[#37B7FF] hover:border-[#37B7FF] flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Set</span>
                </button>
              </div>

              <div className="space-y-2">
                {activeExState.sets.map((s, sIdx) => {
                  const isActive = !s.completed && sIdx === effectiveSetIdx;
                  const displayW = convertWeightValue(s.weightLbs, unit);
                  return (
                    <div
                      key={s.setNumber}
                      onClick={() => handleToggleSetDirect(sIdx)}
                      className={`min-h-[52px] px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        s.completed
                          ? 'bg-[#0D1420] border-[#36D399]/50'
                          : isActive
                          ? 'bg-[#203B55] border-[#37B7FF]'
                          : 'bg-[#0D1420] border-[#29384A]'
                      }`}
                    >
                      <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
                        <span className="text-[#8291A5] font-bold w-14">SET {s.setNumber}</span>
                        <span className="text-[#F5F8FC] font-semibold">
                          {activeExState.exercise.isBodyweight
                            ? 'Bodyweight'
                            : `${displayW} ${unit}`}
                        </span>
                        <span className="text-[#B7C3D2]">{s.reps} reps</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {s.completed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#36D399]">
                            <Check className="w-4 h-4" />
                            <span>Done</span>
                          </span>
                        ) : isActive ? (
                          <span className="text-xs font-semibold text-[#37B7FF]">Active</span>
                        ) : (
                          <span className="text-xs text-[#8291A5]">Pending</span>
                        )}

                        {activeExState.sets.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSet(sIdx);
                            }}
                            className="p-1.5 rounded-lg text-[#8291A5] hover:text-[#FF5C6C]"
                            aria-label={`Delete set ${s.setNumber}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Frictionless One-Handed Numeric Controls (§10 D4) */}
            <div className="rounded-2xl bg-[#151F2E] border border-[#29384A] p-5 space-y-4">
              <div className={`grid gap-4 ${activeExState.exercise.isBodyweight ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {!activeExState.exercise.isBodyweight && (
                  <div className="p-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] space-y-2 text-center">
                    <span className="system-label text-[#8291A5]">Weight ({unit})</span>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => adjustWeight(unit === 'kg' ? -2.5 : -5)}
                        className="w-12 h-12 rounded-xl bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-[#F5F8FC] flex items-center justify-center active:scale-95"
                        aria-label="Decrease weight"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={inputWeightDisplay}
                        onChange={(e) => setInputWeightDisplay(parseFloat(e.target.value) || 0)}
                        className="w-20 text-center bg-transparent text-2xl font-bold text-[#F5F8FC] font-mono tabular-nums focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => adjustWeight(unit === 'kg' ? 2.5 : 5)}
                        className="w-12 h-12 rounded-xl bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-[#F5F8FC] flex items-center justify-center active:scale-95"
                        aria-label="Increase weight"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] space-y-2 text-center">
                  <span className="system-label text-[#8291A5]">Reps</span>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => adjustReps(-1)}
                      className="w-12 h-12 rounded-xl bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-[#F5F8FC] flex items-center justify-center active:scale-95"
                      aria-label="Decrease reps"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={inputReps}
                      onChange={(e) => setInputReps(parseInt(e.target.value, 10) || 1)}
                      className="w-20 text-center bg-transparent text-2xl font-bold text-[#F5F8FC] font-mono tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => adjustReps(1)}
                      className="w-12 h-12 rounded-xl bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-[#F5F8FC] flex items-center justify-center active:scale-95"
                      aria-label="Increase reps"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Primary Action CTA */}
              <button
                type="button"
                onClick={handleCompleteSet}
                className="w-full min-h-[54px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] font-semibold text-base transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {completedSetsAll + 1 >= totalSetsAll
                    ? 'Complete Final Set & Finish'
                    : `Complete Set ${effectiveSetIdx + 1}`}
                </span>
              </button>

              {/* Previous / Skip Exercise Footer */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={activeExIdx === 0}
                  onClick={() => {
                    playSound('click');
                    setDraft((prev) => ({
                      ...prev,
                      currentExerciseIndex: Math.max(0, activeExIdx - 1),
                    }));
                  }}
                  className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#B7C3D2] hover:text-[#F5F8FC] disabled:text-[#4B5A6D] flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    if (activeExIdx < draft.exercises.length - 1) {
                      setDraft((prev) => ({
                        ...prev,
                        currentExerciseIndex: activeExIdx + 1,
                      }));
                    } else {
                      finalizeWorkout();
                    }
                  }}
                  className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#B7C3D2] hover:text-[#F5F8FC] flex items-center gap-1"
                >
                  <span>
                    {activeExIdx < draft.exercises.length - 1 ? 'Skip Exercise' : 'Finish Workout'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* D6. Pause Bottom Sheet */}
      {pauseSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => {
              setPauseSheetOpen(false);
              setConfirmEndOpen(false);
            }}
          />
          <div className="relative w-full max-w-md bg-[#202C3D] border-t sm:border border-[#29384A] rounded-t-3xl sm:rounded-3xl p-6 space-y-4 z-10 animate-sheet-up">
            <div className="w-10 h-1.5 bg-[#4B5A6D] rounded-full mx-auto sm:hidden" />

            {!confirmEndOpen ? (
              <>
                <div className="space-y-1">
                  <span className="system-label text-[#37B7FF]">Workout Paused</span>
                  <h3 className="text-xl font-bold text-[#F5F8FC]">{draft.title}</h3>
                </div>
                <div className="space-y-2.5">
                  <button
                    onClick={() => setPauseSheetOpen(false)}
                    className="w-full min-h-[50px] rounded-xl bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    <span>Resume Workout</span>
                  </button>
                  <button
                    onClick={() => {
                      const resetEx = draft.exercises.map((ex, i) =>
                        i !== activeExIdx
                          ? ex
                          : { ...ex, sets: ex.sets.map((s) => ({ ...s, completed: false })) }
                      );
                      setDraft((prev) => ({ ...prev, exercises: resetEx }));
                      setPauseSheetOpen(false);
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-[#151F2E] border border-[#29384A] text-sm font-medium text-[#F5F8FC] hover:bg-[#1C2B3D] flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4 text-[#8291A5]" />
                    <span>Restart Exercise</span>
                  </button>
                  <button
                    onClick={() => {
                      if (activeExIdx < draft.exercises.length - 1) {
                        setDraft((prev) => ({ ...prev, currentExerciseIndex: activeExIdx + 1 }));
                      }
                      setPauseSheetOpen(false);
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-[#151F2E] border border-[#29384A] text-sm font-medium text-[#F5F8FC] hover:bg-[#1C2B3D] flex items-center justify-center gap-2"
                  >
                    <SkipForward className="w-4 h-4 text-[#8291A5]" />
                    <span>Skip Exercise</span>
                  </button>
                  <button
                    onClick={() => setConfirmEndOpen(true)}
                    className="w-full min-h-[48px] rounded-xl bg-[#151F2E] border border-[#FF5C6C]/40 text-sm font-medium text-[#FF5C6C] hover:bg-[#FF5C6C]/10"
                  >
                    End Workout
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-bold text-[#F5F8FC]">End this workout?</h3>
                  <p className="text-sm text-[#B7C3D2]">
                    Your completed sets have been saved. You can continue later from your Home screen.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => {
                      setConfirmEndOpen(false);
                      setPauseSheetOpen(false);
                    }}
                    className="min-h-[48px] rounded-xl bg-[#1688E8] text-sm font-semibold text-[#F5F8FC]"
                  >
                    Continue Workout
                  </button>
                  <button
                    onClick={() => {
                      onSaveDraft({ ...draft, elapsedSeconds });
                      setPauseSheetOpen(false);
                      onExitPause();
                    }}
                    className="min-h-[48px] rounded-xl bg-[#151F2E] border border-[#29384A] text-sm font-semibold text-[#FF5C6C]"
                  >
                    End Workout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
