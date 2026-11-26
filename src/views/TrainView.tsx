import React, { useState } from 'react';
import {
  CustomWorkout,
  HunterProfile,
  ProgramDay,
  TrainingProgram,
  WorkoutSession,
} from '../types/hunter';
import { getTodayWeekdayKey, generatePersonalizedProgram } from '../services/programGenerator';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Play,
  Plus,
  ChevronRight,
  RefreshCw,
  Dumbbell,
  Activity,
  Zap,
  Shield,
  Compass,
  Moon,
  BookOpen,
  Brain,
  Flame,
  Target,
  Trash2,
} from 'lucide-react';

interface TrainViewProps {
  profile: HunterProfile;
  program: TrainingProgram;
  customWorkouts: CustomWorkout[];
  workouts: WorkoutSession[];
  onViewDayDetail: (day: ProgramDay) => void;
  onStartDayWorkout: (day: ProgramDay) => void;
  onStartCustomWorkout: (cw: CustomWorkout) => void;
  onDeleteCustomWorkout: (id: string) => void;
  onOpenCustomBuilder: () => void;
  onOpenSubView: (subView: string) => void;
  onRefresh: () => void;
}

const SPECIALIZED_MODULES = [
  { id: 'iron_path', label: 'Weight Training Lab', desc: 'Barbell & progressive overload', icon: Dumbbell },
  { id: 'calisthenics', label: 'Calisthenics Tree', desc: 'Pull-ups, muscle-ups & levers', icon: Activity },
  { id: 'athletic', label: 'Athletic Mastery', desc: 'Speed, agility & work capacity', icon: Zap },
  { id: 'structural', label: 'Structural Fortress', desc: 'Tendon & joint resilience', icon: Shield },
  { id: 'mobility', label: 'Mobility Lab', desc: 'Joint range & active control', icon: Compass },
  { id: 'meditation', label: 'Meditation & Breath', desc: 'Autonomic calm & recovery', icon: Moon },
  { id: 'scholar', label: "Scholar's Dungeon", desc: 'Reading & tactical synthesis', icon: BookOpen },
  { id: 'cognitive', label: 'Cognitive Conditioning', desc: 'Reframing & mental clarity', icon: Brain },
  { id: 'demons_discipline', label: 'Mastery Forge', desc: 'Strategic composure trials', icon: Flame },
  { id: 'gibborim', label: 'Gibborim Protocol', desc: 'Character & habit virtues', icon: Target },
];

export const TrainView: React.FC<TrainViewProps> = ({
  profile,
  program,
  customWorkouts,
  workouts,
  onViewDayDetail,
  onStartDayWorkout,
  onStartCustomWorkout,
  onDeleteCustomWorkout,
  onOpenCustomBuilder,
  onOpenSubView,
  onRefresh,
}) => {
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const todayKey = getTodayWeekdayKey();
  const todayDateStr = new Date().toISOString().split('T')[0];
  const completedToday = workouts.some((w) => w.date === todayDateStr);

  const handleRegenerateProgram = () => {
    playSound('quest_complete');
    const refreshed = generatePersonalizedProgram(
      profile,
      program.trainingDays?.length ? program.trainingDays : ['Mon', 'Tue', 'Thu', 'Fri']
    );
    HunterStorage.saveTrainingProgram(refreshed);
    setConfirmRegenerate(false);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Program Header */}
      <div className="bg-deep-system-gradient border border-[#29384A] rounded-[20px] p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="system-label text-[#37B7FF]">Active Training Program</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">
              {program.name}
            </h1>
            <p className="text-sm text-[#B7C3D2]">
              {program.durationWeeks} weeks · {program.trainingDays.length} sessions per week
            </p>
          </div>

          <button
            onClick={() => {
              playSound('click');
              setConfirmRegenerate(true);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#B7C3D2] hover:text-[#F5F8FC] flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Regenerate</span>
          </button>
        </div>

        {/* Horizontal Weekly Overview Strip */}
        <div className="grid grid-cols-7 gap-1.5 pt-2">
          {program.days.map((d) => {
            const isToday = d.day === todayKey;
            const statusText = d.isRestDay
              ? 'Rest'
              : isToday && completedToday
              ? 'Done'
              : isToday
              ? 'Today'
              : 'Ready';

            return (
              <button
                key={d.day}
                onClick={() => {
                  playSound('click');
                  onViewDayDetail(d);
                }}
                className={`min-h-[54px] rounded-xl border p-1.5 flex flex-col items-center justify-center gap-1 transition-colors ${
                  isToday
                    ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                    : d.isRestDay
                    ? 'bg-[#0D1420] border-[#29384A] text-[#8291A5]'
                    : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2] hover:border-[#37B7FF]/40'
                }`}
              >
                <span className="text-[11px] font-bold">{d.day}</span>
                <span className="text-[10px]">{statusText}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Program Sessions List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="system-label text-[#8291A5]">Weekly Sessions</span>
          <span className="text-xs text-[#8291A5]">Tap for workout details</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {program.days.map((day) => {
            const isToday = day.day === todayKey;
            return (
              <div
                key={day.day}
                onClick={() => {
                  playSound('click');
                  onViewDayDetail(day);
                }}
                className={`p-5 rounded-2xl border cursor-pointer transition-colors flex items-center justify-between gap-4 ${
                  isToday
                    ? 'bg-[#1C2B3D] border-[#37B7FF]/70'
                    : 'bg-[#151F2E] border-[#29384A] hover:bg-[#1C2B3D]'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`font-bold ${isToday ? 'text-[#37B7FF]' : 'text-[#8291A5]'}`}>
                      {day.day}
                    </span>
                    <span aria-hidden="true" className="text-[#4B5A6D]">·</span>
                    <span className="text-[#8291A5] font-mono tabular-nums">
                      {day.estimatedMinutes} min
                    </span>
                    {day.isRestDay && (
                      <>
                        <span aria-hidden="true" className="text-[#4B5A6D]">·</span>
                        <span className="text-[#B69CFF]">Recovery</span>
                      </>
                    )}
                  </div>
                  <div className="font-semibold text-base text-[#F5F8FC] truncate">
                    {day.title}
                  </div>
                  <div className="text-xs text-[#B7C3D2] truncate">{day.muscleGroups}</div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSound('system_alert');
                    onStartDayWorkout(day);
                  }}
                  className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Workouts Section (§10 I) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="system-label text-[#8291A5]">Custom Workouts</span>
          <button
            onClick={() => {
              playSound('click');
              onOpenCustomBuilder();
            }}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#37B7FF] flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Workout</span>
          </button>
        </div>

        {customWorkouts.length === 0 ? (
          <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-[#F5F8FC]">
                Build your own session
              </div>
              <div className="text-xs text-[#8291A5]">
                Combine any exercises with custom sets, reps, and rest timers.
              </div>
            </div>
            <button
              onClick={() => {
                playSound('click');
                onOpenCustomBuilder();
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#1688E8] text-xs font-semibold text-[#F5F8FC] shrink-0"
            >
              Create Custom Workout
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customWorkouts.map((cw) => (
              <div
                key={cw.id}
                className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-base text-[#F5F8FC] truncate">
                    {cw.name}
                  </div>
                  <div className="text-xs text-[#8291A5] font-mono tabular-nums mt-0.5">
                    {cw.exercises.length} exercises · {cw.estimatedMinutes} min
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onDeleteCustomWorkout(cw.id)}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#8291A5] hover:text-[#FF5C6C]"
                    aria-label={`Delete ${cw.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      playSound('system_alert');
                      onStartCustomWorkout(cw);
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#1688E8] text-xs font-semibold text-[#F5F8FC]"
                  >
                    Start
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Specialized Training & Cognitive Labs */}
      <div className="space-y-3">
        <span className="system-label text-[#8291A5] px-1 block">
          Specialized Disciplines & Codex
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SPECIALIZED_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                onClick={() => {
                  playSound('click');
                  onOpenSubView(mod.id);
                }}
                className="min-h-[60px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#37B7FF]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#F5F8FC] truncate">
                      {mod.label}
                    </div>
                    <div className="text-xs text-[#8291A5] truncate">{mod.desc}</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8291A5] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Regenerate Confirmation Modal */}
      {confirmRegenerate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => setConfirmRegenerate(false)}
          />
          <div className="relative w-full max-w-sm bg-[#202C3D] border border-[#29384A] rounded-3xl p-6 space-y-4 z-10">
            <h3 className="text-lg font-bold text-[#F5F8FC]">Regenerate Training Plan?</h3>
            <p className="text-sm text-[#B7C3D2]">
              This updates your weekly sessions based on your current profile and equipment. Your logged workout history stays untouched.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setConfirmRegenerate(false)}
                className="min-h-[44px] rounded-xl bg-[#151F2E] border border-[#29384A] text-sm font-medium text-[#B7C3D2]"
              >
                Cancel
              </button>
              <button
                onClick={handleRegenerateProgram}
                className="min-h-[44px] rounded-xl bg-[#1688E8] text-sm font-semibold text-[#F5F8FC]"
              >
                Regenerate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
