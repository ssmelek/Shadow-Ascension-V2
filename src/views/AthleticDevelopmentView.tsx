import React, { useState } from 'react';
import { playSound } from '../utils/soundEffects';
import { HunterStorage } from '../services/hunterStorage';
import {
  Zap,
  Activity,
  Flame,
  Award,
  ChevronRight,
  Shield,
  Clock,
  Compass,
  ArrowUpRight
} from 'lucide-react';

interface AthleticDrill {
  id: string;
  category: 'power' | 'jump' | 'sprint' | 'landing';
  name: string;
  focus: string;
  protocol: string;
  progressionNote: string;
  benchmarks: string;
}

const ATHLETIC_DRILLS: AthleticDrill[] = [
  {
    id: 'drill-drop-land',
    category: 'landing',
    name: 'Depth Drop to Bilateral Soft Landing',
    focus: 'Eccentric force absorption & tendon deceleration mechanics',
    protocol: '3 sets x 5 drops from 18-inch box. Stick landing in athletic power position for 2s.',
    progressionNote: 'Never jump upwards until landing is silent and knee valgus is completely eliminated.',
    benchmarks: 'Silent impact, zero heel strike, 90-degree knee flexion balance.'
  },
  {
    id: 'drill-broad-jump',
    category: 'jump',
    name: 'Standing Broad Jump for Maximum Distance',
    focus: 'Horizontal triple extension (hips, knees, ankles) & dynamic flight',
    protocol: '5 single max-effort jumps with 60s rest between reps.',
    progressionNote: 'Drive through heels, sweep arms vigorously, absorb landing softly in quarter squat.',
    benchmarks: 'Target: > 8 feet (2.45m) for athletic mastery.'
  },
  {
    id: 'drill-sprint-accel',
    category: 'sprint',
    name: '10-Meter Acceleration Sprints',
    focus: 'Positive shin angles, forward lean, explosive ground contact force',
    protocol: '6 reps of 10m sprints from two-point athletic stance. Full 90s recovery.',
    progressionNote: 'Drive knees violently; do not stand upright until after 5 meters.',
    benchmarks: 'Sub-1.75s 10m split time.'
  },
  {
    id: 'drill-rotational-medball',
    category: 'power',
    name: 'Rotational Medicine Ball Slam',
    focus: 'Kinetic chain sequencing from hips to trunk to upper extremities',
    protocol: '4 sets x 6 reps per side with 12-15 lb ball. Maximum intent.',
    progressionNote: 'Pivot back foot and initiate movement from rear hip internal rotation.',
    benchmarks: 'Explosive ball rebound, neutral spine maintenance.'
  }
];

export const AthleticDevelopmentView: React.FC = () => {
  const [filter, setFilter] = useState<string>('all');
  const [testRecords, setTestRecords] = useState<Record<string, string>>({
    'drill-broad-jump': '7 ft 6 in',
    'drill-sprint-accel': '1.82s',
    'drill-drop-land': 'Pass (Pristine form)'
  });

  const filtered = ATHLETIC_DRILLS.filter((d) => {
    if (filter === 'all') return true;
    return d.category === filter;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#38BDF8] uppercase tracking-wider">
              [ ATHLETIC MASTERY ENGINE ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Beyond Conventional Bodybuilding</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            EXPLOSIVE POWER & DECELERATION
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            True athletic capability demands explosive rate of force development (RFD), sprint mechanics, and elite deceleration. Anyone can jump; the true hunter masters the landing.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-[#101629] border border-slate-800 rounded-xl w-fit">
        {[
          { id: 'all', label: 'All Athletic Modules' },
          { id: 'landing', label: 'Landing & Deceleration' },
          { id: 'jump', label: 'Jump Mechanics' },
          { id: 'sprint', label: 'Sprint & Acceleration' },
          { id: 'power', label: 'Rotational Power' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => { playSound('click'); setFilter(t.id); }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              filter === t.id
                ? 'bg-[#38BDF8] text-slate-950 font-bold shadow-md shadow-[#38BDF8]/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Drills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((drill) => (
          <div
            key={drill.id}
            className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3.5 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-white font-['Orbitron']">
                    {drill.name}
                  </span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-[#38BDF8]">
                    {drill.category}
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  Focus: {drill.focus}
                </div>
              </div>
            </div>

            <div className="p-3 bg-[#080B14] rounded-xl border border-slate-800 space-y-1 text-xs">
              <div className="font-mono text-[10px] text-slate-500 uppercase">Prescribed Protocol</div>
              <div className="text-slate-200 font-medium">{drill.protocol}</div>
            </div>

            <div className="text-xs text-slate-400 leading-relaxed">
              <span className="text-[#A78BFA] font-bold">Progression Rule: </span>
              {drill.progressionNote}
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
              <span className="font-mono text-slate-500">Benchmark: {drill.benchmarks}</span>
              <span className="font-mono text-[#34D399] font-bold">
                Logged: {testRecords[drill.id] || 'Untested'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
