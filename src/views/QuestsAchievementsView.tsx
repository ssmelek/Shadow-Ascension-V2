import React, { useState } from 'react';
import { Quest, AchievementBadge, HunterProfile } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Award,
  Crown,
  Zap,
  CheckCircle2,
  Flame,
  Shield,
  Star,
  Swords,
  Clock,
  Sparkles
} from 'lucide-react';

interface QuestsAchievementsViewProps {
  profile: HunterProfile;
  quests: Quest[];
  badges: AchievementBadge[];
  onRefresh: () => void;
}

export const QuestsAchievementsView: React.FC<QuestsAchievementsViewProps> = ({
  profile,
  quests,
  badges,
  onRefresh
}) => {
  const [activeQuestTab, setActiveQuestTab] = useState<'daily' | 'weekly' | 'dungeon'>('daily');

  const toggleQuest = (id: string) => {
    playSound('quest_complete');
    const updated = quests.map((q) => {
      if (q.id === id) {
        const nextState = !q.completed;
        if (nextState) HunterStorage.addXp(q.xpReward);
        return { ...q, completed: nextState };
      }
      return q;
    });

    HunterStorage.saveQuests(updated);
    onRefresh();
  };

  const [dungeons, setDungeons] = useState(HunterStorage.getDungeons());

  const handleClearDungeon = (dungeonId: string) => {
    playSound('rank_up');
    const updated = dungeons.map((d) => {
      if (d.id === dungeonId && !d.cleared) {
        HunterStorage.addXp(d.xpReward);
        return { ...d, cleared: true, clearedDate: new Date().toISOString().split('T')[0] };
      }
      return d;
    });
    setDungeons(updated);
    HunterStorage.saveDungeons(updated);
    onRefresh();
  };

  const dailyQuests = quests.filter((q) => q.type === 'daily');
  const weeklyQuests = quests.filter((q) => q.type === 'weekly');

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#A78BFA] uppercase tracking-wider">
              [ QUEST, DUNGEON & ACHIEVEMENT CORE ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Motivational Gamification Architecture</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            THE QUEST & DUNGEON ENGINE
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            XP awards reward consistency, reading, meditation, and training volume. Remember the core law: XP is a motivational fuel, but rank elevation requires verified performance competencies.
          </p>
        </div>
      </div>

      {/* Hunter Level & XP Overview Card */}
      <div className="bg-gradient-to-r from-[#101629] via-[#151D32] to-[#101629] border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-[#38BDF8] uppercase">
            Hunter Experience Level
          </div>
          <div className="text-3xl font-extrabold text-white font-['Orbitron'] flex items-center gap-3">
            <span>LEVEL {profile.level}</span>
            <span className="text-sm font-mono text-[#D4AF37] px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30">
              {profile.totalXp} Total XP
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Next Level Threshold: {(profile.level) * 250} XP ({((profile.level * 250) - profile.totalXp)} XP remaining)
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Shield className="w-4 h-4 text-[#8B5CF6]" />
          <span>XP does not bypass rank prerequisites</span>
        </div>
      </div>

      {/* Quests & Dungeons Navigation Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 p-1.5 bg-[#101629] border border-slate-800 rounded-xl overflow-x-auto max-w-full">
            <button
              onClick={() => { playSound('click'); setActiveQuestTab('daily'); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeQuestTab === 'daily'
                  ? 'bg-[#8B5CF6] text-white font-semibold shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Daily Quests ({dailyQuests.length})
            </button>
            <button
              onClick={() => { playSound('click'); setActiveQuestTab('weekly'); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeQuestTab === 'weekly'
                  ? 'bg-[#8B5CF6] text-white font-semibold shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Weekly Directives ({weeklyQuests.length})
            </button>
            <button
              onClick={() => { playSound('click'); setActiveQuestTab('dungeon'); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeQuestTab === 'dungeon'
                  ? 'bg-[#D4AF37] text-slate-950 font-bold shadow-md shadow-[#D4AF37]/20'
                  : 'text-slate-400 hover:text-[#D4AF37]'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Dungeon Expeditions ({dungeons.length})</span>
            </button>
          </div>
        </div>

        {activeQuestTab !== 'dungeon' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {(activeQuestTab === 'daily' ? dailyQuests : weeklyQuests).map((quest) => (
              <div
                key={quest.id}
                onClick={() => toggleQuest(quest.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                  quest.completed
                    ? 'bg-[#080B14]/40 border-slate-800/80 opacity-60'
                    : 'bg-[#101629] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {quest.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#34D399]" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-slate-600 hover:border-[#8B5CF6]" />
                  )}
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-semibold ${
                        quest.completed ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}
                    >
                      {quest.title}
                    </span>
                    <span className="font-mono text-[#A78BFA] font-bold">
                      +{quest.xpReward} XP
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {quest.description}
                  </p>
                  <div className="text-[10px] font-mono text-slate-500 uppercase pt-1">
                    Target Attribute: {quest.attributeTarget}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Dungeon Expeditions & Boss Raids List */
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              {dungeons.map((dungeon) => {
                const isCleared = dungeon.cleared;
                const isSS = dungeon.rankRequirement === 'SS';

                return (
                  <div
                    key={dungeon.id}
                    className={`rounded-2xl border p-5 transition-all ${
                      isCleared
                        ? 'bg-[#101629]/70 border-slate-800/90'
                        : isSS
                        ? 'bg-gradient-to-r from-[#101629] via-[#151D32] to-[#101629] border-[#D4AF37]/50 shadow-[0_0_20px_rgba(212,175,55,0.15)]'
                        : 'bg-[#101629] border-slate-800 hover:border-[#8B5CF6]/50'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                              isSS
                                ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40'
                                : dungeon.rankRequirement === 'S'
                                ? 'bg-[#8B5CF6]/20 text-[#A78BFA] border border-[#8B5CF6]/40'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            GATE RANK {dungeon.rankRequirement}
                          </span>
                          <span className="text-slate-600">·</span>
                          <span className="text-xs font-mono text-[#38BDF8] uppercase">
                            {dungeon.dungeonType.replace('_', ' ')}
                          </span>
                          {isCleared && (
                            <>
                              <span className="text-slate-600">·</span>
                              <span className="text-[10px] font-mono text-[#34D399] flex items-center gap-1 font-bold">
                                <CheckCircle2 className="w-3 h-3" />
                                CONQUERED {dungeon.clearedDate && `(${dungeon.clearedDate})`}
                              </span>
                            </>
                          )}
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-white font-['Orbitron'] flex items-center gap-2">
                            <span>{dungeon.title}:</span>
                            <span className="text-[#A78BFA]">{dungeon.bossName}</span>
                          </h3>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            {dungeon.bossDescription}
                          </p>
                        </div>

                        <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono">
                          <div className="text-slate-300">
                            <span className="text-slate-500">Milestone Standard: </span>
                            <span className="text-[#F8FAFC] font-semibold">{dungeon.requiredMilestone}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Action & Reward Pill */}
                      <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                        <div className="text-right">
                          <div className="text-xs font-mono text-slate-400">Clear Reward</div>
                          <div className="text-sm font-mono font-bold text-[#D4AF37]">
                            +{dungeon.xpReward} XP
                          </div>
                        </div>

                        {isCleared ? (
                          <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-[#34D399] flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>GATE SEALED</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleClearDungeon(dungeon.id)}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white text-xs font-mono font-bold transition-all shadow-lg shadow-[#8B5CF6]/20 active:scale-95 flex items-center gap-2 whitespace-nowrap"
                          >
                            <Swords className="w-3.5 h-3.5" />
                            <span>Conquer & Verify</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Achievement Badges Showcase */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white font-['Orbitron']">
              Achievement Badges & Milestones
            </h3>
            <p className="text-xs text-slate-400">
              Permanent markers of capability, fortitude, and intellectual progress.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {badges.filter((b) => b.unlockedAt).length} / {badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((badge) => {
            const isUnlocked = !!badge.unlockedAt;
            const isMonarch = badge.rarity === 'monarch';

            return (
              <div
                key={badge.id}
                className={`p-4 rounded-xl border space-y-2 transition-all ${
                  isUnlocked
                    ? isMonarch
                      ? 'bg-gradient-to-b from-[#151D32] to-[#080B14] border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                      : 'bg-[#080B14] border-[#8B5CF6]/50 shadow-md'
                    : 'bg-[#080B14]/40 border-slate-800/80 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      isUnlocked
                        ? isMonarch
                          ? 'bg-[#D4AF37]/20 text-[#D4AF37]'
                          : 'bg-[#8B5CF6]/20 text-[#A78BFA]'
                        : 'bg-slate-900 text-slate-600'
                    }`}
                  >
                    <Award className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                      badge.rarity === 'monarch'
                        ? 'bg-[#D4AF37]/20 text-[#D4AF37]'
                        : badge.rarity === 'rare'
                        ? 'bg-[#38BDF8]/20 text-[#38BDF8]'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {badge.rarity}
                  </span>
                </div>

                <div className="font-bold text-xs text-slate-100 font-['Orbitron']">
                  {badge.title}
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {badge.description}
                </p>

                <div className="text-[10px] font-mono text-slate-500 pt-1">
                  {isUnlocked ? `Unlocked ${badge.unlockedAt}` : 'Requires verification'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
