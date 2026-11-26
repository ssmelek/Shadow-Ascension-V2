import React, { useState } from 'react';
import { CognitiveJournalEntry } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Brain,
  Sparkles,
  ShieldAlert,
  Send,
  HelpCircle,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Zap
} from 'lucide-react';

interface CognitiveConditioningViewProps {
  onRefresh: () => void;
}

const COMMON_DISTORTIONS = [
  'All-or-Nothing Thinking',
  'Catastrophizing',
  'Emotional Reasoning',
  'Mental Filtering',
  'Disqualifying the Positive',
  'Low Frustration Tolerance',
  'Overgeneralization'
];

export const CognitiveConditioningView: React.FC<CognitiveConditioningViewProps> = ({ onRefresh }) => {
  const [journalEntries, setJournalEntries] = useState<CognitiveJournalEntry[]>(HunterStorage.getCognitiveJournal());
  const [activeTab, setActiveTab] = useState<'reframing' | 'rehearsal' | 'journal'>('reframing');

  // Cognitive Reframing tool state
  const [thought, setThought] = useState<string>('');
  const [trigger, setTrigger] = useState<string>('');
  const [obstacle, setObstacle] = useState<string>('');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<{
    cognitiveDistortion: string;
    reframedPerspective: string;
    actionableProtocol: string;
    raAlGhulInsight: string;
  } | null>(null);

  // Mental Rehearsal state
  const [intentions, setIntentions] = useState<Array<{ trigger: string; standard: string; completed: boolean }>>([
    {
      trigger: 'When alarm rings at 06:00 and bed feels comfortable',
      standard: 'Feet touch the floor in 3 seconds, drink 500ml water, and begin joint mobility without checking phone notifications.',
      completed: true
    },
    {
      trigger: 'When intense sugar or junk food craving hits during late afternoon work slump',
      standard: 'Drink 400ml cold water, eat 30g protein snack (whey or Greek yogurt), and wait 15 minutes before re-evaluating.',
      completed: false
    },
    {
      trigger: 'When workout session feels grueling and brain suggests skipping the last 2 sets',
      standard: 'Take three deliberate 4-7-8 down-regulation breaths, rest 90s, and execute set with strict form.',
      completed: false
    }
  ]);

  const [newTrigger, setNewTrigger] = useState<string>('');
  const [newStandard, setNewStandard] = useState<string>('');

  const handleAnalyzeThought = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thought.trim()) return;

    setAnalyzing(true);
    playSound('system_alert');

    try {
      const res = await fetch('/api/gemini/cognitive-reframe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thought,
          trigger,
          obstacle
        })
      });

      const data = await res.json();
      setAnalysisResult(data);
      playSound('quest_complete');

      // Save to journal
      const newEntry: CognitiveJournalEntry = {
        id: `cog-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        triggerEvent: trigger || 'Training or discipline resistance',
        automaticThought: thought,
        detectedDistortion: data.cognitiveDistortion,
        reframedPerspective: data.reframedPerspective,
        actionProtocol: data.actionableProtocol,
        emotionalShift: 'Calm objective clarity'
      };

      const updated = [newEntry, ...journalEntries];
      HunterStorage.saveCognitiveJournal(updated);
      setJournalEntries(updated);
      HunterStorage.addXp(50);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAddIntention = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrigger || !newStandard) return;
    playSound('quest_complete');

    setIntentions([
      ...intentions,
      { trigger: newTrigger, standard: newStandard, completed: false }
    ]);
    setNewTrigger('');
    setNewStandard('');
    HunterStorage.addXp(30);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#A78BFA] uppercase tracking-wider">
              [ COGNITIVE CONDITIONING & NLP LAB ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Tactical Reframing & Implementation Intentions</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            COGNITIVE RESTRUCTURING ENGINE
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            The mind will invent rationalizations to preserve homeostasis and avoid friction. Use cognitive reframing to distinguish between genuine physiological injury and ordinary motivational resistance.
          </p>
        </div>
      </div>

      {/* Sub-Tab Navigation */}
      <div className="flex items-center gap-2 p-1.5 bg-[#101629] border border-slate-800 rounded-xl w-fit">
        <button
          onClick={() => { playSound('click'); setActiveTab('reframing'); }}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'reframing'
              ? 'bg-[#8B5CF6] text-white font-bold shadow-md shadow-[#8B5CF6]/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Cognitive Reframing AI
        </button>
        <button
          onClick={() => { playSound('click'); setActiveTab('rehearsal'); }}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'rehearsal'
              ? 'bg-[#8B5CF6] text-white font-bold shadow-md shadow-[#8B5CF6]/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Implementation Intentions ({intentions.length})
        </button>
        <button
          onClick={() => { playSound('click'); setActiveTab('journal'); }}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'journal'
              ? 'bg-[#8B5CF6] text-white font-bold shadow-md shadow-[#8B5CF6]/20'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Reframing History ({journalEntries.length})
        </button>
      </div>

      {activeTab === 'reframing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Reframing Input Form */}
          <form
            onSubmit={handleAnalyzeThought}
            className="lg:col-span-6 bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl"
          >
            <div className="space-y-1 border-b border-slate-800 pb-3">
              <span className="text-xs font-mono text-[#38BDF8] uppercase">
                Cognitive Crucible
              </span>
              <h3 className="text-lg font-bold text-white font-['Orbitron']">
                Submit Distorted or Resistant Thought
              </h3>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                The Automatic Thought or Rationalization
              </label>
              <textarea
                required
                rows={3}
                placeholder="e.g., 'I am too tired from work today to do 20 minutes of push-ups and tendon hangs; I might as well skip entirely and do double tomorrow.'"
                value={thought}
                onChange={(e) => setThought(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Context / Trigger</label>
                <input
                  type="text"
                  placeholder="e.g. Long workday, mental exhaustion"
                  value={trigger}
                  onChange={(e) => setTrigger(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Perceived Obstacle</label>
                <input
                  type="text"
                  placeholder="e.g. Low physical energy vs mental inertia"
                  value={obstacle}
                  onChange={(e) => setObstacle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={analyzing || !thought.trim()}
              className="w-full py-3 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] transition-all shadow-md shadow-[#8B5CF6]/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Brain className="w-4 h-4" />
              <span>{analyzing ? 'DISSECTING DISTORTION WITH AI...' : 'ANALYZE & REFRAME THOUGHT'}</span>
            </button>
          </form>

          {/* Analysis & Reframed Directive Output */}
          <div className="lg:col-span-6 bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-mono text-[#34D399] uppercase font-bold">
                [ HUNTER COGNITIVE ANALYSIS ]
              </span>
              <span className="text-[11px] font-mono text-slate-500">Stoic & NLP Framework</span>
            </div>

            {!analysisResult ? (
              <div className="py-12 text-center space-y-3">
                <Brain className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Enter an internal doubt, rationalization, or resistance trigger to receive a calibrated cognitive dissection, distortion identification, and actionable execution protocol.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Distortion */}
                <div className="p-3.5 rounded-xl bg-red-950/20 border border-red-900/50 space-y-1">
                  <div className="text-[10px] font-mono text-red-400 uppercase font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Identified Distortion</span>
                  </div>
                  <div className="text-xs text-red-200 font-semibold">
                    {analysisResult.cognitiveDistortion}
                  </div>
                </div>

                {/* Reframed Perspective */}
                <div className="p-4 rounded-xl bg-[#080B14] border border-slate-800 space-y-1.5">
                  <div className="text-[10px] font-mono text-[#38BDF8] uppercase font-bold">
                    Reframed Perspective
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {analysisResult.reframedPerspective}
                  </p>
                </div>

                {/* Actionable Protocol */}
                <div className="p-4 rounded-xl bg-[#080B14] border border-[#34D399]/40 space-y-1.5">
                  <div className="text-[10px] font-mono text-[#34D399] uppercase font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Actionable Immediate Protocol</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-mono">
                    {analysisResult.actionableProtocol}
                  </p>
                </div>

                {/* Ra's al Ghul / Stoic Insight */}
                <div className="p-3.5 rounded-xl bg-[#151D32] border border-[#8B5CF6]/40 space-y-1">
                  <div className="text-[10px] font-mono text-[#A78BFA] uppercase font-bold">
                    Mastery Maxim
                  </div>
                  <p className="text-xs text-slate-300 italic">
                    &quot;{analysisResult.raAlGhulInsight}&quot;
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'rehearsal' && (
        <div className="space-y-6">
          {/* Add New Implementation Intention */}
          <form
            onSubmit={handleAddIntention}
            className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3"
          >
            <div className="text-xs font-mono text-slate-300 uppercase font-bold">
              Program New Implementation Intention: &quot;IF [Trigger], THEN [Standard]&quot;
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">When this Friction/Trigger Occurs (IF):</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. When feeling intense fatigue at the 15-minute mark of training..."
                  value={newTrigger}
                  onChange={(e) => setNewTrigger(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">I Will Execute this Sovereign Action (THEN):</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Take 3 deep breaths, check posture, and complete the remaining set without internal debate."
                  value={newStandard}
                  onChange={(e) => setNewStandard(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-[#34D399] hover:bg-[#10b981] transition-all"
            >
              ENCODE BEHAVIORAL PROTOCOL (+30 XP)
            </button>
          </form>

          {/* Active Intentions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {intentions.map((intent, idx) => (
              <div
                key={idx}
                className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3 hover:border-slate-700 transition-colors"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">
                    Protocol 0{idx + 1}
                  </span>
                  <div className="text-xs font-bold text-red-400">
                    <span className="font-mono text-slate-500 uppercase mr-1">IF:</span>
                    {intent.trigger}
                  </div>
                </div>

                <div className="p-3 bg-[#080B14] rounded-xl border border-slate-800 text-xs text-[#34D399] font-mono leading-relaxed">
                  <span className="text-slate-500 uppercase mr-1">THEN:</span>
                  {intent.standard}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'journal' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1 uppercase">
            <span>Historical Reframings</span>
            <span>{journalEntries.length} Recorded</span>
          </div>

          <div className="space-y-3">
            {journalEntries.map((entry) => (
              <div
                key={entry.id}
                className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">{entry.triggerEvent}</span>
                  <span className="text-[11px] font-mono text-slate-500">{entry.date}</span>
                </div>
                <div className="text-red-300 font-mono text-[11px]">
                  &quot;{entry.automaticThought}&quot;
                </div>
                <div className="p-3 bg-[#080B14] rounded-xl border border-slate-800 space-y-1 text-slate-300">
                  <div className="text-[10px] font-mono text-[#38BDF8] uppercase font-bold">
                    Reframed Standard:
                  </div>
                  <p>{entry.reframedPerspective}</p>
                  <div className="text-[11px] font-mono text-[#34D399] pt-1">
                    Action: {entry.actionProtocol}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
