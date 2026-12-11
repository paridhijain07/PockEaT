import { motion } from 'framer-motion';
import { Home, Compass, Users, Wallet, User } from 'lucide-react';
import clsx from 'clsx';
import type { TabId } from '../types';

interface BottomTabBarProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  phoneId: string;
  halfPlateBadge?: number;
}

const TABS: Array<{ id: TabId; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'roots', label: 'Roots', icon: Compass },
  { id: 'halfplate', label: 'Half-Plate', icon: Users },
  { id: 'pocket', label: 'Pocket', icon: Wallet },
  { id: 'me', label: 'Me', icon: User },
];

export function BottomTabBar({
  activeTab,
  onSelect,
  phoneId,
  halfPlateBadge = 0,
}: BottomTabBarProps) {
  return (
    <nav
      aria-label="Main navigation"
      className="shrink-0 bg-surface/95 backdrop-blur-md border-t border-line px-2 pt-1.5 pb-2 relative z-20"
    >
      <div className="grid grid-cols-5 gap-0.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={clsx(
                'relative flex flex-col items-center justify-center min-h-[48px] rounded-2xl transition-colors select-none',
                isActive ? 'text-accent-deep' : 'text-muted hover:text-ink'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`tab-pill-${phoneId}`}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-x-1.5 inset-y-0.5 rounded-2xl bg-accent-soft"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.1 : 1.75} />
                {tab.id === 'halfplate' && halfPlateBadge > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                    {halfPlateBadge}
                  </span>
                )}
              </span>
              <span
                className={clsx(
                  'relative z-10 text-[10px] mt-0.5 leading-none tracking-tight',
                  isActive ? 'font-semibold' : 'font-medium'
                )}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
