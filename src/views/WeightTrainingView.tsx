import React, { useState } from 'react';
import { WorkoutSession, WorkoutExerciseLog, WorkoutSet } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Dumbbell,
  Plus,
  Play,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Clock,
  CheckCircle2,
  Trash2,
  Bot
} from 'lucide-react';
import { LiveWorkoutSessionModal } from '../components/LiveWorkoutSessionModal';

interface WeightTrainingViewProps {
  onRefresh: () => void;
  onOpenSystemAI: () => void;
}

const PRESET_PROGRAMS = [
  {
    id: 'ppl-push',
    name: 'Push: Hypertrophy & Overhead Armor',
    exercises: [
      { name: 'Barbell Overhead Press', muscle: 'Shoulders & Triceps', sets: 4, reps: '6-8' },
      { name: 'Incline Dumbbell Press', muscle: 'Upper Chest', sets: 3, reps: '8-10' },
      { name: 'Weighted Parallel Dips', muscle: 'Chest & Triceps', sets: 3, reps: '8-10' },
      { name: 'Cable Lateral Raises', muscle: 'Lateral Delts', sets: 4, reps: '12-15' },
      { name: 'Overhead Cable Tricep Extension', muscle: 'Triceps Long Head', sets: 3, reps: '10-12' },
    ]
  },
  {
    id: 'ppl-pull',
    name: 'Pull: Deadlift & Lat Width',
    exercises: [
      { name: 'Conventional Deadlift', muscle: 'Posterior Chain', sets: 3, reps: '5' },
      { name: 'Weighted Pull-Ups', muscle: 'Lats & Forearms', sets: 4, reps: '6-8' },
      { name: 'Chest-Supported T-Bar Row', muscle: 'Upper Back & Rhomboids', sets: 3, reps: '8-10' },
      { name: 'Incline Dumbbell Bicep Curls', muscle: 'Biceps', sets: 3, reps: '10-12' },
      { name: 'Face Pulls with External Rotation', muscle: 'Rear Delts & Rotator Cuff', sets: 4, reps: '15' },
    ]
  },
  {
    id: 'ppl-legs',
    name: 'Legs: Squat Depth & Unilateral Stability',
    exercises: [
      { name: 'Barbell Back Squat', muscle: 'Quads & Glutes', sets: 4, reps: '6-8' },
      { name: 'Romanian Deadlift', muscle: 'Hamstrings & Glutes', sets: 3, reps: '8-10' },
      { name: 'Bulgarian Split Squats (Dumbbell)', muscle: 'Unilateral Quads', sets: 3, reps: '8-10 / leg' },
      { name: 'Standing Heavy Calf Raises', muscle: 'Gastrocnemius & Achilles', sets: 4, reps: '12-15' },
      { name: 'Hanging Leg Raises', muscle: 'Rectus Abdominis & Hip Flexors', sets: 3, reps: '12-15' },
    ]
  }
];

export const WeightTrainingView: React.FC<WeightTrainingViewProps> = ({ onRefresh, onOpenSystemAI }) => {
  const [workouts, setWorkouts] = useState<WorkoutSession[]>(HunterStorage.getWorkouts());
  const [activeTab, setActiveTab] = useState<'logger' | 'history'>('logger');
  const [liveModalOpen, setLiveModalOpen] = useState<boolean>(false);

  // Active workout session builder state
  const [sessionTitle, setSessionTitle] = useState<string>('Push: Hypertrophy & Overhead Armor');
  const [durationMin, setDurationMin] = useState<number>(30);
  const [exercises, setExercises] = useState<WorkoutExerciseLog[]>([
    {
      exerciseId: 'ohp',
      exerciseName: 'Barbell Overhead Press',
      targetMuscle: 'Shoulders & Triceps',
      sets: [
        { setNumber: 1, reps: 8, weightLbs: 115, completed: false },
        { setNumber: 2, reps: 8, weightLbs: 115, completed: false },
        { setNumber: 3, reps: 7, weightLbs: 115, completed: false },
      ],
      techniqueNotes: 'Squeeze glutes and brace core throughout lock'
    },
    {
      exerciseId: 'inc-db',
      exerciseName: 'Incline Dumbbell Bench Press',
      targetMuscle: 'Upper Chest',
      sets: [
        { setNumber: 1, reps: 10, weightLbs: 65, completed: false },
        { setNumber: 2, reps: 10, weightLbs: 65, completed: false },
        { setNumber: 3, reps: 8, weightLbs: 65, completed: false },
      ],
      techniqueNotes: 'Controlled 3s eccentric descent'
    }
  ]);
  const [rpe, setRpe] = useState<number>(7);
  const [notes, setNotes] = useState<string>('');
  const [generatingAI, setGeneratingAI] = useState<boolean>(false);

  const loadPreset = (preset: typeof PRESET_PROGRAMS[0]) => {
    playSound('click');
    setSessionTitle(preset.name);
    const newLogs: WorkoutExerciseLog[] = preset.exercises.map((ex, idx) => ({
      exerciseId: `ex-${idx}`,
      exerciseName: ex.name,
      targetMuscle: ex.muscle,
      sets: Array.from({ length: ex.sets }).map((_, sIdx) => ({
        setNumber: sIdx + 1,
        reps: parseInt(ex.reps.split('-')[0]) || 8,
        weightLbs: 100,
        completed: false
      })),
      techniqueNotes: 'Strict full range of motion.'
    }));
    setExercises(newLogs);
  };

  const addExercise = () => {
    playSound('click');
    const newEx: WorkoutExerciseLog = {
      exerciseId: `custom-${Date.now()}`,
      exerciseName: 'New Movement',
      targetMuscle: 'Full Body',
      sets: [
        { setNumber: 1, reps: 10, weightLbs: 50, completed: false },
        { setNumber: 2, reps: 10, weightLbs: 50, completed: false },
        { setNumber: 3, reps: 10, weightLbs: 50, completed: false },
      ]
    };
    setExercises([...exercises, newEx]);
  };

  const removeExercise = (idx: number) => {
    setExercises(exercises.filter((_, i) => i !== idx));
  };

  const updateSet = (exIdx: number, setIdx: number, field: keyof WorkoutSet, val: any) => {
    const updated = [...exercises];
    updated[exIdx].sets[setIdx] = {
      ...updated[exIdx].sets[setIdx],
      [field]: val
    };
    setExercises(updated);
  };

  const toggleSetComplete = (exIdx: number, setIdx: number) => {
    playSound('click');
    const current = exercises[exIdx].sets[setIdx].completed;
    updateSet(exIdx, setIdx, 'completed', !current);
  };

  const handleGenerateAIWorkout = async () => {
    setGeneratingAI(true);
    playSound('system_alert');
    try {
      const res = await fetch('/api/gemini/generate-workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'Weight Training',
          rank: HunterStorage.getProfile().currentRank,
          durationMinutes: HunterStorage.getProfile().workoutDurationMinutes,
          focus: 'Hypertrophy & Progressive Overload',
          equipment: 'Barbell, dumbbells, cables, dip bar'
        })
      });
      const data = await res.json();
      if (data && data.exercises && Array.isArray(data.exercises)) {
        setSessionTitle(data.title || 'AI Optimized Iron Path Protocol');
        setDurationMin(data.durationMinutes || 30);
        const mappedLogs: WorkoutExerciseLog[] = data.exercises.map((e: any, idx: number) => ({
          exerciseId: `ai-${idx}`,
          exerciseName: e.name,
          targetMuscle: 'Compound Target',
          sets: Array.from({ length: e.sets || 3 }).map((_, sIdx) => ({
            setNumber: sIdx + 1,
            reps: parseInt(e.reps) || 8,
            weightLbs: 100,
            completed: false
          })),
          techniqueNotes: e.notes || 'Strict control'
        }));
        setExercises(mappedLogs);
        setNotes(data.tacticalNotes || '');
        playSound('quest_complete');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleFinishWorkout = () => {
    playSound('quest_complete');
    const newSession: WorkoutSession = {
      id: `w-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      title: sessionTitle,
      mode: 'iron',
      durationMinutes: durationMin,
      exercises,
      rpe,
      notes: notes || 'Standard progressive overload session logged.',
      xpEarned: 100,
      fatigueScore: rpe,
      jointPainScore: 0
    };

    HunterStorage.addWorkout(newSession);
    setWorkouts(HunterStorage.getWorkouts());
    setActiveTab('history');
    onRefresh();
  };

  // Calculate total volume (lbs) for current session
  const totalVolumeLbs = exercises.reduce((acc, ex) => {
    return acc + ex.sets.reduce((sAcc, s) => sAcc + (s.reps * (s.weightLbs || 0)), 0);
  }, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#EF4444] uppercase tracking-wider">
              <span>[ THE IRON PATH: WEIGHT TRAINING ]</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">Hypertrophy & Absolute Strength</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
              PROGRESSIVE OVERLOAD LAB
            </h1>
            <p className="text-sm text-slate-400">
              Systematic resistance tracking. Monitor tonnage volume, set completion, and RPE to balance muscular hypertrophy with athletic performance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => { playSound('system_alert'); setLiveModalOpen(true); }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-gradient-to-r from-[#38BDF8] via-[#8B5CF6] to-[#A855F7] hover:opacity-95 transition-all shadow-md shadow-[#38BDF8]/20"
            >
              <Clock className="w-4 h-4 text-slate-950" />
              <span>START LIVE TIMED SESSION</span>
            </button>

            <button
              onClick={handleGenerateAIWorkout}
              disabled={generatingAI}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-mono text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-md shadow-[#8B5CF6]/20 disabled:opacity-50"
            >
              <Bot className="w-4 h-4" />
              <span>{generatingAI ? 'SYNCHRONIZING...' : 'AI WORKOUT GENERATOR'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode Navigation Tabs & Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1.5 bg-[#101629] border border-slate-800 rounded-xl">
          <button
            onClick={() => { playSound('click'); setActiveTab('logger'); }}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'logger'
                ? 'bg-[#EF4444] text-white font-bold shadow-md shadow-[#EF4444]/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Active Workout Logger
          </button>
          <button
            onClick={() => { playSound('click'); setActiveTab('history'); }}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'history'
                ? 'bg-[#EF4444] text-white font-bold shadow-md shadow-[#EF4444]/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Workout History ({workouts.length})
          </button>
        </div>

        {activeTab === 'logger' && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-[11px] font-mono text-slate-500 uppercase whitespace-nowrap">Load Preset:</span>
            {PRESET_PROGRAMS.map((p) => (
              <button
                key={p.id}
                onClick={() => loadPreset(p)}
                className="px-2.5 py-1 text-[11px] rounded-lg bg-[#080B14] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 whitespace-nowrap"
              >
                {p.name.split(':')[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeTab === 'logger' ? (
        <div className="space-y-6">
          {/* Workout Metadata Strip */}
          <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-mono text-slate-400 uppercase">Session Title</label>
              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-sm font-semibold text-white focus:outline-none focus:border-[#EF4444]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-slate-400 uppercase">Duration (Min)</label>
              <input
                type="number"
                min="5"
                value={durationMin}
                onChange={(e) => setDurationMin(parseInt(e.target.value) || 20)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-sm font-mono text-white focus:outline-none focus:border-[#EF4444]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-slate-400 uppercase">Calculated Volume</label>
              <div className="px-3 py-2 rounded-xl bg-[#080B14] border border-slate-800 text-sm font-mono font-bold text-[#34D399]">
                {totalVolumeLbs.toLocaleString()} <span className="text-xs text-slate-500">LBS TONNAGE</span>
              </div>
            </div>
          </div>

          {/* Exercise Sets Builder */}
          <div className="space-y-4">
            {exercises.map((ex, exIdx) => (
              <div
                key={ex.exerciseId}
                className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-3">
                    <input
                      type="text"
                      value={ex.exerciseName}
                      onChange={(e) => {
                        const updated = [...exercises];
                        updated[exIdx].exerciseName = e.target.value;
                        setExercises(updated);
                      }}
                      className="text-base font-bold text-white bg-transparent border-b border-transparent hover:border-slate-700 focus:border-[#EF4444] focus:outline-none px-1"
                    />
                    <input
                      type="text"
                      value={ex.targetMuscle}
                      onChange={(e) => {
                        const updated = [...exercises];
                        updated[exIdx].targetMuscle = e.target.value;
                        setExercises(updated);
                      }}
                      className="text-xs font-mono text-slate-400 bg-transparent border-b border-transparent hover:border-slate-700 focus:border-[#EF4444] focus:outline-none px-1"
                      placeholder="Target Muscle"
                    />
                  </div>

                  <button
                    onClick={() => removeExercise(exIdx)}
                    className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                    title="Remove Exercise"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Sets Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 font-mono">
                        <th className="py-2 px-3 w-16">SET</th>
                        <th className="py-2 px-3">WEIGHT (LBS)</th>
                        <th className="py-2 px-3">REPS</th>
                        <th className="py-2 px-3 text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {ex.sets.map((set, setIdx) => (
                        <tr key={setIdx} className={set.completed ? 'bg-[#34D399]/5' : ''}>
                          <td className="py-2.5 px-3 text-slate-400 font-bold">#{set.setNumber}</td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              min="0"
                              value={set.weightLbs}
                              onChange={(e) =>
                                updateSet(exIdx, setIdx, 'weightLbs', parseFloat(e.target.value) || 0)
                              }
                              className="w-20 px-2 py-1 rounded bg-[#080B14] border border-slate-700 text-white font-bold text-center focus:outline-none focus:border-[#EF4444]"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              min="0"
                              value={set.reps}
                              onChange={(e) =>
                                updateSet(exIdx, setIdx, 'reps', parseInt(e.target.value) || 0)
                              }
                              className="w-16 px-2 py-1 rounded bg-[#080B14] border border-slate-700 text-white font-bold text-center focus:outline-none focus:border-[#EF4444]"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => toggleSetComplete(exIdx, setIdx)}
                              className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                                set.completed
                                  ? 'bg-[#34D399] text-slate-950 font-bold shadow-sm'
                                  : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {set.completed ? 'COMPLETED' : 'MARK'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Add Set Button */}
                <button
                  type="button"
                  onClick={() => {
                    const updated = [...exercises];
                    const sCount = updated[exIdx].sets.length;
                    const prevSet = updated[exIdx].sets[sCount - 1];
                    updated[exIdx].sets.push({
                      setNumber: sCount + 1,
                      reps: prevSet ? prevSet.reps : 10,
                      weightLbs: prevSet ? prevSet.weightLbs : 100,
                      completed: false
                    });
                    setExercises(updated);
                  }}
                  className="text-xs font-mono text-[#38BDF8] hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Set</span>
                </button>
              </div>
            ))}
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <button
              onClick={addExercise}
              className="px-4 py-2.5 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-2 self-start"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Exercise</span>
            </button>

            <button
              onClick={handleFinishWorkout}
              className="px-6 py-3 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-gradient-to-r from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] transition-all shadow-lg shadow-[#EF4444]/20 flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>FINISH WORKOUT & COMMIT TO LOG (+100 XP)</span>
            </button>
          </div>
        </div>
      ) : (
        /* History Tab */
        <div className="space-y-4">
          {workouts.map((w) => (
            <div
              key={w.id}
              className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white font-['Orbitron']">
                    {w.title}
                  </h3>
                  <div className="text-xs font-mono text-slate-400 mt-0.5">
                    {w.date} · {w.durationMinutes} min · {w.exercises.length} exercises · RPE {w.rpe}
                  </div>
                </div>
                <span className="text-xs font-mono text-[#A78BFA] bg-[#8B5CF6]/10 px-2.5 py-1 rounded border border-[#8B5CF6]/20 font-bold">
                  +{w.xpEarned} XP
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2">
                {w.exercises.map((e, idx) => (
                  <div key={idx} className="p-2.5 bg-[#080B14] rounded-xl border border-slate-800/80 text-xs">
                    <div className="font-semibold text-slate-200">{e.exerciseName}</div>
                    <div className="text-slate-400 font-mono text-[11px] mt-0.5">
                      {e.sets.length} sets: {e.sets.map((s) => `${s.weightLbs}lbs×${s.reps}`).join(', ')}
                    </div>
                  </div>
                ))}
              </div>

              {w.notes && (
                <div className="text-xs text-slate-400 italic pt-1 border-t border-slate-800/60">
                  Tactical Notes: {w.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Live Timed Workout Session Terminal */}
      <LiveWorkoutSessionModal
        isOpen={liveModalOpen}
        onClose={() => setLiveModalOpen(false)}
        profile={HunterStorage.getProfile()}
        initialMode="iron_path"
        onWorkoutCompleted={onRefresh}
      />
    </div>
  );
};
