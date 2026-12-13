import { motion } from 'framer-motion';
import { Sparkles, Users, ArrowRight, Crown } from 'lucide-react';
import clsx from 'clsx';
import type { RankedDish } from '../../types';
import { DishPlate } from '../../components/DishPlate';
import { AffordabilityPill, VegDot } from '../../components/Badge';

interface DishCardProps {
  item: RankedDish;
  onSelect: () => void;
  onQuickSplit: () => void;
  index?: number;
  featured?: boolean;
}

export function DishCard({
  item,
  onSelect,
  onQuickSplit,
  index = 0,
  featured = false,
}: DishCardProps) {
  const { dish, affordability, split, whyThis, homeStateMatch } = item;
  const showQuickSplit = dish.serves === 2 && (affordability === 'over' || affordability === 'stretch');

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        layout: { type: 'spring', stiffness: 280, damping: 28 },
        opacity: { duration: 0.22, delay: Math.min(index * 0.04, 0.24) },
        y: { duration: 0.24, delay: Math.min(index * 0.04, 0.24) },
      }}
      className={clsx(
        'rounded-card border card-tactile transition-all overflow-hidden',
        featured
          ? 'bg-gradient-to-br from-accent-soft/65 via-surface to-surface border-accent/40 shadow-warm'
          : 'bg-surface border-line/85 hover:border-accent/30'
      )}
    >
      {/* Editorial Top Pick ribbon for #1 spotlight card */}
      {featured && (
        <div className="px-3.5 pt-2.5 pb-0.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-pill bg-accent text-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-warm-sm">
            <Crown className="w-3 h-3" strokeWidth={2.2} />
            Top pick for you
          </span>
          {dish.serves === 2 && (
            <span className="text-[10.5px] font-medium text-ok truncate">
              Optional 2 sealed boxes (+₹5)
            </span>
          )}
        </div>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
        className="p-3.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        aria-label={`${dish.name} from ${dish.restaurant}, ₹${dish.price}`}
      >
        <div className="flex items-start gap-3.5">
          <DishPlate
            dishId={dish.id}
            emoji={dish.emoji}
            gradient={dish.plateGradient}
            size={featured ? 'lg' : 'md'}
            steaming={featured}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <VegDot veg={dish.veg} />
                <span
                  className={
                    homeStateMatch
                      ? 'inline-flex items-center rounded-pill bg-[var(--plum-soft)] text-plum px-2 py-0.5 text-[10px] font-semibold'
                      : 'inline-flex items-center rounded-pill bg-surface-2 text-muted px-2 py-0.5 text-[10px] font-medium'
                  }
                >
                  {dish.state}
                </span>
                {dish.serves === 2 && (
                  <span className="inline-flex items-center gap-0.5 rounded-pill bg-accent-soft text-accent-deep px-2 py-0.5 text-[10px] font-semibold">
                    <Users className="w-2.5 h-2.5" strokeWidth={2} />
                    Serves 2
                  </span>
                )}
              </div>
              <span className="font-display font-semibold tabular-nums text-[17px] text-ink shrink-0">
                ₹{dish.price}
              </span>
            </div>

            <h3
              className={clsx(
                'font-display font-semibold leading-snug text-ink mt-1 truncate',
                featured ? 'text-[19px]' : 'text-[17px]'
              )}
            >
              {dish.name}
            </h3>
            <p className="text-[12px] text-muted truncate">
              {dish.restaurant} · {dish.prepMins} min
            </p>

            <div className="flex items-center flex-wrap gap-1.5 mt-2">
              <AffordabilityPill status={affordability} />
            </div>
          </div>
        </div>

        {/* Why this? */}
        <div className="mt-2.5 pt-2 border-t border-line/60 flex items-center gap-1.5 text-[11.5px] text-muted">
          <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" strokeWidth={1.75} />
          <span className="truncate font-medium">{whyThis}</span>
        </div>
      </div>

      {/* Highlighted Split-it CTA directly on card for red/amber serves-2 dishes */}
      {showQuickSplit && (
        <div className="px-3.5 pb-3.5 pt-0.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={(e) => {
              e.stopPropagation();
              onQuickSplit();
            }}
            className={clsx(
              'w-full min-h-[42px] rounded-btn bg-gradient-to-r from-accent to-accent-deep text-white px-3.5 py-2 flex items-center justify-between text-[13px] font-semibold shadow-glow hover:brightness-105 transition',
              featured && 'shimmer-surface'
            )}
          >
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" strokeWidth={2} />
              Split it → ₹{split.perPerson} each
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] bg-white/20 rounded-pill px-2.5 py-0.5">
              Save ₹{split.savedEach}
              <ArrowRight className="w-3 h-3" strokeWidth={2} />
            </span>
          </motion.button>
        </div>
      )}
    </motion.article>
  );
}
