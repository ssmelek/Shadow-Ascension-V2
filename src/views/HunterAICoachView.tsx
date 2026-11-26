import React, { useState, useRef, useEffect } from 'react';
import { HunterProfile, HunterAttributes } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Bot,
  Send,
  Sparkles,
  Shield,
  Activity,
  Brain,
  Flame,
  HelpCircle,
  RefreshCw,
  Terminal
} from 'lucide-react';

interface HunterAICoachViewProps {
  profile: HunterProfile;
  attributes: HunterAttributes;
}

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  'Assess my readiness for strict muscle-up progression',
  'Generate an AI workout for my 20-min session today',
  'Critique my body recomposition trajectory (225 to 205 lbs)',
  'Give me a Ra&apos;s al Ghul mental resilience scenario',
  'Why does elapsed training time not qualify me for Rank D?'
];

export const HunterAICoachView: React.FC<HunterAICoachViewProps> = ({ profile, attributes }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `[ SYSTEM NOTIFICATION ]
Hunter System Core synchronized. Telemetry loaded for Hunter ${profile.name.toUpperCase()} (Rank ${profile.currentRank}).

[ HUNTER ANALYSIS ]
Your current weight is logged at ${profile.currentWeightLbs} lbs with a starting target of ${profile.targetWeightLbs} lbs. Your baseline calisthenics standard is established. Remember our foundational doctrine:

"Your rank is not determined by how long you have trained. Your rank is determined by what you have become capable of doing."

[ SYSTEM DIRECTIVE ]
State your operational inquiry or training assessment request.`,
      timestamp: 'SYSTEM CORE'
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    playSound('click');
    const userMsg: Message = {
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const competencies = HunterStorage.getCompetencies();
      const verifiedCompetencies = competencies.filter((c) => c.verified).map((c) => c.title);
      const bio = HunterStorage.getBiohacking();

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          context: {
            name: profile.name,
            rank: profile.currentRank,
            currentWeight: profile.currentWeightLbs,
            targetWeight: profile.targetWeightLbs,
            workoutDuration: profile.workoutDurationMinutes,
            competencies: verifiedCompetencies,
            recoveryScore: bio.recoveryReadinessScore
          }
        })
      });

      const data = await res.json();
      const replyText = data.reply || '[ SYSTEM NOTIFICATION ] Query evaluated.';

      playSound('system_alert');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (e) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `[ SYSTEM NOTIFICATION ]
Temporary disturbance in tactical uplink. Maintain strict form on your current training schedule.`,
          timestamp: 'ERROR'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#8B5CF6] uppercase tracking-wider">
              [ THE SYSTEM: SOVEREIGN AI COACH ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Powered by Gemini 3.8 Flash</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            THE HUNTER SYSTEM AI
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Your personal strategist, calisthenics programmer, biohacking analyst, and philosophical mentor. The System demands uncompromising adherence to form, structural adaptation, and verified capability.
          </p>
        </div>
      </div>

      {/* Main Terminal Chat Panel */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl flex flex-col h-[640px] overflow-hidden shadow-2xl">
        {/* Terminal Header */}
        <div className="px-5 py-3.5 bg-[#080B14] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#A78BFA]">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold text-slate-200">
                THE_SYSTEM // HUNTER_TERMINAL
              </div>
              <div className="text-[10px] font-mono text-[#38BDF8]">
                ACTIVE // GEMINI 3.8 FLASH ARCHITECTURE
              </div>
            </div>
          </div>

          <div className="text-xs font-mono text-slate-500">
            RANK {profile.currentRank} TELEMETRY LINKED
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-2 mb-1 text-[10px] font-mono text-slate-500">
                <span>{m.role === 'user' ? profile.name : 'THE SYSTEM'}</span>
                <span>·</span>
                <span>{m.timestamp}</span>
              </div>

              <div
                className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed whitespace-pre-wrap font-mono ${
                  m.role === 'user'
                    ? 'bg-[#8B5CF6] text-white rounded-br-none shadow-md shadow-[#8B5CF6]/20'
                    : 'bg-[#080B14] border border-slate-800 text-slate-200 rounded-bl-none shadow-md'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#080B14] border border-slate-800 text-xs font-mono text-slate-400 max-w-sm">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#8B5CF6]" />
              <span>THE SYSTEM IS EVALUATING RECOVERY & CAPABILITY...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompt Chips */}
        <div className="p-3 bg-[#080B14]/70 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto">
          {QUICK_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(p)}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg bg-[#101629] border border-slate-800 hover:border-[#8B5CF6] text-slate-300 hover:text-white text-[11px] whitespace-nowrap transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Message Input Box */}
        <div className="p-4 bg-[#080B14] border-t border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              placeholder="Inquire with The System (e.g. 'Evaluate my progress toward pistol squats')..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#101629] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-md shadow-[#8B5CF6]/20 disabled:opacity-50 flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>TRANSMIT</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
