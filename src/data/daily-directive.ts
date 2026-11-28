// Daily Directive — the unified daily briefing across the Five Archetypes.

import type { DisciplineId, HunterState } from "@/lib/types";
import { SKILLS_BY_ID } from "./calisthenics/skills";
import { MASTERY_BOARD } from "./calisthenics/mastery-board";
import { PILLARS_BY_ID } from "./mastery-forge/pillars";
import { SCENARIOS } from "./mastery-forge/scenarios";
import { DIMENSIONS_BY_ID } from "./gibborim/dimensions";
import { MIGHTY_TRIALS } from "./gibborim/trials";
import { SCRIPTURE_STUDIES } from "./gibborim/scripture";

export interface ArchetypeDirective {
  archetype: "hunter" | "strategist" | "mighty" | "immortal" | "unrelenting";
  title: string;
  principle: string;
  directive: string;
  linkedDiscipline?: DisciplineId;
  linkedCapabilityId?: string;
}

function daySeed(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const day = Math.floor(diff / (1000 * 60 * 60 * 24));
  return day;
}

function seededPick<T>(arr: T[], seed: number, n: number): T[] {
  if (arr.length <= n) return arr;
  const out: T[] = [];
  const pool = [...arr];
  let s = seed;
  for (let i = 0; i < n && pool.length; i++) {
    s = (s * 9301 + 49297) % 233280;
    const idx = Math.floor((s / 233280) * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

export function generateDailyDirective(state: HunterState): ArchetypeDirective[] {
  const calFocus = state.activeFocus.calisthenics;
  const mfFocus = state.activeFocus.mastery_forge;
  const gibFocus = state.activeFocus.gibborim;

  let hunterTarget = "an active capability you are developing";
  let hunterCapabilityId: string | undefined;
  if (calFocus && SKILLS_BY_ID[calFocus]) {
    hunterTarget = `your active skill: ${SKILLS_BY_ID[calFocus].title}`;
    hunterCapabilityId = calFocus;
  } else if (gibFocus && DIMENSIONS_BY_ID[gibFocus.replace("dim_node_", "")]) {
    const dim = DIMENSIONS_BY_ID[gibFocus.replace("dim_node_", "")];
    hunterTarget = `your active dimension: ${dim.title}`;
  }

  let stratTarget = "one principle from a pillar you have not yet studied";
  let stratCapabilityId: string | undefined;
  if (mfFocus && PILLARS_BY_ID[mfFocus.replace("pillar_node_", "")]) {
    const p = PILLARS_BY_ID[mfFocus.replace("pillar_node_", "")];
    stratTarget = `the doctrine of Pillar ${p.number}: ${p.title}`;
    stratCapabilityId = mfFocus;
  } else {
    const unstudied = Object.values(PILLARS_BY_ID).filter((p) => !state.progression[`pillar_node_${p.id}`]);
    if (unstudied.length > 0) {
      const pickP = unstudied[daySeed() % unstudied.length];
      stratTarget = `the doctrine of Pillar ${pickP.number}: ${pickP.title}`;
      stratCapabilityId = `pillar_node_${pickP.id}`;
    }
  }

  let mightyTarget = "today's prescribed training session";
  let mightyCapabilityId: string | undefined;
  if (calFocus && SKILLS_BY_ID[calFocus]) {
    const s = SKILLS_BY_ID[calFocus];
    mightyTarget = `a session targeting ${s.title}`;
    mightyCapabilityId = calFocus;
  } else {
    const masteryInProgress = MASTERY_BOARD.find((m) => {
      const pSkill = state.progression[m.primarySkillId];
      return pSkill && pSkill.status === "in_progress";
    });
    if (masteryInProgress) {
      mightyTarget = `a session advancing ${masteryInProgress.title}`;
      mightyCapabilityId = masteryInProgress.primarySkillId;
    }
  }

  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);
  const recentSessions = state.sessions.filter((s) => {
    const ts = new Date(s.startedAt).getTime();
    return todayMidnight.getTime() - ts < 36 * 60 * 60 * 1000;
  });
  const recoveryFocus = recentSessions.length >= 2;
  const immortalTarget = recoveryFocus
    ? "active recovery, mobility, and sleep protection — your load is high"
    : "intelligent recovery and self-governance today";

  const unrelentingTarget = "the single most important commitment you wrote for today";

  return [
    { archetype: "hunter", title: "The Hunter", principle: "Advance one meaningful competency.", directive: `Identify and advance ${hunterTarget}. One step of measurable progress before the day ends.`, linkedDiscipline: calFocus ? "calisthenics" : gibFocus ? "gibborim" : undefined, linkedCapabilityId: hunterCapabilityId },
    { archetype: "strategist", title: "The Strategist", principle: "Review today's plan and study one useful principle.", directive: `Review today's plan against your long-term objective. Study ${stratTarget}.`, linkedDiscipline: "mastery_forge", linkedCapabilityId: stratCapabilityId },
    { archetype: "mighty", title: "The Mighty", principle: "Develop physical capacity through the prescribed session.", directive: `Execute ${mightyTarget}.`, linkedDiscipline: "calisthenics", linkedCapabilityId: mightyCapabilityId },
    { archetype: "immortal", title: "The Immortal", principle: "Protect recovery and govern yourself intelligently.", directive: `${immortalTarget}. Recovery is the substrate of capability, not its enemy.` },
    { archetype: "unrelenting", title: "The Unrelenting", principle: "Execute the chosen task with quality and consistency.", directive: `${unrelentingTarget}. Quality over volume. Follow-through over performance.` },
  ];
}

export interface GeneratedSession {
  blocks: { title: string; items: { name: string; prescription: string }[] }[];
  notes: string;
}

export function generateCalisthenicsSession(skillId: string, duration: 30 | 45 | 60 | 75 | 90): GeneratedSession {
  const skill = SKILLS_BY_ID[skillId];
  if (!skill) return { blocks: [], notes: "Skill not found." };
  const stage = skill.stages?.[0];
  const blocks: GeneratedSession["blocks"] = [];

  blocks.push({ title: "1. Preparation & Warm-up", items: [{ name: "Wrist & shoulder mobility", prescription: "3 min" }, { name: "Active hang", prescription: "3 x 20s" }, { name: "Scapular circles", prescription: "10 each direction" }] });
  blocks.push({ title: "2. Structural Preparation", items: [{ name: "Hollow body hold", prescription: "3 x 20s" }, { name: "Dead hang", prescription: "3 x 30s" }] });

  const prereqNames = skill.prerequisites.map((id) => SKILLS_BY_ID[id]?.title).filter(Boolean) as string[];
  blocks.push({ title: "3. Prerequisite Work", items: prereqNames.length > 0 ? prereqNames.map((n) => ({ name: n, prescription: "3 x 5 controlled reps" })) : [{ name: "Foundational pattern drill", prescription: "3 x 5" }] });

  blocks.push({ title: "4. Main Skill Practice — " + skill.title, items: stage?.objectives.slice(0, 3).map((o) => ({ name: o, prescription: "3 x controlled" })) ?? [{ name: "Skill rehearsal", prescription: "3 x controlled" }] });
  blocks.push({ title: "5. Strength Assistance", items: [{ name: "Antagonist pattern", prescription: "3 x 8" }, { name: "Core compression", prescription: "3 x 10" }] });
  blocks.push({ title: "6. Mobility & Cool-down", items: [{ name: "Shoulder decompression", prescription: "2 min" }, { name: "Forearm & grip stretch", prescription: "1 min each side" }] });
  blocks.push({ title: "7. Session Assessment", items: [{ name: "Quality of execution", prescription: "rate 1 to 5" }, { name: "Pain or discomfort", prescription: "note any" }, { name: "Next session focus", prescription: "1 line" }] });

  const notes = `Session targets ${skill.title} development at the ${skill.difficulty} tier. Duration approx ${duration} min. This is a sample template — personalise to readiness. The session does NOT necessarily attempt the skill itself; it builds the prerequisites that unlock it.`;
  return { blocks, notes };
}

export const AVAILABLE_PILLARS_FOR_DIRECTIVE = () => Object.values(PILLARS_BY_ID);
export const AVAILABLE_SCENARIOS = () => SCENARIOS;
export const AVAILABLE_SCRIPTURE = () => SCRIPTURE_STUDIES;
export const AVAILABLE_TRIALS = () => MIGHTY_TRIALS;
