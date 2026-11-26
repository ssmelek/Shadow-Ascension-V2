import React, { useState } from 'react';
import { GibborimChallenge } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Target,
  Shield,
  CheckCircle2,
  Plus,
  Flame,
  Award,
  Calendar,
  Sparkles
} from 'lucide-react';

interface GibborimProtocolViewProps {
  onRefresh: () => void;
}

export const GibborimProtocolView: React.FC<GibborimProtocolViewProps> = ({ onRefresh }) => {
  const [challenges, setChallenges] = useState<GibborimChallenge[]>(HunterStorage.getGibborimChallenges());
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  // New challenge form state
  const [title, setTitle] = useState<string>('');
  const [virtue, setVirtue] = useState<any>('Courage');
  const [task, setTask] = useState<string>('');
  const [durationDays, setDurationDays] = useState<number>(14);

  const handleIncrementProgress = (id: string) => {
    playSound('quest_complete');
    const updated = challenges.map((c) => {
      if (c.id === id) {
        const next = Math.min(c.durationDays, c.progressDays + 1);
        const isDone = next >= c.durationDays;
        if (isDone) HunterStorage.addXp(200);
        return {
          ...c,
          progressDays: next,
          completed: isDone
        };
      }
      return c;
    });

    HunterStorage.saveGibborimChallenges(updated);
    setChallenges(updated);
    onRefresh();
  };

  const handleCreateChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !task) return;
    playSound('quest_complete');

    const newChallenge: GibborimChallenge = {
      id: `gib-${Date.now()}`,
      title,
      virtue,
      task,
      durationDays: durationDays || 7,
      progressDays: 0,
      completed: false,
      reflectionNotes: 'Standard initiated.'
    };

    const updated = [newChallenge, ...challenges];
    HunterStorage.saveGibborimChallenges(updated);
    setChallenges(updated);
    setModalOpen(false);
    setTitle('');
    setTask('');
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F59E0B] uppercase tracking-wider">
              <span>[ GIBBORIM PROTOCOL: ANCIENT FORTITUDE ]</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">Courage, Responsibility & Unyielding Follow-Through</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
              THE WARRIOR&apos;S CODE OF CONDUCT
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Inspired by the biblical Gibborim: extraordinary might tempered by profound responsibility, patience, self-control, and the supreme ability to recover immediately from setbacks without psychological defeat.
            </p>
          </div>

          <button
            onClick={() => { playSound('click'); setModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-[#F59E0B] hover:bg-[#FBBF24] transition-all shadow-md shadow-[#F59E0B]/20 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>INSCRIBE VIRTUE COMMITMENT</span>
          </button>
        </div>
      </div>

      {/* 7 Gibborim Virtues */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-center">
        {[
          { name: 'Courage', desc: 'Confront friction head-on' },
          { name: 'Strength', desc: 'Might under sovereign control' },
          { name: 'Consistency', desc: 'Unyielding daily standard' },
          { name: 'Responsibility', desc: 'Extreme ownership of results' },
          { name: 'Patience', desc: 'Composed structural pacing' },
          { name: 'Self-Control', desc: 'Dominion over impulses' },
          { name: 'Setback Recovery', desc: 'Zero guilt, instant reset' },
        ].map((v, idx) => (
          <div
            key={idx}
            className="p-3 rounded-xl bg-[#101629] border border-slate-800 space-y-1"
          >
            <div className="text-[10px] font-mono text-[#F59E0B]">0{idx + 1}</div>
            <div className="text-xs font-bold text-white font-['Orbitron'] truncate">
              {v.name}
            </div>
            <div className="text-[10px] text-slate-400 leading-tight">
              {v.desc}
            </div>
          </div>
        ))}
      </div>

      {/* Active Virtue Challenges */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1 uppercase">
          <span>Active Gibborim Commitments</span>
          <span>{challenges.length} Protocols</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {challenges.map((c) => {
            const percent = Math.round((c.progressDays / (c.durationDays || 1)) * 100);

            return (
              <div
                key={c.id}
                className={`bg-[#101629] border rounded-2xl p-5 space-y-4 transition-all ${
                  c.completed
                    ? 'border-[#34D399]/60 bg-[#080B14]'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100 font-['Orbitron']">
                        {c.title}
                      </span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-[#F59E0B]">
                        {c.virtue}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {c.task}
                    </p>
                  </div>
                  {c.completed && (
                    <span className="flex items-center gap-1 text-[#34D399] text-xs font-mono font-bold shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>FULFILLED</span>
                    </span>
                  )}
                </div>

                {/* Progress Bar & Day Tracker */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>Unbroken Track Record</span>
                    <span className="font-bold text-slate-200">
                      {c.progressDays} / {c.durationDays} Days ({percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#080B14] rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] rounded-full transition-all"
                      style={{ width: `${Math.min(percent, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500 italic truncate max-w-[220px]">
                    {c.reflectionNotes}
                  </span>
                  {!c.completed && (
                    <button
                      onClick={() => handleIncrementProgress(c.id)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold text-slate-950 bg-[#F59E0B] hover:bg-[#FBBF24] transition-all shadow-sm"
                    >
                      MARK DAY COMPLETE (+20 XP)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* New Commitment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={handleCreateChallenge}
            className="relative w-full max-w-md bg-[#101629] border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl z-10"
          >
            <div className="space-y-1">
              <span className="text-xs font-mono text-[#F59E0B] uppercase">Inscribe Virtue Protocol</span>
              <h3 className="text-lg font-bold text-white font-['Orbitron']">
                New Gibborim Commitment
              </h3>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Commitment Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Setback Recovery Discipline"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Guiding Virtue</label>
                <select
                  value={virtue}
                  onChange={(e: any) => setVirtue(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
                >
                  <option value="Courage">Courage</option>
                  <option value="Strength">Strength</option>
                  <option value="Consistency">Consistency</option>
                  <option value="Responsibility">Responsibility</option>
                  <option value="Patience">Patience</option>
                  <option value="Self-Control">Self-Control</option>
                  <option value="Recovery After Setbacks">Recovery After Setbacks</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Duration (Days)</label>
                <input
                  type="number"
                  min="3"
                  max="90"
                  value={durationDays}
                  onChange={(e) => setDurationDays(parseInt(e.target.value) || 14)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Concrete Standard</label>
              <textarea
                required
                placeholder="Describe the exact, non-negotiable action to be performed daily..."
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="w-full h-20 px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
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
                className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-[#F59E0B] hover:bg-[#FBBF24]"
              >
                INSCRIBE COMMITMENT
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
