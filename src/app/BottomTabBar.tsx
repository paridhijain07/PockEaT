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
    <div className="shrink-0 px-3 pt-1 pb-2 md:pb-1.5 relative z-20 bg-gradient-to-t from-bg via-bg/85 to-transparent">
      <nav
        aria-label="Main navigation"
        className="warm-glass border rounded-[26px] px-1.5 py-1.5 shadow-[0_10px_28px_rgba(110,60,15,0.12)]"
      >
        <div className="grid grid-cols-5 gap-0.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={() => onSelect(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={clsx(
                  'relative flex flex-col items-center justify-center min-h-[46px] rounded-[20px] transition-colors select-none',
                  isActive ? 'text-accent-deep' : 'text-muted hover:text-ink'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`tab-pill-${phoneId}`}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-x-1 inset-y-0.5 rounded-[18px] bg-gradient-to-b from-accent-soft to-accent-soft/70 ring-1 ring-accent/20 shadow-warm-sm"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex items-center justify-center">
                  <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.2 : 1.75} />
                  {tab.id === 'halfplate' && halfPlateBadge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-gradient-to-b from-accent to-accent-deep text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                      {halfPlateBadge}
                    </span>
                  )}
                </span>
                <span
                  className={clsx(
                    'relative z-10 text-[10px] mt-0.5 leading-none tracking-tight',
                    isActive ? 'font-bold' : 'font-medium'
                  )}
                >
                  {tab.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
