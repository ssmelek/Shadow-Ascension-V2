import React, { useState } from 'react';
import { StructuralFortressLog } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  ShieldAlert,
  Activity,
  HeartPulse,
  Plus,
  AlertCircle,
  Clock,
  Sparkles,
  Layers,
  CheckCircle2,
  Calendar
} from 'lucide-react';

interface StructuralFortressViewProps {
  onRefresh: () => void;
}

const TENDON_PROTOCOLS = [
  {
    area: 'elbow_wrist',
    title: 'Elbow & Wrist Joint Armor',
    exercises: [
      { name: 'Pronated Wrist Isometric Extension', protocol: 'Hold 45s x 3 sets', note: 'Essential for muscle-up false grip and straight-bar dip tendon resilience' },
      { name: 'Slow Eccentric Finger Curls', protocol: 'Tempo 4-0-1 x 12 reps', note: 'Reinforces flexor digitorum tendons and prevents climber/golfer elbow' },
      { name: 'Reverse Bicep Curls (Pronated)', protocol: '12-15 reps moderate load', note: 'Conditions brachioradialis and distal biceps tendon' }
    ]
  },
  {
    area: 'shoulder_scapula',
    title: 'Scapula & Rotator Cuff Shield',
    exercises: [
      { name: 'Passive into Active Scapular Hangs', protocol: '30s hold + 10 shrugs', note: 'Develops subacromial space and lat insertion tendon resilience' },
      { name: 'Prone Trap-3 Isometric Raises', protocol: '30s isometric hold at 45 deg', note: 'Stabilizes scapula under high overhead pulling tension' },
      { name: 'Ring Turn-Out Support Hold', protocol: '30-45s hollow hold', note: 'Prepares bicep tendon for ring muscle-ups and straight-arm levers' }
    ]
  },
  {
    area: 'achilles_patella',
    title: 'Achilles & Patellar Tendon Matrix',
    exercises: [
      { name: 'Slant Board Tibialis Anterior Raises', protocol: '25 reps slow tempo', note: 'Deceleration buffer for jumping and sprinting' },
      { name: 'Single-Leg Isometric Wall Sit (60 deg)', protocol: '45s hold per leg', note: 'Proven isometric loading for patellar tendon stiffness and pain reduction' },
      { name: 'Slow Deficit Calf Eccentric Lowers', protocol: '5s descent x 12 reps', note: 'Thickens Achilles tendon fibrils through controlled strain' }
    ]
  },
  {
    area: 'grip_forearm',
    title: 'Heavy Loaded Carries & Grip Density',
    exercises: [
      { name: 'Heavy Farmer Walk / Suitcase Carry', protocol: '60s continuous walk', note: 'Full-body fascial tension and nervous system recruitment' },
      { name: 'Towel Pull-Up Hangs', protocol: '3 x max effort isometric', note: 'Grip tendon conditioning for advanced unilateral pulling' },
      { name: 'Pinch Grip Plate Holds', protocol: '30-45s hold x 3 sets', note: 'Thumb and intrinsic hand ligament development' }
    ]
  }
];

export const StructuralFortressView: React.FC<StructuralFortressViewProps> = ({ onRefresh }) => {
  const [logs, setLogs] = useState<StructuralFortressLog[]>(HunterStorage.getStructuralLogs());
  const [activeArea, setActiveArea] = useState<string>('elbow_wrist');
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  // New log form state
  const [exerciseName, setExerciseName] = useState<string>('Pronated Wrist Isometric Extension');
  const [protocolType, setProtocolType] = useState<'isometric' | 'slow_eccentric' | 'loaded_carry' | 'mobility_control'>('isometric');
  const [holdTime, setHoldTime] = useState<number>(45);
  const [loadLbs, setLoadLbs] = useState<number>(10);
  const [tissueComfort, setTissueComfort] = useState<number>(9);
  const [notes, setNotes] = useState<string>('');

  const currentProtocolGroup = TENDON_PROTOCOLS.find((p) => p.area === activeArea) || TENDON_PROTOCOLS[0];

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('quest_complete');

    const newLog: StructuralFortressLog = {
      id: `s-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      area: activeArea as any,
      protocolType,
      exerciseName,
      holdTimeSeconds: protocolType === 'isometric' ? holdTime : undefined,
      loadLbs: loadLbs > 0 ? loadLbs : undefined,
      tissueComfortScore: tissueComfort,
      notes: notes || 'Standard protocol execution.',
    };

    const updated = [newLog, ...logs];
    HunterStorage.saveStructuralLogs(updated);
    setLogs(updated);
    HunterStorage.addXp(60);
    setModalOpen(false);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#38BDF8] uppercase tracking-wider">
              [ THE STRUCTURAL FORTRESS ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Tendon, Ligament & Fascia Conditioning</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            CONNECTIVE-TISSUE LAB
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Muscle tissue adapts in weeks; tendons and ligaments adapt over months. The Structural Fortress builds the biological foundation required to safely support elite calisthenics, explosive jumping, and high-volume training without chronic injury.
          </p>
        </div>
      </div>

      {/* Critical Physiological Principles Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#080B14] border border-slate-800/80 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#A78BFA] font-bold">
            <Activity className="w-4 h-4" />
            <span>Heavy Isometrics</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Heavy holds (70%+ MVC) stimulate collagen synthesis in the tendon core without shear friction, reducing pain and increasing stiffness.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#080B14] border border-slate-800/80 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8] font-bold">
            <Clock className="w-4 h-4" />
            <span>Slow Eccentrics</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            4-to-6 second descents align new collagen fibrils longitudinally along the line of mechanical stress, building true structural integrity.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#080B14] border border-slate-800/80 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#34D399] font-bold">
            <HeartPulse className="w-4 h-4" />
            <span>Pain Is Not Adaptation</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Connective tissues should never be trained to acute sharp pain. Track comfort scores diligently; back off immediately if tenderness increases 24h later.
          </p>
        </div>
      </div>

      {/* Area Selector Tabs & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#101629] border border-slate-800 rounded-xl">
          {TENDON_PROTOCOLS.map((p) => (
            <button
              key={p.area}
              onClick={() => { playSound('click'); setActiveArea(p.area); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeArea === p.area
                  ? 'bg-[#38BDF8] text-slate-950 font-bold shadow-md shadow-[#38BDF8]/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {p.title.split(' ')[0]} Focus
            </button>
          ))}
        </div>

        <button
          onClick={() => { playSound('click'); setModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-md shadow-[#8B5CF6]/20 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>LOG FORTRESS SESSION</span>
        </button>
      </div>

      {/* Selected Area Protocols & Historical Records */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Prescribed Scientific Protocols */}
        <div className="lg:col-span-7 bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white font-['Orbitron']">
              {currentProtocolGroup.title}
            </h3>
            <span className="text-xs font-mono text-slate-500">Evidence-Informed Loading</span>
          </div>

          <div className="space-y-3">
            {currentProtocolGroup.exercises.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#080B14] border border-slate-800/80 space-y-2 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-sm text-slate-200">
                    {item.name}
                  </span>
                  <span className="text-xs font-mono text-[#38BDF8] bg-[#38BDF8]/10 px-2 py-0.5 rounded border border-[#38BDF8]/20">
                    {item.protocol}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Historical Structural Logs & Tissue Comfort Records */}
        <div className="lg:col-span-5 bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300">
              Fortress Logs
            </h3>
            <span className="text-xs font-mono text-slate-500">{logs.length} logged</span>
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <div className="text-xs text-slate-500 text-center py-8">
                No structural sessions logged yet. Record your first isometric or slow eccentric protocol.
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-xl bg-[#080B14] border border-slate-800 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{log.exerciseName}</span>
                    <span className="text-[11px] font-mono text-slate-500">{log.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
                    <span className="capitalize">{log.protocolType.replace('_', ' ')}</span>
                    {log.holdTimeSeconds && <span>· {log.holdTimeSeconds}s hold</span>}
                    {log.loadLbs && <span>· {log.loadLbs} lbs</span>}
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-slate-400 italic truncate max-w-[200px]">
                      {log.notes}
                    </span>
                    <span className={`font-mono font-bold ${log.tissueComfortScore >= 8 ? 'text-[#34D399]' : log.tissueComfortScore >= 5 ? 'text-[#F59E0B]' : 'text-red-400'}`}>
                      Comfort: {log.tissueComfortScore}/10
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* New Fortress Log Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={handleSaveLog}
            className="relative w-full max-w-lg bg-[#101629] border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl z-10"
          >
            <div className="space-y-1">
              <span className="text-xs font-mono text-[#38BDF8] uppercase">Record Tendon Loading</span>
              <h3 className="text-lg font-bold text-white font-['Orbitron']">
                Structural Fortress Log
              </h3>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-300">Target Exercise</label>
              <input
                type="text"
                required
                value={exerciseName}
                onChange={(e) => setExerciseName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Protocol Type</label>
                <select
                  value={protocolType}
                  onChange={(e: any) => setProtocolType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                >
                  <option value="isometric">Isometric Hold</option>
                  <option value="slow_eccentric">Slow Eccentric (4-6s)</option>
                  <option value="loaded_carry">Loaded Carry</option>
                  <option value="mobility_control">Mobility End-Range</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {protocolType === 'isometric' ? 'Hold Time (seconds)' : 'Reps / Duration'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={holdTime}
                  onChange={(e) => setHoldTime(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Load / Added Resistance (lbs)</label>
                <input
                  type="number"
                  min="0"
                  value={loadLbs}
                  onChange={(e) => setLoadLbs(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Tissue Comfort Score (1-10)
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={tissueComfort}
                  onChange={(e) => setTissueComfort(parseInt(e.target.value) || 10)}
                  className="w-full accent-[#38BDF8] mt-2"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                  <span>1 (Pain)</span>
                  <span className="text-[#38BDF8] font-bold">{tissueComfort}/10</span>
                  <span>10 (Resilient)</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Observation Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Joint sensation, stability observations, recovery markers..."
                className="w-full h-18 px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-[#38BDF8] hover:bg-[#0ea5e9] transition-all shadow-md shadow-[#38BDF8]/20"
              >
                SAVE LOG (+60 XP)
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
