import React, { useState } from 'react';
import { HunterProfile, RoadmapPhase } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { HunterEmblem } from './HunterEmblem';
import { playSound } from '../utils/soundEffects';
import {
  Compass,
  CheckCircle2,
  X,
  Award,
  Clock,
  Sparkles,
  ChevronRight,
  Shield,
  Zap,
  Activity
} from 'lucide-react';

interface OnboardingRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: HunterProfile;
  onRefresh: () => void;
}

export const OnboardingRoadmapModal: React.FC<OnboardingRoadmapModalProps> = ({
  isOpen,
  onClose,
  profile,
  onRefresh
}) => {
  const [activeStep, setActiveStep] = useState<'roadmap' | 'assessment'>('roadmap');
  const roadmapPhases = HunterStorage.getRoadmap();

  // Baseline assessment state
  const [pushupTest, setPushupTest] = useState<number>(18);
  const [deadHangTest, setDeadHangTest] = useState<number>(45);
  const [squatTest, setSquatTest] = useState<number>(25);
  const [rhrTest, setRhrTest] = useState<number>(62);
  const [assessmentSaved, setAssessmentSaved] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSaveAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('quest_complete');

    // Update attributes based on baseline tests
    const currentAttrs = HunterStorage.getAttributes();
    currentAttrs.str = Math.min(100, Math.round(pushupTest * 1.5));
    currentAttrs.gripStrength = Math.min(100, Math.round(deadHangTest * 1.2));
    currentAttrs.relativeStrength = Math.min(100, Math.round((pushupTest + squatTest) * 0.8));
    HunterStorage.saveAttributes(currentAttrs);

    setAssessmentSaved(true);
    setTimeout(() => {
      setAssessmentSaved(false);
      setActiveStep('roadmap');
    }, 1500);

    HunterStorage.addXp(150);
    onRefresh();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-4xl bg-[#101629] border border-slate-700 rounded-3xl p-6 lg:p-8 space-y-6 shadow-2xl z-10 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#38BDF8] uppercase">
                [ HUNTER SYSTEM INITIALIZATION ]
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">Roadmap & Baseline Protocol</span>
            </div>
            <h2 className="text-xl lg:text-2xl font-extrabold text-white font-['Orbitron']">
              PERSONALIZED EVOLUTION ROADMAP
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Target trajectory: {profile.currentWeightLbs} lbs (25% BF) to {profile.targetWeightLbs} lbs (&lt;15% BF), starting at 20-min daily duration and progressing toward SS-Rank multidimensional capability.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Toggles */}
        <div className="flex items-center gap-2 p-1.5 bg-[#080B14] rounded-xl border border-slate-800 w-fit">
          <button
            onClick={() => { playSound('click'); setActiveStep('roadmap'); }}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              activeStep === 'roadmap'
                ? 'bg-[#8B5CF6] text-white font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            5-Phase Development Roadmap
          </button>
          <button
            onClick={() => { playSound('click'); setActiveStep('assessment'); }}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              activeStep === 'assessment'
                ? 'bg-[#8B5CF6] text-white font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Baseline Physical Assessments
          </button>
        </div>

        {activeStep === 'roadmap' ? (
          <div className="space-y-4">
            {roadmapPhases.map((phase) => {
              const isCurrent = profile.currentRank === phase.targetRank;

              return (
                <div
                  key={phase.phaseNumber}
                  className={`p-5 rounded-2xl border transition-all ${
                    isCurrent
                      ? 'bg-[#151D32] border-[#8B5CF6] shadow-[0_0_20px_rgba(139,92,246,0.15)]'
                      : 'bg-[#080B14] border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 flex items-center justify-center font-mono font-bold text-xs text-[#A78BFA]">
                        0{phase.phaseNumber}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white font-['Orbitron']">
                          {phase.name}
                        </h4>
                        <div className="text-[11px] font-mono text-slate-400">
                          Target: Rank {phase.targetRank} · Duration: ~{phase.durationWeeks} Weeks
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-[#38BDF8] bg-[#38BDF8]/10 px-2.5 py-1 rounded border border-[#38BDF8]/20">
                        Daily Cadence: {phase.workoutDurationGuideline}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 space-y-2 text-xs">
                    <p className="text-slate-300 leading-relaxed font-medium">
                      Focus: {phase.primaryFocus}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {phase.milestones.map((milestone: string, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 p-2 rounded-lg bg-[#101629] text-slate-300"
                        >
                          <span className="text-[#8B5CF6] font-bold">·</span>
                          <span className="truncate">{milestone}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Baseline Physical Assessment Test */
          <form onSubmit={handleSaveAssessment} className="space-y-5">
            <div className="p-4 bg-[#080B14] rounded-2xl border border-slate-800 space-y-2">
              <h4 className="text-sm font-bold text-white font-['Orbitron']">
                Calibration Testing Protocol
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Record your real baseline metrics. The Hunter System uses these benchmarks to set initial volume targets and prevent premature tendon overload.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#080B14] border border-slate-800 space-y-2">
                <label className="font-medium text-slate-300 block">
                  1. Max Consecutive Strict Push-Ups (Chest to Ground)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={pushupTest}
                    onChange={(e) => setPushupTest(parseInt(e.target.value) || 0)}
                    className="w-24 px-3 py-2 rounded-lg bg-[#101629] border border-slate-700 text-white font-mono font-bold text-lg text-center"
                  />
                  <span className="text-slate-400 font-mono">reps recorded</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#080B14] border border-slate-800 space-y-2">
                <label className="font-medium text-slate-300 block">
                  2. Continuous Dead Hang Hold (Grip & Scapula)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    max="300"
                    value={deadHangTest}
                    onChange={(e) => setDeadHangTest(parseInt(e.target.value) || 0)}
                    className="w-24 px-3 py-2 rounded-lg bg-[#101629] border border-slate-700 text-white font-mono font-bold text-lg text-center"
                  />
                  <span className="text-slate-400 font-mono">seconds hold</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#080B14] border border-slate-800 space-y-2">
                <label className="font-medium text-slate-300 block">
                  3. Deep Bodyweight Squats (Below Parallel)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={squatTest}
                    onChange={(e) => setSquatTest(parseInt(e.target.value) || 0)}
                    className="w-24 px-3 py-2 rounded-lg bg-[#101629] border border-slate-700 text-white font-mono font-bold text-lg text-center"
                  />
                  <span className="text-slate-400 font-mono">reps recorded</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#080B14] border border-slate-800 space-y-2">
                <label className="font-medium text-slate-300 block">
                  4. Resting Heart Rate (Morning Baseline)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="40"
                    max="110"
                    value={rhrTest}
                    onChange={(e) => setRhrTest(parseInt(e.target.value) || 60)}
                    className="w-24 px-3 py-2 rounded-lg bg-[#101629] border border-slate-700 text-white font-mono font-bold text-lg text-center"
                  />
                  <span className="text-slate-400 font-mono">beats per minute</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {assessmentSaved ? (
                <div className="text-xs font-mono text-[#34D399] flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>CALIBRATION METRICS COMMITTED TO SYSTEM</span>
                </div>
              ) : (
                <div className="text-xs font-mono text-slate-500">
                  Updates Hunter Attributes immediately.
                </div>
              )}

              <button
                type="submit"
                className="px-6 py-3 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-lg shadow-[#8B5CF6]/20"
              >
                SAVE BASELINE ASSESSMENTS (+150 XP)
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
