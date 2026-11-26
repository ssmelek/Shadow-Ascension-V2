import React, { useMemo } from 'react';
import { HunterProfile, HunterAttributes, CompetencyMilestone, Quest } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { HunterEmblem } from './HunterEmblem';
import { playSound } from '../utils/soundEffects';
import {
  Bell,
  Sparkles,
  Zap,
  Target,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  Flame,
  X
} from 'lucide-react';

interface DailySystemNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: HunterProfile;
  attributes: HunterAttributes;
  competencies: CompetencyMilestone[];
  onAcceptQuests: (newQuests: Quest[]) => void;
}

export const DailySystemNotificationModal: React.FC<DailySystemNotificationModalProps> = ({
  isOpen,
  onClose,
  profile,
  attributes,
  competencies,
  onAcceptQuests
}) => {
  // Generate customized daily directives based on rank, unmet milestones, KYC bottleneck & biohacking readiness
  const generatedDirectives = useMemo(() => {
    const bio = HunterStorage.getBiohacking();
    const unmet = competencies.filter((c) => !c.verified && c.targetRank === profile.currentRank);
    const primaryFocusMilestone = unmet[0] || competencies.find((c) => !c.verified) || {
      title: profile.primaryBottleneck || 'Structural Tendon Resilience',
      category: 'calisthenics',
      criteria: 'Execute 3 sets of slow eccentric push-ups.'
    };

    const isHighReadiness = bio.recoveryReadinessScore >= 78;
    const dateStr = new Date().toISOString().split('T')[0];
    const proteinTarget = profile.dailyProteinTargetGrams || 150;
    const hydrationTarget = profile.hydrationTargetLiters || bio.hydrationLiters || 2.5;
    const readingMins = Math.max(10, profile.dailyReadingMinutesTarget || 15);
    const topInterest = profile.readingInterests?.[0] || 'Strategy';
    const jointGuard = profile.injuriesAndLimitations
      ? ` Protect sensitive zones (${profile.injuriesAndLimitations}).`
      : '';

    const questList: Quest[] = [];

    // Quest 1: Physical Bottleneck Quest
    if (profile.currentRank === 'E') {
      questList.push({
        id: `daily-sys-phys-${dateStr}`,
        title: `Awakening Foundation (${profile.workoutDurationMinutes || 30}m)`,
        type: 'daily',
        description: `Accumulate 60–90 seconds of dead hangs and 3 clean sets of strict push-ups.${jointGuard}`,
        xpReward: 60,
        attributeTarget: 'str',
        completed: false,
        category: 'physical'
      });
    } else if (profile.currentRank === 'D') {
      questList.push({
        id: `daily-sys-phys-${dateStr}`,
        title: 'Vertical Pull Mastery: Strict Dead-Hang Clusters',
        type: 'daily',
        description: `Execute 4 sets of strict dead-hang pull-ups with zero kipping and 90s rest.${jointGuard}`,
        xpReward: 75,
        attributeTarget: 'str',
        completed: false,
        category: 'physical'
      });
    } else {
      questList.push({
        id: `daily-sys-phys-${dateStr}`,
        title: `Crucible Focus: ${primaryFocusMilestone.title}`,
        type: 'daily',
        description: `Targeted milestone training: ${primaryFocusMilestone.criteria}${jointGuard}`,
        xpReward: 100,
        attributeTarget: 'str',
        completed: false,
        category: 'physical'
      });
    }

    // Quest 2: Intellectual / Character Fortitude Quest
    questList.push({
      id: `daily-sys-int-${dateStr}`,
      title: `Scholar Dungeon: ${readingMins}-Min ${topInterest} Study`,
      type: 'daily',
      description: `Read ${readingMins} minutes in the Comprehensive Reader and record 1 tactical insight.`,
      xpReward: 50,
      attributeTarget: 'int',
      completed: false,
      category: 'intellectual'
    });

    // Quest 3: Metabolic / Recovery Directive tied to KYC bottleneck
    if (isHighReadiness) {
      questList.push({
        id: `daily-sys-bio-${dateStr}`,
        title: `Fuel Anchor: ${proteinTarget}g Protein & ${hydrationTarget}L Water`,
        type: 'daily',
        description: `Readiness at ${bio.recoveryReadinessScore}%. Hit ${proteinTarget}g protein and ${hydrationTarget}L water${profile.primaryBottleneck ? ` while reinforcing ${profile.primaryBottleneck}` : ''}.`,
        xpReward: 50,
        attributeTarget: 'vit',
        completed: false,
        category: 'recovery'
      });
    } else {
      questList.push({
        id: `daily-sys-bio-${dateStr}`,
        title: 'Autonomic Regulation: Coherent Cadence Breathing',
        type: 'daily',
        description: `Readiness is ${bio.recoveryReadinessScore}%. Complete 8 minutes of Box Breathing (4-4-4-4) and hit ${profile.sleepHoursTarget || 7.5}h sleep tonight.`,
        xpReward: 45,
        attributeTarget: 'wis',
        completed: false,
        category: 'mental'
      });
    }

    return {
      quests: questList,
      bottleneck: primaryFocusMilestone,
      readiness: bio.recoveryReadinessScore,
      readinessExplanation: bio.readinessExplanation
    };
  }, [profile, competencies]);

  if (!isOpen) return null;

  const handleAccept = () => {
    playSound('quest_complete');
    onAcceptQuests(generatedDirectives.quests);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in">
      {/* Void Black Backdrop */}
      <div
        className="fixed inset-0 bg-[#070B12]/90 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* System Briefing Modal */}
      <div className="relative w-full max-w-2xl bg-[#0D1420] border border-[#29384A] rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-6 my-auto text-left">
        {/* Header Block */}
        <div className="flex items-start justify-between border-b border-[#29384A] pb-4">
          <div className="flex items-center gap-3.5">
            <HunterEmblem rank={profile.currentRank} size={46} />
            <div>
              <div className="flex items-center gap-2 text-xs text-[#37B7FF] system-label">
                <span>SYSTEM BRIEFING</span>
                <span aria-hidden="true" className="text-[#4B5A6D]">·</span>
                <span className="text-[#8291A5]">Rank {profile.currentRank} · Level {profile.level}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F5F8FC] mt-0.5">
                Today&apos;s Quests Are Ready
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#8291A5] hover:text-[#F5F8FC] hover:bg-[#1C2B3D] transition-colors"
            aria-label="Dismiss System Briefing"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Telemetry Diagnostic Box */}
        <div className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <span className="text-[#8291A5] system-label">Primary Focus</span>
            <div className="font-semibold text-[#F5F8FC] text-sm">
              {generatedDirectives.bottleneck.title}
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[#8291A5] system-label">Recovery Readiness</span>
            <div className="font-semibold text-[#36D399] text-sm tabular-nums">
              {generatedDirectives.readiness}% Capacity · Ready to train
            </div>
          </div>
        </div>

        {/* Dynamically Generated Daily Directives List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[#8291A5]">
            <span className="system-label">Recommended Objectives</span>
            <span className="font-mono tabular-nums text-[#37B7FF] font-semibold">
              +{generatedDirectives.quests.reduce((a, b) => a + b.xpReward, 0)} XP Total
            </span>
          </div>

          <div className="space-y-2.5">
            {generatedDirectives.quests.map((q, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] flex items-start gap-3.5"
              >
                <div className="mt-0.5 w-7 h-7 rounded-lg bg-[#1C2B3D] border border-[#29384A] flex items-center justify-center text-xs font-mono tabular-nums font-bold text-[#37B7FF] shrink-0">
                  0{idx + 1}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#F5F8FC]">
                      {q.title}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#37B7FF] font-semibold shrink-0">
                      +{q.xpReward} XP
                    </span>
                  </div>
                  <p className="text-xs text-[#B7C3D2] leading-relaxed">
                    {q.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Non-Punitive Encouraging Note */}
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#151F2E] border border-[#29384A] text-xs text-[#B7C3D2]">
          <Shield className="w-4 h-4 text-[#B69CFF] shrink-0 mt-0.5" />
          <span>
            Complete what fits your schedule today. Your progression stays intact, and recovery days support long-term consistency.
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-1">
          <button
            onClick={onClose}
            className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-xl border border-[#29384A] text-sm font-medium text-[#B7C3D2] hover:text-[#F5F8FC] hover:bg-[#1C2B3D] transition-colors text-center"
          >
            Review Later
          </button>
          <button
            onClick={handleAccept}
            className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl text-sm font-semibold text-[#F5F8FC] bg-[#1688E8] hover:bg-[#37B7FF] hover:text-[#070B12] transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" />
            <span>Accept Daily Quests</span>
          </button>
        </div>
      </div>
    </div>
  );
};
