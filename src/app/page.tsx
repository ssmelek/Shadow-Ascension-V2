"use client";

import { useNav, viewToPrimaryTab } from "@/lib/nav";
import { useHydrated } from "@/lib/store";
import { useAchievementWatcher } from "@/lib/use-achievement-watcher";
import { AppHeader } from "@/components/shell/header";
import { AppNavigation } from "@/components/shell/navigation";
import { TrainHub, resolveSession } from "@/components/train/train-hub";
import { HunterCommandCenter } from "@/components/hunter/command-center";
import { ProfileHub } from "@/components/hunter/profile-hub";
import { RankAssessmentView } from "@/components/hunter/rank-assessment";
import { AchievementsView } from "@/components/hunter/achievements";
import { AnalyticsDashboard } from "@/components/hunter/analytics";
import { PersonalChronicle } from "@/components/hunter/chronicle";
import { CalisthenicsOverview } from "@/components/calisthenics/overview";
import { CalisthenicsSkillDetail } from "@/components/calisthenics/skill-detail";
import { CalisthenicsTraining } from "@/components/calisthenics/training";
import { CalisthenicsMasteryBoard } from "@/components/calisthenics/mastery-board";
import { MasteryForgeOverview } from "@/components/mastery-forge/overview";
import { MasteryForgePillarDetail } from "@/components/mastery-forge/pillar-detail";
import { TacticalCrucible } from "@/components/mastery-forge/crucible";
import { StrategicJournal } from "@/components/mastery-forge/journal";
import { GibborimOverview } from "@/components/gibborim/overview";
import { GibborimDimensionDetail } from "@/components/gibborim/dimension-detail";
import { ScriptureCodex } from "@/components/gibborim/scripture-codex";
import { MightyMenArchive } from "@/components/gibborim/mighty-men-archive";
import { GibborimTrials } from "@/components/gibborim/trials";
import { CommitmentLedger } from "@/components/gibborim/commitment-ledger";
import { WeightTrainingOverview } from "@/components/weight-training/overview";
import { ExerciseArsenal, ExerciseDetail } from "@/components/weight-training/arsenal";
import { LiveWorkoutSession } from "@/components/weight-training/live-session";
import { WeightTrainingAnalytics } from "@/components/weight-training/analytics";
import { AthleticOverview } from "@/components/athletic/overview";
import { AthleticTree, AthleticSkillDetail } from "@/components/athletic/tree";
import { AthleticSessionBuilder } from "@/components/athletic/training";
import { AthleticAnalytics } from "@/components/athletic/analytics";
import { StructuralOverview } from "@/components/structural/overview";
import { FortressMap, StructuralDomainDetail } from "@/components/structural/fortress-map";
import { ProtocolsList, ProtocolDetail } from "@/components/structural/protocols";
import { StructuralAnalytics } from "@/components/structural/analytics";

export default function Home() {
  const view = useNav((s) => s.view);
  const param = useNav((s) => s.param);
  const hydrated = useHydrated();
  useAchievementWatcher();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AppHeader />
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:pb-8">
          {hydrated ? (
            <ViewRenderer view={view} param={param} />
          ) : (
            <div className="space-y-4">
              <div className="h-32 rounded-[20px] border border-border bg-card/40 animate-pulse" />
              <div className="h-8 w-48 rounded bg-card/40 animate-pulse" />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="h-24 rounded-2xl border border-border bg-card/40 animate-pulse" />
                <div className="h-24 rounded-2xl border border-border bg-card/40 animate-pulse" />
              </div>
            </div>
          )}
        </div>
      </main>
      <AppNavigation />
    </div>
  );
}

function ViewRenderer({ view, param }: { view: string; param?: string }) {
  switch (view) {
    case "hunter":
      return <HunterCommandCenter />;
    case "train":
      return <TrainHub />;
    case "profile":
      return <ProfileHub />;
    case "hunter_analytics":
      return <AnalyticsDashboard />;
    case "hunter_rank":
      return <RankAssessmentView />;
    case "hunter_achievements":
      return <AchievementsView />;
    case "hunter_chronicle":
      return <PersonalChronicle />;
    case "calisthenics":
      return <CalisthenicsOverview />;
    case "calisthenics_skill":
      return <CalisthenicsSkillDetail skillId={param ?? "skill_muscle_up"} />;
    case "calisthenics_training":
      return <CalisthenicsTraining skillId={param} />;
    case "calisthenics_mastery_board":
      return <CalisthenicsMasteryBoard />;
    case "mastery_forge":
      return <MasteryForgeOverview />;
    case "mastery_forge_pillar":
      return <MasteryForgePillarDetail pillarId={param ?? "pillar_discipline"} />;
    case "mastery_forge_crucible":
      return <TacticalCrucible scenarioId={param} />;
    case "mastery_forge_journal":
      return <StrategicJournal />;
    case "gibborim":
      return <GibborimOverview />;
    case "gibborim_dimension":
      return <GibborimDimensionDetail dimensionId={param ?? "dim_strength"} />;
    case "gibborim_scripture":
      return <ScriptureCodex studyId={param} />;
    case "gibborim_mighty_men":
      return <MightyMenArchive profileId={param} />;
    case "gibborim_trials":
      return <GibborimTrials trialId={param} />;
    case "gibborim_commitments":
      return <CommitmentLedger />;
    case "weight_training":
      return <WeightTrainingOverview />;
    case "weight_training_arsenal":
      return <ExerciseArsenal />;
    case "weight_training_exercise":
      return <ExerciseDetail exerciseId={param ?? "ex_bench_press"} />;
    case "weight_training_live":
      return <LiveWorkoutSession />;
    case "weight_training_analytics":
      return <WeightTrainingAnalytics />;
    case "athletic":
      return <AthleticOverview />;
    case "athletic_tree":
      return <AthleticTree domainFilter={param} />;
    case "athletic_skill":
      return <AthleticSkillDetail skillId={param ?? "askill_broad_jump"} />;
    case "athletic_training":
      return <AthleticSessionBuilder skillId={param} />;
    case "athletic_analytics":
      return <AthleticAnalytics />;
    case "structural":
      return <StructuralOverview />;
    case "structural_map":
      return <FortressMap />;
    case "structural_domain":
      return <StructuralDomainDetail domainId={param ?? "shoulder_scapular"} />;
    case "structural_protocols":
      return <ProtocolsList typeFilter={param} />;
    case "structural_protocol":
      return <ProtocolDetail protocolId={param ?? "cap_shoulder"} />;
    case "structural_analytics":
      return <StructuralAnalytics />;
    case "train_session": {
      const session = resolveSession(param);
      if (!session) return <TrainHub />;
      return <LiveWorkoutSession sessionName={session.sessionName} preloaded={session.preloaded} />;
    }
    default:
      return <HunterCommandCenter />;
  }
}
