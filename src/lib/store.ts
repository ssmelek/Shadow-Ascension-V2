// Hunter state store with localStorage persistence.
// Acts as the single source of truth for progression, evidence, XP,
// attribute deltas, journal entries, commitments, scripture progress,
// trial attempts, and scenario attempts.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import type {
  HunterState,
  HunterAttributeId,
  NodeProgress,
  EvidenceRecord,
  DisciplineSession,
  XpEntry,
  AttributeDelta,
  JournalEntry,
  CommitmentEntry,
  ScriptureStudyProgress,
  TrialAttempt,
  ScenarioAttempt,
  ProgressionStatus,
  DisciplineId,
  RankAssessmentRecord,
  ChronicleEntry,
  WorkoutSession,
  PRRecord,
  ProgramTemplateName,
  CustomWorkout,
  AthleticSession,
  StructuralSession,
} from "./types";

const initialAttributes: Record<HunterAttributeId, number> = {
  STR: 10,
  END: 10,
  VIT: 10,
  INT: 10,
  WIS: 10,
  WIL: 10,
};

const initialHunter: HunterState = {
  hunterName: "Hunter",
  rank: "Initiate",
  totalXp: 0,
  attributes: { ...initialAttributes },
  progression: {},
  evidence: [],
  sessions: [],
  xpLedger: [],
  attributeDeltas: [],
  journal: [],
  commitments: [],
  scriptureProgress: {},
  trialAttempts: [],
  scenarioAttempts: [],
  activeFocus: {},
  unlockedAchievements: [],
  rankAssessments: [],
  chronicleEntries: [],
  workoutSessions: [],
  prRecords: [],
  activeWorkoutProgram: null,
  customWorkouts: [],
  athleticSessions: [],
  athleticProgress: {},
  structuralSessions: [],
};

interface HunterStore extends HunterState {
  setHunterName: (name: string) => void;
  setNodeStatus: (capabilityId: string, status: ProgressionStatus, notes?: string) => void;
  touchNode: (capabilityId: string) => void;
  setActiveFocus: (discipline: DisciplineId, capabilityId: string) => void;
  addEvidence: (record: Omit<EvidenceRecord, "id" | "submittedAt">) => void;
  reviewEvidence: (id: string, status: "approved" | "rejected", notes?: string) => void;
  logSession: (session: Omit<DisciplineSession, "id" | "startedAt" | "xpAwarded"> & { xpAwarded?: number }) => void;
  awardXp: (amount: number, reason: string, disciplineId: DisciplineId, attribute?: { attr: HunterAttributeId; delta: number; source: string }) => void;
  addJournalEntry: (entry: Omit<JournalEntry, "id" | "createdAt">) => void;
  addCommitment: (entry: Omit<CommitmentEntry, "id">) => void;
  updateCommitment: (id: string, patch: Partial<CommitmentEntry>) => void;
  setScriptureProgress: (studyId: string, patch: Partial<ScriptureStudyProgress>) => void;
  recordTrialAttempt: (attempt: Omit<TrialAttempt, "id">) => string;
  updateTrialAttempt: (id: string, patch: Partial<TrialAttempt>) => void;
  recordScenarioAttempt: (attempt: Omit<ScenarioAttempt, "id" | "completedAt">) => void;
  unlockAchievement: (achievementId: string) => void;
  recordRankAssessment: (record: Omit<RankAssessmentRecord, "id" | "attemptedAt">) => void;
  setRank: (rank: string) => void;
  addChronicleEntry: (entry: Omit<ChronicleEntry, "id" | "createdAt">) => void;
  logWorkoutSession: (session: Omit<WorkoutSession, "id" | "startedAt">) => void;
  recordPR: (pr: Omit<PRRecord, "id" | "achievedAt">) => void;
  setActiveWorkoutProgram: (program: ProgramTemplateName | null) => void;
  addCustomWorkout: (workout: Omit<CustomWorkout, "id" | "createdAt">) => void;
  deleteCustomWorkout: (id: string) => void;
  logAthleticSession: (session: Omit<AthleticSession, "id" | "startedAt">) => void;
  setAthleticNodeStatus: (skillId: string, status: ProgressionStatus) => void;
  logStructuralSession: (session: Omit<StructuralSession, "id" | "startedAt">) => void;
  resetAll: () => void;
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const emptySubscribe = () => () => {};
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export const useHunterStore = create<HunterStore>()(
  persist(
    (set) => ({
      ...initialHunter,

      setHunterName: (name) => set({ hunterName: name || "Hunter" }),

      setNodeStatus: (capabilityId, status, notes) => {
        const stateBefore = useHunterStore.getState();
        const previous = stateBefore.progression[capabilityId];
        set((state) => {
          const existing = state.progression[capabilityId];
          const next: NodeProgress = {
            capabilityId,
            status,
            attempts: existing?.attempts ?? 0,
            lastTouchedAt: new Date().toISOString(),
            notes: notes ?? existing?.notes,
          };
          return {
            progression: { ...state.progression, [capabilityId]: next },
          };
        });
        void (async () => {
          try {
            const res = await fetch("/api/progression/transition", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                state: stateBefore,
                capabilityId,
                toStatus: status,
              }),
            });
            const data = await res.json();
            if (!data.allowed) {
              set((state) => {
                const next = { ...state.progression };
                if (previous) next[capabilityId] = previous;
                else delete next[capabilityId];
                return { progression: next };
              });
              const { toast } = await import("sonner");
              toast.error(`Transition blocked: ${data.reason ?? "unknown reason"}`);
            }
          } catch {
            console.warn("[progression] transition API unreachable; optimistic apply kept");
          }
        })();
      },

      touchNode: (capabilityId) =>
        set((state) => {
          const existing = state.progression[capabilityId];
          if (!existing) return state;
          return {
            progression: {
              ...state.progression,
              [capabilityId]: {
                ...existing,
                attempts: existing.attempts + 1,
                lastTouchedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setActiveFocus: (discipline, capabilityId) =>
        set((state) => ({
          activeFocus: { ...state.activeFocus, [discipline]: capabilityId },
        })),

      addEvidence: (record) =>
        set((state) => {
          const entry: EvidenceRecord = {
            ...record,
            id: uid("ev"),
            submittedAt: new Date().toISOString(),
          };
          return { evidence: [entry, ...state.evidence] };
        }),

      reviewEvidence: (id, status, notes) =>
        set((state) => ({
          evidence: state.evidence.map((e) =>
            e.id === id ? { ...e, status, notes, reviewer: "self" } : e,
          ),
        })),

      logSession: (session) =>
        set((state) => {
          const xp = session.xpAwarded ?? 25;
          const full: DisciplineSession = {
            ...session,
            id: uid("ses"),
            startedAt: new Date().toISOString(),
            xpAwarded: xp,
          };
          const xpEntry: XpEntry = {
            id: uid("xp"),
            amount: xp,
            reason: session.activityType,
            disciplineId: session.disciplineId,
            recordedAt: new Date().toISOString(),
          };
          return {
            sessions: [full, ...state.sessions].slice(0, 200),
            xpLedger: [xpEntry, ...state.xpLedger].slice(0, 500),
            totalXp: state.totalXp + xp,
          };
        }),

      awardXp: (amount, reason, disciplineId, attribute) =>
        set((state) => {
          const xpEntry: XpEntry = {
            id: uid("xp"),
            amount,
            reason,
            disciplineId,
            recordedAt: new Date().toISOString(),
          };
          let attributes = state.attributes;
          let attributeDeltas = state.attributeDeltas;
          if (attribute) {
            const current = attributes[attribute.attr] ?? 0;
            const nextVal = Math.max(0, current + attribute.delta);
            attributes = { ...attributes, [attribute.attr]: nextVal };
            const delta: AttributeDelta = {
              attribute: attribute.attr,
              delta: attribute.delta,
              source: attribute.source,
              recordedAt: new Date().toISOString(),
            };
            attributeDeltas = [delta, ...attributeDeltas].slice(0, 500);
          }
          return {
            xpLedger: [xpEntry, ...state.xpLedger].slice(0, 500),
            totalXp: state.totalXp + amount,
            attributes,
            attributeDeltas,
          };
        }),

      addJournalEntry: (entry) =>
        set((state) => ({
          journal: [
            { ...entry, id: uid("jr"), createdAt: new Date().toISOString() },
            ...state.journal,
          ].slice(0, 200),
        })),

      addCommitment: (entry) =>
        set((state) => ({
          commitments: [{ ...entry, id: uid("cm") }, ...state.commitments].slice(0, 300),
        })),

      updateCommitment: (id, patch) =>
        set((state) => ({
          commitments: state.commitments.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      setScriptureProgress: (studyId, patch) =>
        set((state) => {
          const existing = state.scriptureProgress[studyId] ?? {};
          const updated: ScriptureStudyProgress = {
            ...existing,
            studyId,
            ...patch,
            startedAt: existing.startedAt ?? patch.startedAt ?? new Date().toISOString(),
          };
          return {
            scriptureProgress: { ...state.scriptureProgress, [studyId]: updated },
          };
        }),

      recordTrialAttempt: (attempt) => {
        const id = uid("tr");
        set((state) => ({
          trialAttempts: [{ ...attempt, id }, ...state.trialAttempts].slice(0, 200),
        }));
        return id;
      },

      updateTrialAttempt: (id, patch) =>
        set((state) => ({
          trialAttempts: state.trialAttempts.map((t) =>
            t.id === id ? { ...t, ...patch } : t,
          ),
        })),

      recordScenarioAttempt: (attempt) =>
        set((state) => ({
          scenarioAttempts: [
            { ...attempt, id: uid("sc"), completedAt: new Date().toISOString() },
            ...state.scenarioAttempts,
          ].slice(0, 200),
        })),

      unlockAchievement: (achievementId) =>
        set((state) => {
          if (state.unlockedAchievements.includes(achievementId)) return state;
          return {
            unlockedAchievements: [...state.unlockedAchievements, achievementId],
          };
        }),

      recordRankAssessment: (record) =>
        set((state) => {
          const full: RankAssessmentRecord = {
            ...record,
            id: uid("ra"),
            attemptedAt: new Date().toISOString(),
          };
          return {
            rankAssessments: [full, ...state.rankAssessments].slice(0, 50),
          };
        }),

      setRank: (rank) => set({ rank }),

      addChronicleEntry: (entry) =>
        set((state) => ({
          chronicleEntries: [
            { ...entry, id: uid("ch"), createdAt: new Date().toISOString() },
            ...state.chronicleEntries,
          ].slice(0, 500),
        })),

      logWorkoutSession: (session) =>
        set((state) => {
          const full: WorkoutSession = {
            ...session,
            id: uid("wk"),
            startedAt: new Date().toISOString(),
          };
          const xp = 40 + Math.min(60, full.totalSets * 2);
          const xpEntry: XpEntry = {
            id: uid("xp"),
            amount: xp,
            reason: `Workout: ${full.sessionName}`,
            disciplineId: "weight_training",
            recordedAt: new Date().toISOString(),
          };
          return {
            workoutSessions: [full, ...state.workoutSessions].slice(0, 200),
            xpLedger: [xpEntry, ...state.xpLedger].slice(0, 500),
            totalXp: state.totalXp + xp,
            sessions: [
              {
                id: full.id,
                disciplineId: "weight_training",
                capabilityId: full.programId,
                startedAt: full.startedAt,
                completedAt: full.completedAt,
                activityType: `Workout: ${full.sessionName}`,
                activityData: { totalVolumeKg: full.totalVolumeKg, totalSets: full.totalSets },
                notes: full.notes,
                xpAwarded: xp,
              },
              ...state.sessions,
            ].slice(0, 200),
          };
        }),

      recordPR: (pr) =>
        set((state) => {
          const existingIdx = state.prRecords.findIndex(
            (p) => p.exerciseId === pr.exerciseId && p.reps === pr.reps,
          );
          let prRecords = state.prRecords;
          const full: PRRecord = {
            ...pr,
            id: uid("pr"),
            achievedAt: new Date().toISOString(),
          };
          if (existingIdx >= 0) {
            if (state.prRecords[existingIdx].estimated1RM >= full.estimated1RM) {
              return state;
            }
            prRecords = state.prRecords.map((p, i) => (i === existingIdx ? full : p));
          } else {
            prRecords = [full, ...state.prRecords];
          }
          const xpEntry: XpEntry = {
            id: uid("xp"),
            amount: 50,
            reason: `PR: ${pr.exerciseName} ${pr.weight}kg × ${pr.reps}`,
            disciplineId: "weight_training",
            recordedAt: new Date().toISOString(),
          };
          return {
            prRecords: prRecords.slice(0, 200),
            xpLedger: [xpEntry, ...state.xpLedger].slice(0, 500),
            totalXp: state.totalXp + 50,
          };
        }),

      setActiveWorkoutProgram: (program) => set({ activeWorkoutProgram: program }),

      addCustomWorkout: (workout) =>
        set((state) => ({
          customWorkouts: [
            { ...workout, id: uid("cw"), createdAt: new Date().toISOString() },
            ...state.customWorkouts,
          ].slice(0, 100),
        })),

      deleteCustomWorkout: (id) =>
        set((state) => ({
          customWorkouts: state.customWorkouts.filter((cw) => cw.id !== id),
        })),

      logAthleticSession: (session) =>
        set((state) => {
          const full: AthleticSession = {
            ...session,
            id: uid("at"),
            startedAt: new Date().toISOString(),
          };
          const xp = full.xpAwarded || 35;
          const xpEntry: XpEntry = {
            id: uid("xp"),
            amount: xp,
            reason: `Athletic session: ${full.sessionName}`,
            disciplineId: "athletic",
            recordedAt: new Date().toISOString(),
          };
          return {
            athleticSessions: [full, ...state.athleticSessions].slice(0, 200),
            xpLedger: [xpEntry, ...state.xpLedger].slice(0, 500),
            totalXp: state.totalXp + xp,
            sessions: [
              {
                id: full.id,
                disciplineId: "athletic",
                startedAt: full.startedAt,
                completedAt: full.completedAt,
                activityType: `Athletic: ${full.sessionName}`,
                activityData: { focus: full.focus },
                xpAwarded: xp,
              },
              ...state.sessions,
            ].slice(0, 200),
          };
        }),

      setAthleticNodeStatus: (skillId, status) =>
        set((state) => {
          const existing = state.athleticProgress[skillId];
          const next: NodeProgress = {
            capabilityId: skillId,
            status,
            attempts: existing?.attempts ?? 0,
            lastTouchedAt: new Date().toISOString(),
          };
          return {
            athleticProgress: { ...state.athleticProgress, [skillId]: next },
          };
        }),

      logStructuralSession: (session) =>
        set((state) => {
          const full: StructuralSession = {
            ...session,
            id: uid("sf"),
            startedAt: new Date().toISOString(),
          };
          const xp = full.xpAwarded || 25;
          const xpEntry: XpEntry = {
            id: uid("xp"),
            amount: xp,
            reason: `Structural session: ${full.sessionName}`,
            disciplineId: "structural",
            recordedAt: new Date().toISOString(),
          };
          return {
            structuralSessions: [full, ...state.structuralSessions].slice(0, 200),
            xpLedger: [xpEntry, ...state.xpLedger].slice(0, 500),
            totalXp: state.totalXp + xp,
            sessions: [
              {
                id: full.id,
                disciplineId: "structural",
                startedAt: full.startedAt,
                completedAt: full.completedAt,
                activityType: `Structural: ${full.sessionName}`,
                activityData: { domain: full.domainId, comfort: full.comfort },
                xpAwarded: xp,
              },
              ...state.sessions,
            ].slice(0, 200),
          };
        }),

      resetAll: () => set({ ...initialHunter, attributes: { ...initialAttributes } }),
    }),
    {
      name: "shadow-ascension-hunter-v1",
      version: 4,
      migrate: (persisted: unknown) => {
        const p = (persisted ?? {}) as Partial<HunterState>;
        return {
          ...p,
          unlockedAchievements: p.unlockedAchievements ?? [],
          rankAssessments: p.rankAssessments ?? [],
          chronicleEntries: p.chronicleEntries ?? [],
          workoutSessions: p.workoutSessions ?? [],
          prRecords: p.prRecords ?? [],
          activeWorkoutProgram: p.activeWorkoutProgram ?? null,
          customWorkouts: p.customWorkouts ?? [],
          athleticSessions: p.athleticSessions ?? [],
          athleticProgress: p.athleticProgress ?? {},
          structuralSessions: p.structuralSessions ?? [],
        } as HunterState;
      },
    },
  ),
);
