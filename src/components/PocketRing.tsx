import { motion } from 'framer-motion';
import { AnimatedNumber } from './AnimatedNumber';

interface PocketRingProps {
  spentPct: number;
  safeToday: number;
  paceStatus: 'on-track' | 'caution' | 'tight';
  size?: number;
  strokeWidth?: number;
  compact?: boolean;
}

export function PocketRing({
  spentPct,
  safeToday,
  paceStatus,
  size = 200,
  strokeWidth = 14,
  compact = false,
}: PocketRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(4, Math.min(100, spentPct));
  const strokeDashoffset = circumference * (1 - clamped / 100);

  const ringColor =
    paceStatus === 'tight'
      ? 'var(--bad)'
      : paceStatus === 'caution'
      ? 'var(--warn-badge)'
      : 'var(--ok)';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Safe to spend today ₹${safeToday}, ${spentPct}% of monthly budget spent`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--line)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        />
      </svg>

      {!compact ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Safe today
          </span>
          <AnimatedNumber
            value={safeToday}
            prefix="₹"
            className="font-display tabular-nums text-[44px] leading-none font-semibold text-ink mt-1"
          />
          <span className="text-[12px] text-muted mt-1.5 font-medium">
            {spentPct}% used
          </span>
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[11px] font-bold tabular-nums text-ink">{spentPct}%</span>
        </div>
      )}
    </div>
  );
}
