import React, { useState } from 'react';
import { HunterProfile, MonthlyTransformationReport } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  TrendingUp,
  Scale,
  Activity,
  Dumbbell,
  BookOpen,
  Moon,
  Award,
  Sparkles,
  Download,
  Calendar,
  Layers
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface AnalyticsTransformationViewProps {
  profile: HunterProfile;
}

export const AnalyticsTransformationView: React.FC<AnalyticsTransformationViewProps> = ({ profile }) => {
  const [reports, setReports] = useState<MonthlyTransformationReport[]>(HunterStorage.getTransformationReports());
  const [activeChart, setActiveChart] = useState<'weight' | 'volume' | 'calisthenics'>('weight');

  const measurements = HunterStorage.getMeasurements();
  const workouts = HunterStorage.getWorkouts();

  const weightTrendData = measurements.length > 0
    ? measurements.slice(-6).map((m, idx) => ({
        week: idx === measurements.slice(-6).length - 1 ? 'Current' : m.date.slice(5),
        weight: m.weightLbs,
        leanMass: Math.round(m.weightLbs * (1 - (m.bodyFatPercent ?? profile.bodyFatPercentage) / 100) * 10) / 10,
        bodyFat: m.bodyFatPercent ?? profile.bodyFatPercentage,
      }))
    : [
        {
          week: 'Baseline',
          weight: profile.currentWeightLbs,
          leanMass: Math.round(profile.currentWeightLbs * (1 - profile.bodyFatPercentage / 100) * 10) / 10,
          bodyFat: profile.bodyFatPercentage,
        },
      ];

  const volumeTonnageData = workouts.length > 0
    ? workouts
        .slice(0, 6)
        .reverse()
        .map((w) => ({
          week: w.date.slice(5),
          tonnage: w.exercises.reduce(
            (acc, ex) =>
              acc +
              ex.sets
                .filter((s) => s.completed)
                .reduce((sa, s) => sa + (s.weightLbs || 0) * (s.reps || 0), 0),
            0
          ),
          sessions: 1,
        }))
    : [{ week: 'Start', tonnage: 0, sessions: 0 }];

  const calisthenicsRepData = [
    { exercise: 'Strict Push-Ups', baseline: 15, current: 15, ssTarget: 40 },
    { exercise: 'Dead-Hang Pull-Ups', baseline: 5, current: 5, ssTarget: 25 },
    { exercise: 'Parallel Dips', baseline: 8, current: 8, ssTarget: 30 },
    { exercise: 'Strict Muscle-Ups', baseline: 0, current: 0, ssTarget: 20 },
    { exercise: 'Pistol Squats (each leg)', baseline: 0, current: 0, ssTarget: 10 },
  ];

  const handleExportReport = () => {
    playSound('quest_complete');
    const reportText = `SHADOW ASCENSION: TRANSFORMATION DOSSIER
Player: ${profile.name} (Callsign: ${profile.codename})
Current Rank: ${profile.currentRank} (Level ${profile.level}, ${profile.totalXp} XP)
Current Weight: ${profile.currentWeightLbs} lbs (Target: ${profile.targetWeightLbs} lbs)
Body Fat: ${profile.bodyFatPercentage}%
Daily Protein Target: ${profile.dailyProteinTargetGrams}g

Transformation Summary:
Primary Objective: ${profile.primaryObjective}
Workouts Logged: ${workouts.length}
Generated on ${new Date().toLocaleDateString()}.`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Hunter_${profile.codename}_Transformation_Report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#38BDF8] uppercase tracking-wider">
              <span>[ TRANSFORMATION & ANALYTICS INTELLIGENCE ]</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">Longitudinal Physiological Telemetry</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
              CAPABILITY & BODY RECOMPOSITION
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              We do not measure evolution merely by body composition or weight scale loss. We monitor capability gains (muscle-up reps, pulling volume, tendon stiffness) alongside body recomp metrics.
            </p>
          </div>

          <button
            onClick={handleExportReport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-[#38BDF8] hover:bg-[#0ea5e9] transition-all shadow-md shadow-[#38BDF8]/20 self-start md:self-auto"
          >
            <Download className="w-4 h-4" />
            <span>EXPORT TRANSFORMATION DOSSIER</span>
          </button>
        </div>
      </div>

      {/* Analytics Graph Switcher Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-[#101629] border border-slate-800 rounded-xl w-fit">
        <button
          onClick={() => { playSound('click'); setActiveChart('weight'); }}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            activeChart === 'weight'
              ? 'bg-[#38BDF8] text-slate-950 font-bold shadow-md shadow-[#38BDF8]/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Weight & Lean Mass Trends
        </button>
        <button
          onClick={() => { playSound('click'); setActiveChart('volume'); }}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            activeChart === 'volume'
              ? 'bg-[#38BDF8] text-slate-950 font-bold shadow-md shadow-[#38BDF8]/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Training Volume Tonnage
        </button>
        <button
          onClick={() => { playSound('click'); setActiveChart('calisthenics'); }}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            activeChart === 'calisthenics'
              ? 'bg-[#38BDF8] text-slate-950 font-bold shadow-md shadow-[#38BDF8]/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Calisthenics Skill Trajectory
        </button>
      </div>

      {/* Main Chart Card */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white font-['Orbitron']">
              {activeChart === 'weight'
                ? 'Scale Weight & Estimated Lean Mass Progression (lbs)'
                : activeChart === 'volume'
                ? 'Weekly Resistance Training Volume (Total Tonnage Lbs)'
                : 'Calisthenics Benchmark Progression vs SS Target'}
            </h3>
            <p className="text-xs text-slate-400">
              {activeChart === 'weight'
                ? 'Tracking fat loss while preserving or expanding contractile tissue.'
                : activeChart === 'volume'
                ? 'Systematic progressive overload without excessive nervous system fatigue.'
                : 'Direct physical competence ladder toward SS-Rank requirements.'}
            </p>
          </div>
          <span className="text-xs font-mono text-[#38BDF8] font-bold">LIVE TELEMETRY</span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            {activeChart === 'weight' ? (
              <AreaChart data={weightTrendData}>
                <defs>
                  <linearGradient id="colorWeight" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorLean" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="5%" stopColor="#34D399" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#34D399" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="week" stroke="#64748B" tick={{ fontSize: 11 }} />
                <YAxis domain={[160, 230]} stroke="#64748B" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#080B14', borderColor: '#334155', borderRadius: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#EF4444"
                  fillOpacity={1}
                  fill="url(#colorWeight)"
                  name="Total Scale Weight (lbs)"
                />
                <Area
                  type="monotone"
                  dataKey="leanMass"
                  stroke="#34D399"
                  fillOpacity={1}
                  fill="url(#colorLean)"
                  name="Estimated Lean Mass (lbs)"
                />
              </AreaChart>
            ) : activeChart === 'volume' ? (
              <BarChart data={volumeTonnageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="week" stroke="#64748B" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748B" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#080B14', borderColor: '#334155', borderRadius: '12px' }}
                />
                <Bar dataKey="tonnage" fill="#8B5CF6" radius={[6, 6, 0, 0]} name="Total Tonnage Lbs" />
              </BarChart>
            ) : (
              <BarChart data={calisthenicsRepData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis type="number" stroke="#64748B" tick={{ fontSize: 11 }} />
                <YAxis dataKey="exercise" type="category" stroke="#64748B" tick={{ fontSize: 10 }} width={140} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#080B14', borderColor: '#334155', borderRadius: '12px' }}
                />
                <Bar dataKey="current" fill="#38BDF8" name="Verified Reps" radius={[0, 4, 4, 0]} />
                <Bar dataKey="ssTarget" fill="#334155" name="SS Target Standard" radius={[0, 4, 4, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Transformation Reports Cards */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white font-['Orbitron']">
              Monthly Transformation Dossiers
            </h3>
            <p className="text-xs text-slate-400">
              Comprehensive synthesis of physical, intellectual, and mental adaptation.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {reports.length} Monthly Dossiers Compiled
          </span>
        </div>

        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report.id}
              className="p-5 rounded-xl bg-[#080B14] border border-slate-800 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#38BDF8]" />
                  <span className="font-bold text-sm text-white font-['Orbitron']">
                    {report.month} Report
                  </span>
                </div>
                <div className="text-xs font-mono text-[#34D399]">
                  Weight Shift: {report.startWeightLbs} $\to$ {report.endWeightLbs} lbs (-{(report.startWeightLbs - report.endWeightLbs).toFixed(1)} lbs)
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-[#101629]">
                  <div className="text-slate-500 text-[10px]">TOTAL WORKOUTS</div>
                  <div className="text-slate-200 font-bold">{report.totalWorkouts} Sessions</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#101629]">
                  <div className="text-slate-500 text-[10px]">VOLUME TONNAGE</div>
                  <div className="text-slate-200 font-bold">{report.totalVolumeTonnageLbs.toLocaleString()} lbs</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#101629]">
                  <div className="text-slate-500 text-[10px]">SCHOLAR STUDY</div>
                  <div className="text-slate-200 font-bold">{report.readingMinutes} Minutes</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#101629]">
                  <div className="text-slate-500 text-[10px]">MEDITATION CADENCE</div>
                  <div className="text-slate-200 font-bold">{report.meditationMinutes} Minutes</div>
                </div>
              </div>

              <div className="text-xs text-slate-300 italic pt-1 border-t border-slate-800/80">
                Hunter Assessment: &quot;{report.hunterAssessmentSummary}&quot;
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
