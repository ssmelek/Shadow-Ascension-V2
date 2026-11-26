import React, { useState, useEffect } from 'react';
import { MeditationLog } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Moon,
  Play,
  Square,
  Sparkles,
  Heart,
  Activity,
  Smile,
  Shield,
  Clock,
  RotateCcw
} from 'lucide-react';

interface MeditationViewProps {
  onRefresh: () => void;
}

const BREATH_PATTERNS = {
  box: {
    name: 'Box Breathing (Navy SEAL / Hunter Tactical Focus)',
    inhale: 4,
    holdIn: 4,
    exhale: 4,
    holdOut: 4,
    description: 'Stabilizes autonomic nervous system under acute stress and sharpens focus.'
  },
  four_seven_eight: {
    name: '4-7-8 Deep Parasympathetic Down-Regulation',
    inhale: 4,
    holdIn: 7,
    exhale: 8,
    holdOut: 0,
    description: 'Activates vagal brake, slows heart rate, ideal for evening wind-down and recovery.'
  },
  energizing: {
    name: 'Cadence Grounding (Coherent Breathing)',
    inhale: 5,
    holdIn: 0,
    exhale: 5,
    holdOut: 0,
    description: 'Brings HRV into maximum resonant coherence at 6 breaths per minute.'
  }
};

export const MeditationView: React.FC<MeditationViewProps> = ({ onRefresh }) => {
  const [logs, setLogs] = useState<MeditationLog[]>(HunterStorage.getMeditations());
  const [selectedPattern, setSelectedPattern] = useState<keyof typeof BREATH_PATTERNS>('box');
  const [targetMinutes, setTargetMinutes] = useState<number>(5);

  // Active session state
  const [isActive, setIsActive] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(300);
  const [cyclePhase, setCyclePhase] = useState<'inhale' | 'holdIn' | 'exhale' | 'holdOut'>('inhale');
  const [phaseSeconds, setPhaseSeconds] = useState<number>(4);

  // Subjective state tracking
  const [preStress, setPreStress] = useState<number>(6);
  const [postStress, setPostStress] = useState<number>(2);
  const [reflectionNotes, setReflectionNotes] = useState<string>('');

  const pattern = BREATH_PATTERNS[selectedPattern];

  // Timer loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            handleCompleteSession();
            return 0;
          }
          return prev - 1;
        });

        setPhaseSeconds((prev) => {
          if (prev <= 1) {
            // Advance phase
            if (cyclePhase === 'inhale') {
              if (pattern.holdIn > 0) {
                setCyclePhase('holdIn');
                return pattern.holdIn;
              } else {
                setCyclePhase('exhale');
                playSound('breath_out');
                return pattern.exhale;
              }
            } else if (cyclePhase === 'holdIn') {
              setCyclePhase('exhale');
              playSound('breath_out');
              return pattern.exhale;
            } else if (cyclePhase === 'exhale') {
              if (pattern.holdOut > 0) {
                setCyclePhase('holdOut');
                return pattern.holdOut;
              } else {
                setCyclePhase('inhale');
                playSound('breath_in');
                return pattern.inhale;
              }
            } else {
              setCyclePhase('inhale');
              playSound('breath_in');
              return pattern.inhale;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsRemaining, cyclePhase, pattern]);

  const handleStart = () => {
    playSound('breath_in');
    setSecondsRemaining(targetMinutes * 60);
    setCyclePhase('inhale');
    setPhaseSeconds(pattern.inhale);
    setIsActive(true);
  };

  const handleStop = () => {
    playSound('click');
    setIsActive(false);
  };

  const handleCompleteSession = () => {
    playSound('quest_complete');
    setIsActive(false);

    const newLog: MeditationLog = {
      id: `m-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type: selectedPattern === 'box' ? 'box_breathing' : selectedPattern === 'four_seven_eight' ? '4_7_8' : 'mindfulness',
      durationMinutes: targetMinutes,
      preStressLevel: preStress,
      postStressLevel: postStress,
      notes: reflectionNotes || `${pattern.name} session completed. Vagal tone stabilized.`,
      xpEarned: targetMinutes * 10
    };

    const updated = [newLog, ...logs];
    HunterStorage.saveMeditations(updated);
    setLogs(updated);
    HunterStorage.addXp(targetMinutes * 10);
    onRefresh();
  };

  // Breathing animation circle scale
  const circleScale =
    cyclePhase === 'inhale'
      ? 'scale-125 transition-transform duration-[4000ms] ease-out'
      : cyclePhase === 'holdIn'
      ? 'scale-125'
      : cyclePhase === 'exhale'
      ? 'scale-90 transition-transform duration-[4000ms] ease-in'
      : 'scale-90';

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#A78BFA] uppercase tracking-wider">
              [ MENTAL CONDITIONING & CADENCE BREATHWORK ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Autonomic Nervous System Regulation</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            MEDITATION & STOIC COMPOSURE
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            True strength requires absolute emotional regulation and strategic composure. Shift between high sympathetic readiness and restorative parasympathetic tone at will.
          </p>
        </div>
      </div>

      {/* Main Breathing Pacer Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Breathing Arena */}
        <div className="lg:col-span-7 bg-[#101629] border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[480px] relative overflow-hidden">
          {/* Background Ambient Glow */}
          <div
            className={`absolute w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-1000 ${
              cyclePhase === 'inhale'
                ? 'bg-[#8B5CF6]/20'
                : cyclePhase === 'exhale'
                ? 'bg-[#38BDF8]/20'
                : 'bg-emerald-500/10'
            }`}
          />

          {/* Interactive Breathing Circle */}
          <div className="relative flex flex-col items-center justify-center my-8">
            {/* Outer Ring */}
            <div
              className={`w-56 h-56 rounded-full border-2 border-dashed border-slate-700 flex items-center justify-center ${
                isActive ? circleScale : ''
              }`}
            >
              {/* Inner Glowing Core */}
              <div
                className={`w-40 h-40 rounded-full flex flex-col items-center justify-center p-4 text-center border shadow-2xl transition-all duration-700 ${
                  cyclePhase === 'inhale'
                    ? 'bg-gradient-to-br from-[#8B5CF6]/30 to-[#101629] border-[#8B5CF6] text-white'
                    : cyclePhase === 'holdIn' || cyclePhase === 'holdOut'
                    ? 'bg-gradient-to-br from-[#D4AF37]/20 to-[#101629] border-[#D4AF37] text-white'
                    : 'bg-gradient-to-br from-[#38BDF8]/30 to-[#101629] border-[#38BDF8] text-white'
                }`}
              >
                <span className="text-xs font-mono uppercase tracking-widest text-slate-300">
                  {isActive
                    ? cyclePhase === 'inhale'
                      ? 'INHALE'
                      : cyclePhase === 'holdIn' || cyclePhase === 'holdOut'
                      ? 'HOLD'
                      : 'EXHALE'
                    : 'READY'}
                </span>
                <span className="text-3xl font-extrabold font-mono mt-1">
                  {isActive ? phaseSeconds : targetMinutes}
                  {!isActive && <span className="text-xs font-normal"> MIN</span>}
                </span>
                {isActive && (
                  <span className="text-[10px] font-mono text-slate-400 mt-0.5">
                    {formatTime(secondsRemaining)} left
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 mt-4 z-10">
            {!isActive ? (
              <button
                onClick={handleStart}
                className="px-8 py-3 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-lg shadow-[#8B5CF6]/30 flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>COMMENCE BREATHWORK</span>
              </button>
            ) : (
              <button
                onClick={handleStop}
                className="px-8 py-3 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-red-600 hover:bg-red-700 transition-all shadow-lg shadow-red-600/30 flex items-center gap-2"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>TERMINATE SESSION</span>
              </button>
            )}
          </div>
        </div>

        {/* Configuration & Protocols */}
        <div className="lg:col-span-5 space-y-6">
          {/* Cadence Selection */}
          <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-mono uppercase text-slate-300">
              Breath Protocol Cadence
            </h3>
            <div className="space-y-2">
              {Object.entries(BREATH_PATTERNS).map(([key, val]) => (
                <div
                  key={key}
                  onClick={() => {
                    if (!isActive) {
                      playSound('click');
                      setSelectedPattern(key as any);
                    }
                  }}
                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                    selectedPattern === key
                      ? 'bg-[#151D32] border-[#8B5CF6] text-white'
                      : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-semibold text-slate-200">{val.name}</div>
                  <div className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {val.description}
                  </div>
                </div>
              ))}
            </div>

            {/* Duration Selector */}
            <div className="pt-2">
              <label className="text-xs font-mono text-slate-400 uppercase block mb-1.5">
                Session Duration
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[2, 5, 10, 15, 20].map((min) => (
                  <button
                    key={min}
                    disabled={isActive}
                    onClick={() => { playSound('click'); setTargetMinutes(min); }}
                    className={`py-2 text-xs font-mono font-bold rounded-lg border transition-all ${
                      targetMinutes === min
                        ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white shadow-sm'
                        : 'bg-[#080B14] border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {min}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Subjective State & Recovery Logger */}
          <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-mono uppercase text-slate-300">
              State Shift Assessment
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Pre-Session Stress: {preStress}/10</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={preStress}
                  onChange={(e) => setPreStress(parseInt(e.target.value))}
                  className="w-full accent-[#8B5CF6]"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Post-Session Stress: {postStress}/10</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={postStress}
                  onChange={(e) => setPostStress(parseInt(e.target.value))}
                  className="w-full accent-[#34D399]"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 text-xs block mb-1">Reflective Observation</label>
              <input
                type="text"
                placeholder="Mental clarity, heart rate shift, grounding sensation..."
                value={reflectionNotes}
                onChange={(e) => setReflectionNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
