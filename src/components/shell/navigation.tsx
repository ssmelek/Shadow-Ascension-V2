"use client";

// Original Shadow Ascension mobile bottom navigation.
// Four primary destinations with icons, hidden on desktop (lg:hidden)
// where the header text nav takes over. Mirrors the original V2 Navigation.tsx.

import { Home, Dumbbell, TrendingUp, User } from "lucide-react";
import { useNav, type PrimaryTab } from "@/lib/nav";

const BOTTOM_TABS: {
  id: PrimaryTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "train", label: "Train", icon: Dumbbell },
  { id: "progress", label: "Progress", icon: TrendingUp },
  { id: "profile", label: "Profile", icon: User },
];

const PRIMARY_TAB_VIEW: Record<PrimaryTab, string> = {
  home: "hunter",
  train: "train",
  progress: "hunter_analytics",
  profile: "profile",
};

export function AppNavigation() {
  const view = useNav((s) => s.view);
  const setView = useNav((s) => s.setView);

  let activeTab: PrimaryTab | null = null;
  for (const tab of BOTTOM_TABS) {
    if (view === PRIMARY_TAB_VIEW[tab.id]) {
      activeTab = tab.id;
      break;
    }
  }
  if (!activeTab) {
    const trainSubViews = [
      "calisthenics", "calisthenics_skill", "calisthenics_training", "calisthenics_mastery_board",
      "mastery_forge", "mastery_forge_pillar", "mastery_forge_crucible", "mastery_forge_journal",
      "gibborim", "gibborim_dimension", "gibborim_scripture", "gibborim_mighty_men",
      "gibborim_trials", "gibborim_commitments",
      "weight_training", "weight_training_arsenal", "weight_training_exercise",
      "weight_training_live", "weight_training_analytics",
      "athletic", "athletic_tree", "athletic_skill", "athletic_training", "athletic_analytics",
      "structural", "structural_map", "structural_domain", "structural_protocols",
      "structural_protocol", "structural_analytics",
      "train_session",
    ];
    if (trainSubViews.includes(view)) activeTab = "train";
  }

  return (
    <nav
      aria-label="Primary Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0D1420]/95 backdrop-blur-md border-t border-[#29384A]"
    >
      <div className="grid grid-cols-4 items-center h-16 px-2">
        {BOTTOM_TABS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(PRIMARY_TAB_VIEW[item.id] as never)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                isActive
                  ? "text-[#37B7FF]"
                  : "text-[#8291A5] hover:text-[#F5F8FC]"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold leading-none tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
