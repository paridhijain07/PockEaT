import { motion } from 'framer-motion';
import { Sparkles, Users, ArrowRight } from 'lucide-react';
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
  const { dish, affordability, split, whyThis } = item;
  const showQuickSplit = dish.serves === 2 && (affordability === 'over' || affordability === 'stretch');

  /* ---------- Full-Bleed Editorial Hero Spotlight Card (#1 Pick) ---------- */
  if (featured) {
    return (
      <motion.article
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="rounded-[26px] bg-surface card-tactile overflow-hidden"
      >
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
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
          aria-label={`Top pick: ${dish.name} from ${dish.restaurant}, ₹${dish.price}`}
        >
          {/* Full-bleed food photo hero */}
          <div className="relative h-[182px] w-full overflow-hidden">
            {dish.image ? (
              <img
                src={dish.image}
                alt={dish.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-6xl"
                style={{
                  background: `radial-gradient(circle at 30% 25%, ${dish.plateGradient[0]}, ${dish.plateGradient[1]})`,
                }}
              >
                <span>{dish.emoji}</span>
              </div>
            )}

            {/* Soft editorial vignette */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(18,12,8,0.88) 0%, rgba(18,12,8,0.32) 52%, rgba(18,12,8,0.10) 100%)',
              }}
            />

            {/* Top floating chips (minimal: max 2) */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#1B1511]/80 backdrop-blur-md text-[#FFF8F0] px-3 py-1 text-[11px] font-semibold tracking-wide">
                <Sparkles className="w-3 h-3 text-accent" strokeWidth={2.2} />
                Top Pick · {dish.state}
              </span>
              <span className="rounded-pill bg-white/95 backdrop-blur-md text-[#1B1612] px-3 py-1 font-display font-semibold tabular-nums text-[14px] shadow-sm">
                ₹{dish.price}
              </span>
            </div>

            {/* Bottom title overlay on photo */}
            <div className="absolute bottom-3 left-4 right-4 text-white">
              <div className="flex items-center gap-2 text-[11.5px] text-white/90 font-medium">
                <VegDot veg={dish.veg} />
                <span className="truncate">{dish.restaurant}</span>
                <span>·</span>
                <span>{dish.prepMins} min</span>
                {dish.serves === 2 && (
                  <>
                    <span>·</span>
                    <span>Serves 2</span>
                  </>
                )}
              </div>
              <h3 className="font-display text-[23px] font-semibold leading-tight mt-0.5 drop-shadow-sm">
                {dish.name}
              </h3>
            </div>
          </div>

          {/* Calm editorial body */}
          <div className="px-4 pt-3.5 pb-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12.5px] text-muted leading-snug truncate flex-1">{whyThis}</p>
              <AffordabilityPill status={affordability} compact />
            </div>
          </div>
        </div>

        {/* Clean magnetic Half-Plate CTA */}
        {showQuickSplit && (
          <div className="px-4 pb-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={(e) => {
                e.stopPropagation();
                onQuickSplit();
              }}
              className="shimmer-surface w-full min-h-[46px] rounded-[16px] bg-gradient-to-r from-accent to-accent-deep text-white px-4 py-2.5 flex items-center justify-between text-[13.5px] font-semibold shadow-glow hover:brightness-105 transition"
            >
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4" strokeWidth={2} />
                Split Half-Plate · ₹{split.perPerson} each
              </span>
              <span className="inline-flex items-center gap-1 text-[11.5px] bg-white/20 rounded-pill px-2.5 py-0.5">
                Save ₹{split.savedEach}
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
            </motion.button>
          </div>
        )}
      </motion.article>
    );
  }

  /* ---------- Calm Borderless Standard Dish Row ---------- */
  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        layout: { type: 'spring', stiffness: 280, damping: 28 },
        opacity: { duration: 0.22, delay: Math.min(index * 0.035, 0.2) },
        y: { duration: 0.22, delay: Math.min(index * 0.035, 0.2) },
      }}
      className="rounded-[22px] bg-surface card-tactile transition-transform hover:-translate-y-[1px] overflow-hidden"
    >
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
        className="p-3.5 cursor-pointer flex items-center gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        aria-label={`${dish.name} from ${dish.restaurant}, ₹${dish.price}`}
      >
        <DishPlate
          dishId={dish.id}
          image={dish.image}
          emoji={dish.emoji}
          gradient={dish.plateGradient}
          size="md"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-muted font-medium">
                <VegDot veg={dish.veg} />
                <span className="truncate">{dish.state}</span>
                {dish.serves === 2 && <span className="text-accent-deep font-semibold">· Serves 2</span>}
              </div>
              <h3 className="font-display font-semibold text-[16.5px] leading-snug text-ink mt-0.5 truncate">
                {dish.name}
              </h3>
            </div>
            <span className="font-display font-semibold tabular-nums text-[16px] text-ink shrink-0">
              ₹{dish.price}
            </span>
          </div>

          <p className="text-[11.5px] text-muted truncate mt-0.5">{whyThis}</p>

          <div className="mt-2 flex items-center justify-between gap-2">
            <AffordabilityPill status={affordability} compact />
            {showQuickSplit && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickSplit();
                }}
                className="inline-flex items-center gap-1 rounded-pill bg-accent-soft hover:bg-accent hover:text-white text-accent-deep px-3 py-1 text-[11.5px] font-semibold transition-colors"
              >
                Split ₹{split.perPerson}
                <ArrowRight className="w-3 h-3" strokeWidth={2.2} />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
