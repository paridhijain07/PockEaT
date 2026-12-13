import { useId } from 'react';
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
  const gradId = useId();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(4, Math.min(100, spentPct));
  const strokeDashoffset = circumference * (1 - clamped / 100);

  const stops =
    paceStatus === 'tight'
      ? ['#FC8019', '#D44141']
      : paceStatus === 'caution'
      ? ['#F3BD55', '#FC8019']
      : ['#52B788', '#267855'];

  // Compute tip dot coordinates for the progress arc (rotated -90deg in SVG)
  const angleRad = ((clamped / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = size / 2 + radius * Math.cos(angleRad);
  const tipY = size / 2 + radius * Math.sin(angleRad);

  const tickCount = 24;
  const innerTickR = radius - strokeWidth * 0.85;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Safe to spend today ₹${safeToday}, ${spentPct}% of monthly budget spent`}
    >
      <svg width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={stops[0]} />
            <stop offset="100%" stopColor={stops[1]} />
          </linearGradient>
        </defs>

        {/* Subtle luxury timepiece dial ticks on full hero ring */}
        {!compact &&
          Array.from({ length: tickCount }).map((_, idx) => {
            const a = (idx / tickCount) * 2 * Math.PI;
            const isMajor = idx % 6 === 0;
            const r1 = innerTickR;
            const r2 = innerTickR - (isMajor ? 5 : 2.5);
            return (
              <line
                key={idx}
                x1={size / 2 + r1 * Math.cos(a)}
                y1={size / 2 + r1 * Math.sin(a)}
                x2={size / 2 + r2 * Math.cos(a)}
                y2={size / 2 + r2 * Math.sin(a)}
                stroke="var(--line)"
                strokeWidth={isMajor ? 1.5 : 1}
                strokeLinecap="round"
              />
            );
          })}

        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--line)"
          strokeOpacity="0.85"
          strokeWidth={strokeWidth}
        />

        {/* Multi-stop gradient progress arc */}
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ type: 'spring', stiffness: 115, damping: 22 }}
          />
        </g>

        {/* Glowing tip bead on hero ring */}
        {!compact && (
          <motion.circle
            cx={tipX}
            cy={tipY}
            r={strokeWidth * 0.32}
            fill="#FFFFFF"
            stroke={stops[1]}
            strokeWidth={2.5}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, duration: 0.3 }}
          />
        )}
      </svg>

      {!compact ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">
            Safe today
          </span>
          <AnimatedNumber
            value={safeToday}
            prefix="₹"
            className="font-display tabular-nums text-[46px] leading-none font-semibold text-ink mt-1"
          />
          <span className="text-[11.5px] text-muted mt-1.5 font-medium tabular-nums">
            {spentPct}% of month used
          </span>
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[10.5px] font-bold tabular-nums text-ink">{spentPct}%</span>
        </div>
      )}
    </div>
  );
}
