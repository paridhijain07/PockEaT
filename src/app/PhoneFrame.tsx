import type { ReactNode } from 'react';
import clsx from 'clsx';

interface PhoneFrameProps {
  children: ReactNode;
  badgeLabel?: string;
  badgeSub?: string;
  compact?: boolean;
  className?: string;
}

export function PhoneFrame({
  children,
  badgeLabel,
  badgeSub,
  compact = false,
  className,
}: PhoneFrameProps) {
  return (
    <div className={clsx('flex flex-col items-center', className)}>
      {badgeLabel && (
        <div className="hidden md:flex items-center gap-2 mb-2.5 px-3.5 py-1.5 rounded-pill bg-surface/90 border border-line shadow-warm-sm text-[12px]">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" aria-hidden="true" />
          <span className="font-semibold text-ink">{badgeLabel}</span>
          {badgeSub && <span className="text-muted">· {badgeSub}</span>}
        </div>
      )}

      {/* Mobile native view (<768px): full viewport width & height; Desktop (>=768px): 390x844 phone bezel */}
      <div
        className={clsx(
          'relative w-full h-[100dvh] md:h-[820px] md:max-h-[calc(100vh-88px)] md:w-[390px] flex flex-col overflow-hidden',
          'md:rounded-[44px] md:border-[8px] md:border-[var(--frame-bezel)] md:shadow-warm-lg',
          'ring-0 md:ring-1 md:ring-[var(--frame-ring)] app-canvas transition-colors',
          compact && 'md:w-[376px]'
        )}
      >
        {/* Subtle desktop status bar + notch */}
        <div
          className="hidden md:flex items-center justify-between px-6 pt-2.5 pb-1.5 text-[11px] font-semibold text-ink/80 shrink-0 select-none relative z-20"
          aria-hidden="true"
        >
          <span className="tabular-nums">12:54</span>
          <div className="w-[96px] h-[22px] rounded-full bg-[var(--frame-bezel)] mx-auto" />
          <div className="flex items-center gap-1.5">
            <span>5G</span>
            <div className="w-5 h-2.5 rounded-[3px] border border-ink/50 p-[1.5px] flex items-center">
              <div className="w-3 h-full rounded-[1px] bg-ink/80" />
            </div>
          </div>
        </div>

        {/* App viewport */}
        <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden">
          {children}
        </div>

        {/* Home bar indicator on desktop */}
        <div
          className="hidden md:flex justify-center py-1.5 shrink-0 bg-surface/90"
          aria-hidden="true"
        >
          <div className="w-28 h-1 rounded-full bg-ink/20" />
        </div>
      </div>
    </div>
  );
}
