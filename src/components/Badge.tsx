import clsx from 'clsx';
import type { Affordability } from '../types';

export function AffordabilityPill({
  status,
  compact = false,
}: {
  status: Affordability;
  compact?: boolean;
}) {
  const config = {
    fits: {
      label: compact ? 'Fits pocket' : 'Fits your pocket',
      className: 'bg-[var(--ok-soft)] text-ok border-ok/20',
      dot: 'bg-ok',
    },
    stretch: {
      label: compact ? 'Stretch' : 'Stretching it',
      className: 'bg-[var(--warn-soft)] text-warn border-[var(--warn-badge)]/25',
      dot: 'bg-[var(--warn-badge)]',
    },
    over: {
      label: compact ? 'Over limit' : "Over today's limit",
      className: 'bg-[var(--bad-soft)] text-bad border-bad/20',
      dot: 'bg-bad',
    },
  }[status];

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap',
        config.className
      )}
    >
      <span className={clsx('w-1.5 h-1.5 rounded-full shrink-0', config.dot)} aria-hidden="true" />
      {config.label}
    </span>
  );
}

export function VegDot({ veg }: { veg: boolean }) {
  return (
    <span
      title={veg ? 'Vegetarian' : 'Non-vegetarian'}
      aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}
      className={clsx(
        'inline-flex items-center justify-center w-3.5 h-3.5 rounded-[4px] border shrink-0',
        veg ? 'border-ok' : 'border-bad'
      )}
    >
      <span
        className={clsx('w-1.5 h-1.5 rounded-full', veg ? 'bg-ok' : 'bg-bad')}
        aria-hidden="true"
      />
    </span>
  );
}

export function DataTag({ label = 'Simulated' }: { label?: 'Simulated' | 'Projected' | 'Simulated / Projected' }) {
  return (
    <span className="inline-flex items-center rounded-pill border border-line bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
      {label}
    </span>
  );
}
