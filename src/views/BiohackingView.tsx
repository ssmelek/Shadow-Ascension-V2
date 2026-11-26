import React, { useState } from 'react';
import { BiohackingMetrics } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Cpu,
  Heart,
  Moon,
  Activity,
  Footprints,
  Droplets,
  Zap,
  BatteryCharging,
  Sparkles,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

interface BiohackingViewProps {
  onRefresh: () => void;
}

export const BiohackingView: React.FC<BiohackingViewProps> = ({ onRefresh }) => {
  const [metrics, setMetrics] = useState<BiohackingMetrics>(HunterStorage.getBiohacking());

  // Input states
  const [sleepHours, setSleepHours] = useState<number>(metrics.sleepHours);
  const [sleepQuality, setSleepQuality] = useState<number>(metrics.sleepQuality);
  const [hrv, setHrv] = useState<number>(metrics.hrvMs || 64);
  const [rhr, setRhr] = useState<number>(metrics.restingHeartRate || 58);
  const [steps, setSteps] = useState<number>(metrics.dailySteps);
  const [stress, setStress] = useState<number>(metrics.stressScore);
  const [energy, setEnergy] = useState<number>(metrics.energyScore);
  const [mood, setMood] = useState<number>(metrics.moodScore);

  // Evidence-informed multi-factor composite readiness formula
  const computeReadiness = (
    sHours: number,
    sQual: number,
    hrvVal: number,
    rhrVal: number,
    stressVal: number,
    energyVal: number
  ) => {
    // Baseline score calculation
    let score = 50;

    // Sleep contribution (max +20)
    if (sHours >= 7.5) score += 15;
    else if (sHours >= 6.5) score += 8;
    else score -= 10;
    score += (sQual - 70) * 0.2;

    // HRV contribution (higher is generally higher parasympathetic tone)
    if (hrvVal >= 60) score += 15;
    else if (hrvVal >= 45) score += 5;
    else score -= 10;

    // RHR contribution (lower is better cardiorespiratory efficiency)
    if (rhrVal <= 60) score += 10;
    else if (rhrVal > 70) score -= 8;

    // Stress & Energy
    score -= (stressVal - 3) * 3;
    score += (energyVal - 5) * 2;

    const clamped = Math.max(15, Math.min(98, Math.round(score)));

    let explanation = '';
    if (clamped >= 80) {
      explanation = 'High recovery readiness. Autonomic nervous system is restored. 100% capacity for heavy resistance or explosive calisthenics.';
    } else if (clamped >= 60) {
      explanation = 'Moderate readiness. Neuromuscular recovery is adequate. Proceed with standard volume; avoid testing max PR attempts today.';
    } else {
      explanation = 'Compromised readiness. Sympathetic tone elevated or sleep deficit detected. Recommend deload volume or mobility and breathwork.';
    }

    return { score: clamped, explanation };
  };

  const handleUpdate = () => {
    playSound('quest_complete');
    const { score, explanation } = computeReadiness(sleepHours, sleepQuality, hrv, rhr, stress, energy);

    const updated: BiohackingMetrics = {
      date: new Date().toISOString().split('T')[0],
      sleepHours,
      sleepQuality,
      hrvMs: hrv,
      restingHeartRate: rhr,
      dailySteps: steps,
      hydrationLiters: metrics.hydrationLiters,
      stressScore: stress,
      energyScore: energy,
      moodScore: mood,
      recoveryReadinessScore: score,
      readinessExplanation: explanation
    };

    HunterStorage.saveBiohacking(updated);
    setMetrics(updated);
    HunterStorage.addXp(40);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#38BDF8] uppercase tracking-wider">
              [ BIOHACKING & RECOVERY LABORATORY ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Multi-Factor Physiological Telemetry</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            PHYSIOLOGICAL READINESS ENGINE
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Recovery is not passive idleness; it is an active biological discipline. Monitor sleep architecture, HRV trends, resting heart rate, and systemic stress to optimize neuromuscular output without overtraining.
          </p>
        </div>
      </div>

      {/* Composite Recovery Score Gauge */}
      <div className="bg-gradient-to-r from-[#101629] via-[#151D32] to-[#101629] border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-6">
          <div className="relative flex items-center justify-center">
            <div className="w-28 h-28 rounded-full border-4 border-slate-800 flex items-center justify-center bg-[#080B14]">
              <div className="text-center">
                <span className="text-3xl font-extrabold font-mono text-white">
                  {metrics.recoveryReadinessScore}
                </span>
                <span className="text-[10px] font-mono text-slate-400 block -mt-1">/100</span>
              </div>
            </div>
            <div
              className={`absolute inset-0 rounded-full border-4 border-t-transparent animate-spin-slow ${
                metrics.recoveryReadinessScore >= 80
                  ? 'border-[#34D399]'
                  : metrics.recoveryReadinessScore >= 60
                  ? 'border-[#38BDF8]'
                  : 'border-red-500'
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-mono text-[#38BDF8] uppercase tracking-wider">
              Systemic Readiness Assessment
            </div>
            <h3 className="text-lg font-bold text-white font-['Orbitron']">
              {metrics.recoveryReadinessScore >= 80
                ? 'PRIMED FOR HIGH INTENSITY'
                : metrics.recoveryReadinessScore >= 60
                ? 'MAINTENANCE TRAINING STATE'
                : 'STRUCTURAL DELOAD RECOMMENDED'}
            </h3>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              {metrics.readinessExplanation}
            </p>
          </div>
        </div>

        <button
          onClick={handleUpdate}
          className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wider text-slate-950 bg-[#38BDF8] hover:bg-[#0ea5e9] transition-all shadow-md shadow-[#38BDF8]/20 flex items-center gap-2 shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          <span>RECALCULATE READINESS</span>
        </button>
      </div>

      {/* Inputs & Sensor Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Sleep Duration */}
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Sleep Architecture</span>
            <Moon className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Duration: {sleepHours} hours</label>
            <input
              type="range"
              min="4"
              max="11"
              step="0.1"
              value={sleepHours}
              onChange={(e) => setSleepHours(parseFloat(e.target.value))}
              className="w-full accent-[#8B5CF6]"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Quality: {sleepQuality}%</label>
            <input
              type="range"
              min="30"
              max="100"
              value={sleepQuality}
              onChange={(e) => setSleepQuality(parseInt(e.target.value))}
              className="w-full accent-[#8B5CF6]"
            />
          </div>
        </div>

        {/* HRV & RHR */}
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Cardiovascular Autonomic</span>
            <Heart className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">HRV: {hrv} ms (RMSSD)</label>
            <input
              type="range"
              min="20"
              max="120"
              value={hrv}
              onChange={(e) => setHrv(parseInt(e.target.value))}
              className="w-full accent-red-400"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Resting Heart Rate: {rhr} bpm</label>
            <input
              type="range"
              min="40"
              max="90"
              value={rhr}
              onChange={(e) => setRhr(parseInt(e.target.value))}
              className="w-full accent-red-400"
            />
          </div>
        </div>

        {/* Steps & Activity */}
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Locomotion & Steps</span>
            <Footprints className="w-4 h-4 text-[#34D399]" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Daily Steps</label>
            <input
              type="number"
              step="500"
              value={steps}
              onChange={(e) => setSteps(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-sm font-mono font-bold text-white text-center focus:outline-none focus:border-[#34D399]"
            />
          </div>
          <div className="text-[11px] text-slate-500 font-mono text-center">
            Target: 8,000–10,000 steps daily baseline
          </div>
        </div>

        {/* Subjective Fatigue & Stress */}
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Subjective Energy</span>
            <Zap className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Subjective Energy: {energy}/10</label>
            <input
              type="range"
              min="1"
              max="10"
              value={energy}
              onChange={(e) => setEnergy(parseInt(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Life Stress: {stress}/10</label>
            <input
              type="range"
              min="1"
              max="10"
              value={stress}
              onChange={(e) => setStress(parseInt(e.target.value))}
              className="w-full accent-[#EF4444]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
