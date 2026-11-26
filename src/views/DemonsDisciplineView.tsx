import React, { useState } from 'react';
import { RaAlGhulScenarioQuest } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Flame,
  Shield,
  Hourglass,
  Eye,
  Compass,
  CheckCircle2,
  Award,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface DemonsDisciplineViewProps {
  onRefresh: () => void;
}

const TEN_PILLARS = [
  { name: 'Discipline', desc: 'Unflinching adherence to principles regardless of fleeting emotions.' },
  { name: 'Longevity', desc: 'Prioritizing sustainable biological vitality over ephemeral, reckless peaks.' },
  { name: 'Strategic Patience', desc: 'The fortitude to let compounding forces mature without forcing unready outcomes.' },
  { name: 'Composure', desc: 'Immovable stillness of mind in the crucible of chaos and high friction.' },
  { name: 'Self-Mastery', desc: 'Sovereign governance over one&apos;s appetites, impulses, and cognitive biases.' },
  { name: 'Adaptability', desc: 'Fluid reshaping of tactics while maintaining unyielding loyalty to the objective.' },
  { name: 'Environmental Awareness', desc: 'Keen situational perception of terrain, obstacles, and subtle shifts.' },
  { name: 'Delayed Gratification', desc: 'Trading momentary gratification for enduring structural power.' },
  { name: 'Long-Term Thinking', desc: 'Evaluating decisions across decades and generations, not hours.' },
  { name: 'Emotional Regulation', desc: 'Channeling visceral energy through the filter of strategic intellect.' }
];

export const DemonsDisciplineView: React.FC<DemonsDisciplineViewProps> = ({ onRefresh }) => {
  const [quests, setQuests] = useState<RaAlGhulScenarioQuest[]>(HunterStorage.getRasQuests());
  const [activeQuest, setActiveQuest] = useState<RaAlGhulScenarioQuest | null>(quests[0] || null);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSelectChoice = (index: number) => {
    setSelectedChoice(index);
    if (!activeQuest) return;

    const choice = activeQuest.choices[index];
    if (choice.isOptimal) {
      playSound('quest_complete');
      HunterStorage.addXp(75);
    } else {
      playSound('click');
    }

    setFeedback(choice.consequenceExplanation);

    const updated = quests.map((q) => {
      if (q.id === activeQuest.id) {
        return {
          ...q,
          completed: true,
          selectedChoiceIndex: index
        };
      }
      return q;
    });

    HunterStorage.saveRasQuests(updated);
    setQuests(updated);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#A78BFA] uppercase tracking-wider">
              [ MASTERY FORGE: STRATEGIC COMPOSURE DOCTRINE ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Strategic Mastery & Composure</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            THE 10 PILLARS OF SELF-MASTERY
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Patience is not passive endurance; it is active strategic composure. The Mastery Forge evaluates the quality of your decisions under pressure rather than rewarding reckless suffering.
          </p>
        </div>
      </div>

      {/* 10 Pillars Showcase Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {TEN_PILLARS.map((pillar, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-[#101629] border border-slate-800 space-y-1 hover:border-[#8B5CF6]/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-[#A78BFA]">0{idx + 1}</span>
              <Flame className="w-3.5 h-3.5 text-[#8B5CF6]" />
            </div>
            <div className="text-xs font-bold text-slate-200 font-['Orbitron'] truncate">
              {pillar.name}
            </div>
            <div className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
              {pillar.desc}
            </div>
          </div>
        ))}
      </div>

      {/* Strategic Scenario Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Quest Scenario List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-mono text-slate-400 px-1 uppercase">
            Tactical Scenarios
          </div>
          {quests.map((q) => (
            <div
              key={q.id}
              onClick={() => {
                playSound('click');
                setActiveQuest(q);
                setSelectedChoice(q.selectedChoiceIndex ?? null);
                setFeedback(
                  q.selectedChoiceIndex !== undefined
                    ? q.choices[q.selectedChoiceIndex].consequenceExplanation
                    : null
                );
              }}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                activeQuest?.id === q.id
                  ? 'bg-[#151D32] border-[#8B5CF6] shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                  : 'bg-[#101629] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-200">{q.title}</span>
                {q.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                ) : (
                  <span className="text-[10px] font-mono text-[#A78BFA]">PENDING</span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">
                Pillar: {q.pillar}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Active Scenario & Decision Crucible */}
        {activeQuest && (
          <div className="lg:col-span-8 bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="space-y-1.5 border-b border-slate-800 pb-4">
              <span className="text-xs font-mono text-[#A78BFA] uppercase">
                Tactical Crucible // {activeQuest.pillar}
              </span>
              <h3 className="text-lg font-bold text-white font-['Orbitron']">
                {activeQuest.title}
              </h3>
            </div>

            <div className="p-4 bg-[#080B14] rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono">
              {activeQuest.scenarioText}
            </div>

            <div className="space-y-3">
              <div className="text-xs font-mono uppercase text-slate-400">
                Choose Strategic Course of Action
              </div>

              <div className="space-y-2.5">
                {activeQuest.choices.map((choice, cIdx) => {
                  const isChosen = selectedChoice === cIdx;
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => handleSelectChoice(cIdx)}
                      className={`w-full p-4 rounded-xl border text-left text-xs transition-all ${
                        isChosen
                          ? choice.isOptimal
                            ? 'bg-[#34D399]/15 border-[#34D399] text-white shadow-md'
                            : 'bg-red-950/30 border-red-500 text-white'
                          : 'bg-[#080B14] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-mono font-bold text-slate-400 mt-0.5">
                          Option {String.fromCharCode(65 + cIdx)}:
                        </span>
                        <span className="flex-1 leading-relaxed">{choice.text}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {feedback && (
              <div
                className={`p-4 rounded-xl border text-xs leading-relaxed ${
                  activeQuest.choices[selectedChoice ?? 0]?.isOptimal
                    ? 'bg-[#34D399]/10 border-[#34D399]/40 text-[#34D399]'
                    : 'bg-[#F59E0B]/10 border-[#F59E0B]/40 text-[#F59E0B]'
                }`}
              >
                <div className="font-mono font-bold uppercase mb-1 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>Strategic Consequence Analysis</span>
                </div>
                <p>{feedback}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
