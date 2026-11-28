// Progression state machine and resolution logic.
// Per the spec: progression must be domain-controlled. This MVP runs the
// state machine on the client via a Zustand store with persistence; in
// production the same transitions would be enforced by an API route
// before any status mutation reaches the persisted record.

import type {
  CapabilityNode,
  HunterState,
  ProgressionStatus,
  NodeProgress,
} from "./types";

export const STATUS_ORDER: ProgressionStatus[] = [
  "locked",
  "available",
  "in_progress",
  "submitted",
  "verified",
  "mastered",
];

export function statusRank(s: ProgressionStatus): number {
  return STATUS_ORDER.indexOf(s);
}

export function resolveStatus(
  node: CapabilityNode,
  progression: Record<string, NodeProgress>,
): ProgressionStatus {
  const record = progression[node.id];
  if (record && record.status !== "locked" && record.status !== "available") {
    return record.status;
  }
  if (node.prerequisites.length === 0) {
    return record?.status === "available" ? "available" : "available";
  }
  const allSatisfied = node.prerequisites.every((preId) => {
    const pre = progression[preId];
    return pre && (pre.status === "verified" || pre.status === "mastered");
  });
  if (!allSatisfied) return "locked";
  return "available";
}

export function lockReason(
  node: CapabilityNode,
  progression: Record<string, NodeProgress>,
  nodesById: Record<string, CapabilityNode>,
): string | null {
  if (node.prerequisites.length === 0) return null;
  const missing: string[] = [];
  for (const preId of node.prerequisites) {
    const pre = progression[preId];
    const ok = pre && (pre.status === "verified" || pre.status === "mastered");
    if (!ok) {
      const preNode = nodesById[preId];
      missing.push(preNode ? preNode.title : preId);
    }
  }
  if (missing.length === 0) return null;
  return `Complete and verify: ${missing.join(", ")}.`;
}

export function allowedTransitions(current: ProgressionStatus): ProgressionStatus[] {
  switch (current) {
    case "locked":
      return ["locked"];
    case "available":
      return ["in_progress"];
    case "in_progress":
      return ["submitted", "available"];
    case "submitted":
      return ["verified", "in_progress"];
    case "verified":
      return ["mastered", "submitted"];
    case "mastered":
      return ["mastered"];
  }
}

export function canTransition(from: ProgressionStatus, to: ProgressionStatus): boolean {
  if (from === to) return true;
  return allowedTransitions(from).includes(to);
}

export function awardXp(
  state: HunterState,
  amount: number,
  reason: string,
  disciplineId: HunterState["activeFocus"] extends never ? never : import("./types").DisciplineId,
): import("./types").XpEntry {
  return {
    id: `xp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    amount,
    reason,
    disciplineId,
    recordedAt: new Date().toISOString(),
  };
}

export function applyAttributeDelta(
  attributes: Record<import("./types").HunterAttributeId, number>,
  attribute: import("./types").HunterAttributeId,
  delta: number,
): number {
  const next = (attributes[attribute] ?? 0) + delta;
  return Math.max(0, next);
}
