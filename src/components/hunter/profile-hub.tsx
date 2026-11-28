"use client";

import { useNav } from "@/lib/nav";
import { useHunterStore, useHydrated } from "@/lib/store";
import { RANKS } from "@/data/ranks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronRight, Crown, Medal, ScrollText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useState } from "react";

export function ProfileHub() {
  const hydrated = useHydrated();
  const setView = useNav((s) => s.setView);
  const hunterName = useHunterStore((s) => s.hunterName);
  const setHunterName = useHunterStore((s) => s.setHunterName);
  const rank = useHunterStore((s) => s.rank);
  const totalXp = useHunterStore((s) => s.totalXp);
  const attributes = useHunterStore((s) => s.attributes);
  const unlockedAchievements = useHunterStore((s) => s.unlockedAchievements);
  const workoutSessions = useHunterStore((s) => s.workoutSessions);
  const resetAll = useHunterStore((s) => s.resetAll);
  const [name, setName] = useState(hunterName);
  const [confirmReset, setConfirmReset] = useState(false);

  const attrSum = Object.values(attributes).reduce((a, b) => a + b, 0);
  const rankIndex = RANKS.findIndex((r) => r.title.toLowerCase() === rank.toLowerCase());
  const currentRank = RANKS[rankIndex >= 0 ? rankIndex : 0];

  if (!hydrated) {
    return <div className="h-64 rounded-2xl bg-card/40 animate-pulse" />;
  }

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      <div className="bg-deep-system-gradient border border-[#29384A] rounded-[20px] p-6 space-y-4">
        <span className="system-label text-[#37B7FF]">Hunter Profile</span>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div className="space-y-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F8FC] truncate">{hunterName}</h1>
            <p className="text-sm text-[#B7C3D2]">{currentRank?.title ?? rank} · <span className="font-mono tabular-nums">{totalXp.toLocaleString()} XP</span></p>
          </div>
          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="min-w-[72px] rounded-xl bg-[#0D1420] border border-[#29384A] p-3 text-center"><div className="text-lg font-bold text-[#F5F8FC] font-mono tabular-nums">{attrSum}</div><div className="text-[10px] text-[#8291A5] system-label">Attributes</div></div>
            <div className="min-w-[72px] rounded-xl bg-[#0D1420] border border-[#29384A] p-3 text-center"><div className="text-lg font-bold text-[#F5F8FC] font-mono tabular-nums">{unlockedAchievements.length}</div><div className="text-[10px] text-[#8291A5] system-label">Achievements</div></div>
            <div className="min-w-[72px] rounded-xl bg-[#0D1420] border border-[#29384A] p-3 text-center"><div className="text-lg font-bold text-[#F5F8FC] font-mono tabular-nums">{workoutSessions.length}</div><div className="text-[10px] text-[#8291A5] system-label">Sessions</div></div>
          </div>
        </div>
        <div className="flex items-center gap-2 max-w-sm">
          <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-[#0D1420] border-[#29384A] text-[#F5F8FC]" placeholder="Hunter name" aria-label="Hunter name" />
          <Button onClick={() => { setHunterName(name.trim() || "Hunter"); toast.success("Hunter name updated."); }} className="bg-[#1688E8] text-[#F5F8FC] hover:bg-[#37B7FF] hover:text-[#070B12] shrink-0">Save</Button>
        </div>
      </div>

      <div className="space-y-3">
        <span className="system-label text-[#8291A5] px-1 block">Hunter System</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button onClick={() => setView("hunter_rank")} className="min-h-[60px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-3 transition-colors">
            <div className="flex items-center gap-3.5 min-w-0"><div className="w-9 h-9 rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center shrink-0"><Crown className="w-4 h-4 text-[#37B7FF]" /></div><div className="min-w-0"><div className="text-sm font-semibold text-[#F5F8FC]">Rank Assessment</div><div className="text-xs text-[#8291A5]">Demonstrated mastery, never automatic</div></div></div>
            <ChevronRight className="w-4 h-4 text-[#8291A5] shrink-0" />
          </button>
          <button onClick={() => setView("hunter_achievements")} className="min-h-[60px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-3 transition-colors">
            <div className="flex items-center gap-3.5 min-w-0"><div className="w-9 h-9 rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center shrink-0"><Medal className="w-4 h-4 text-[#37B7FF]" /></div><div className="min-w-0"><div className="text-sm font-semibold text-[#F5F8FC]">Achievements</div><div className="text-xs text-[#8291A5]">Milestones across every discipline</div></div></div>
            <ChevronRight className="w-4 h-4 text-[#8291A5] shrink-0" />
          </button>
          <button onClick={() => setView("hunter_chronicle")} className="min-h-[60px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A] hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-3 transition-colors">
            <div className="flex items-center gap-3.5 min-w-0"><div className="w-9 h-9 rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center shrink-0"><ScrollText className="w-4 h-4 text-[#37B7FF]" /></div><div className="min-w-0"><div className="text-sm font-semibold text-[#F5F8FC]">Personal Chronicle</div><div className="text-xs text-[#8291A5]">Unified evolution record</div></div></div>
            <ChevronRight className="w-4 h-4 text-[#8291A5] shrink-0" />
          </button>
          <button onClick={() => setConfirmReset(true)} className="min-h-[60px] p-4 rounded-2xl bg-[#151F2E] border border-[#29384A]/60 hover:bg-[#1C2B3D] text-left flex items-center justify-between gap-3 transition-colors opacity-80 hover:opacity-100">
            <div className="flex items-center gap-3.5 min-w-0"><div className="w-9 h-9 rounded-xl bg-[#0D1420] border border-[#29384A] flex items-center justify-center shrink-0"><Trash2 className="w-4 h-4 text-[#FF5C6C]" /></div><div className="min-w-0"><div className="text-sm font-semibold text-[#F5F8FC]">Reset Progress</div><div className="text-xs text-[#8291A5]">Start the awakening again</div></div></div>
            <ChevronRight className="w-4 h-4 text-[#8291A5] shrink-0" />
          </button>
        </div>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#070B12]/80 backdrop-blur-sm" onClick={() => setConfirmReset(false)} />
          <div className="relative w-full max-w-sm bg-[#202C3D] border border-[#29384A] rounded-3xl p-6 space-y-4 z-10">
            <h3 className="text-lg font-bold text-[#F5F8FC]">Reset all progress?</h3>
            <p className="text-sm text-[#B7C3D2]">This wipes every record, progression, evidence, sessions, achievements and rank. There is no undo.</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setConfirmReset(false)} className="min-h-[44px] rounded-xl bg-[#151F2E] border border-[#29384A] text-sm font-medium text-[#B7C3D2]">Cancel</button>
              <button onClick={() => { resetAll(); setConfirmReset(false); toast.success("System reset. The awakening begins again."); }} className="min-h-[44px] rounded-xl bg-[#FF5C6C] text-sm font-semibold text-[#070B12]">Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
