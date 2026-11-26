import React from 'react';
import { HunterProfile } from '../types/hunter';
import { playSound } from '../utils/soundEffects';
import { Bot, ChevronLeft, Play } from 'lucide-react';

export type PrimaryTab = 'home' | 'train' | 'progress' | 'profile';

interface HeaderProps {
  profile: HunterProfile;
  primaryTab: PrimaryTab;
  onSelectPrimaryTab: (tab: PrimaryTab) => void;
  subViewTitle?: string | null;
  subViewSubtitle?: string | null;
  onBackFromSubView?: () => void;
  subViewAction?: { label: string; onClick: () => void } | null;
  hasActiveDraft: boolean;
  onResumeWorkout: () => void;
  onOpenSystemAI: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  primaryTab,
  onSelectPrimaryTab,
  subViewTitle,
  subViewSubtitle,
  onBackFromSubView,
  subViewAction,
  hasActiveDraft,
  onResumeWorkout,
  onOpenSystemAI,
}) => {
  // Section 3.2 Secondary Top Bar when inside a sub-screen
  if (subViewTitle && onBackFromSubView) {
    return (
      <header className="sticky top-0 z-40 bg-[#0D1420]/95 backdrop-blur-md border-b border-[#29384A] px-4 lg:px-8 h-14 flex items-center">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => {
                playSound('click');
                onBackFromSubView();
              }}
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#B7C3D2] hover:text-[#F5F8FC] hover:bg-[#1C2B3D] transition-colors shrink-0"
              aria-label="Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-[#F5F8FC] truncate">
                {subViewTitle}
              </h1>
              {subViewSubtitle && (
                <div className="text-xs text-[#8291A5] truncate">
                  {subViewSubtitle}
                </div>
              )}
            </div>
          </div>

          {subViewAction && (
            <button
              onClick={() => {
                playSound('click');
                subViewAction.onClick();
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {subViewAction.label}
            </button>
          )}
        </div>
      </header>
    );
  }

  // Primary Top Bar Contract: Zone 1 (Wordmark) · Zone 2 (4 single-line links) · Zone 3 (1 Primary CTA)
  const navLinks: { id: PrimaryTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'train', label: 'Train' },
    { id: 'progress', label: 'Progress' },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0D1420]/95 backdrop-blur-md border-b border-[#29384A] px-4 lg:px-8 h-14 flex items-center">
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          onClick={() => {
            playSound('click');
            onSelectPrimaryTab('home');
          }}
          className="text-base font-extrabold tracking-wider text-[#F5F8FC] hover:text-[#37B7FF] transition-colors whitespace-nowrap shrink-0"
        >
          SHADOW ASCENSION
        </button>

        {/* Zone 2: Clean 4-destination text navigation (Desktop) */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
          {navLinks.map((link) => {
            const active = primaryTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => {
                  playSound('click');
                  onSelectPrimaryTab(link.id);
                }}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? 'border-[#37B7FF] text-[#F5F8FC] font-semibold'
                    : 'border-transparent text-[#8291A5] hover:text-[#F5F8FC]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          {hasActiveDraft ? (
            <button
              onClick={() => {
                playSound('system_alert');
                onResumeWorkout();
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold text-[#F5F8FC] bg-[#1688E8] hover:bg-[#37B7FF] hover:text-[#070B12] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume Quest</span>
            </button>
          ) : (
            <button
              onClick={() => {
                playSound('system_alert');
                onOpenSystemAI();
              }}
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
};
