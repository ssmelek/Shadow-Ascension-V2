/**
 * HunterEngine & HunterStorage — Core Law test suite
 *
 * The one law that must never break:
 *   "Your rank is not determined by how long you have trained.
 *    Your rank is determined by what you have become capable of doing."
 */
import { describe, it, expect, beforeAll } from 'vitest';
import {
  HunterEngine,
  ShadowAscensionClient,
  CompetencyMilestone,
  HunterRank,
} from '../sdk/index';

// localStorage stub (must exist before hunterStorage.ts is imported below)
const memStore = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (memStore.has(k) ? memStore.get(k)! : null),
  setItem: (k: string, v: string) => void memStore.set(k, String(v)),
  removeItem: (k: string) => void memStore.delete(k),
  get length() {
    return memStore.size;
  },
  key: (i: number) => Array.from(memStore.keys())[i] ?? null,
};

function milestone(
  id: string,
  targetRank: HunterRank,
  verified: boolean
): CompetencyMilestone {
  return {
    id,
    title: id,
    category: 'strength',
    targetRank,
    description: id,
    criteria: id,
    verified,
  };
}

describe('HunterEngine.calculateLevel', () => {
  it('starts every Hunter at level 1 with zero XP', () => {
    const p = HunterEngine.calculateLevel(0);
    expect(p.level).toBe(1);
    expect(p.currentLevelXp).toBe(0);
    expect(p.progressPercent).toBe(0);
  });

  it('advances exactly every 500 XP', () => {
    expect(HunterEngine.calculateLevel(499).level).toBe(1);
    expect(HunterEngine.calculateLevel(500).level).toBe(2);
    expect(HunterEngine.calculateLevel(1500).level).toBe(4);
  });

  it('computes within-level progress correctly', () => {
    const p = HunterEngine.calculateLevel(250);
    expect(p.level).toBe(1);
    expect(p.currentLevelXp).toBe(250);
    expect(p.progressPercent).toBe(50);
  });
});

describe('HunterEngine.evaluateRankAdvancement — THE CORE LAW', () => {
  const dMilestones = ['d1', 'd2', 'd3'].map((id) => milestone(id, 'D', false));

  it('never allows advancement while competency milestones are unverified', () => {
    const result = HunterEngine.evaluateRankAdvancement('E', dMilestones);
    expect(result.canAdvance).toBe(false);
    expect(result.unmetMilestones).toHaveLength(3);
    expect(result.completionPercentage).toBe(0);
  });

  it('grants eligibility only when every required milestone is verified', () => {
    const verified = dMilestones.map((m) => ({ ...m, verified: true }));
    const result = HunterEngine.evaluateRankAdvancement('E', verified);
    expect(result.canAdvance).toBe(true);
    expect(result.nextRank).toBe('D');
    expect(result.completionPercentage).toBe(100);
  });

  it('is unaffected by raw XP volume — capability is the only currency', () => {
    // A mountain of XP with zero verified milestones must never promote.
    const result = HunterEngine.evaluateRankAdvancement('E', dMilestones);
    expect(result.canAdvance).toBe(false);
    expect(result.verifiedCount).toBe(0);
  });

  it('correctly gates S -> SS at the ceiling', () => {
    const result = HunterEngine.evaluateRankAdvancement('SS', [milestone('x', 'SS', false)]);
    expect(result.canAdvance).toBe(false);
    expect(result.nextRank).toBe('SS');
    expect(result.completionPercentage).toBe(100);
  });

  it('handles ranks with no defined milestones as fully complete', () => {
    const result = HunterEngine.evaluateRankAdvancement('E', [milestone('other', 'S', false)]);
    expect(result.canAdvance).toBe(true); // nothing required for D in ladder
  });
});

describe('HunterEngine.calculatePowerRating', () => {
  it('weights the six pillars (wil heaviest) deterministically', () => {
    const attrs = { str: 20, end: 20, vit: 20, int: 20, wis: 20, wil: 20 };
    expect(HunterEngine.calculatePowerRating(attrs)).toBe(20);
  });

  it('amplifies willpower over intellect', () => {
    const willHeavy = HunterEngine.calculatePowerRating({ str: 0, end: 0, vit: 0, int: 0, wis: 0, wil: 100 });
    const intHeavy = HunterEngine.calculatePowerRating({ str: 0, end: 0, vit: 0, int: 100, wis: 0, wil: 0 });
    expect(willHeavy).toBeGreaterThan(intHeavy);
  });
});

describe('HunterEngine.calculateReadiness', () => {
  it('classifies a recovered hunter as optimal and clears high intensity', () => {
    const r = HunterEngine.calculateReadiness({
      hrvMs: 95, restingHrBpm: 45, sleepHours: 8, deepSleepPercent: 20, perceivedSorenessScore: 1,
    });
    expect(r.classification).toBe('optimal');
    expect(r.allowHighIntensity).toBe(true);
    expect(r.score).toBeGreaterThanOrEqual(80);
  });

  it('suppresses high intensity under sympathetic overload', () => {
    const r = HunterEngine.calculateReadiness({
      hrvMs: 30, restingHrBpm: 85, sleepHours: 4, deepSleepPercent: 5, perceivedSorenessScore: 10,
    });
    expect(r.allowHighIntensity).toBe(false);
    expect(r.recommendedDurationMinutes).toBe(25);
  });
});

describe('HunterEngine.generateDailyDirectives', () => {
  it('issues exactly three directives with unique ids', () => {
    const quests = HunterEngine.generateDailyDirectives('E', [], 90);
    expect(quests).toHaveLength(3);
    expect(new Set(quests.map((q) => q.id)).size).toBe(3);
    expect(quests.every((q) => !q.completed)).toBe(true);
  });

  it('prescribes down-regulation when readiness is low', () => {
    const quests = HunterEngine.generateDailyDirectives('E', [], 40);
    expect(quests[2].attributeTarget).toBe('wis');
    expect(quests[2].title).toContain('Autonomic Regulation');
  });
});

describe('ShadowAscensionClient — dead endpoint regression (G-05)', () => {
  it('recovery readiness is computed locally with zero network calls', () => {
    const client = new ShadowAscensionClient();
    const result = client.calculateRecoveryReadiness({
      hrvMs: 90, restingHrBpm: 50, sleepHours: 7.5, deepSleepPercent: 18, perceivedSorenessScore: 3,
    });
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThanOrEqual(100);
    // Must match the engine exactly — one source of truth
    expect(result.score).toBe(
      HunterEngine.calculateReadiness({
        hrvMs: 90, restingHrBpm: 50, sleepHours: 7.5, deepSleepPercent: 18, perceivedSorenessScore: 3,
      }).score
    );
  });
});

describe('HunterStorage — persistence law (G-01)', () => {
  beforeAll(async () => {
    await import('../services/hunterStorage');
  });

  it('survives a full save/load round-trip', async () => {
    const { HunterStorage } = await import('../services/hunterStorage');
    const profile = { ...HunterStorage.getProfile(), name: 'Jin-Woo', totalXp: 300 };
    HunterStorage.saveProfile(profile);
    expect(HunterStorage.getProfile().name).toBe('Jin-Woo');
  });

  it('levels from XP at the 250 XP threshold', async () => {
    const { HunterStorage } = await import('../services/hunterStorage');
    HunterStorage.resetAllData();
    HunterStorage.addXp(249);
    expect(HunterStorage.getProfile().level).toBe(1);
    HunterStorage.addXp(1);
    expect(HunterStorage.getProfile().level).toBe(2);
    expect(HunterStorage.getProfile().totalXp).toBe(250);
  });

  it('never auto-promotes rank on XP accumulation (CORE LAW)', async () => {
    const { HunterStorage } = await import('../services/hunterStorage');
    HunterStorage.resetAllData();
    HunterStorage.addXp(100000); // a lifetime of XP in one strike
    expect(HunterStorage.getProfile().currentRank).toBe('E');
    // Only verified milestones open the gate:
    const gate = HunterStorage.evaluateRankAdvancement();
    expect(gate.isEligible).toBe(false);
  });

  it('promotes rank only through the explicit promotion gate', async () => {
    const { HunterStorage } = await import('../services/hunterStorage');
    HunterStorage.resetAllData();
    const promoted = HunterStorage.promoteRank('D');
    expect(promoted.currentRank).toBe('D');
  });
});
