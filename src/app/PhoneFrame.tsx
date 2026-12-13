import { useEffect, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import type { MoodTag } from '../types';

interface PhoneFrameProps {
  children: ReactNode;
  badgeLabel?: string;
  badgeSub?: string;
  compact?: boolean;
  moodTint?: MoodTag;
  className?: string;
}

const MOOD_WASH_GRADIENTS: Record<MoodTag, string> = {
  homesick:
    'radial-gradient(360px 260px at 50% -12%, rgba(245, 152, 66, 0.24), rgba(196, 102, 42, 0.06) 55%, transparent 80%)',
  exam: 'radial-gradient(360px 260px at 50% -12%, rgba(72, 160, 122, 0.20), rgba(233, 162, 59, 0.06) 55%, transparent 80%)',
  celebrating:
    'radial-gradient(360px 260px at 50% -12%, rgba(252, 128, 25, 0.26), rgba(245, 198, 72, 0.09) 55%, transparent 80%)',
  broke:
    'radial-gradient(360px 260px at 50% -12%, rgba(47, 125, 91, 0.20), rgba(252, 128, 25, 0.05) 55%, transparent 80%)',
  latenight:
    'radial-gradient(360px 260px at 50% -12%, rgba(114, 72, 148, 0.26), rgba(252, 128, 25, 0.06) 55%, transparent 80%)',
  comfort:
    'radial-gradient(360px 260px at 50% -12%, rgba(238, 165, 96, 0.22), rgba(255, 224, 184, 0.08) 55%, transparent 80%)',
  spicy:
    'radial-gradient(360px 260px at 50% -12%, rgba(230, 76, 48, 0.22), rgba(252, 128, 25, 0.08) 55%, transparent 80%)',
};

function formatClock(): string {
  const now = new Date();
  const h = now.getHours() % 12 || 12;
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function PhoneFrame({
  children,
  badgeLabel,
  badgeSub,
  compact = false,
  moodTint,
  className,
}: PhoneFrameProps) {
  const [clock, setClock] = useState(formatClock);

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatClock()), 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className={clsx('flex flex-col items-center', className)}>
      {badgeLabel && (
        <div className="hidden md:flex items-center gap-2 mb-3 px-4 py-1.5 rounded-pill warm-glass border shadow-warm-sm text-[12px]">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" aria-hidden="true" />
          <span className="font-semibold text-ink">{badgeLabel}</span>
          {badgeSub && <span className="text-muted">· {badgeSub}</span>}
        </div>
      )}

      {/* Brushed titanium outer rim on desktop */}
      <div
        className={clsx(
          'w-full md:w-auto md:p-[3px] md:rounded-[48px] transition-all',
          'md:bg-gradient-to-br md:from-[#E5D4C1] md:via-[#B8A38E] md:to-[#5A4E44]',
          'dark:md:from-[#52473D] dark:md:via-[#2E2721] dark:md:to-[#181410]',
          'md:shadow-[0_28px_70px_-12px_rgba(90,48,14,0.28),0_10px_24px_-8px_rgba(90,48,14,0.14)]'
        )}
      >
        {/* Mobile native view (<768px): full viewport; Desktop (>=768px): 390x824 flagship bezel */}
        <div
          className={clsx(
            'relative w-full h-[100dvh] md:h-[820px] md:max-h-[calc(100vh-92px)] md:w-[390px] flex flex-col overflow-hidden',
            'md:rounded-[45px] md:border-[7px] md:border-[var(--frame-bezel)]',
            'app-canvas paper-grain transition-colors',
            compact && 'md:w-[376px]'
          )}
        >
          {/* Mood-responsive ambient top wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
            style={{
              background: moodTint ? MOOD_WASH_GRADIENTS[moodTint] : 'none',
              opacity: moodTint ? 1 : 0,
            }}
          />

          {/* Subtle desktop status bar + Dynamic Island */}
          <div
            className="hidden md:flex items-center justify-between px-6 pt-2.5 pb-1.5 text-[11px] font-semibold text-ink/80 shrink-0 select-none relative z-20"
            aria-hidden="true"
          >
            <span className="tabular-nums tracking-tight">{clock}</span>
            <div className="w-[100px] h-[24px] rounded-full bg-[var(--frame-bezel)] mx-auto flex items-center justify-end pr-2.5 shadow-inner">
              <span className="w-2.5 h-2.5 rounded-full bg-[#252028] ring-1 ring-white/10" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px]">5G</span>
              <div className="w-5 h-2.5 rounded-[3px] border border-ink/50 p-[1.5px] flex items-center">
                <div className="w-3.5 h-full rounded-[1px] bg-ink/80" />
              </div>
            </div>
          </div>

          {/* App viewport */}
          <div className="relative z-10 flex-1 flex flex-col min-h-0 overflow-hidden">
            {children}
          </div>

          {/* Home bar indicator on desktop */}
          <div
            className="hidden md:flex justify-center pb-1.5 pt-0.5 shrink-0 relative z-20"
            aria-hidden="true"
          >
            <div className="w-28 h-1 rounded-full bg-ink/20" />
          </div>
        </div>
      </div>
    </div>
  );
}
