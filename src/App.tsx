import React, { useState, useEffect, useCallback } from 'react';
import {
  ActiveWorkoutDraft,
  AchievementBadge,
  BodyMeasurementLog,
  CompetencyMilestone,
  CustomWorkout,
  HunterAttributes,
  HunterProfile,
  ProgramDay,
  Quest,
  TrainingProgram,
  UserPreferences,
  WorkoutSession,
} from './types/hunter';
import { HunterStorage } from './services/hunterStorage';
import { getTodayWeekdayKey } from './services/programGenerator';
import { getArchiveHealthAsync, exportArchive, importArchive, ArchiveHealth } from './services/offlineArchive';
import { Archive as ArchiveIcon, Download, Upload, ShieldCheck, X } from 'lucide-react';
import { Header, PrimaryTab } from './components/Header';
import { Navigation } from './components/Navigation';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ActiveWorkoutScreen } from './components/ActiveWorkoutScreen';

// Primary Destination Views
import { DashboardView } from './views/DashboardView';
import { TrainView } from './views/TrainView';
import { ProgressView } from './views/ProgressView';
import { ProfileHubView } from './views/ProfileHubView';

// Sub-Screens & Domain Modules
import { WorkoutDetailView } from './views/WorkoutDetailView';
import { CustomWorkoutBuilderView } from './views/CustomWorkoutBuilderView';
import { WeightTrainingView } from './views/WeightTrainingView';
import { CalisthenicsView } from './views/CalisthenicsView';
import { AthleticDevelopmentView } from './views/AthleticDevelopmentView';
import { StructuralFortressView } from './views/StructuralFortressView';
import { MobilityView } from './views/MobilityView';
import { MeditationView } from './views/MeditationView';
import { ScholarDungeonView } from './views/ScholarDungeonView';
import { NutritionView } from './views/NutritionView';
import { BiohackingView } from './views/BiohackingView';
import { HunterAICoachView } from './views/HunterAICoachView';
import { DemonsDisciplineView } from './views/DemonsDisciplineView';
import { GibborimProtocolView } from './views/GibborimProtocolView';
import { QuestsAchievementsView } from './views/QuestsAchievementsView';
import { RankAssessmentView } from './views/RankAssessmentView';
import { ProfileSettingsView } from './views/ProfileSettingsView';
import { CognitiveConditioningView } from './views/CognitiveConditioningView';
import { AnalyticsTransformationView } from './views/AnalyticsTransformationView';

const SUBVIEW_META: Record<string, { title: string; subtitle?: string }> = {
  workout_detail: { title: 'Workout Details', subtitle: 'Review movements and form cues' },
  custom_builder: { title: 'Custom Workout Builder', subtitle: 'Design your training session' },
  profile_edit: { title: 'Edit Player Profile', subtitle: 'Identity, biometrics & equipment' },
  rank_assessment: { title: 'Rank Assessment', subtitle: 'Competency verification & rank trials' },
  quests_badges: { title: 'Quests & Milestones', subtitle: 'Objectives & achievement archive' },
  analytics: { title: 'Transformation Reports', subtitle: 'Body recomposition & volume analytics' },
  nutrition: { title: 'Nutrition Protocol', subtitle: 'Protein anchor & caloric discipline' },
  biohacking: { title: 'Recovery & Biohacking', subtitle: 'Sleep, readiness & nervous system' },
  system_ai: { title: 'System AI Coach', subtitle: 'Adaptive tactical programming' },
  iron_path: { title: 'Weight Training Lab', subtitle: 'Barbell & progressive overload' },
  calisthenics: { title: 'Calisthenics Skill Tree', subtitle: 'Bodyweight strength & levers' },
  athletic: { title: 'Athletic Development', subtitle: 'Speed, agility & conditioning' },
  structural: { title: 'Structural Fortress', subtitle: 'Tendon & connective tissue resilience' },
  mobility: { title: 'Mobility Lab', subtitle: 'Joint range & active control' },
  meditation: { title: 'Meditation & Breathwork', subtitle: 'Autonomic regulation' },
  scholar: { title: "Scholar's Dungeon", subtitle: 'Reading & tactical synthesis' },
  cognitive: { title: 'Cognitive Conditioning', subtitle: 'Reframing & clarity' },
  demons_discipline: { title: 'Mastery Forge', subtitle: 'Strategic composure trials' },
  gibborim: { title: 'Gibborim Protocol', subtitle: 'Character & habit virtues' },
};

// Valid destinations for ?tab= deep links (manifest shortcuts + PWA intents)
const PRIMARY_TAB_KEYS: PrimaryTab[] = ['home', 'train', 'progress', 'profile'];

export default function App() {
  const [profile, setProfile] = useState<HunterProfile>(() => HunterStorage.getProfile());
  const [attributes, setAttributes] = useState<HunterAttributes>(() => HunterStorage.getAttributes());
  const [quests, setQuests] = useState<Quest[]>(() => HunterStorage.getQuests());
  const [competencies, setCompetencies] = useState<CompetencyMilestone[]>(() =>
    HunterStorage.getCompetencies()
  );
  const [badges, setBadges] = useState<AchievementBadge[]>(() => HunterStorage.getBadges());
  const [program, setProgram] = useState<TrainingProgram>(() =>
    HunterStorage.getTrainingProgram()
  );
  const [customWorkouts, setCustomWorkouts] = useState<CustomWorkout[]>(() =>
    HunterStorage.getCustomWorkouts()
  );
  const [workouts, setWorkouts] = useState<WorkoutSession[]>(() => HunterStorage.getWorkouts());
  const [measurements, setMeasurements] = useState<BodyMeasurementLog[]>(() =>
    HunterStorage.getMeasurements()
  );
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    HunterStorage.getPreferences()
  );
  const [activeDraft, setActiveDraft] = useState<ActiveWorkoutDraft | null>(() =>
    HunterStorage.getActiveWorkoutDraft()
  );

  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>('home');
  const [subView, setSubView] = useState<string | null>(null);
  const [selectedProgramDay, setSelectedProgramDay] = useState<ProgramDay | null>(null);
  const [activeSessionOpen, setActiveSessionOpen] = useState<boolean>(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);
  const [archiveOpen, setArchiveOpen] = useState<boolean>(false);

  const refreshAllState = () => {
    setProfile(HunterStorage.getProfile());
    setAttributes(HunterStorage.getAttributes());
    setQuests(HunterStorage.getQuests());
    setCompetencies(HunterStorage.getCompetencies());
    setBadges(HunterStorage.getBadges());
    setProgram(HunterStorage.getTrainingProgram());
    setCustomWorkouts(HunterStorage.getCustomWorkouts());
    setWorkouts(HunterStorage.getWorkouts());
    setMeasurements(HunterStorage.getMeasurements());
    setPreferences(HunterStorage.getPreferences());
    setActiveDraft(HunterStorage.getActiveWorkoutDraft());
  };

  useEffect(() => {
    refreshAllState();
  }, []);

  // G-08 fix: the manifest shortcuts link to /?tab=<view>, but the app never
  // parsed these deep links. Honor them once on boot, then clean the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (!tab) return;
    if (SUBVIEW_META[tab]) {
      setSubView(tab);
    } else if (PRIMARY_TAB_KEYS.includes(tab as PrimaryTab)) {
      setPrimaryTab(tab as PrimaryTab);
    }
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  // If the Offline Archive restored data mid-session, refresh every surface.
  useEffect(() => {
    const onRestored = () => refreshAllState();
    window.addEventListener('sa-archive-restored', onRestored);
    return () => window.removeEventListener('sa-archive-restored', onRestored);
  }, []);

  const buildDraftFromExercises = (
    title: string,
    muscleGroups: string,
    xpReward: number,
    exercises: ProgramDay['exercises'],
    sourceDay?: ProgramDay['day']
  ): ActiveWorkoutDraft => {
    return {
      id: `draft-${Date.now()}`,
      title,
      muscleGroups,
      xpReward,
      startedAt: new Date().toISOString(),
      elapsedSeconds: 0,
      currentExerciseIndex: 0,
      sourceDay,
      exercises: exercises.map((ex) => ({
        exercise: ex,
        sets: Array.from({ length: Math.max(1, ex.sets) }, (_, idx) => ({
          setNumber: idx + 1,
          weightLbs: ex.defaultWeightLbs || 0,
          reps: parseInt(ex.targetReps.split('-')[0], 10) || 10,
          completed: false,
        })),
      })),
    };
  };

  const handleStartDayWorkout = (day: ProgramDay) => {
    const draft = buildDraftFromExercises(
      day.title,
      day.muscleGroups,
      day.xpReward,
      day.exercises,
      day.day
    );
    HunterStorage.saveActiveWorkoutDraft(draft);
    setActiveDraft(draft);
    setActiveSessionOpen(true);
  };

  const handleStartCustomWorkout = (cw: CustomWorkout) => {
    const draft = buildDraftFromExercises(
      cw.name,
      cw.description || 'Custom Training Session',
      75,
      cw.exercises
    );
    HunterStorage.saveActiveWorkoutDraft(draft);
    setActiveDraft(draft);
    setActiveSessionOpen(true);
  };

  const handleResumeWorkout = () => {
    const latestDraft = HunterStorage.getActiveWorkoutDraft();
    if (latestDraft) {
      setActiveDraft(latestDraft);
      setActiveSessionOpen(true);
    }
  };

  const handleStartTodayQuestFromProgress = () => {
    const todayKey = getTodayWeekdayKey();
    const todayDay = program.days.find((d) => d.day === todayKey) || program.days[0];
    handleStartDayWorkout(todayDay);
  };

  const handleSaveCustomWorkout = (cw: CustomWorkout) => {
    const updated = [cw, ...customWorkouts];
    HunterStorage.saveCustomWorkouts(updated);
    setCustomWorkouts(updated);
    setSubView(null);
    setPrimaryTab('train');
  };

  const handleDeleteCustomWorkout = (id: string) => {
    const updated = customWorkouts.filter((w) => w.id !== id);
    HunterStorage.saveCustomWorkouts(updated);
    setCustomWorkouts(updated);
  };

  const handleSelectPrimaryTab = (tab: PrimaryTab) => {
    setPrimaryTab(tab);
    setSubView(null);
    setSelectedProgramDay(null);
  };

  const handleViewDayDetail = (day: ProgramDay) => {
    setSelectedProgramDay(day);
    setSubView('workout_detail');
  };

  const handleOpenSubView = (viewId: string) => {
    setSubView(viewId);
  };

  // Fullscreen Onboarding Experience
  if (showOnboarding || !profile.onboarded) {
    return (
      <div className={preferences.reducedMotion ? 'reduced-motion' : ''}>
        <OnboardingFlow
          initialProfile={profile}
          onComplete={() => {
            setShowOnboarding(false);
            refreshAllState();
            setPrimaryTab('home');
            setSubView(null);
          }}
          onSkip={
            profile.onboarded
              ? () => {
                  setShowOnboarding(false);
                }
              : undefined
          }
        />
      </div>
    );
  }

  // Focused Fullscreen Active Workout Mode (§9.8)
  if (activeSessionOpen && activeDraft) {
    return (
      <div className={preferences.reducedMotion ? 'reduced-motion' : ''}>
        <ActiveWorkoutScreen
          draft={activeDraft}
          profile={profile}
          onSaveDraft={(updated: ActiveWorkoutDraft) => {
            setActiveDraft(updated);
            HunterStorage.saveActiveWorkoutDraft(updated);
          }}
          onExitPause={() => {
            setActiveSessionOpen(false);
            refreshAllState();
          }}
          onComplete={() => {
            setActiveSessionOpen(false);
            setSubView(null);
            setPrimaryTab('home');
            refreshAllState();
          }}
        />
      </div>
    );
  }

  const activeSubMeta = subView ? SUBVIEW_META[subView] : null;
  const subViewTitle =
    subView === 'workout_detail' && selectedProgramDay
      ? selectedProgramDay.title
      : activeSubMeta?.title || null;
  const subViewSubtitle =
    subView === 'workout_detail' && selectedProgramDay
      ? `${selectedProgramDay.day} · ${selectedProgramDay.estimatedMinutes} min`
      : activeSubMeta?.subtitle || null;
  const subViewAction =
    subView === 'workout_detail' && selectedProgramDay
      ? {
          label: 'Start Workout',
          onClick: () => handleStartDayWorkout(selectedProgramDay),
        }
      : null;

  return (
    <div
      className={`min-h-screen bg-[#070B12] text-[#F5F8FC] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] ${
        preferences.reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      <Header
        profile={profile}
        primaryTab={primaryTab}
        onSelectPrimaryTab={handleSelectPrimaryTab}
        subViewTitle={subViewTitle}
        subViewSubtitle={subViewSubtitle}
        onBackFromSubView={() => {
          setSubView(null);
          setSelectedProgramDay(null);
        }}
        subViewAction={subViewAction}
        hasActiveDraft={Boolean(activeDraft)}
        onResumeWorkout={handleResumeWorkout}
        onOpenSystemAI={() => handleOpenSubView('system_ai')}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 lg:px-8 pt-6 pb-24 lg:pb-12">
        {subView ? (
          <>
            {subView === 'workout_detail' && selectedProgramDay && (
              <WorkoutDetailView
                day={selectedProgramDay}
                workouts={workouts}
                onStartWorkout={handleStartDayWorkout}
              />
            )}

            {subView === 'custom_builder' && (
              <CustomWorkoutBuilderView
                onSaveWorkout={handleSaveCustomWorkout}
                onCancel={() => setSubView(null)}
              />
            )}

            {subView === 'iron_path' && (
              <WeightTrainingView
                onRefresh={refreshAllState}
                onOpenSystemAI={() => handleOpenSubView('system_ai')}
              />
            )}

            {subView === 'calisthenics' && (
              <CalisthenicsView onRefresh={refreshAllState} />
            )}

            {subView === 'athletic' && <AthleticDevelopmentView />}

            {subView === 'structural' && (
              <StructuralFortressView onRefresh={refreshAllState} />
            )}

            {subView === 'mobility' && <MobilityView />}

            {subView === 'meditation' && (
              <MeditationView onRefresh={refreshAllState} />
            )}

            {subView === 'scholar' && (
              <ScholarDungeonView onRefresh={refreshAllState} />
            )}

            {subView === 'cognitive' && (
              <CognitiveConditioningView onRefresh={refreshAllState} />
            )}

            {subView === 'demons_discipline' && (
              <DemonsDisciplineView onRefresh={refreshAllState} />
            )}

            {subView === 'gibborim' && (
              <GibborimProtocolView onRefresh={refreshAllState} />
            )}

            {subView === 'nutrition' && (
              <NutritionView profile={profile} onRefresh={refreshAllState} />
            )}

            {subView === 'biohacking' && (
              <BiohackingView onRefresh={refreshAllState} />
            )}

            {subView === 'system_ai' && (
              <HunterAICoachView profile={profile} attributes={attributes} />
            )}

            {subView === 'quests_badges' && (
              <QuestsAchievementsView
                profile={profile}
                quests={quests}
                badges={badges}
                onRefresh={refreshAllState}
              />
            )}

            {subView === 'rank_assessment' && (
              <RankAssessmentView
                profile={profile}
                competencies={competencies}
                onRefresh={refreshAllState}
                onOpenTrain={() => {
                  setSubView(null);
                  setPrimaryTab('train');
                }}
              />
            )}

            {subView === 'analytics' && (
              <AnalyticsTransformationView profile={profile} />
            )}

            {subView === 'profile_edit' && (
              <ProfileSettingsView
                profile={profile}
                onRefresh={refreshAllState}
                onOpenAssessment={() => handleOpenSubView('rank_assessment')}
              />
            )}
          </>
        ) : (
          <>
            {primaryTab === 'home' && (
              <DashboardView
                profile={profile}
                attributes={attributes}
                quests={quests}
                competencies={competencies}
                program={program}
                workouts={workouts}
                activeDraft={activeDraft}
                onStartDayWorkout={handleStartDayWorkout}
                onViewDayDetail={handleViewDayDetail}
                onResumeWorkout={handleResumeWorkout}
                onNavigateTab={handleSelectPrimaryTab}
                onOpenSubView={handleOpenSubView}
                onRefresh={refreshAllState}
              />
            )}

            {primaryTab === 'train' && (
              <TrainView
                profile={profile}
                program={program}
                customWorkouts={customWorkouts}
                workouts={workouts}
                onViewDayDetail={handleViewDayDetail}
                onStartDayWorkout={handleStartDayWorkout}
                onStartCustomWorkout={handleStartCustomWorkout}
                onDeleteCustomWorkout={handleDeleteCustomWorkout}
                onOpenCustomBuilder={() => handleOpenSubView('custom_builder')}
                onOpenSubView={handleOpenSubView}
                onRefresh={refreshAllState}
              />
            )}

            {primaryTab === 'progress' && (
              <ProgressView
                profile={profile}
                workouts={workouts}
                measurements={measurements}
                onRefresh={refreshAllState}
                onStartFirstQuest={handleStartTodayQuestFromProgress}
                onOpenSubView={handleOpenSubView}
              />
            )}

            {primaryTab === 'profile' && (
              <ProfileHubView
                profile={profile}
                attributes={attributes}
                badges={badges}
                workouts={workouts}
                program={program}
                preferences={preferences}
                onRefresh={refreshAllState}
                onOpenSubView={handleOpenSubView}
                onRerunOnboarding={() => setShowOnboarding(true)}
              />
            )}
          </>
        )}
      </main>

      <Navigation
        primaryTab={primaryTab}
        onSelectPrimaryTab={handleSelectPrimaryTab}
        hidden={activeSessionOpen}
      />

      {/* Shadow Archive — offline persistence fortress access (G-01) */}
      <button
        onClick={() => setArchiveOpen(true)}
        className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full border border-[#37B7FF]/30 bg-[#0B1220]/90 px-4 py-2 text-xs font-semibold tracking-wide text-[#37B7FF] shadow-lg shadow-black/40 backdrop-blur transition hover:border-[#37B7FF]/60 hover:bg-[#0B1220]"
        aria-label="Open Shadow Archive"
      >
        <ArchiveIcon size={14} />
        ARCHIVE
      </button>
      {archiveOpen && (
        <ShadowArchivePanel onClose={() => setArchiveOpen(false)} />
      )}
    </div>
  );
}

/**
 * Shadow Archive Panel — visibility into the persistence fortress.
 * Shows storage health and provides checksummed export / validated import
 * of the full progression state as a portable JSON archive.
 */
function ShadowArchivePanel({ onClose }: { onClose: () => void }): React.ReactElement {
  const [health, setHealth] = useState<ArchiveHealth | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshHealth = useCallback(() => {
    getArchiveHealthAsync().then(setHealth).catch(() => setHealth(null));
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = await importArchive(text);
      setStatus(
        `[ SYSTEM NOTIFICATION ] Archive restored — ${result.restored} record${
          result.restored === 1 ? '' : 's'
        } reinstated. Reloading the System...`
      );
      setError(null);
      setTimeout(() => window.location.reload(), 1200);
    } catch (e: any) {
      setError(e?.message || 'Archive import failed.');
      setStatus(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-2xl border border-[#37B7FF]/25 bg-[#0B1220] p-5 shadow-2xl shadow-black/60">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#37B7FF]" />
            <h3 className="text-sm font-bold tracking-widest text-[#F5F8FC]">
              [ SHADOW ARCHIVE ]
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
            aria-label="Close archive panel"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-slate-400">
          Your progression is sealed across multiple layers: live storage, an
          automatic mirror, and daily snapshots. Export a checksummed Archive
          file before switching devices or clearing app data.
        </p>

        <div className="mb-4 space-y-1.5 rounded-xl border border-[#232D3F] bg-[#070B12] p-3 font-mono text-[11px] text-slate-300">
          <div className="flex justify-between">
            <span className="text-slate-500">Records sealed</span>
            <span>{health ? health.liveKeys : '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Archive size</span>
            <span>{health ? `${(health.storageBytes / 1024).toFixed(1)} KB` : '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Mirror layer</span>
            <span className={health?.indexedDbAvailable ? 'text-emerald-400' : 'text-amber-400'}>
              {health ? (health.indexedDbAvailable ? 'ACTIVE' : 'FALLBACK') : '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Last snapshot</span>
            <span>
              {health?.lastSnapshotAt
                ? new Date(health.lastSnapshotAt).toLocaleString()
                : 'Pending first cycle'}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              const filename = exportArchive();
              setStatus(`[ SYSTEM NOTIFICATION ] Archive exported: ${filename}`);
              setError(null);
            }}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#37B7FF]/40 bg-[#37B7FF]/10 px-3 py-2.5 text-xs font-semibold text-[#37B7FF] transition hover:bg-[#37B7FF]/20"
          >
            <Download size={14} />
            EXPORT ARCHIVE
          </button>
          <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#232D3F] bg-[#0B1220] px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-[#37B7FF]/40 hover:text-[#37B7FF]">
            <Upload size={14} />
            IMPORT ARCHIVE
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImportFile}
            />
          </label>
        </div>

        {status && (
          <p className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 font-mono text-[11px] leading-relaxed text-emerald-300">
            {status}
          </p>
        )}
        {error && (
          <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 font-mono text-[11px] leading-relaxed text-red-300">
            [ ERROR ] {error}
          </p>
        )}
      </div>
    </div>
  );
}
