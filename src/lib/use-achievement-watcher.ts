// Achievement detection hook.
// Runs after every store mutation, detects newly-earned achievements,
// unlocks them, awards XP, and adds a chronicle entry. Use this once
// at the top of the app shell so it's always observing.

"use client";

import { useEffect, useRef } from "react";
import { useHunterStore } from "./store";
import { detectNewlyEarned, ACHIEVEMENTS_BY_ID } from "@/data/achievements";
import { toast } from "sonner";

export function useAchievementWatcher() {
  const state = useHunterStore();
  const unlockAchievement = useHunterStore((s) => s.unlockAchievement);
  const awardXp = useHunterStore((s) => s.awardXp);
  const addChronicleEntry = useHunterStore((s) => s.addChronicleEntry);
  const snapshot = JSON.stringify({
    p: state.progression,
    s: state.sessions.length,
    j: state.journal.length,
    cm: state.commitments.length,
    cmc: state.commitments.filter((c) => c.status === "completed").length,
    sc: state.scenarioAttempts.length,
    tr: state.trialAttempts.filter((t) => t.status === "verified").length,
    sp: Object.values(state.scriptureProgress).filter((s) => s.completedAt).length,
    xp: state.totalXp,
    rk: state.rankAssessments,
    ua: state.unlockedAchievements,
    wks: state.workoutSessions.length,
    pr: state.prRecords.length,
    vol: state.workoutSessions.reduce((sum, w) => sum + w.totalVolumeKg, 0),
    ats: state.athleticSessions.length,
    atd: new Set(state.athleticSessions.map((s) => s.focus)).size,
    atp: state.athleticProgress,
    sfs: state.structuralSessions.length,
    sfd: new Set(state.structuralSessions.map((s) => s.domainId)).size,
    sfp: state.structuralSessions.map((s) => s.protocolId),
  });
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const current = useHunterStore.getState();
    const newlyEarned = detectNewlyEarned(current);
    if (newlyEarned.length === 0) return;
    for (const id of newlyEarned) {
      const ach = ACHIEVEMENTS_BY_ID[id];
      if (!ach) continue;
      unlockAchievement(id);
      const disciplineForXp =
        ach.category === "weight_training"
          ? "weight_training"
          : ach.category === "athletic"
            ? "athletic"
            : ach.category === "structural"
              ? "structural"
              : ach.category === "milestone" || ach.category === "hunter"
                ? "calisthenics"
                : ach.category;
      awardXp(ach.xpReward, `Achievement: ${ach.title}`, disciplineForXp as never);
      addChronicleEntry({
        type: "achievement_unlocked",
        title: `Achievement Unlocked: ${ach.title}`,
        body: ach.description,
        relatedDiscipline:
          ach.category === "calisthenics"
            ? "calisthenics"
            : ach.category === "mastery_forge"
              ? "mastery_forge"
              : ach.category === "gibborim"
                ? "gibborim"
                : ach.category === "weight_training"
                  ? "weight_training"
                  : ach.category === "athletic"
                    ? "athletic"
                    : ach.category === "structural"
                      ? "structural"
                      : undefined,
      });
      toast.success(`Achievement: ${ach.title}`, {
        description: ach.description,
      });
    }
  }, [snapshot]);
}
