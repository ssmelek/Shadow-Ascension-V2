import React from 'react';
import { Home, Dumbbell, TrendingUp, User } from 'lucide-react';
import { playSound } from '../utils/soundEffects';
import { PrimaryTab } from './Header';

interface NavigationProps {
  primaryTab: PrimaryTab;
  onSelectPrimaryTab: (tab: PrimaryTab) => void;
  hidden?: boolean;
}

const BOTTOM_TABS: { id: PrimaryTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'train', label: 'Train', icon: Dumbbell },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'profile', label: 'Profile', icon: User },
];

export const Navigation: React.FC<NavigationProps> = ({
  primaryTab,
  onSelectPrimaryTab,
  hidden = false,
}) => {
  if (hidden) return null;

  return (
    <nav
      aria-label="Primary Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0D1420]/95 backdrop-blur-md border-t border-[#29384A]"
    >
      <div className="grid grid-cols-4 items-center h-16 px-2">
        {BOTTOM_TABS.map((item) => {
          const Icon = item.icon;
          const isActive = primaryTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                playSound('click');
                onSelectPrimaryTab(item.id);
              }}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                isActive ? 'text-[#37B7FF]' : 'text-[#8291A5] hover:text-[#F5F8FC]'
              }`}
              aria-current={isActive ? 'page' : undefined}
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
};
