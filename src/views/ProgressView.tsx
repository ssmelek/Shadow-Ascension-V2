import React, { useState } from 'react';
import {
  BodyMeasurementLog,
  HunterProfile,
  WorkoutSession,
} from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import {
  convertWeightValue,
  toLbsFromDisplay,
} from '../services/programGenerator';
import { playSound } from '../utils/soundEffects';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Calendar,
  ChevronRight,
  Plus,
  X,
  Dumbbell,
  CheckCircle2,
  FileText,
} from 'lucide-react';

interface ProgressViewProps {
  profile: HunterProfile;
  workouts: WorkoutSession[];
  measurements: BodyMeasurementLog[];
  onRefresh: () => void;
  onStartFirstQuest: () => void;
  onOpenSubView: (subView: string) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  profile,
  workouts,
  measurements,
  onRefresh,
  onStartFirstQuest,
  onOpenSubView,
}) => {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutSession | null>(null);
  const [logModalOpen, setLogModalOpen] = useState(false);

  const prefs = HunterStorage.getPreferences();
  const unit = prefs.weightUnit;

  // Measurement form
  const [weightInput, setWeightInput] = useState<number>(() =>
    convertWeightValue(profile.currentWeightLbs, unit)
  );
  const [bfInput, setBfInput] = useState<number>(profile.bodyFatPercentage || 25);
  const [waistInput, setWaistInput] = useState<number>(profile.waistInches || 38);
  const [chestInput, setChestInput] = useState<number>(43);
  const [armsInput, setArmsInput] = useState<number>(15.4);

  // Filter workouts by period
  const cutoffDate = new Date();
  if (period === 'week') cutoffDate.setDate(cutoffDate.getDate() - 7);
  else if (period === 'month') cutoffDate.setDate(cutoffDate.getDate() - 30);
  else cutoffDate.setDate(cutoffDate.getDate() - 365);
  const cutoffStr = cutoffDate.toISOString().split('T')[0];

  const periodWorkouts = workouts.filter((w) => w.date >= cutoffStr);
  const totalMinutes = periodWorkouts.reduce((acc, w) => acc + (w.durationMinutes || 0), 0);
  const totalHours = Math.floor(totalMinutes / 60);
  const remMinutes = totalMinutes % 60;
  const activeDaysCount = new Set(periodWorkouts.map((w) => w.date)).size;

  // Build Frequency & Volume chart data from real workout records
  const chartWorkouts = [...periodWorkouts].slice(0, 8).reverse().map((w) => {
    const volLbs = w.exercises.reduce(
      (a, ex) =>
        a +
        ex.sets
          .filter((s) => s.completed)
          .reduce((sa, s) => sa + (s.weightLbs || 0) * (s.reps || 0), 0),
      0
    );
    return {
      date: w.date.slice(5),
      minutes: w.durationMinutes,
      volume: unit === 'kg' ? Math.round(volLbs * 0.453592) : volLbs,
    };
  });

  // Bodyweight chart data
  const weightChartData = measurements.map((m) => ({
    date: m.date.slice(5),
    weight: convertWeightValue(m.weightLbs, unit),
  }));

  const handleSaveMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('quest_complete');
    const weightLbs = toLbsFromDisplay(weightInput, unit);
    const newLog: BodyMeasurementLog = {
      id: `bm-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      weightLbs,
      bodyFatPercent: bfInput,
      waistInches: waistInput,
      chestInches: chestInput,
      armsInches: armsInput,
    };
    HunterStorage.addMeasurement(newLog);
    HunterStorage.saveProfile({
      ...profile,
      currentWeightLbs: weightLbs,
      bodyFatPercentage: bfInput,
      waistInches: waistInput,
    });
    setLogModalOpen(false);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Header & Period Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="system-label text-[#37B7FF]">Real-World Telemetry</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC]">Progress</h1>
        </div>

        <div className="flex items-center p-1 rounded-xl bg-[#151F2E] border border-[#29384A] self-start sm:self-auto">
          {(['week', 'month', 'year'] as const).map((p) => (
            <button
              key={p}
              onClick={() => {
                playSound('click');
                setPeriod(p);
              }}
              className={`min-h-[36px] px-4 rounded-lg text-xs font-semibold capitalize transition-colors ${
                period === p
                  ? 'bg-[#1688E8] text-[#F5F8FC]'
                  : 'text-[#8291A5] hover:text-[#F5F8FC]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards (§10 E2) */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#151F2E] border border-[#29384A]">
          <div className="text-xs text-[#8291A5]">Workouts</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#F5F8FC] font-mono tabular-nums mt-1">
            {periodWorkouts.length}
          </div>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-[#151F2E] border border-[#29384A]">
          <div className="text-xs text-[#8291A5]">Training Time</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#37B7FF] font-mono tabular-nums mt-1">
            {totalHours}h {remMinutes}m
          </div>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-[#151F2E] border border-[#29384A]">
          <div className="text-xs text-[#8291A5]">Active Days</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#36D399] font-mono tabular-nums mt-1">
            {activeDaysCount}
          </div>
        </div>
      </div>

      {/* Physical Progress vs System Stats Clear Distinction (§1.4) */}
      <div className="p-4 rounded-2xl bg-[#0D1420] border border-[#29384A] flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-6">
          <div>
            <span className="text-[#8291A5] block">Physical Bodyweight</span>
            <span className="text-sm font-bold text-[#F5F8FC] font-mono tabular-nums">
              {convertWeightValue(profile.currentWeightLbs, unit)} {unit} (Target {convertWeightValue(profile.targetWeightLbs, unit)} {unit})
            </span>
          </div>
          <div className="border-l border-[#29384A] pl-6">
            <span className="text-[#8291A5] block">System Standing</span>
            <span className="text-sm font-bold text-[#37B7FF] font-mono tabular-nums">
              Rank {profile.currentRank} · Level {profile.level} ({profile.totalXp} XP)
            </span>
          </div>
        </div>
        <button
          onClick={() => {
            playSound('click');
            onOpenSubView('analytics');
          }}
          className="text-xs font-semibold text-[#37B7FF] hover:text-[#77DAFF] flex items-center gap-1"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Full Transformation Reports</span>
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Training Duration / Frequency Chart */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#F5F8FC]">Workout Duration</h3>
              <p className="text-xs text-[#8291A5]">Minutes per logged session</p>
            </div>
            <span className="text-xs font-mono text-[#37B7FF]">Minutes</span>
          </div>

          {chartWorkouts.length === 0 ? (
            <div className="h-52 flex flex-col items-center justify-center text-center space-y-3 bg-[#0D1420] rounded-xl p-4">
              <p className="text-sm text-[#B7C3D2]">
                Your session duration chart will populate after your first completed workout.
              </p>
              <button
                onClick={onStartFirstQuest}
                className="min-h-[44px] px-4 rounded-xl bg-[#1688E8] text-xs font-semibold text-[#F5F8FC]"
              >
                Start First Quest
              </button>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartWorkouts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#29384A" />
                  <XAxis dataKey="date" stroke="#8291A5" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#8291A5" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D1420',
                      borderColor: '#29384A',
                      borderRadius: '12px',
                      color: '#F5F8FC',
                    }}
                  />
                  <Bar dataKey="minutes" fill="#37B7FF" radius={[6, 6, 0, 0]} name="Minutes" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bodyweight & Measurements Trend */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#F5F8FC]">Bodyweight Trend</h3>
              <p className="text-xs text-[#8291A5]">Recorded scale weight ({unit})</p>
            </div>
            <button
              onClick={() => {
                playSound('click');
                setLogModalOpen(true);
              }}
              className="min-h-[38px] px-3 rounded-xl bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#37B7FF] flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Weight</span>
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#29384A" />
                <XAxis dataKey="date" stroke="#8291A5" tick={{ fontSize: 11 }} />
                <YAxis
                  domain={['auto', 'auto']}
                  stroke="#8291A5"
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1420',
                    borderColor: '#29384A',
                    borderRadius: '12px',
                    color: '#F5F8FC',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#36D399"
                  strokeWidth={2.5}
                  dot={{ fill: '#36D399', r: 4 }}
                  name={`Weight (${unit})`}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Latest Body Measurements Strip */}
      {measurements.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-3">
          <div className="flex items-center justify-between">
            <span className="system-label text-[#8291A5]">Latest Measurements</span>
            <span className="text-xs font-mono text-[#8291A5]">
              {measurements[measurements.length - 1].date}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm font-mono tabular-nums">
            <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
              <div className="text-[11px] text-[#8291A5]">Body Fat</div>
              <div className="font-bold text-[#F5F8FC] mt-0.5">
                {measurements[measurements.length - 1].bodyFatPercent ?? profile.bodyFatPercentage}%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
              <div className="text-[11px] text-[#8291A5]">Waist</div>
              <div className="font-bold text-[#F5F8FC] mt-0.5">
                {measurements[measurements.length - 1].waistInches ?? profile.waistInches} in
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
              <div className="text-[11px] text-[#8291A5]">Chest</div>
              <div className="font-bold text-[#F5F8FC] mt-0.5">
                {measurements[measurements.length - 1].chestInches ?? 43.0} in
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#0D1420] border border-[#29384A]">
              <div className="text-[11px] text-[#8291A5]">Arms</div>
              <div className="font-bold text-[#F5F8FC] mt-0.5">
                {measurements[measurements.length - 1].armsInches ?? 15.4} in
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chronological Workout History (§10 E4) */}
      <div className="space-y-3">
        <span className="system-label text-[#8291A5] px-1 block">Workout History</span>

        {periodWorkouts.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#151F2E] border border-[#29384A] text-center space-y-4">
            <Dumbbell className="w-8 h-8 text-[#37B7FF] mx-auto" />
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#F5F8FC]">Your journey begins here.</h3>
              <p className="text-sm text-[#B7C3D2]">
                Complete your first quest to begin building your training history.
              </p>
            </div>
            <button
              onClick={onStartFirstQuest}
              className="min-h-[48px] px-6 rounded-[14px] bg-[#1688E8] text-sm font-semibold text-[#F5F8FC]"
            >
              Start First Quest
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {periodWorkouts.map((w) => (
              <button
                key={w.id}
                onClick={() => {
                  playSound('click');
                  setSelectedWorkout(w);
                }}
                className="w-full p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left transition-colors flex items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="font-semibold text-base text-[#F5F8FC] truncate">
                    {w.title}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#8291A5] font-mono tabular-nums">
                    <span>{w.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{w.durationMinutes} min</span>
                    <span aria-hidden="true">·</span>
                    <span>{w.exercises.length} exercises</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#36D399]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Completed</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#8291A5]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Workout History Detail Modal */}
      {selectedWorkout && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => setSelectedWorkout(null)}
          />
          <div className="relative w-full max-w-lg bg-[#202C3D] border-t sm:border border-[#29384A] rounded-t-3xl sm:rounded-3xl p-6 space-y-4 z-10 max-h-[85vh] overflow-y-auto animate-sheet-up">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="system-label text-[#36D399]">Completed Session</span>
                <h3 className="text-xl font-bold text-[#F5F8FC] mt-0.5">
                  {selectedWorkout.title}
                </h3>
                <div className="text-xs text-[#8291A5] font-mono tabular-nums mt-0.5">
                  {selectedWorkout.date} · {selectedWorkout.durationMinutes} min · +{selectedWorkout.xpEarned} XP
                </div>
              </div>
              <button
                onClick={() => setSelectedWorkout(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#8291A5] hover:text-[#F5F8FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {selectedWorkout.exercises.map((ex, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-2"
                >
                  <div className="font-semibold text-sm text-[#F5F8FC]">
                    {ex.exerciseName}
                  </div>
                  <div className="space-y-1 text-xs font-mono tabular-nums text-[#B7C3D2]">
                    {ex.sets.map((s) => (
                      <div key={s.setNumber} className="flex justify-between">
                        <span>Set {s.setNumber}</span>
                        <span>
                          {s.weightLbs > 0
                            ? `${convertWeightValue(s.weightLbs, unit)} ${unit} × `
                            : ''}
                          {s.reps} reps
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Log Weight / Measurement Modal */}
      {logModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm"
            onClick={() => setLogModalOpen(false)}
          />
          <form
            onSubmit={handleSaveMeasurement}
            className="relative w-full max-w-md bg-[#202C3D] border-t sm:border border-[#29384A] rounded-t-3xl sm:rounded-3xl p-6 space-y-4 z-10 animate-sheet-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#F5F8FC]">Log Measurements</h3>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#8291A5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[#B7C3D2] block mb-1">Weight ({unit})</label>
                <input
                  type="number"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(parseFloat(e.target.value) || 0)}
                  className="w-full h-11 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] text-[#F5F8FC] font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="text-[#B7C3D2] block mb-1">Body Fat (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={bfInput}
                  onChange={(e) => setBfInput(parseFloat(e.target.value) || 0)}
                  className="w-full h-11 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] text-[#F5F8FC] font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="text-[#B7C3D2] block mb-1">Waist (in)</label>
                <input
                  type="number"
                  step="0.1"
                  value={waistInput}
                  onChange={(e) => setWaistInput(parseFloat(e.target.value) || 0)}
                  className="w-full h-11 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] text-[#F5F8FC] font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="text-[#B7C3D2] block mb-1">Arms (in)</label>
                <input
                  type="number"
                  step="0.1"
                  value={armsInput}
                  onChange={(e) => setArmsInput(parseFloat(e.target.value) || 0)}
                  className="w-full h-11 px-3 rounded-xl bg-[#151F2E] border border-[#29384A] text-[#F5F8FC] font-mono tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[50px] rounded-xl bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-sm font-semibold transition-colors"
            >
              Save Measurement
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
