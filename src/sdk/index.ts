/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * SHADOW ASCENSION: THE HUNTER SYSTEM CORE SDK
 * Package: @shadow-ascension/sdk
 * Version: 1.1.0
 *
 * Official Client & Engine SDK for integrating the Hunter Progression System,
 * Calisthenics Progression Trees, 6-Pillar Attribute Calculators,
 * Biohacking Recovery Algorithms, and Cognitive Conditioning into external applications.
 */

export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS';

export interface HunterAttributes {
  str: number;
  end: number;
  vit: number;
  int: number;
  wis: number;
  wil: number;
  explosivePower?: number;
  gripStrength?: number;
  coreStability?: number;
  jointMobility?: number;
  movementControl?: number;
  muscularEndurance?: number;
  relativeStrength?: number;
  workCapacity?: number;
}

export interface CompetencyMilestone {
  id: string;
  title: string;
  category: 'strength' | 'calisthenics' | 'endurance' | 'mobility' | 'structural' | 'intellectual' | 'lifestyle';
  targetRank: HunterRank;
  description: string;
  criteria: string;
  verified: boolean;
  verifiedDate?: string;
  isMandatoryForSS?: boolean;
}

export interface Quest {
  id: string;
  title: string;
  type: 'daily' | 'scenario' | 'rank_elevation';
  description: string;
  xpReward: number;
  attributeTarget: keyof HunterAttributes;
  completed: boolean;
  category?: string;
}

export interface BioReadinessInput {
  hrvMs: number;
  restingHrBpm: number;
  sleepHours: number;
  deepSleepPercent: number;
  perceivedSorenessScore: number; // 1-10 (1 = fresh, 10 = extreme soreness)
}

export interface BioReadinessResult {
  score: number; // 0 - 100
  classification: 'optimal' | 'moderate' | 'sympathetic_overload' | 'parasympathetic_fatigue';
  recommendedDurationMinutes: number;
  allowHighIntensity: boolean;
  guidance: string;
}

export interface LevelProgress {
  level: number;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXpThreshold: number;
  progressPercent: number;
}

export const RANK_TIERS: Record<HunterRank, { designation: string; minLevel: number; baseMinutes: string }> = {
  E: { designation: 'Awakening', minLevel: 1, baseMinutes: '20–25m' },
  D: { designation: 'Initiate', minLevel: 5, baseMinutes: '25–30m' },
  C: { designation: 'Adept', minLevel: 10, baseMinutes: '35–40m' },
  B: { designation: 'Elite', minLevel: 20, baseMinutes: '45m' },
  A: { designation: 'Master', minLevel: 30, baseMinutes: '50–55m' },
  S: { designation: 'Monarch', minLevel: 45, baseMinutes: '60m' },
  SS: { designation: 'Ascendant', minLevel: 60, baseMinutes: 'Individualized' }
};

export class HunterEngine {
  /**
   * Computes player level and progress from total accumulated XP
   */
  static calculateLevel(totalXp: number): LevelProgress {
    const xpPerLevel = 500;
    const level = Math.max(1, Math.floor(totalXp / xpPerLevel) + 1);
    const currentLevelXp = totalXp % xpPerLevel;
    const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));

    return {
      level,
      totalXp,
      currentLevelXp,
      nextLevelXpThreshold: xpPerLevel,
      progressPercent
    };
  }

  /**
   * Evaluates whether a Hunter qualifies for elevation to the next rank.
   * Core Law: "Your rank is not determined by time elapsed or raw XP.
   * Your rank is determined by what you have become capable of doing."
   */
  static evaluateRankAdvancement(
    currentRank: HunterRank,
    allMilestones: CompetencyMilestone[]
  ): {
    canAdvance: boolean;
    currentRank: HunterRank;
    nextRank: HunterRank;
    unmetMilestones: CompetencyMilestone[];
    verifiedCount: number;
    totalRequiredCount: number;
    completionPercentage: number;
  } {
    const rankOrder: HunterRank[] = ['E', 'D', 'C', 'B', 'A', 'S', 'SS'];
    const currentIndex = rankOrder.indexOf(currentRank);
    const nextRank = rankOrder[Math.min(currentIndex + 1, rankOrder.length - 1)];

    if (currentRank === 'SS') {
      return {
        canAdvance: false,
        currentRank,
        nextRank: 'SS',
        unmetMilestones: [],
        verifiedCount: allMilestones.filter((m) => m.verified).length,
        totalRequiredCount: allMilestones.length,
        completionPercentage: 100
      };
    }

    const requiredForNextRank = allMilestones.filter((m) => m.targetRank === nextRank);
    const verified = requiredForNextRank.filter((m) => m.verified);
    const unmet = requiredForNextRank.filter((m) => !m.verified);
    const percentage = requiredForNextRank.length > 0
      ? Math.round((verified.length / requiredForNextRank.length) * 100)
      : 100;

    return {
      canAdvance: unmet.length === 0,
      currentRank,
      nextRank,
      unmetMilestones: unmet,
      verifiedCount: verified.length,
      totalRequiredCount: requiredForNextRank.length,
      completionPercentage: percentage
    };
  }

  /**
   * Calculates overall Hunter Combat Power Rating from the 6 primary pillars
   */
  static calculatePowerRating(attrs: HunterAttributes): number {
    const { str, end, vit, int, wis, wil } = attrs;
    return Math.round((str * 1.5 + end * 1.3 + vit * 1.2 + int * 1.2 + wis * 1.0 + wil * 1.8) / 8);
  }

  /**
   * Biohacking Readiness Algorithm: Computes recovery state and autonomic reserve
   */
  static calculateReadiness(input: BioReadinessInput): BioReadinessResult {
    const { hrvMs, restingHrBpm, sleepHours, deepSleepPercent, perceivedSorenessScore } = input;

    // Baseline normalization
    const hrvScore = Math.min(100, (hrvMs / 95) * 100);
    const rhrScore = Math.max(0, 100 - (restingHrBpm - 45) * 2.5);
    const sleepScore = Math.min(100, (sleepHours / 8.0) * 80 + (deepSleepPercent / 20) * 20);
    const sorenessPenalty = (perceivedSorenessScore - 1) * 6;

    const rawScore = Math.round(hrvScore * 0.35 + rhrScore * 0.25 + sleepScore * 0.40 - sorenessPenalty);
    const score = Math.max(10, Math.min(100, rawScore));

    if (score >= 80) {
      return {
        score,
        classification: 'optimal',
        recommendedDurationMinutes: 60,
        allowHighIntensity: true,
        guidance: 'Autonomic nervous system primed for heavy neuromuscular output or milestone testing.'
      };
    } else if (score >= 60) {
      return {
        score,
        classification: 'moderate',
        recommendedDurationMinutes: 45,
        allowHighIntensity: true,
        guidance: 'Moderate recovery reserve. Execute disciplined working sets; avoid forced failure.'
      };
    } else {
      return {
        score,
        classification: 'sympathetic_overload',
        recommendedDurationMinutes: 25,
        allowHighIntensity: false,
        guidance: 'Elevated stress markers. Prioritize zone 2 blood flow, joint tendon loading, and box breathing.'
      };
    }
  }

  /**
   * Generates dynamic daily directives tailored to unmet bottlenecks
   */
  static generateDailyDirectives(
    rank: HunterRank,
    unmetCompetencies: CompetencyMilestone[],
    readinessScore: number
  ): Quest[] {
    const dateStr = new Date().toISOString().split('T')[0];
    const bottleneck = unmetCompetencies[0] || {
      title: 'Scapular & Tendon Fortification',
      criteria: '3 sets of 45-second dead hangs with active scapular depression.'
    };

    const quests: Quest[] = [];

    // Directive 1: Targeted Physical Milestone
    quests.push({
      id: `quest-phys-${dateStr}`,
      title: `Crucible Focus: ${bottleneck.title}`,
      type: 'daily',
      description: `Targeted milestone training: ${bottleneck.criteria}`,
      xpReward: rank === 'E' ? 60 : rank === 'D' ? 75 : 100,
      attributeTarget: 'str',
      completed: false,
      category: 'physical'
    });

    // Directive 2: Scholar Codex Synthesis
    quests.push({
      id: `quest-int-${dateStr}`,
      title: 'Scholar Dungeon: 20-Min Deep Synthesis',
      type: 'daily',
      description: 'Engage with foundational canonical text and synthesize 1 operational doctrine.',
      xpReward: 50,
      attributeTarget: 'int',
      completed: false,
      category: 'intellectual'
    });

    // Directive 3: Biohacking / Recovery Directive
    if (readinessScore >= 75) {
      quests.push({
        id: `quest-bio-${dateStr}`,
        title: 'Metabolic Anchor: High Protein Adherence',
        type: 'daily',
        description: 'Hit daily 175g+ protein target and hydrate minimum 2.8L water.',
        xpReward: 50,
        attributeTarget: 'vit',
        completed: false,
        category: 'recovery'
      });
    } else {
      quests.push({
        id: `quest-bio-${dateStr}`,
        title: 'Autonomic Regulation: 10-Min Box Breathing',
        type: 'daily',
        description: 'Execute 10 minutes of 4-4-4-4 box breathing to lower sympathetic stress.',
        xpReward: 40,
        attributeTarget: 'wis',
        completed: false,
        category: 'recovery'
      });
    }

    return quests;
  }
}

/**
 * Shadow Ascension Client Instance
 */
export class ShadowAscensionClient {
  private apiKey?: string;
  private baseUrl: string;

  constructor(config?: { apiKey?: string; baseUrl?: string }) {
    this.apiKey = config?.apiKey;
    this.baseUrl = config?.baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  }

  getEngine() {
    return HunterEngine;
  }

  /**
   * v1.1.0 fix (G-05): the SDK previously called /api/gemini/recovery-plan, an
   * endpoint that never existed on the server. Recovery readiness is a
   * deterministic algorithm — it is computed locally by the HunterEngine
   * and requires no network round-trip at all.
   */
  calculateRecoveryReadiness(input: BioReadinessInput): BioReadinessResult {
    return HunterEngine.calculateReadiness(input);
  }

  /**
   * Reports live System Core status (model, AI availability, rate limits).
   * Servers running the hardened server.ts expose /api/system/status.
   */
  async getSystemStatus(): Promise<{ status: string; model: string; aiConfigured: boolean; [key: string]: unknown }> {
    const res = await fetch(`${this.baseUrl}/api/system/status`);
    if (!res.ok) {
      throw new Error(`System Core unreachable (HTTP ${res.status})`);
    }
    return res.json();
  }
}

export default ShadowAscensionClient;
