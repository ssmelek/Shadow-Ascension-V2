import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CompetencyMilestone,
  HunterProfile,
  HunterRank,
} from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { triggerHaptic } from '../services/programGenerator';
import { HunterEmblem } from '../components/HunterEmblem';
import { playSound } from '../utils/soundEffects';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  Crown,
  Minus,
  Plus,
  Shield,
  Sparkles,
} from 'lucide-react';

interface RankAssessmentViewProps {
  profile: HunterProfile;
  competencies: CompetencyMilestone[];
  onRefresh: () => void;
  onOpenTrain?: () => void;
}

const RANK_DATA: Record<
  HunterRank,
  { title: string; meaning: string; reqs: string; durationTarget: string }
> = {
  E: {
    title: 'Awakening',
    meaning:
      'Foundational capability, establishing movement baseline, joint tolerance, and sleep consistency.',
    reqs: '15 push-ups, 45s dead hang, 25 deep squats.',
    durationTarget: '20–25 min',
  },
  D: {
    title: 'Initiate',
    meaning:
      'Developing work capacity, strict dead-hang pulling, and hollow body trunk stability.',
    reqs: '5 strict pull-ups, 8 parallel dips, 90s plank, tendon loading.',
    durationTarget: '25–30 min',
  },
  C: {
    title: 'Adept',
    meaning:
      'Demonstrated foundational mastery, explosive pulling, loaded dip strength, and intellectual synthesis.',
    reqs: 'Chest-to-bar pull-ups, +25 lb dips, 15s L-sit, 3 verified books.',
    durationTarget: '35–40 min',
  },
  B: {
    title: 'Elite',
    meaning:
      'Advanced physical and mental development with strict muscle-up and unilateral squat control.',
    reqs: '1 strict muscle-up, pistol squats, bodyweight carry for 60s.',
    durationTarget: '45 min',
  },
  A: {
    title: 'Master',
    meaning:
      'High-level demonstrated capability across muscle-up clusters, archer pull-ups, and strategic composure.',
    reqs: '8 muscle-ups, archer pull-ups, superman push-ups, Mastery Forge.',
    durationTarget: '50–55 min',
  },
  S: {
    title: 'Monarch',
    meaning:
      'Exceptional multidimensional mastery across physical, cognitive, and behavioral pillars.',
    reqs: 'Elite power, deep intellectual synthesis, unbreakable daily habits.',
    durationTarget: '60 min',
  },
  SS: {
    title: 'Ascendant',
    meaning:
      'Complete multidimensional mastery: 20 consecutive muscle-ups, single-arm pull-ups, Aztec push-ups, and tendon resilience.',
    reqs: 'All 8 mandatory SS-Rank milestones verified.',
    durationTarget: 'Individualized',
  },
};

type ViewTab = 'overview' | 'wizard' | 'milestones' | 'ss_board';
type WizardStep = 1 | 2 | 3 | 4 | 5;

const RANK_TARGETS: Record<
  HunterRank,
  { pullups: number; pushups: number; hangSec: number; plankSec: number }
> = {
  E: { pullups: 1, pushups: 15, hangSec: 45, plankSec: 60 },
  D: { pullups: 5, pushups: 20, hangSec: 60, plankSec: 90 },
  C: { pullups: 8, pushups: 30, hangSec: 75, plankSec: 120 },
  B: { pullups: 12, pushups: 40, hangSec: 90, plankSec: 150 },
  A: { pullups: 15, pushups: 50, hangSec: 105, plankSec: 180 },
  S: { pullups: 18, pushups: 60, hangSec: 120, plankSec: 210 },
  SS: { pullups: 20, pushups: 75, hangSec: 120, plankSec: 240 },
};

export const RankAssessmentView: React.FC<RankAssessmentViewProps> = ({
  profile,
  competencies,
  onRefresh,
  onOpenTrain,
}) => {
  const [activeTab, setActiveTab] = useState<ViewTab>('overview');
  const [selectedRankTab, setSelectedRankTab] = useState<HunterRank>(profile.currentRank);

  // Live data for multidimensional diagnostics
  const attributes = HunterStorage.getAttributes();
  const workouts = HunterStorage.getWorkouts();
  const biohacking = HunterStorage.getBiohacking();
  const books = HunterStorage.getBooks();
  const rasQuests = HunterStorage.getRasQuests();
  const evaluation = HunterStorage.evaluateRankAdvancement();
  const isSS = profile.currentRank === 'SS';

  // Guided Assessment Wizard State
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);
  const [examPullups, setExamPullups] = useState<number>(6);
  const [examPushups, setExamPushups] = useState<number>(22);
  const [examHangSeconds, setExamHangSeconds] = useState<number>(60);
  const [examPlankSeconds, setExamPlankSeconds] = useState<number>(90);

  // Step 2: Mobility & Structural
  const [squatDepthClear, setSquatDepthClear] = useState<boolean>(true);
  const [overheadComfortClear, setOverheadComfortClear] = useState<boolean>(true);
  const [tendonComfortScore, setTendonComfortScore] = useState<number>(8);

  // Step 3: Knowledge & Composure
  const [knowledgeChoice, setKnowledgeChoice] = useState<number>(1);

  // Step 4: Lifestyle & Consistency
  const [lifestyleAudit, setLifestyleAudit] = useState({
    sleepCompliance: biohacking.sleepHours >= 7,
    proteinCompliance: true,
    noEgoLifting: true,
    setbackComposure: true,
  });

  // Assessment Output
  const [assessmentSummary, setAssessmentSummary] = useState<{
    physicalReady: boolean;
    structuralReady: boolean;
    knowledgeReady: boolean;
    lifestyleReady: boolean;
    newlyVerifiedCount: number;
    xpAwarded: number;
    eligibleNow: boolean;
    eligibleRank: HunterRank;
  } | null>(null);

  // Promotion Ceremony Modal
  const [ceremonyModalOpen, setCeremonyModalOpen] = useState<boolean>(false);
  const [promotedRank, setPromotedRank] = useState<HunterRank | null>(null);

  const nextTargets = RANK_TARGETS[evaluation.eligibleRank] || RANK_TARGETS.D;

  // Derived real-world Readiness Dimensions (no static placeholders)
  const completedCompetencies = competencies.filter((c) => c.verified).length;
  const totalCompetencies = Math.max(1, competencies.length);
  const completedBooks = books.filter((b) => b.currentPage >= b.totalPages).length;
  const completedRas = rasQuests.filter((q) => q.completed).length;

  const dimensions = [
    {
      name: 'Strength & Pulling',
      category: 'Physical',
      score: Math.min(100, Math.round((attributes.str + attributes.relativeStrength) / 2)),
      detail: `${workouts.length} logged sessions · Relative strength ${attributes.relativeStrength}/100`,
    },
    {
      name: 'Work Capacity & Endurance',
      category: 'Physical',
      score: Math.min(100, Math.round((attributes.end + attributes.workCapacity) / 2)),
      detail: `Muscular endurance ${attributes.muscularEndurance}/100 · Target ${RANK_DATA[profile.currentRank].durationTarget}`,
    },
    {
      name: 'Mobility & Joint Fortress',
      category: 'Structural',
      score: Math.min(100, Math.round((attributes.jointMobility + attributes.movementControl) / 2)),
      detail: `Movement control ${attributes.movementControl}/100 · Joint tolerance prioritized`,
    },
    {
      name: 'Recovery & Vitality',
      category: 'Lifestyle',
      score: Math.min(100, Math.round((attributes.vit + biohacking.recoveryReadinessScore) / 2)),
      detail: `Sleep ${biohacking.sleepHours}h · Readiness ${biohacking.recoveryReadinessScore}/100`,
    },
    {
      name: 'Intellectual Synthesis',
      category: 'Cognitive',
      score: Math.min(100, Math.round(attributes.int * 0.8 + completedBooks * 10)),
      detail: `${books.length} works active · ${completedBooks} completed`,
    },
    {
      name: 'Strategic Composure',
      category: 'Discipline',
      score: Math.min(100, Math.round(attributes.wil * 0.75 + completedRas * 5)),
      detail: `${completedRas} of ${rasQuests.length} Mastery Forge trials completed`,
    },
  ];

  const handleToggleVerification = (milestoneId: string) => {
    playSound('click');
    triggerHaptic(10);
    const updated = competencies.map((c) => {
      if (c.id !== milestoneId) return c;
      const nextVerified = !c.verified;
      return {
        ...c,
        verified: nextVerified,
        verifiedDate: nextVerified ? new Date().toISOString().split('T')[0] : undefined,
      };
    });
    HunterStorage.saveCompetencies(updated);
    const toggled = updated.find((c) => c.id === milestoneId);
    if (toggled?.verified) {
      HunterStorage.addXp(50);
    }
    onRefresh();
  };

  const handleCompleteAssessment = () => {
    const physicalReady =
      examPullups >= nextTargets.pullups &&
      examPushups >= nextTargets.pushups &&
      examHangSeconds >= nextTargets.hangSec &&
      examPlankSeconds >= nextTargets.plankSec;

    const structuralReady = squatDepthClear && overheadComfortClear && tendonComfortScore >= 7;
    const knowledgeReady = knowledgeChoice === 1;
    const lifestyleReady =
      lifestyleAudit.sleepCompliance &&
      lifestyleAudit.proteinCompliance &&
      lifestyleAudit.noEgoLifting &&
      lifestyleAudit.setbackComposure;

    const todayStr = new Date().toISOString().split('T')[0];
    let newlyVerifiedCount = 0;

    // Auto-verify matching competencies based on live performance
    const updatedComps = competencies.map((c) => {
      if (c.verified) return c;
      let qualifies = false;
      let proofNote = '';

      if (c.id === 'e-pushup-15' && examPushups >= 15) {
        qualifies = true;
        proofNote = `Assessment: ${examPushups} strict reps`;
      } else if (c.id === 'e-deadhang-45' && examHangSeconds >= 45) {
        qualifies = true;
        proofNote = `Assessment: ${examHangSeconds}s hold`;
      } else if (c.id === 'e-squat-25' && squatDepthClear) {
        qualifies = true;
        proofNote = 'Assessment: Full depth squat verified';
      } else if (c.id === 'd-pullup-5' && examPullups >= 5) {
        qualifies = true;
        proofNote = `Assessment: ${examPullups} dead-hang pull-ups`;
      } else if (c.id === 'd-plank-90s' && examPlankSeconds >= 90) {
        qualifies = true;
        proofNote = `Assessment: ${examPlankSeconds}s hollow plank`;
      } else if (c.id === 'c-pullup-12' && examPullups >= 8) {
        qualifies = true;
        proofNote = `Assessment: ${examPullups} high pulls`;
      }

      if (qualifies) {
        newlyVerifiedCount += 1;
        return { ...c, verified: true, verifiedDate: todayStr, proofNote };
      }
      return c;
    });

    if (newlyVerifiedCount > 0) {
      HunterStorage.saveCompetencies(updatedComps);
    }

    // Update HunterAttributes realistically
    const updatedAttrs = {
      ...attributes,
      str: Math.min(99, Math.max(attributes.str, Math.round(20 + examPullups * 3 + examPushups * 0.6))),
      end: Math.min(99, Math.max(attributes.end, Math.round(18 + examPlankSeconds * 0.28 + examHangSeconds * 0.25))),
      jointMobility: Math.min(99, Math.max(attributes.jointMobility, tendonComfortScore * 7 + (squatDepthClear ? 10 : 0))),
      vit: Math.min(99, Math.max(attributes.vit, lifestyleAudit.sleepCompliance ? 45 : attributes.vit)),
    };
    HunterStorage.saveAttributes(updatedAttrs);

    const xpEarned =
      50 +
      newlyVerifiedCount * 40 +
      (physicalReady && knowledgeReady && lifestyleReady ? 100 : 0);
    HunterStorage.addXp(xpEarned);

    const refreshedEval = HunterStorage.evaluateRankAdvancement();

    playSound('quest_complete');
    triggerHaptic([15, 30, 15]);

    setAssessmentSummary({
      physicalReady,
      structuralReady,
      knowledgeReady,
      lifestyleReady,
      newlyVerifiedCount,
      xpAwarded: xpEarned,
      eligibleNow: refreshedEval.isEligible,
      eligibleRank: refreshedEval.eligibleRank,
    });
    setWizardStep(5);
    onRefresh();
  };

  const handleTriggerCeremony = () => {
    const evalState = HunterStorage.evaluateRankAdvancement();
    if (!evalState.isEligible) return;
    playSound('rank_up');
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors:
        evalState.eligibleRank === 'SS'
          ? ['#D4AF37', '#FDE047', '#37B7FF']
          : ['#37B7FF', '#36D399', '#F5F8FC'],
    });
    HunterStorage.promoteRank(evalState.eligibleRank);
    setPromotedRank(evalState.eligibleRank);
    setCeremonyModalOpen(true);
    onRefresh();
  };

  const nextRankMilestones = competencies.filter(
    (c) => c.targetRank === evaluation.eligibleRank
  );
  const nextRankVerified = nextRankMilestones.filter((c) => c.verified).length;
  const currentTabMilestones = competencies.filter(
    (c) => c.targetRank === selectedRankTab
  );
  const ssMandatoryMilestones = competencies.filter((c) => c.isMandatoryForSS);
  const ssVerifiedCount = ssMandatoryMilestones.filter((c) => c.verified).length;

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Top Rank Standing Card */}
      <div
        className={`rounded-[20px] p-6 border ${
          isSS
            ? 'bg-gradient-to-br from-[#0B0E16] via-[#1C180B] to-[#0B0E16] border-[#D4AF37]'
            : 'bg-deep-system-gradient border-[#29384A]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <HunterEmblem rank={profile.currentRank} size={64} />
            <div className="space-y-1">
              <span
                className={`system-label ${
                  isSS ? 'text-[#D4AF37]' : 'text-[#37B7FF]'
                }`}
              >
                Rank & Capability Assessment
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F8FC]">
                Rank {profile.currentRank} · {RANK_DATA[profile.currentRank].title}
              </h1>
              <p className="text-xs sm:text-sm text-[#B7C3D2] max-w-xl">
                {RANK_DATA[profile.currentRank].meaning}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0D1420]/90 border border-[#29384A] shrink-0 text-left sm:text-right font-mono tabular-nums">
            <div className="text-[11px] font-sans text-[#8291A5]">
              {isSS ? 'Ascendant Standing' : `Progress to Rank ${evaluation.eligibleRank}`}
            </div>
            <div className="text-xl font-extrabold text-[#F5F8FC] mt-0.5">
              {isSS
                ? `${ssVerifiedCount} / ${ssMandatoryMilestones.length}`
                : `${nextRankVerified} / ${nextRankMilestones.length}`}
            </div>
            <div className="text-[11px] text-[#37B7FF]">
              {completedCompetencies} / {totalCompetencies} total verified
            </div>
          </div>
        </div>
      </div>

      {/* Eligible Promotion Callout */}
      {evaluation.isEligible && (
        <div className="p-5 rounded-2xl bg-[#151F2E] border border-[#D4AF37] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
              <Sparkles className="w-4 h-4" />
              <span>Rank Promotion Ready</span>
            </div>
            <h2 className="text-lg font-bold text-[#F5F8FC]">
              Eligible for Rank {evaluation.eligibleRank} ({RANK_DATA[evaluation.eligibleRank].title})
            </h2>
            <p className="text-xs text-[#B7C3D2]">
              Every required threshold for this rank has been demonstrated and verified.
            </p>
          </div>

          <button
            onClick={handleTriggerCeremony}
            className="min-h-[48px] px-6 rounded-xl bg-[#D4AF37] hover:bg-[#F6B84A] text-[#070B12] text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
          >
            Advance to Rank {evaluation.eligibleRank}
          </button>
        </div>
      )}

      {/* Segmented Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#151F2E] border border-[#29384A]">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'wizard', label: 'Guided Assessment' },
            { id: 'milestones', label: 'Rank Milestones' },
            { id: 'ss_board', label: 'SS-Rank Board' },
          ] as { id: ViewTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playSound('click');
                setActiveTab(tab.id);
              }}
              className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? tab.id === 'ss_board'
                    ? 'bg-[#D4AF37] text-[#070B12]'
                    : 'bg-[#1688E8] text-[#F5F8FC]'
                  : 'text-[#8291A5] hover:text-[#F5F8FC]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & LIVE DIAGNOSTICS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Primary Action Card: Launch Guided Assessment */}
          <div className="p-6 rounded-2xl bg-[#151F2E] border border-[#37B7FF]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="system-label text-[#37B7FF]">4-Step Capability Check</span>
              <h2 className="text-xl font-bold text-[#F5F8FC]">
                Run Rank {evaluation.eligibleRank} Readiness Assessment
              </h2>
              <p className="text-sm text-[#B7C3D2]">
                Verify strength benchmarks, joint mobility, recovery habits, and unlock eligible rank milestones.
              </p>
            </div>
            <button
              onClick={() => {
                playSound('system_alert');
                setWizardStep(1);
                setAssessmentSummary(null);
                setActiveTab('wizard');
              }}
              className="min-h-[50px] px-6 rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-sm font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
            >
              <span>Start Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Live Multidimensional Readiness Matrix */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="system-label text-[#8291A5]">
                Multidimensional Readiness
              </span>
              <span className="text-xs text-[#8291A5]">
                Calculated from logged training & recovery
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dimensions.map((dim) => (
                <div
                  key={dim.name}
                  className="p-5 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#8291A5]">{dim.category}</span>
                    <span className="font-mono tabular-nums font-bold text-[#F5F8FC]">
                      {dim.score}/100
                    </span>
                  </div>
                  <div className="font-semibold text-base text-[#F5F8FC]">{dim.name}</div>
                  <div className="h-2 w-full bg-[#0D1420] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-energy-gradient rounded-full"
                      style={{ width: `${dim.score}%` }}
                    />
                  </div>
                  <div className="text-xs text-[#8291A5]">{dim.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GUIDED 4-STEP ASSESSMENT WIZARD */}
      {activeTab === 'wizard' && (
        <div className="bg-[#151F2E] border border-[#29384A] rounded-[20px] p-6 space-y-6">
          {/* Wizard Step Progress */}
          {wizardStep < 5 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="system-label text-[#37B7FF]">
                  Assessment · Step {wizardStep} of 4
                </span>
                <span className="font-mono tabular-nums text-[#8291A5]">
                  Target: Rank {evaluation.eligibleRank}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#0D1420] rounded-full overflow-hidden">
                <div
                  className="h-full bg-energy-gradient rounded-full transition-all duration-300"
                  style={{ width: `${(wizardStep / 4) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Step 1: Physical Capacity Check */}
          {wizardStep === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-[#F5F8FC]">
                  Physical Capacity Check
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Record your current strict maximums with clean form.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    label: 'Dead-Hang Pull-Ups',
                    target: `${nextTargets.pullups} reps`,
                    val: examPullups,
                    step: 1,
                    set: setExamPullups,
                  },
                  {
                    label: 'Strict Push-Ups',
                    target: `${nextTargets.pushups} reps`,
                    val: examPushups,
                    step: 1,
                    set: setExamPushups,
                  },
                  {
                    label: 'Active Dead Hang',
                    target: `${nextTargets.hangSec}s`,
                    val: examHangSeconds,
                    step: 5,
                    set: setExamHangSeconds,
                  },
                  {
                    label: 'Hollow Plank Hold',
                    target: `${nextTargets.plankSec}s`,
                    val: examPlankSeconds,
                    step: 10,
                    set: setExamPlankSeconds,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-4 rounded-2xl bg-[#0D1420] border border-[#29384A] space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F5F8FC]">{item.label}</span>
                      <span className="font-mono text-[#8291A5]">
                        Target: {item.target}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          item.set(Math.max(0, item.val - item.step));
                        }}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-[#151F2E] border border-[#29384A] flex items-center justify-center text-[#F5F8FC]"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-2xl font-extrabold font-mono tabular-nums text-[#F5F8FC]">
                        {item.val}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          item.set(item.val + item.step);
                        }}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-[#151F2E] border border-[#29384A] flex items-center justify-center text-[#F5F8FC]"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Structural & Mobility Check */}
          {wizardStep === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-[#F5F8FC]">
                  Mobility & Joint Readiness
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Balanced advancement protects connective tissues as load increases.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSquatDepthClear(!squatDepthClear);
                  }}
                  className={`w-full min-h-[58px] p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-colors ${
                    squatDepthClear
                      ? 'bg-[#203B55] border-[#37B7FF]'
                      : 'bg-[#0D1420] border-[#29384A]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#F5F8FC]">
                      Full Squat Depth Below Parallel
                    </div>
                    <div className="text-xs text-[#8291A5]">
                      Heels stay planted with controlled knee tracking
                    </div>
                  </div>
                  {squatDepthClear && <CheckCircle2 className="w-5 h-5 text-[#36D399] shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setOverheadComfortClear(!overheadComfortClear);
                  }}
                  className={`w-full min-h-[58px] p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-colors ${
                    overheadComfortClear
                      ? 'bg-[#203B55] border-[#37B7FF]'
                      : 'bg-[#0D1420] border-[#29384A]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#F5F8FC]">
                      Pain-Free Overhead Shoulder Extension
                    </div>
                    <div className="text-xs text-[#8291A5]">
                      Full vertical reach without lower-back compensation
                    </div>
                  </div>
                  {overheadComfortClear && (
                    <CheckCircle2 className="w-5 h-5 text-[#36D399] shrink-0" />
                  )}
                </button>

                <div className="p-4 rounded-2xl bg-[#0D1420] border border-[#29384A] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F5F8FC]">
                      Tendon & Joint Comfort Score
                    </span>
                    <span className="font-mono tabular-nums font-bold text-[#37B7FF]">
                      {tendonComfortScore} / 10
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {[6, 7, 8, 9, 10].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setTendonComfortScore(val);
                        }}
                        className={`min-h-[42px] rounded-xl border font-mono tabular-nums text-xs font-bold ${
                          tendonComfortScore === val
                            ? 'bg-[#1688E8] border-[#37B7FF] text-[#F5F8FC]'
                            : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2]'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Knowledge & Strategic Composure */}
          {wizardStep === 3 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-[#F5F8FC]">
                  Training Principle Check
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  How does connective tissue (tendons & ligaments) adapt compared to muscle?
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    id: 0,
                    text: 'Tendons adapt faster than muscle and thrive on daily max-effort testing.',
                  },
                  {
                    id: 1,
                    text: 'Tendons have lower blood supply and remodel gradually over months through progressive isometrics and controlled tempo.',
                  },
                  {
                    id: 2,
                    text: 'Tendon adaptation does not matter if muscular hypertrophy is present.',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setKnowledgeChoice(opt.id);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left text-sm leading-relaxed flex items-start justify-between gap-3 transition-colors ${
                      knowledgeChoice === opt.id
                        ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC]'
                        : 'bg-[#0D1420] border-[#29384A] text-[#B7C3D2]'
                    }`}
                  >
                    <span>{opt.text}</span>
                    {knowledgeChoice === opt.id && (
                      <Check className="w-4 h-4 text-[#37B7FF] shrink-0 mt-1" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Lifestyle & Consistency Audit */}
          {wizardStep === 4 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-[#F5F8FC]">
                  Recovery & Habit Audit
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  Confirm the foundational habits supporting your physical output.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    key: 'sleepCompliance' as const,
                    title: 'Consistent 7+ Hours of Sleep',
                    desc: 'Sustained weekly sleep anchor for neural recovery',
                  },
                  {
                    key: 'proteinCompliance' as const,
                    title: `${profile.dailyProteinTargetGrams}g Daily Protein Target`,
                    desc: 'Supporting tissue repair and lean mass retention',
                  },
                  {
                    key: 'noEgoLifting' as const,
                    title: 'Strict Form Over Ego Loading',
                    desc: 'Full range of motion and controlled eccentrics',
                  },
                  {
                    key: 'setbackComposure' as const,
                    title: 'Constructive Setback Recovery',
                    desc: 'Adjusting calmly without abandoning consistency',
                  },
                ].map((item) => {
                  const active = lifestyleAudit[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setLifestyleAudit((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }));
                      }}
                      className={`w-full min-h-[58px] p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors ${
                        active
                          ? 'bg-[#203B55] border-[#37B7FF]'
                          : 'bg-[#0D1420] border-[#29384A]'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#F5F8FC]">
                          {item.title}
                        </div>
                        <div className="text-xs text-[#8291A5]">{item.desc}</div>
                      </div>
                      {active && <CheckCircle2 className="w-5 h-5 text-[#36D399] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 5: Assessment Summary & Non-Punitive Next Step */}
          {wizardStep === 5 && assessmentSummary && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-1">
                <span className="system-label text-[#36D399]">Assessment Recorded</span>
                <h2 className="text-2xl font-bold text-[#F5F8FC]">
                  Capability Evaluation Complete
                </h2>
                <p className="text-sm text-[#B7C3D2]">
                  {assessmentSummary.eligibleNow
                    ? `All Rank ${assessmentSummary.eligibleRank} benchmarks are verified. You are ready for promotion.`
                    : 'Your profile and attributes have been updated. Continue building toward any remaining milestones at your own pace.'}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {[
                  { label: 'Physical', ready: assessmentSummary.physicalReady },
                  { label: 'Mobility', ready: assessmentSummary.structuralReady },
                  { label: 'Knowledge', ready: assessmentSummary.knowledgeReady },
                  { label: 'Habits', ready: assessmentSummary.lifestyleReady },
                ].map((pillar) => (
                  <div
                    key={pillar.label}
                    className={`p-4 rounded-2xl border space-y-1 ${
                      pillar.ready
                        ? 'bg-[#36D399]/10 border-[#36D399]/50'
                        : 'bg-[#0D1420] border-[#29384A]'
                    }`}
                  >
                    <div className="text-[#8291A5]">{pillar.label}</div>
                    <div
                      className={`text-sm font-bold ${
                        pillar.ready ? 'text-[#36D399]' : 'text-[#F6B84A]'
                      }`}
                    >
                      {pillar.ready ? 'Ready' : 'In Progress'}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-[#0D1420] border border-[#29384A] flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-[#B7C3D2] font-sans">
                  {assessmentSummary.newlyVerifiedCount} new milestone(s) verified
                </span>
                <span className="text-[#37B7FF] font-bold">
                  +{assessmentSummary.xpAwarded} XP Awarded
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {assessmentSummary.eligibleNow ? (
                  <button
                    type="button"
                    onClick={handleTriggerCeremony}
                    className="w-full min-h-[50px] rounded-[14px] bg-[#D4AF37] text-[#070B12] text-sm font-bold"
                  >
                    Advance to Rank {assessmentSummary.eligibleRank}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      if (onOpenTrain) onOpenTrain();
                      else setActiveTab('milestones');
                    }}
                    className="w-full min-h-[50px] rounded-[14px] bg-[#1688E8] text-[#F5F8FC] text-sm font-semibold"
                  >
                    {onOpenTrain ? 'Return to Training' : 'Inspect Rank Milestones'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setActiveTab('overview');
                  }}
                  className="w-full min-h-[50px] rounded-[14px] bg-[#0D1420] border border-[#29384A] text-[#B7C3D2] text-sm font-semibold"
                >
                  Back to Overview
                </button>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          {wizardStep < 5 && (
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#29384A]">
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  if (wizardStep === 1) setActiveTab('overview');
                  else setWizardStep((wizardStep - 1) as WizardStep);
                }}
                className="min-h-[48px] px-4 rounded-xl bg-[#0D1420] border border-[#29384A] text-xs font-semibold text-[#B7C3D2] flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{wizardStep === 1 ? 'Overview' : 'Back'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (wizardStep < 4) {
                    playSound('click');
                    setWizardStep((wizardStep + 1) as WizardStep);
                  } else {
                    handleCompleteAssessment();
                  }
                }}
                className="min-h-[48px] px-6 rounded-xl bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                <span>{wizardStep === 4 ? 'Complete Assessment' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: RANK MILESTONES (E TO SS) */}
      {activeTab === 'milestones' && (
        <div className="space-y-4">
          <div className="grid grid-cols-7 gap-1.5">
            {(['E', 'D', 'C', 'B', 'A', 'S', 'SS'] as HunterRank[]).map((r) => {
              const isSelected = selectedRankTab === r;
              const isCurrent = profile.currentRank === r;
              return (
                <button
                  key={r}
                  onClick={() => {
                    playSound('click');
                    setSelectedRankTab(r);
                  }}
                  className={`min-h-[54px] rounded-xl border text-center transition-colors flex flex-col items-center justify-center ${
                    isSelected
                      ? r === 'SS'
                        ? 'bg-[#D4AF37] border-[#D4AF37] text-[#070B12] font-bold'
                        : 'bg-[#1688E8] border-[#37B7FF] text-[#F5F8FC] font-bold'
                      : 'bg-[#151F2E] border-[#29384A] text-[#B7C3D2]'
                  }`}
                >
                  <span className="text-xs font-bold">{r}</span>
                  <span className="text-[10px]">
                    {isCurrent ? 'Current' : RANK_DATA[r].title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#151F2E] border border-[#29384A] space-y-4">
            <div className="flex items-center justify-between border-b border-[#29384A] pb-3">
              <div>
                <span className="system-label text-[#37B7FF]">
                  Rank {selectedRankTab} Standards
                </span>
                <h3 className="text-lg font-bold text-[#F5F8FC] mt-0.5">
                  {RANK_DATA[selectedRankTab].title} Qualification
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#8291A5]">
                {currentTabMilestones.filter((m) => m.verified).length} /{' '}
                {currentTabMilestones.length} verified
              </span>
            </div>

            <div className="space-y-2.5">
              {currentTabMilestones.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleToggleVerification(m.id)}
                  className={`w-full p-4 rounded-2xl border text-left transition-colors flex items-start justify-between gap-4 ${
                    m.verified
                      ? 'bg-[#0D1420] border-[#36D399]/60'
                      : 'bg-[#0D1420] border-[#29384A] hover:border-[#37B7FF]/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[#F5F8FC]">{m.title}</div>
                    <p className="text-xs text-[#B7C3D2]">{m.description}</p>
                    <div className="text-[11px] text-[#8291A5]">
                      {m.category} · {m.criteria}
                    </div>
                  </div>
                  <div className="shrink-0 mt-0.5">
                    {m.verified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#36D399]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[#8291A5]">Mark Met</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DEDICATED SS-RANK STANDARDS */}
      {activeTab === 'ss_board' && (
        <div className="p-6 rounded-2xl bg-[#151F2E] border border-[#D4AF37]/50 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#29384A] pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
                <Crown className="w-4 h-4" />
                <span>SS-Rank Ascendant Standards</span>
              </div>
              <h2 className="text-xl font-bold text-[#F5F8FC]">
                Multidimensional Mastery Matrix
              </h2>
              <p className="text-xs text-[#B7C3D2] max-w-2xl">
                SS Rank requires demonstrated verification across physical strength, connective tissue resilience, intellectual synthesis, and daily discipline.
              </p>
            </div>
            <div className="text-left sm:text-right font-mono tabular-nums shrink-0">
              <div className="text-2xl font-extrabold text-[#D4AF37]">
                {ssVerifiedCount} / {ssMandatoryMilestones.length}
              </div>
              <div className="text-xs text-[#8291A5]">Standards verified</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ssMandatoryMilestones.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleToggleVerification(m.id)}
                className={`p-4 rounded-2xl border text-left transition-colors space-y-1.5 ${
                  m.verified
                    ? 'bg-[#0D1420] border-[#D4AF37]'
                    : 'bg-[#0D1420] border-[#29384A] hover:border-[#D4AF37]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-[#F5F8FC]">{m.title}</span>
                  {m.verified ? (
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  ) : (
                    <Shield className="w-4 h-4 text-[#4B5A6D] shrink-0" />
                  )}
                </div>
                <p className="text-xs text-[#B7C3D2]">{m.description}</p>
                <div className="text-[11px] font-mono text-[#8291A5]">
                  {m.category} · {m.verified ? 'Verified' : 'In Progress'}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Promotion Ceremony Modal */}
      {ceremonyModalOpen && promotedRank && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#070B12]/90 backdrop-blur-md"
            onClick={() => setCeremonyModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-[#202C3D] border border-[#D4AF37] rounded-3xl p-8 text-center space-y-5 z-10 animate-sheet-up">
            <div className="flex justify-center">
              <HunterEmblem rank={promotedRank} size={84} />
            </div>
            <div className="space-y-1">
              <span className="system-label text-[#D4AF37]">Rank Promotion</span>
              <h2 className="text-2xl font-extrabold text-[#F5F8FC]">
                Rank {promotedRank} · {RANK_DATA[promotedRank].title}
              </h2>
              <p className="text-sm text-[#B7C3D2]">
                Your verified performance has elevated your standing across the System.
              </p>
            </div>
            <button
              onClick={() => setCeremonyModalOpen(false)}
              className="w-full min-h-[50px] rounded-[14px] bg-[#D4AF37] text-[#070B12] text-sm font-bold"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
