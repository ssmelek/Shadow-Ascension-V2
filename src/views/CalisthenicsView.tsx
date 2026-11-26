import React, { useState } from 'react';
import { CalisthenicsSkillNode } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Activity,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  Award,
  ChevronRight,
  Shield,
  HelpCircle,
  PlusCircle,
  Flame,
  Check,
  Clock
} from 'lucide-react';
import { LiveWorkoutSessionModal } from '../components/LiveWorkoutSessionModal';

interface CalisthenicsViewProps {
  onRefresh: () => void;
}

export const CalisthenicsView: React.FC<CalisthenicsViewProps> = ({ onRefresh }) => {
  const [skillNodes, setSkillNodes] = useState<CalisthenicsSkillNode[]>(HunterStorage.getSkillNodes());
  const [selectedNode, setSelectedNode] = useState<CalisthenicsSkillNode | null>(skillNodes[0] || null);
  const [filterTier, setFilterTier] = useState<string>('all');
  const [testModalOpen, setTestModalOpen] = useState<boolean>(false);
  const [liveModalOpen, setLiveModalOpen] = useState<boolean>(false);
  const [testedReps, setTestedReps] = useState<number>(0);
  const [testNote, setTestNote] = useState<string>('');

  const filteredNodes = skillNodes.filter((node) => {
    if (filterTier === 'all') return true;
    return node.tier === filterTier;
  });

  const handleSelectNode = (node: CalisthenicsSkillNode) => {
    playSound('click');
    setSelectedNode(node);
  };

  const handleOpenTest = (node: CalisthenicsSkillNode) => {
    setSelectedNode(node);
    setTestedReps(node.currentMasteryReps);
    setTestNote('');
    setTestModalOpen(true);
  };

  const handleVerifySubmission = () => {
    if (!selectedNode) return;

    const isVerified = testedReps >= selectedNode.targetMasteryReps;
    const updated = skillNodes.map((n) => {
      if (n.id === selectedNode.id) {
        return {
          ...n,
          currentMasteryReps: testedReps,
          verified: isVerified,
        };
      }
      return n;
    });

    HunterStorage.saveSkillNodes(updated);
    setSkillNodes(HunterStorage.getSkillNodes()); // Recomputes unlock states!
    setSelectedNode(updated.find((n) => n.id === selectedNode.id) || null);

    if (isVerified) {
      playSound('quest_complete');
      HunterStorage.addXp(150);
    } else {
      playSound('click');
    }

    setTestModalOpen(false);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#A78BFA] uppercase tracking-wider">
                [ THE BODYWEIGHT PATH & SS MASTERY ]
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">Strict Prerequisite Progression Architecture</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
              CALISTHENICS ASCENSION TREE
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Advanced skills are not unlocked by elapsed time or accumulated XP. Each progression requires verified demonstration of structural strength and mobility prerequisites to protect connective tissue and build legitimate power.
            </p>
          </div>

          <button
            onClick={() => { playSound('system_alert'); setLiveModalOpen(true); }}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold font-mono text-slate-950 bg-gradient-to-r from-[#38BDF8] via-[#8B5CF6] to-[#A855F7] hover:opacity-95 transition-all shadow-md shadow-[#38BDF8]/20 shrink-0"
          >
            <Clock className="w-4 h-4 text-slate-950" />
            <span>START TIMED WORKOUT</span>
          </button>
        </div>
      </div>

      {/* Tier Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#101629] border border-slate-800 rounded-xl w-fit">
        {[
          { id: 'all', label: 'All Skill Trees' },
          { id: 'foundational', label: 'Foundational' },
          { id: 'intermediate', label: 'Intermediate' },
          { id: 'advanced', label: 'Advanced' },
          { id: 'ss_mastery', label: 'SS-Rank Mastery (Ultimate)' },
        ].map((tier) => (
          <button
            key={tier.id}
            onClick={() => { playSound('click'); setFilterTier(tier.id); }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
              filterTier === tier.id
                ? tier.id === 'ss_mastery'
                  ? 'bg-[#D4AF37] text-slate-950 font-bold shadow-md shadow-[#D4AF37]/20'
                  : 'bg-[#8B5CF6] text-white font-semibold shadow-md shadow-[#8B5CF6]/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tier.label}
          </button>
        ))}
      </div>

      {/* 2-Column Split: Progression Tree Grid + Selected Skill Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Skill Nodes List */}
        <div className="lg:col-span-7 space-y-3">
          {filteredNodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            const isSS = node.tier === 'ss_mastery';

            return (
              <div
                key={node.id}
                onClick={() => handleSelectNode(node)}
                className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? isSS
                      ? 'bg-[#151D32] border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                      : 'bg-[#151D32] border-[#8B5CF6] shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                    : 'bg-[#101629] border-slate-800 hover:border-slate-700'
                } ${!node.unlocked ? 'opacity-60 bg-[#080B14]/70' : ''}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100 font-['Orbitron']">
                        {node.name}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                          node.tier === 'ss_mastery'
                            ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40'
                            : node.tier === 'advanced'
                            ? 'bg-[#8B5CF6]/20 text-[#A78BFA]'
                            : node.tier === 'intermediate'
                            ? 'bg-[#38BDF8]/20 text-[#38BDF8]'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {node.tier.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400">
                      Standard: <span className="text-slate-300 font-semibold">{node.targetExercise}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex items-center gap-3 pt-1">
                      <div className="h-1.5 w-32 bg-[#080B14] rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${
                            node.verified ? 'bg-[#34D399]' : 'bg-[#8B5CF6]'
                          }`}
                          style={{
                            width: `${Math.min(
                              (node.currentMasteryReps / (node.targetMasteryReps || 1)) * 100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">
                        {node.currentMasteryReps} / {node.targetMasteryReps} reps
                      </span>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="shrink-0 flex items-center gap-2">
                    {node.verified ? (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#34D399]/15 border border-[#34D399]/30 text-[#34D399] text-xs font-mono font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>VERIFIED</span>
                      </span>
                    ) : node.unlocked ? (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#A78BFA] text-xs font-mono">
                        <Unlock className="w-3.5 h-3.5" />
                        <span>UNLOCKED</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-500 text-xs font-mono">
                        <Lock className="w-3.5 h-3.5" />
                        <span>LOCKED</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected Skill Detail & Practical Assessment Card */}
        {selectedNode && (
          <div className="lg:col-span-5 bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-6 sticky top-20">
            <div className="space-y-2 border-b border-slate-800 pb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#38BDF8] uppercase tracking-wider">
                  Skill Progression Telemetry
                </span>
                {selectedNode.verified && (
                  <span className="text-xs font-mono text-[#34D399] font-bold">
                    OFFICIALLY DEMONSTRATED
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-white font-['Orbitron']">
                {selectedNode.name}
              </h2>
              <p className="text-xs text-slate-400">
                {selectedNode.videoReferenceDescription}
              </p>
            </div>

            {/* Prerequisites & Unlock Status */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono uppercase text-slate-300 flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span>Strict Prerequisites</span>
              </h4>

              {selectedNode.prerequisites.length === 0 ? (
                <div className="text-xs text-slate-400 italic bg-[#080B14] p-3 rounded-xl border border-slate-800">
                  Foundational movement · open to all awakening hunters.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedNode.prerequisites.map((prereqId) => {
                    const prereqNode = skillNodes.find((n) => n.id === prereqId);
                    const isMet = prereqNode?.verified;

                    return (
                      <div
                        key={prereqId}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-[#080B14] border border-slate-800 text-xs"
                      >
                        <span className="text-slate-300 font-medium">
                          {prereqNode ? prereqNode.name : prereqId}
                        </span>
                        {isMet ? (
                          <span className="text-[#34D399] font-mono flex items-center gap-1 font-semibold text-[11px]">
                            <Check className="w-3.5 h-3.5" />
                            <span>Met</span>
                          </span>
                        ) : (
                          <span className="text-red-400 font-mono text-[11px] flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Required</span>
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Structural & Mobility Requirements */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#080B14] rounded-xl border border-slate-800">
                <div className="text-slate-500 font-mono text-[10px] uppercase">Strength Threshold</div>
                <div className="text-slate-200 font-medium mt-1">
                  {selectedNode.strengthRequirement}
                </div>
              </div>
              <div className="p-3 bg-[#080B14] rounded-xl border border-slate-800">
                <div className="text-slate-500 font-mono text-[10px] uppercase">Mobility Threshold</div>
                <div className="text-slate-200 font-medium mt-1">
                  {selectedNode.mobilityRequirement}
                </div>
              </div>
            </div>

            {/* Technique Cues */}
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase text-slate-300">Form Execution Standards</div>
              <ul className="space-y-1.5 text-xs text-slate-400">
                {selectedNode.techniqueCues.map((cue, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#8B5CF6] font-bold">·</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Button: Conduct Practical Assessment */}
            <div className="pt-2">
              {selectedNode.unlocked ? (
                <button
                  onClick={() => handleOpenTest(selectedNode)}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] transition-all shadow-lg shadow-[#8B5CF6]/20 flex items-center justify-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  <span>RECORD PRACTICAL ASSESSMENT</span>
                </button>
              ) : (
                <div className="p-3 bg-red-950/20 border border-red-900/50 rounded-xl text-xs text-red-300 text-center flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4" />
                  <span>Locked: Verify prerequisite movement milestones first</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Practical Assessment Modal */}
      {testModalOpen && selectedNode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setTestModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-[#101629] border border-slate-700 rounded-2xl p-6 space-y-5 shadow-2xl z-10">
            <div className="space-y-1">
              <div className="text-xs font-mono text-[#38BDF8] uppercase">
                Assessment Protocol
              </div>
              <h3 className="text-lg font-bold text-white font-['Orbitron']">
                Test: {selectedNode.name}
              </h3>
              <p className="text-xs text-slate-400">
                Target Standard: {selectedNode.targetMasteryReps} consecutive strict repetitions without form breakdown.
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-300">
                Demonstrated Strict Repetitions
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={testedReps}
                  onChange={(e) => setTestedReps(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-24 px-4 py-2.5 rounded-xl bg-[#080B14] border border-slate-700 text-white font-mono text-lg font-bold text-center focus:outline-none focus:border-[#8B5CF6]"
                />
                <span className="text-xs font-mono text-slate-400">
                  Target: {selectedNode.targetMasteryReps} reps
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Technique & Tissue Observation Note
              </label>
              <textarea
                value={testNote}
                onChange={(e) => setTestNote(e.target.value)}
                placeholder="e.g. Pristine lockout, no tendon discomfort, clean scapular depression..."
                className="w-full h-20 px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setTestModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleVerifySubmission}
                className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-md shadow-[#8B5CF6]/30"
              >
                LOG & EVALUATE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Timed Calisthenics Session Terminal */}
      <LiveWorkoutSessionModal
        isOpen={liveModalOpen}
        onClose={() => setLiveModalOpen(false)}
        profile={HunterStorage.getProfile()}
        initialMode="calisthenics"
        onWorkoutCompleted={onRefresh}
      />
    </div>
  );
};
