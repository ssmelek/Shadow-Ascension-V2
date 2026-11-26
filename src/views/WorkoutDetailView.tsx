import React, { useState } from 'react';
import { ProgramDay, ProgramExercise, WorkoutSession } from '../types/hunter';
import { getExerciseMedia } from '../utils/mediaAssets';
import { ResilientImage } from '../components/ResilientImage';
import { playSound } from '../utils/soundEffects';
import {
  ChevronRight,
  Clock,
  Play,
  X,
  Dumbbell,
  CheckCircle2,
} from 'lucide-react';

interface WorkoutDetailViewProps {
  day: ProgramDay;
  workouts: WorkoutSession[];
  onStartWorkout: (day: ProgramDay) => void;
}

export const WorkoutDetailView: React.FC<WorkoutDetailViewProps> = ({
  day,
  workouts,
  onStartWorkout,
}) => {
  const [selectedExercise, setSelectedExercise] = useState<ProgramExercise | null>(null);

  // Previous session matching this title or muscle focus
  const previousSession = workouts.find(
    (w) => w.title.toLowerCase().includes(day.title.split(' ')[0].toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Workout Hero */}
      <div className="bg-deep-system-gradient border border-[#29384A] rounded-[20px] p-6 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="system-label text-[#37B7FF]">
            {day.day} · {day.difficulty}
          </span>
          <span className="font-mono tabular-nums text-[#B7C3D2] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#37B7FF]" />
            <span>{day.estimatedMinutes} min</span>
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">{day.title}</h2>
          <p className="text-sm text-[#B7C3D2]">{day.muscleGroups}</p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#8291A5] font-mono tabular-nums pt-1 border-t border-[#29384A]">
          <span>{day.exercises.length} exercises</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#37B7FF] font-semibold">+{day.xpReward} XP reward</span>
        </div>
      </div>

      {/* Previous Performance Summary (if recorded) */}
      {previousSession && (
        <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-xs text-[#8291A5]">Previous Performance</div>
            <div className="text-sm font-semibold text-[#F5F8FC]">
              {previousSession.title} · {previousSession.date}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#36D399]">
            <CheckCircle2 className="w-4 h-4" />
            <span>{previousSession.durationMinutes} min</span>
          </span>
        </div>
      )}

      {/* Exercise List (§9.6) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="system-label text-[#8291A5]">Exercises</span>
          <span className="text-xs text-[#8291A5]">Tap any movement for form cues</span>
        </div>

        <div className="space-y-2.5">
          {day.exercises.map((ex, idx) => (
            <button
              key={`${ex.id}-${idx}`}
              onClick={() => {
                playSound('click');
                setSelectedExercise(ex);
              }}
              className="w-full p-3.5 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF]/60 hover:bg-[#1C2B3D] transition-all text-left flex items-center gap-4"
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#0D1420] border border-[#29384A] shrink-0">
                <ResilientImage
                  src={getExerciseMedia(ex.mediaType)}
                  alt={ex.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="font-semibold text-base text-[#F5F8FC] truncate">
                  {ex.name}
                </div>
                <div className="text-xs text-[#37B7FF] font-mono tabular-nums">
                  {ex.sets} sets · {ex.targetReps} reps
                </div>
                <div className="text-xs text-[#8291A5] truncate">
                  {ex.muscleGroups} · {ex.equipment}
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-[#8291A5] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Primary Action CTA */}
      <div className="pt-2">
        <button
          onClick={() => {
            playSound('system_alert');
            onStartWorkout(day);
          }}
          className="w-full min-h-[54px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] font-semibold text-base transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4" />
          <span>Start Workout</span>
        </button>
      </div>

      {/* Exercise Detail Modal (§9.7) */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/85 backdrop-blur-sm"
            onClick={() => setSelectedExercise(null)}
          />
          <div className="relative w-full max-w-lg bg-[#202C3D] border-t sm:border border-[#29384A] rounded-t-3xl sm:rounded-3xl overflow-hidden z-10 animate-sheet-up max-h-[90vh] flex flex-col">
            <div className="relative h-52 bg-[#0D1420] shrink-0">
              <ResilientImage
                src={getExerciseMedia(selectedExercise.mediaType)}
                alt={selectedExercise.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedExercise(null)}
                className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#070B12]/80 border border-[#29384A] text-[#F5F8FC]"
                aria-label="Close Exercise Detail"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              <div className="space-y-1">
                <div className="text-xs text-[#37B7FF] font-semibold">
                  {selectedExercise.equipment}
                </div>
                <h3 className="text-xl font-bold text-[#F5F8FC]">
                  {selectedExercise.name}
                </h3>
                <p className="text-sm text-[#B7C3D2]">
                  {selectedExercise.muscleGroups}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#151F2E] border border-[#29384A] text-center font-mono tabular-nums">
                <div>
                  <div className="text-[10px] text-[#8291A5] uppercase">Sets</div>
                  <div className="text-base font-bold text-[#F5F8FC]">{selectedExercise.sets}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8291A5] uppercase">Reps</div>
                  <div className="text-base font-bold text-[#F5F8FC]">{selectedExercise.targetReps}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8291A5] uppercase">Rest</div>
                  <div className="text-base font-bold text-[#37B7FF]">{selectedExercise.restSeconds}s</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="system-label text-[#8291A5]">Instructions</div>
                <ol className="space-y-2 text-sm text-[#B7C3D2] list-decimal pl-5 leading-relaxed">
                  {selectedExercise.instructions.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <button
                onClick={() => setSelectedExercise(null)}
                className="w-full min-h-[48px] rounded-xl bg-[#1688E8] text-sm font-semibold text-[#F5F8FC]"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
