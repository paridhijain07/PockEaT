import clsx from 'clsx';
import { BadgeCheck } from 'lucide-react';

interface AvatarProps {
  initials: string;
  bg: string;
  verified?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: 'w-9 h-9 text-[12px]',
  md: 'w-11 h-11 text-[14px]',
  lg: 'w-14 h-14 text-[17px]',
};

export function Avatar({ initials, bg, verified = false, size = 'md', className }: AvatarProps) {
  return (
    <div className={clsx('relative inline-flex shrink-0', className)}>
      <div
        className={clsx(
          'rounded-full flex items-center justify-center font-display font-semibold text-white shadow-warm-sm select-none',
          SIZES[size]
        )}
        style={{ backgroundColor: bg }}
      >
        {initials}
      </div>
      {verified && (
        <span
          title="Verified college student"
          className="absolute -bottom-0.5 -right-0.5 rounded-full bg-surface p-[1px]"
        >
          <BadgeCheck className="w-4 h-4 text-ok fill-[var(--ok-soft)]" strokeWidth={2} />
        </span>
      )}
    </div>
  );
}
