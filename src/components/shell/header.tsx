"use client";

// Original Shadow Ascension shell contract:
// Zone 1 wordmark, Zone 2 four single-line links, Zone 3 one primary CTA.
// Inside a sub-view the header switches to the secondary top bar with Back.

import { useNav, viewToPrimaryTab, VIEW_META, type PrimaryTab } from "@/lib/nav";
import { Bot, ChevronLeft, Play } from "lucide-react";

const NAV_LINKS: { id: PrimaryTab; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "train", label: "Train" },
  { id: "progress", label: "Progress" },
  { id: "profile", label: "Profile" },
];

export function AppHeader() {
  const view = useNav((s) => s.view);
  const param = useNav((s) => s.param);
  const setView = useNav((s) => s.setView);
  const activeTab = viewToPrimaryTab(view);

  // ---- Secondary top bar (sub-view) ----
  if (activeTab === null) {
    const meta = VIEW_META[view as Exclude<keyof typeof VIEW_META, never>];
    const title = view === "weight_training_exercise" && param
      ? meta?.title ?? "Detail"
      : meta?.title ?? "Shadow Ascension";
    const subtitle = meta?.subtitle;

    return (
      <header className="sticky top-0 z-40 bg-[#0D1420]/95 backdrop-blur-md border-b border-[#29384A] px-4 lg:px-8 h-14 flex items-center">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setView(meta?.parent ?? "train")}
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#B7C3D2] hover:text-[#F5F8FC] hover:bg-[#1C2B3D] transition-colors shrink-0"
              aria-label="Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-[#F5F8FC] truncate">{title}</h1>
              {subtitle && <div className="text-xs text-[#8291A5] truncate">{subtitle}</div>}
            </div>
          </div>
        </div>
      </header>
    );
  }

  // ---- Primary top bar ----
  const hasActiveDraft = false;

  return (
    <header className="sticky top-0 z-40 bg-[#0D1420]/95 backdrop-blur-md border-b border-[#29384A] px-4 lg:px-8 h-14 flex items-center">
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: wordmark */}
        <button
          onClick={() => setView("hunter")}
          className="text-base font-extrabold tracking-wider text-[#F5F8FC] hover:text-[#37B7FF] transition-colors whitespace-nowrap shrink-0"
        >
          SHADOW ASCENSION
        </button>

        {/* Zone 2: four destinations, desktop only. Mobile uses the bottom Navigation bar. */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
          {NAV_LINKS.map((link) => {
            const active = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setView(link.id === "home" ? "hunter" : link.id === "train" ? "train" : link.id === "progress" ? "hunter_analytics" : "profile")}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? "border-[#37B7FF] text-[#F5F8FC] font-semibold"
                    : "border-transparent text-[#8291A5] hover:text-[#F5F8FC]"
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: one primary action, desktop only. */}
        <div className="hidden lg:flex items-center shrink-0">
          {hasActiveDraft ? (
            <button
              onClick={() => setView("train")}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold text-[#F5F8FC] bg-[#1688E8] hover:bg-[#37B7FF] hover:text-[#070B12] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume Quest</span>
            </button>
          ) : (
            <button
              onClick={() => setView("hunter")}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold text-[#F5F8FC] bg-[#1688E8] hover:bg-[#37B7FF] hover:text-[#070B12] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>System AI</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
