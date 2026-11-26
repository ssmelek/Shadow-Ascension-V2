import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { HunterProfile, WorkoutSession, WorkoutExerciseLog, Quest } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Award,
  Zap,
  ChevronRight,
  Sparkles,
  X,
  Plus,
  Flame,
  Shield,
  Dumbbell,
  Activity,
  Check,
  Volume2
} from 'lucide-react';

interface LiveWorkoutSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: HunterProfile;
  initialMode?: 'hunter_daily' | 'iron_path' | 'calisthenics';
  onWorkoutCompleted?: () => void;
}

interface ExerciseGoal {
  id: string;
  name: string;
  targetCount: number;
  currentCount: number;
  unit: string;
  completed: boolean;
}

export const LiveWorkoutSessionModal: React.FC<LiveWorkoutSessionModalProps> = ({
  isOpen,
  onClose,
  profile,
  initialMode = 'hunter_daily',
  onWorkoutCompleted
}) => {
  // Session Mode
  const [workoutMode, setWorkoutMode] = useState<'hunter_daily' | 'iron_path' | 'calisthenics'>(initialMode);
  
  // Timer State: starts automatically as soon as workout starts
  const baseMinutes = profile.workoutDurationMinutes || (profile.currentRank === 'E' ? 20 : 25);
  const [totalSeconds, setTotalSeconds] = useState<number>(baseMinutes * 60);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(baseMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [hasStarted, setHasStarted] = useState<boolean>(true);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [xpAwarded, setXpAwarded] = useState<number>(0);

  // Canonical Daily Hunter Goals (inspired directly by Image 2 Solo Leveling quest screen)
  const [hunterGoals, setHunterGoals] = useState<ExerciseGoal[]>([
    { id: 'g-pushups', name: 'Push-ups', targetCount: 100, currentCount: 0, unit: 'reps', completed: false },
    { id: 'g-situps', name: 'Sit-ups / Core', targetCount: 100, currentCount: 0, unit: 'reps', completed: false },
    { id: 'g-squats', name: 'Squats', targetCount: 100, currentCount: 0, unit: 'reps', completed: false },
    { id: 'g-hangs', name: 'Dead Hangs / Cardio', targetCount: 90, currentCount: 0, unit: 'sec', completed: false }
  ]);

  // Structured Iron Path / Calisthenics Sets
  const [structuredSets, setStructuredSets] = useState<{ exercise: string; sets: { set: number; target: string; done: boolean }[] }[]>([
    {
      exercise: 'Primary Overload (Overhead Press / Push-up)',
      sets: [
        { set: 1, target: '8-10 reps', done: false },
        { set: 2, target: '8-10 reps', done: false },
        { set: 3, target: '8-10 reps', done: false }
      ]
    },
    {
      exercise: 'Secondary Compound (Incline Press / Dips)',
      sets: [
        { set: 1, target: '10-12 reps', done: false },
        { set: 2, target: '10-12 reps', done: false },
        { set: 3, target: '10-12 reps', done: false }
      ]
    },
    {
      exercise: 'Structural Tendon & Mobility Anchor',
      sets: [
        { set: 1, target: '15 reps', done: false },
        { set: 2, target: '15 reps', done: false }
      ]
    }
  ]);

  // Keep track of completion to avoid double firing
  const completedRef = useRef(false);

  // Automatic countdown timer: runs as soon as modal is open
  useEffect(() => {
    let interval: any = null;

    if (isOpen && isRunning && secondsRemaining > 0 && !isCompleted) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            // Automatic trigger when timer runs out!
            triggerAutoCompletion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isOpen, isRunning, secondsRemaining, isCompleted]);

  // Reset timer if duration preset changes
  const handleSelectDuration = (minutes: number) => {
    playSound('click');
    const secs = minutes * 60;
    setTotalSeconds(secs);
    setSecondsRemaining(secs);
    setIsRunning(true);
  };

  // Complete workout automatically when timer runs out (or manually)
  const triggerAutoCompletion = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setIsRunning(false);
    setIsCompleted(true);

    const calculatedXp = Math.max(100, Math.round((totalSeconds / 60) * 4));
    setXpAwarded(calculatedXp);

    // Play Victory Sound & Fanfare
    playSound('quest_complete');

    // Trigger Solo Leveling Level-Up / Quest Confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8B5CF6', '#38BDF8', '#D4AF37', '#34D399']
      });
    } catch (e) {
      // Confetti fallback
    }

    // 1. Add XP to Hunter Profile
    HunterStorage.addXp(calculatedXp);

    // 2. Log workout session to Hunter Storage
    const newSession: WorkoutSession = {
      id: `live-w-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      title: workoutMode === 'hunter_daily' ? 'Daily Quest: Strength Training Crucible' : 'Targeted Iron & Calisthenics Protocol',
      mode: workoutMode === 'iron_path' ? 'iron' : 'calisthenics',
      durationMinutes: Math.max(1, Math.round(totalSeconds / 60)),
      exercises: [
        {
          exerciseId: 'daily-ex',
          exerciseName: workoutMode === 'hunter_daily' ? 'Solo Leveling Daily Crucible' : 'Structured Protocol',
          targetMuscle: 'Full Body Adaptation',
          sets: [
            { setNumber: 1, reps: 25, weightLbs: 0, completed: true },
            { setNumber: 2, reps: 25, weightLbs: 0, completed: true }
          ]
        }
      ],
      rpe: 8,
      notes: 'Completed under automatic timer execution. Zero penalty enforced.',
      xpEarned: calculatedXp,
      fatigueScore: 7,
      jointPainScore: 0
    };
    HunterStorage.addWorkout(newSession);

    // 3. Mark matching daily quest as completed automatically
    const allQuests = HunterStorage.getQuests();
    const updatedQuests = allQuests.map((q) => {
      if (q.category === 'physical' || q.id.includes('phys') || q.id === 'quest-daily-pushup') {
        return { ...q, completed: true };
      }
      return q;
    });
    HunterStorage.saveQuests(updatedQuests);

    if (onWorkoutCompleted) {
      onWorkoutCompleted();
    }
  };

  const handleManualComplete = () => {
    triggerAutoCompletion();
  };

  // Increment goal counter (e.g. +10 pushups)
  const incrementGoal = (goalId: string, amount: number) => {
    playSound('click');
    setHunterGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const nextVal = Math.min(g.targetCount, g.currentCount + amount);
          return { ...g, currentCount: nextVal, completed: nextVal >= g.targetCount };
        }
        return g;
      })
    );
  };

  // Toggle structured set done
  const toggleStructuredSet = (exIdx: number, setIdx: number) => {
    playSound('click');
    setStructuredSets((prev) => {
      const copy = [...prev];
      copy[exIdx].sets[setIdx].done = !copy[exIdx].sets[setIdx].done;
      return copy;
    });
  };

  if (!isOpen) return null;

  // Format mm:ss
  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const timerProgress = Math.max(0, Math.min(100, ((totalSeconds - secondsRemaining) / (totalSeconds || 1)) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-8 overflow-y-auto animate-fade-in">
      {/* Deep Obsidian Backdrop */}
      <div className="fixed inset-0 bg-[#07040D]/95 backdrop-blur-xl" onClick={onClose} />

      {/* Solo Leveling Holographic Quest Window (Direct styling inspired by attached Image 2) */}
      <div className="relative w-full max-w-xl bg-gradient-to-b from-[#0D091A] via-[#120B24] to-[#080512] border-2 border-[#38BDF8]/80 rounded-3xl p-6 sm:p-8 shadow-[0_0_70px_rgba(56,189,248,0.35)] z-10 space-y-6 my-auto text-left overflow-hidden">
        {/* Holographic Glowing Mecha Corners (Inspired by Image 2 Frame) */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#38BDF8] shadow-[0_0_15px_#38BDF8]" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#38BDF8] shadow-[0_0_15px_#38BDF8]" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#8B5CF6] shadow-[0_0_15px_#8B5CF6]" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#8B5CF6] shadow-[0_0_15px_#8B5CF6]" />

        {/* Ambient Hologram Glow Aura */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-36 bg-[#38BDF8]/15 blur-3xl pointer-events-none" />

        {/* Header: (!) QUEST INFO (Exact replication of Image 2) */}
        <div className="flex items-center justify-between border-b border-[#2D1D4E] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#38BDF8]/15 border-2 border-[#38BDF8] flex items-center justify-center shadow-[0_0_15px_rgba(56,189,248,0.4)]">
              <span className="font-['Orbitron'] font-extrabold text-[#38BDF8] text-base">!</span>
            </div>
            <div>
              <div className="px-3 py-0.5 rounded-md bg-[#38BDF8]/10 border border-[#38BDF8]/40 inline-block">
                <span className="font-['Orbitron'] font-extrabold text-xs text-[#38BDF8] tracking-widest uppercase">
                  QUEST INFO
                </span>
              </div>
              <div className="text-xs text-slate-300 font-mono mt-1">
                [Daily Quest: Strength Training has arrived.]
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E1438] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Victory Screen when Completed */}
        {isCompleted ? (
          <div className="py-8 space-y-6 text-center animate-fade-in">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-[#34D399]/15 border-2 border-[#34D399] flex items-center justify-center shadow-[0_0_35px_rgba(52,211,153,0.4)]">
              <CheckCircle2 className="w-10 h-10 text-[#34D399]" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-[#D4AF37] tracking-widest uppercase">
                [ SYSTEM NOTIFICATION: QUEST COMPLETED ]
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-['Orbitron'] tracking-wide">
                DAILY CRUCIBLE EXECUTED
              </h3>
              <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                Workout session completed within standard cadence. Neuromuscular stimulus registered. Zero penalty enforced.
              </p>
            </div>

            {/* Reward Summary Pill */}
            <div className="p-4 rounded-2xl bg-[#140D26] border border-[#2D1D4E] max-w-sm mx-auto space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-300">
                <span>XP Reward:</span>
                <span className="text-[#34D399] font-bold">+{xpAwarded} XP</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Daily Quest:</span>
                <span className="text-[#38BDF8] font-bold">VERIFIED COMPLETE</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Elapsed Duration:</span>
                <span className="text-white font-bold">{Math.max(1, Math.round(totalSeconds / 60))} MIN</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-xl font-mono text-xs font-extrabold tracking-wider text-slate-950 bg-gradient-to-r from-[#34D399] to-[#38BDF8] hover:opacity-95 shadow-lg shadow-[#34D399]/25 transition-all"
            >
              ACCEPT SYSTEM REWARDS & RETURN TO HUD
            </button>
          </div>
        ) : (
          /* Active Workout Session Screen */
          <div className="space-y-6">
            {/* Automatic Timer HUD */}
            <div className="p-5 rounded-2xl bg-[#090514]/90 border border-[#38BDF8]/40 shadow-inner space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#38BDF8] animate-pulse" />
                  <span className="text-slate-300 uppercase tracking-wider">AUTOMATIC CADENCE TIMER</span>
                </div>
                <span className="text-[#38BDF8] font-bold">
                  {isRunning ? 'RUNNING AUTOMATICALLY' : 'PAUSED'}
                </span>
              </div>

              {/* Big Digital Countdown (Orbitron Display) */}
              <div className="flex items-baseline justify-between pt-1">
                <div className="text-4xl sm:text-5xl font-extrabold font-['Orbitron'] tracking-wider text-white drop-shadow-[0_0_15px_rgba(56,189,248,0.5)]">
                  {formattedTime}
                </div>

                {/* Duration Presets */}
                <div className="flex items-center gap-1.5 text-[11px] font-mono">
                  {[
                    { label: '5m Test', min: 5 },
                    { label: '15m', min: 15 },
                    { label: `${baseMinutes}m (Rank)`, min: baseMinutes },
                    { label: '45m', min: 45 }
                  ].map((p) => (
                    <button
                      key={p.min}
                      onClick={() => handleSelectDuration(p.min)}
                      className={`px-2 py-1 rounded-md border transition-all ${
                        totalSeconds === p.min * 60
                          ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8] font-bold'
                          : 'bg-[#140D26] border-[#2D1D4E] text-slate-400 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Holographic Timer Progress Line */}
              <div className="h-1.5 w-full bg-[#120B24] rounded-full overflow-hidden border border-[#2D1D4E]">
                <div
                  className="h-full bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] rounded-full transition-all duration-1000 shadow-[0_0_10px_#38BDF8]"
                  style={{ width: `${timerProgress}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-0.5">
                <span>Elapsed: {Math.round(timerProgress)}%</span>
                <span className="text-slate-300">
                  Auto-completes at 00:00 &middot; +{Math.max(100, Math.round((totalSeconds / 60) * 4))} XP
                </span>
              </div>
            </div>

            {/* Protocol Switcher */}
            <div className="flex items-center gap-2 p-1 rounded-xl bg-[#090514] border border-[#2D1D4E] text-xs font-mono">
              <button
                onClick={() => { playSound('click'); setWorkoutMode('hunter_daily'); }}
                className={`flex-1 py-1.5 rounded-lg transition-all text-center font-bold ${
                  workoutMode === 'hunter_daily'
                    ? 'bg-[#38BDF8]/20 border border-[#38BDF8]/60 text-[#38BDF8]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Solo Leveling Daily
              </button>
              <button
                onClick={() => { playSound('click'); setWorkoutMode('iron_path'); }}
                className={`flex-1 py-1.5 rounded-lg transition-all text-center font-bold ${
                  workoutMode === 'iron_path'
                    ? 'bg-[#8B5CF6]/20 border border-[#8B5CF6]/60 text-[#A78BFA]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Iron Path Sets
              </button>
            </div>

            {/* GOAL Header (Replication of Image 2) */}
            <div className="text-center pt-1">
              <span className="font-['Orbitron'] font-extrabold text-sm sm:text-base text-[#38BDF8] tracking-widest uppercase border-b-2 border-[#38BDF8] pb-0.5 px-6 inline-block shadow-[0_0_10px_rgba(56,189,248,0.3)]">
                GOAL
              </span>
            </div>

            {/* MODE 1: Canonical Daily Quest Goals (Push-ups, Sit-ups, Squats, Hangs) */}
            {workoutMode === 'hunter_daily' ? (
              <div className="space-y-3 font-mono text-xs">
                {hunterGoals.map((g) => {
                  const percent = Math.round((g.currentCount / g.targetCount) * 100);
                  return (
                    <div
                      key={g.id}
                      className="p-3.5 rounded-xl bg-[#090514] border border-[#2D1D4E] hover:border-[#38BDF8]/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between sm:justify-start gap-4">
                          <span className="text-sm font-bold text-white tracking-wide">
                            {g.name}
                          </span>
                          <span className="text-[#38BDF8] font-bold">
                            [{g.currentCount}/{g.targetCount}{g.unit === 'sec' ? 's' : ''}]
                          </span>
                        </div>
                        <div className="h-1 w-40 bg-[#120B24] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#38BDF8] rounded-full transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      {/* Increment Controls */}
                      <div className="flex items-center gap-1.5 self-end sm:self-auto">
                        <button
                          onClick={() => incrementGoal(g.id, 10)}
                          className="px-2.5 py-1 rounded-lg bg-[#140D26] hover:bg-[#20153D] text-[#38BDF8] border border-[#2D1D4E] text-[11px] font-bold"
                        >
                          +10
                        </button>
                        <button
                          onClick={() => incrementGoal(g.id, 25)}
                          className="px-2.5 py-1 rounded-lg bg-[#140D26] hover:bg-[#20153D] text-[#38BDF8] border border-[#2D1D4E] text-[11px] font-bold"
                        >
                          +25
                        </button>
                        <button
                          onClick={() => incrementGoal(g.id, g.targetCount)}
                          className={`p-1.5 rounded-lg border transition-all ${
                            g.completed
                              ? 'bg-[#34D399]/20 border-[#34D399] text-[#34D399]'
                              : 'bg-[#140D26] border-[#2D1D4E] text-slate-400 hover:text-white'
                          }`}
                          title="Mark Exercise Complete"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* MODE 2: Structured Iron Path Sets */
              <div className="space-y-3 font-mono text-xs">
                {structuredSets.map((ex, exIdx) => (
                  <div key={exIdx} className="p-3.5 rounded-xl bg-[#090514] border border-[#2D1D4E] space-y-2">
                    <div className="font-bold text-slate-200">{ex.exercise}</div>
                    <div className="grid grid-cols-3 gap-2">
                      {ex.sets.map((s, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => toggleStructuredSet(exIdx, sIdx)}
                          className={`p-2 rounded-lg border text-center transition-all ${
                            s.done
                              ? 'bg-[#34D399]/20 border-[#34D399] text-[#34D399] font-bold'
                              : 'bg-[#140D26] border-[#2D1D4E] text-slate-400 hover:border-[#8B5CF6]'
                          }`}
                        >
                          <div>Set 0{s.set}</div>
                          <div className="text-[10px] opacity-80">{s.target}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Solo Leveling Warning Banner (Exact copy of Image 2) */}
            <div className="p-3.5 rounded-xl bg-[#160814] border border-red-900/50 text-center space-y-1">
              <div className="text-[11px] font-mono font-bold text-red-400 uppercase tracking-wider flex items-center justify-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                <span>WARNING</span>
              </div>
              <p className="text-[11px] text-red-300 font-mono">
                Failure to complete the daily quest will result in an appropriate penalty.
              </p>
            </div>

            {/* Timer Actions & Manual Complete */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className="px-4 py-2.5 rounded-xl bg-[#140D26] hover:bg-[#20153D] border border-[#2D1D4E] text-xs font-mono text-slate-300 transition-colors flex items-center gap-2"
              >
                {isRunning ? <Pause className="w-4 h-4 text-[#38BDF8]" /> : <Play className="w-4 h-4 text-[#34D399]" />}
                <span>{isRunning ? 'Pause Timer' : 'Resume'}</span>
              </button>

              <button
                onClick={handleManualComplete}
                className="flex-1 py-3 rounded-xl font-mono text-xs font-extrabold tracking-wider text-slate-950 bg-gradient-to-r from-[#38BDF8] via-[#8B5CF6] to-[#A855F7] hover:opacity-95 shadow-lg shadow-[#38BDF8]/25 transition-all text-center flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>COMPLETE WORKOUT NOW (+100 XP)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
