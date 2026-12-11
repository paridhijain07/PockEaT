import clsx from 'clsx';

interface DishPlateProps {
  emoji: string;
  gradient: [string, string];
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-12 h-12 text-2xl',
  md: 'w-16 h-16 text-3xl',
  lg: 'w-20 h-20 text-4xl',
  xl: 'w-28 h-28 text-5xl',
};

export function DishPlate({ emoji, gradient, size = 'md', className }: DishPlateProps) {
  return (
    <div
      className={clsx(
        'dish-plate relative rounded-full flex items-center justify-center shrink-0 select-none overflow-hidden',
        SIZE_MAP[size],
        className
      )}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${gradient[0]}, ${gradient[1]})`,
      }}
      aria-hidden="true"
    >
      {/* Subtle porcelain rim */}
      <div className="absolute inset-[4px] rounded-full border border-white/45 pointer-events-none" />
      <span className="relative drop-shadow-sm leading-none">{emoji}</span>
    </div>
  );
}
