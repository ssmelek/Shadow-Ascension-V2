import React, { useState } from 'react';
import { CustomWorkout, ProgramExercise } from '../types/hunter';
import { EXERCISE_LIBRARY } from '../services/programGenerator';
import { playSound } from '../utils/soundEffects';
import {
  Search,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Check,
} from 'lucide-react';

interface CustomWorkoutBuilderViewProps {
  onSaveWorkout: (workout: CustomWorkout) => void;
  onCancel: () => void;
}

const MUSCLE_FILTERS = ['All', 'Chest', 'Back', 'Shoulders', 'Core', 'Quads'];

export const CustomWorkoutBuilderView: React.FC<CustomWorkoutBuilderViewProps> = ({
  onSaveWorkout,
  onCancel,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('All');
  const [selectedExercises, setSelectedExercises] = useState<ProgramExercise[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  const filteredLibrary = EXERCISE_LIBRARY.filter((ex) => {
    const matchesSearch =
      ex.name.toLowerCase().includes(search.toLowerCase()) ||
      ex.muscleGroups.toLowerCase().includes(search.toLowerCase());
    const matchesMuscle =
      muscleFilter === 'All' ||
      ex.muscleGroups.toLowerCase().includes(muscleFilter.toLowerCase());
    return matchesSearch && matchesMuscle;
  });

  const handleAddExercise = (ex: ProgramExercise) => {
    playSound('click');
    setValidationError(null);
    setSelectedExercises([...selectedExercises, { ...ex }]);
  };

  const handleRemove = (idx: number) => {
    playSound('click');
    setSelectedExercises(selectedExercises.filter((_, i) => i !== idx));
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= selectedExercises.length) return;
    playSound('click');
    const copy = [...selectedExercises];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSelectedExercises(copy);
  };

  const handleUpdateExercise = (
    idx: number,
    field: 'sets' | 'targetReps' | 'restSeconds',
    val: string | number
  ) => {
    setSelectedExercises(
      selectedExercises.map((ex, i) => (i === idx ? { ...ex, [field]: val } : ex))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setValidationError('Please enter a workout name.');
      return;
    }
    if (selectedExercises.length === 0) {
      setValidationError('Add at least one exercise to save this workout.');
      return;
    }

    const totalMinutes = Math.max(
      15,
      selectedExercises.reduce((acc, ex) => acc + ex.sets * 3, 0)
    );

    const workout: CustomWorkout = {
      id: `cw-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Custom training session',
      estimatedMinutes: totalMinutes,
      exercises: selectedExercises,
      createdAt: new Date().toISOString().split('T')[0],
    };

    playSound('quest_complete');
    onSaveWorkout(workout);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-16 animate-fade-in">
      {/* Workout Meta */}
      <div className="bg-[#151F2E] border border-[#29384A] rounded-2xl p-5 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#B7C3D2] block">
            Workout Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setValidationError(null);
            }}
            placeholder="e.g., Upper Body Strength Split"
            className="w-full h-12 px-4 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#B7C3D2] block">
            Description (Optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Target focus or training notes"
            className="w-full h-11 px-4 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] focus:outline-none"
          />
        </div>
      </div>

      {/* Selected Exercises Sequence */}
      <div className="bg-[#151F2E] border border-[#29384A] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="system-label text-[#37B7FF]">
            Selected Exercises ({selectedExercises.length})
          </span>
        </div>

        {selectedExercises.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#0D1420] border border-[#29384A] text-center text-sm text-[#8291A5]">
            Choose exercises from the library below to build your workout.
          </div>
        ) : (
          <div className="space-y-3">
            {selectedExercises.map((ex, idx) => (
              <div
                key={`${ex.id}-${idx}`}
                className="p-4 rounded-xl bg-[#0D1420] border border-[#29384A] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#F5F8FC]">
                      {idx + 1}. {ex.name}
                    </div>
                    <div className="text-xs text-[#8291A5]">{ex.muscleGroups}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#B7C3D2] hover:bg-[#1C2B3D] disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === selectedExercises.length - 1}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#B7C3D2] hover:bg-[#1C2B3D] disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#FF5C6C] hover:bg-[#FF5C6C]/10"
                      aria-label="Remove exercise"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  <div>
                    <label className="text-[#8291A5] block mb-1">Sets</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={ex.sets}
                      onChange={(e) =>
                        handleUpdateExercise(idx, 'sets', Math.max(1, parseInt(e.target.value, 10) || 1))
                      }
                      className="w-full h-10 px-3 rounded-lg bg-[#151F2E] border border-[#29384A] text-[#F5F8FC] font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[#8291A5] block mb-1">Target Reps</label>
                    <input
                      type="text"
                      value={ex.targetReps}
                      onChange={(e) => handleUpdateExercise(idx, 'targetReps', e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#151F2E] border border-[#29384A] text-[#F5F8FC] font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[#8291A5] block mb-1">Rest (sec)</label>
                    <input
                      type="number"
                      min={15}
                      step={15}
                      max={300}
                      value={ex.restSeconds}
                      onChange={(e) =>
                        handleUpdateExercise(idx, 'restSeconds', parseInt(e.target.value, 10) || 60)
                      }
                      className="w-full h-10 px-3 rounded-lg bg-[#151F2E] border border-[#29384A] text-[#F5F8FC] font-mono tabular-nums"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Exercise Search & Library */}
      <div className="bg-[#151F2E] border border-[#29384A] rounded-2xl p-5 space-y-4">
        <span className="system-label text-[#8291A5]">Exercise Library</span>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8291A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises or muscle groups"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {MUSCLE_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setMuscleFilter(cat)}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                muscleFilter === cat
                  ? 'bg-[#1688E8] text-[#F5F8FC]'
                  : 'bg-[#0D1420] border border-[#29384A] text-[#B7C3D2]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
          {filteredLibrary.map((ex) => {
            const added = selectedExercises.some((s) => s.id === ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleAddExercise(ex)}
                className="p-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] hover:border-[#37B7FF] text-left flex items-center justify-between gap-2 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#F5F8FC] truncate">
                    {ex.name}
                  </div>
                  <div className="text-xs text-[#8291A5] truncate">{ex.muscleGroups}</div>
                </div>
                {added ? (
                  <Check className="w-4 h-4 text-[#36D399] shrink-0" />
                ) : (
                  <Plus className="w-4 h-4 text-[#37B7FF] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {validationError && (
        <div className="p-3.5 rounded-xl bg-[#FF5C6C]/15 border border-[#FF5C6C]/50 text-xs text-[#FF5C6C] font-medium">
          {validationError}
        </div>
      )}

      {/* Save / Cancel Bar */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[52px] rounded-[14px] bg-[#151F2E] border border-[#29384A] text-sm font-semibold text-[#B7C3D2]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="min-h-[52px] rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Save Workout</span>
        </button>
      </div>
    </form>
  );
};
