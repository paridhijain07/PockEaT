import clsx from 'clsx';
import { DISHES } from '../data/dishes';

interface DishPlateProps {
  emoji: string;
  gradient: [string, string];
  dishId?: string;
  image?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'rounded' | 'circle';
  steaming?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-12 h-12 text-[22px]',
  md: 'w-[74px] h-[74px] text-[30px]',
  lg: 'w-[86px] h-[86px] text-[36px]',
  xl: 'w-28 h-28 text-[48px]',
};

export function DishPlate({
  emoji,
  gradient,
  dishId,
  image,
  size = 'md',
  shape = 'rounded',
  steaming = false,
  className,
}: DishPlateProps) {
  const resolvedImage =
    image ?? (dishId ? DISHES.find((d) => d.id === dishId)?.image : undefined);

  const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-[18px]';

  return (
    <div className={clsx('relative inline-flex shrink-0 select-none', className)} aria-hidden="true">
      {steaming && (
        <svg
          viewBox="0 0 48 18"
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-4 pointer-events-none z-20"
        >
          <path
            d="M14 15 Q11 10 14 5 Q17 2 15 0"
            stroke="var(--ink)"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            className="steam-wisp"
          />
          <path
            d="M24 16 Q21 11 24 6 Q27 3 25 1"
            stroke="var(--accent)"
            strokeOpacity="0.34"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            className="steam-wisp-delay"
          />
          <path
            d="M34 15 Q31 10 34 5 Q37 2 35 0"
            stroke="var(--ink)"
            strokeOpacity="0.18"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            className="steam-wisp"
          />
        </svg>
      )}

      <div
        className={clsx(
          'dish-plate relative flex items-center justify-center overflow-hidden',
          radiusClass,
          SIZE_MAP[size]
        )}
        style={
          resolvedImage
            ? { backgroundColor: gradient[0] }
            : {
                background: `radial-gradient(circle at 26% 22%, ${gradient[0]}, ${gradient[1]})`,
              }
        }
      >
        {resolvedImage ? (
          <>
            <img
              src={resolvedImage}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover scale-[1.03]"
            />
            <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-[inherit] pointer-events-none" />
          </>
        ) : (
          <>
            <div className="absolute inset-[4px] rounded-[inherit] border border-white/40 pointer-events-none" />
            <div
              className="absolute -top-3 -left-3 w-[70%] h-[55%] rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.42), transparent 72%)',
              }}
            />
            <span className="relative z-10 drop-shadow-sm leading-none">{emoji}</span>
          </>
        )}
      </div>
    </div>
  );
}
