import React, { useState } from 'react';
import { playSound } from '../utils/soundEffects';
import { HunterStorage } from '../services/hunterStorage';
import {
  Compass,
  Activity,
  CheckCircle2,
  Clock,
  Sparkles,
  Shield,
  Layers,
  ChevronRight
} from 'lucide-react';

interface MobilityProgram {
  id: string;
  name: string;
  skillTarget: string;
  durationMinutes: number;
  exercises: { name: string; repsOrTime: string; cue: string }[];
}

const MOBILITY_ROUTINES: MobilityProgram[] = [
  {
    id: 'mob-pistol',
    name: 'Pistol Squat Ankle & Hip Flexion Protocol',
    skillTarget: 'Full Range Pistol Squat',
    durationMinutes: 12,
    exercises: [
      { name: 'Knee-to-Wall Ankle Dorsiflexion Mobilization', repsOrTime: '2 min per ankle', cue: 'Keep heel firmly glued to ground; drive knee forward over pinky toe' },
      { name: 'Active 90/90 Hip Internal/External Switches', repsOrTime: '15 slow switches', cue: 'Sit tall without rounding spine, articulate purely through femoral heads' },
      { name: 'Cossack Squat Dynamic Shifts', repsOrTime: '10 reps per side', cue: 'Keep stationary foot flat; sink deep into groin and adductor stretch' },
      { name: 'Single-Leg Balance & Foot Dome Short-Foot Drills', repsOrTime: '60s hold per leg', cue: 'Root big toe, little toe, and heel tripod into floor' }
    ]
  },
  {
    id: 'mob-muscleup',
    name: 'Muscle-Up Shoulder & Wrist Extension Matrix',
    skillTarget: 'Strict Bar & Ring Muscle-Up',
    durationMinutes: 15,
    exercises: [
      { name: 'Wrist Flexor & False Grip Floor Stretch', repsOrTime: '3 sets x 30s', cue: 'Palms on floor with fingers pointing back towards knees' },
      { name: 'Shoulder Extension German Hang Progression', repsOrTime: '4 sets x 20s hold', cue: 'Gentle passive hang, open anterior deltoids and biceps tendons' },
      { name: 'Thoracic Foam Roller Spine Extension', repsOrTime: '2 min slow rolling', cue: 'Support neck, arch mid-back over roller without flaring ribs' },
      { name: 'Prone Shoulder Dislocates (PVC or Band)', repsOrTime: '15 smooth passes', cue: 'Straight arms, smooth rotational glide through subacromial space' }
    ]
  },
  {
    id: 'mob-handstand',
    name: 'Handstand Wrist & Overhead Flexion Alignment',
    skillTarget: 'Handstand & Handstand Push-Ups',
    durationMinutes: 10,
    exercises: [
      { name: 'First Knuckle Finger Push-Ups', repsOrTime: '20 reps', cue: 'Lift palms while keeping knuckles flat on floor to strengthen intrinsic wrist muscles' },
      { name: 'Butcher Block Triceps & Lat Overhead Stretch', repsOrTime: '2 min hold', cue: 'Elbows on box, hands behind head, sink chest towards floor' },
      { name: 'Wall Facing Scapular Overhead Elevations', repsOrTime: '15 reps', cue: 'Shrug shoulders to ears at top of overhead reach' }
    ]
  }
];

export const MobilityView: React.FC = () => {
  const [selectedRoutine, setSelectedRoutine] = useState<MobilityProgram>(MOBILITY_ROUTINES[0]);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (stepIdx: number) => {
    playSound('click');
    const key = `${selectedRoutine.id}-${stepIdx}`;
    setCompletedSteps((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleFinishRoutine = () => {
    playSound('quest_complete');
    HunterStorage.addXp(60);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#A78BFA] uppercase tracking-wider">
              [ MOBILITY & MOVEMENT MASTERY ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Usable Active Range of Motion</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            JOINT CONTROL & ACTIVE FLEXIBILITY
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Passive flexibility without active muscular control invites joint instability. The Hunter System develops strength and neuromuscular control at full joint end-ranges to unlock complex calisthenics skills.
          </p>
        </div>
      </div>

      {/* Routine Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {MOBILITY_ROUTINES.map((routine) => {
          const isSelected = selectedRoutine.id === routine.id;
          return (
            <div
              key={routine.id}
              onClick={() => { playSound('click'); setSelectedRoutine(routine); }}
              className={`p-4 rounded-xl border cursor-pointer transition-all space-y-1.5 ${
                isSelected
                  ? 'bg-[#151D32] border-[#8B5CF6] shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                  : 'bg-[#101629] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#A78BFA] font-bold">
                  {routine.durationMinutes} MIN
                </span>
                <span className="text-[10px] font-mono text-slate-400 uppercase">
                  Target: {routine.skillTarget.split(' ')[0]}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white font-['Orbitron']">
                {routine.name}
              </h3>
              <p className="text-[11px] text-slate-400">
                Prerequisite for {routine.skillTarget}
              </p>
            </div>
          );
        })}
      </div>

      {/* Active Routine Step-by-Step Execution */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-mono text-[#38BDF8] uppercase">
              Target Skill: {selectedRoutine.skillTarget}
            </span>
            <h2 className="text-xl font-bold text-white font-['Orbitron'] mt-0.5">
              {selectedRoutine.name}
            </h2>
          </div>
          <button
            onClick={handleFinishRoutine}
            className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-md shadow-[#8B5CF6]/20 self-start sm:self-auto"
          >
            COMPLETE ROUTINE (+60 XP)
          </button>
        </div>

        <div className="space-y-3">
          {selectedRoutine.exercises.map((ex, idx) => {
            const key = `${selectedRoutine.id}-${idx}`;
            const isDone = completedSteps[key];

            return (
              <div
                key={idx}
                onClick={() => toggleStep(idx)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-4 ${
                  isDone
                    ? 'bg-[#080B14]/40 border-[#34D399]/40 opacity-75'
                    : 'bg-[#080B14] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-[#34D399]" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-slate-600 hover:border-[#8B5CF6]" />
                  )}
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="font-semibold text-sm text-slate-200">
                      {ex.name}
                    </span>
                    <span className="text-xs font-mono text-[#38BDF8]">
                      {ex.repsOrTime}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    <span className="text-slate-500 font-mono text-[11px] uppercase mr-1">Cue:</span>
                    {ex.cue}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
