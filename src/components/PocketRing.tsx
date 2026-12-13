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
  onDark?: boolean;
}

export function PocketRing({
  spentPct,
  safeToday,
  paceStatus,
  size = 200,
  strokeWidth = 13,
  compact = false,
  onDark = false,
}: PocketRingProps) {
  const gradId = useId();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(4, Math.min(100, spentPct));
  const strokeDashoffset = circumference * (1 - clamped / 100);

  const stops =
    paceStatus === 'tight'
      ? ['#FF9A3E', '#F05252']
      : paceStatus === 'caution'
      ? ['#F6C768', '#FC8019']
      : ['#6BE0A8', '#2A9D6F'];

  const angleRad = ((clamped / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = size / 2 + radius * Math.cos(angleRad);
  const tipY = size / 2 + radius * Math.sin(angleRad);

  const tickCount = 24;
  const innerTickR = radius - strokeWidth * 0.88;
  const trackStroke = onDark ? 'rgba(255, 240, 224, 0.14)' : 'var(--line)';
  const tickStroke = onDark ? 'rgba(255, 240, 224, 0.16)' : 'var(--line)';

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
                stroke={tickStroke}
                strokeWidth={isMajor ? 1.5 : 1}
                strokeLinecap="round"
              />
            );
          })}

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackStroke}
          strokeWidth={strokeWidth}
        />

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

        {!compact && (
          <motion.circle
            cx={tipX}
            cy={tipY}
            r={strokeWidth * 0.34}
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
          <span
            className={
              onDark
                ? 'text-[10px] font-bold uppercase tracking-[0.16em] text-[#D8C7B6]'
                : 'text-[10px] font-bold uppercase tracking-[0.16em] text-muted'
            }
          >
            Safe today
          </span>
          <AnimatedNumber
            value={safeToday}
            prefix="₹"
            className={`font-display tabular-nums text-[46px] leading-none font-semibold mt-1.5 ${
              onDark ? 'text-[#FFF9F2]' : 'text-ink'
            }`}
          />
          <span
            className={`text-[11.5px] mt-1.5 font-medium tabular-nums ${
              onDark ? 'text-[#C4B4A4]' : 'text-muted'
            }`}
          >
            {spentPct}% used
          </span>
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={`text-[10.5px] font-bold tabular-nums ${
              onDark ? 'text-[#FFF9F2]' : 'text-ink'
            }`}
          >
            {spentPct}%
          </span>
        </div>
      )}
    </div>
  );
}
