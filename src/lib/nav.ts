// Single-page navigation store. The app has only one route (`/`),
// so view switching is handled in-memory via Zustand.
//
// Navigation contract (original Shadow Ascension shell):
// - Four primary tabs: Home / Train / Progress / Profile.
// - Everything else is a sub-view rendered under the secondary top bar
//   with a back button; `VIEW_META[view].parent` defines where Back goes.

import { create } from "zustand";

export type PrimaryTab = "home" | "train" | "progress" | "profile";

export type ViewId =
  | "hunter"
  | "train"
  | "hunter_analytics"
  | "profile"
  | "hunter_rank"
  | "hunter_achievements"
  | "hunter_chronicle"
  | "calisthenics"
  | "calisthenics_skill"
  | "calisthenics_training"
  | "calisthenics_mastery_board"
  | "mastery_forge"
  | "mastery_forge_pillar"
  | "mastery_forge_crucible"
  | "mastery_forge_journal"
  | "gibborim"
  | "gibborim_dimension"
  | "gibborim_scripture"
  | "gibborim_mighty_men"
  | "gibborim_trials"
  | "gibborim_commitments"
  | "weight_training"
  | "weight_training_arsenal"
  | "weight_training_exercise"
  | "weight_training_live"
  | "weight_training_analytics"
  | "athletic"
  | "athletic_tree"
  | "athletic_skill"
  | "athletic_training"
  | "athletic_analytics"
  | "structural"
  | "structural_map"
  | "structural_domain"
  | "structural_protocols"
  | "structural_protocol"
  | "structural_analytics"
  | "train_session";

export const PRIMARY_TAB_VIEW: Record<PrimaryTab, ViewId> = {
  home: "hunter",
  train: "train",
  progress: "hunter_analytics",
  profile: "profile",
};

export function viewToPrimaryTab(view: ViewId): PrimaryTab | null {
  switch (view) {
    case "hunter":
      return "home";
    case "train":
      return "train";
    case "hunter_analytics":
      return "progress";
    case "profile":
      return "profile";
    default:
      return null;
  }
}

export interface ViewMeta {
  title: string;
  subtitle?: string;
  parent: ViewId;
}

export const VIEW_META: Record<Exclude<ViewId, "hunter" | "train" | "hunter_analytics" | "profile">, ViewMeta> = {
  hunter_rank: { title: "Rank Assessment", subtitle: "Five ranks · demonstrated mastery", parent: "profile" },
  hunter_achievements: { title: "Achievements", subtitle: "36 milestones across every discipline", parent: "progress" },
  hunter_chronicle: { title: "Personal Chronicle", subtitle: "Unified evolution record", parent: "progress" },

  calisthenics: { title: "Calisthenics Tree", subtitle: "Pull-ups, muscle-ups & levers", parent: "train" },
  calisthenics_skill: { title: "Skill Detail", subtitle: "Prerequisite-gated capability", parent: "calisthenics" },
  calisthenics_training: { title: "Training Generator", subtitle: "Targeted skill practice", parent: "calisthenics_skill" },
  calisthenics_mastery_board: { title: "SS Mastery Board", subtitle: "Ten long-term objectives", parent: "calisthenics" },

  mastery_forge: { title: "Mastery Forge", subtitle: "Strategic composure trials", parent: "train" },
  mastery_forge_pillar: { title: "Pillar Doctrine", subtitle: "The Ten Pillars", parent: "mastery_forge" },
  mastery_forge_crucible: { title: "Tactical Crucible", subtitle: "Decision scenarios under pressure", parent: "mastery_forge" },
  mastery_forge_journal: { title: "Strategic Journal", subtitle: "Decision record & weekly review", parent: "mastery_forge" },

  gibborim: { title: "Gibborim Protocol", subtitle: "Character & habit virtues", parent: "train" },
  gibborim_dimension: { title: "Dimension Detail", subtitle: "Seven dimensions of might", parent: "gibborim" },
  gibborim_scripture: { title: "Scripture Codex", subtitle: "Seven studies on strength", parent: "gibborim" },
  gibborim_mighty_men: { title: "Mighty Men Archive", subtitle: "Eight profiles of capable courage", parent: "gibborim" },
  gibborim_trials: { title: "Trials", subtitle: "Field trials with safety briefings", parent: "gibborim" },
  gibborim_commitments: { title: "Virtue Commitments", subtitle: "Non-punitive consistency ledger", parent: "gibborim" },

  weight_training: { title: "Weight Training Lab", subtitle: "Barbell & progressive overload", parent: "train" },
  weight_training_arsenal: { title: "Exercise Arsenal", subtitle: "27 movements across 7 categories", parent: "weight_training" },
  weight_training_exercise: { title: "Exercise Detail", subtitle: "Technique · safety · substitutions", parent: "weight_training_arsenal" },
  weight_training_live: { title: "Live Workout Session", subtitle: "Log sets · RPE · rest timer", parent: "weight_training" },
  weight_training_analytics: { title: "Training Analytics", subtitle: "Volume · PRs · estimated 1RM", parent: "weight_training" },

  athletic: { title: "Athletic Mastery", subtitle: "Speed, agility & work capacity", parent: "train" },
  athletic_tree: { title: "Skill Tree", subtitle: "Six athletic domains", parent: "athletic" },
  athletic_skill: { title: "Skill Detail", subtitle: "Assessment & progression", parent: "athletic_tree" },
  athletic_training: { title: "Session Builder", subtitle: "Compose targeted sessions", parent: "athletic" },
  athletic_analytics: { title: "Performance Analytics", subtitle: "Testing repeatability", parent: "athletic" },

  structural: { title: "Structural Fortress", subtitle: "Tendon & joint resilience", parent: "train" },
  structural_map: { title: "Fortress Map", subtitle: "Six structural domains", parent: "structural" },
  structural_domain: { title: "Domain Detail", subtitle: "Tissue capacity & control", parent: "structural_map" },
  structural_protocols: { title: "Protocol Library", subtitle: "Prepare · Capacity · Recovery · Skill prep", parent: "structural" },
  structural_protocol: { title: "Protocol Detail", subtitle: "Comfort-tracked execution", parent: "structural_protocols" },
  structural_analytics: { title: "Structural Analytics", subtitle: "Comfort trends & load balance", parent: "structural" },

  train_session: { title: "Live Workout Session", subtitle: "Weekly program session", parent: "train" },
};

interface ViewState {
  view: ViewId;
  param?: string;
  programVariant: number;
  setView: (view: ViewId, param?: string) => void;
  setProgramVariant: (variant: number) => void;
}

export const useNav = create<ViewState>((set) => ({
  view: "hunter",
  param: undefined,
  programVariant: 0,
  setView: (view, param) => set({ view, param }),
  setProgramVariant: (variant) => set({ programVariant: variant }),
}));
