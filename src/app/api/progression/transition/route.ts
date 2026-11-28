// Server-controlled progression transition validator.

import { NextRequest, NextResponse } from "next/server";
import type { HunterState, ProgressionStatus } from "@/lib/types";
import { resolveStatus, canTransition, lockReason } from "@/lib/progression";
import { SKILLS_BY_ID } from "@/data/calisthenics/skills";
import { PILLAR_NODES } from "@/data/mastery-forge/pillars";
import { DIMENSION_NODES } from "@/data/gibborim/dimensions";

export const runtime = "nodejs";

const ALL_NODES = [...Object.values(SKILLS_BY_ID), ...PILLAR_NODES, ...DIMENSION_NODES];
const ALL_NODES_BY_ID: Record<string, (typeof ALL_NODES)[number]> = {};
for (const n of ALL_NODES) ALL_NODES_BY_ID[n.id] = n;

interface TransitionRequest {
  state: HunterState;
  capabilityId: string;
  toStatus: ProgressionStatus;
}

interface TransitionResponse {
  ok: boolean;
  allowed: boolean;
  reason?: string;
  fromStatus?: ProgressionStatus;
  toStatus?: ProgressionStatus;
}

export async function POST(req: NextRequest): Promise<NextResponse<TransitionResponse>> {
  try {
    const body = (await req.json()) as TransitionRequest;
    const { state, capabilityId, toStatus } = body;
    if (!capabilityId || !toStatus) {
      return NextResponse.json(
        { ok: false, allowed: false, reason: "Missing capabilityId or toStatus" },
        { status: 400 },
      );
    }

    const node = ALL_NODES_BY_ID[capabilityId];
    if (!node) {
      return NextResponse.json(
        { ok: false, allowed: false, reason: `Unknown capability: ${capabilityId}` },
        { status: 400 },
      );
    }

    const fromStatus = resolveStatus(node, state.progression);

    if (!canTransition(fromStatus, toStatus)) {
      return NextResponse.json({
        ok: true,
        allowed: false,
        fromStatus,
        toStatus,
        reason: `Transition ${fromStatus} -> ${toStatus} is not permitted.`,
      });
    }

    if (fromStatus === "locked" && toStatus === "in_progress") {
      const reason = lockReason(node, state.progression, ALL_NODES_BY_ID);
      if (reason) {
        return NextResponse.json({
          ok: true,
          allowed: false,
          fromStatus,
          toStatus,
          reason: `Prerequisites not satisfied: ${reason}`,
        });
      }
    }

    if (toStatus === "mastered" && fromStatus !== "verified" && fromStatus !== "mastered") {
      return NextResponse.json({
        ok: true,
        allowed: false,
        fromStatus,
        toStatus,
        reason: "Mastery requires Verified status first. Submit evidence and complete review.",
      });
    }

    if (toStatus === "verified" && fromStatus !== "submitted" && fromStatus !== "verified" && fromStatus !== "mastered") {
      return NextResponse.json({
        ok: true,
        allowed: false,
        fromStatus,
        toStatus,
        reason: "Verification requires Submitted evidence first.",
      });
    }

    return NextResponse.json({ ok: true, allowed: true, fromStatus, toStatus });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { ok: false, allowed: false, reason: `Transition validation failed: ${message}` },
      { status: 500 },
    );
  }
}
