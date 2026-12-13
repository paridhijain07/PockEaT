import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users, Sparkles, Clock, Wallet, PackageCheck } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { DISHES, DEFAULT_DELIVERY_FEE } from '../../data/dishes';
import { calculateSplit, computePocketMetrics, getAffordability } from '../../lib/budget';
import { rankDishes } from '../../lib/ranking';
import { BottomSheet } from '../../components/BottomSheet';
import { AffordabilityPill, VegDot } from '../../components/Badge';
import { Button } from '../../components/Button';

interface DishDetailSheetProps {
  userId: string;
}

export function DishDetailSheet({ userId }: DishDetailSheetProps) {
  const user = useAppStore((s) => s.users[userId]);
  const ui = useAppStore((s) => s.phoneUi[userId]);
  const monthEndForced = useAppStore((s) => s.monthEndForced);
  const openDishSheet = useAppStore((s) => s.openDishSheet);
  const openHalfPlateSetup = useAppStore((s) => s.openHalfPlateSetup);
  const placeSoloOrder = useAppStore((s) => s.placeSoloOrder);

  const dish = useMemo(
    () => DISHES.find((d) => d.id === ui.selectedDishId) ?? null,
    [ui.selectedDishId]
  );

  const pocket = useMemo(() => computePocketMetrics(user), [user]);
  const monthEndMode = monthEndForced !== null ? monthEndForced : pocket.isMonthEndAuto;

  const rankedInfo = useMemo(() => {
    if (!dish) return null;
    const ranked = rankDishes([dish], {
      activeMoods: ui.activeMoods,
      user,
      safeToday: pocket.safeToday,
      monthEndMode,
    });
    return ranked[0] ?? null;
  }, [dish, ui.activeMoods, user, pocket.safeToday, monthEndMode]);

  const split = useMemo(
    () => (dish ? calculateSplit(dish.price, DEFAULT_DELIVERY_FEE) : null),
    [dish]
  );

  const soloTotal = dish ? dish.price + DEFAULT_DELIVERY_FEE : 0;
  const affordability = dish ? getAffordability(dish.price, pocket.safeToday) : 'fits';

  const cap = Math.max(pocket.remaining, soloTotal, 1);
  const safeBarPct = Math.min(100, Math.round((pocket.safeToday / cap) * 100));
  const soloBarPct = Math.min(100, Math.round((soloTotal / cap) * 100));
  const splitBarPct = split ? Math.min(100, Math.round((split.perPerson / cap) * 100)) : 0;

  return (
    <BottomSheet
      open={Boolean(dish)}
      onClose={() => openDishSheet(userId, null)}
      title={dish?.restaurant}
      heightClass="max-h-[88%]"
    >
      {dish && split && (
        <div className="pb-2 space-y-4">
          {/* Full-bleed studio food photo hero */}
          <div className="relative h-[196px] w-full rounded-[22px] overflow-hidden shadow-warm">
            {dish.image ? (
              <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-6xl"
                style={{
                  background: `radial-gradient(circle at 30% 25%, ${dish.plateGradient[0]}, ${dish.plateGradient[1]})`,
                }}
              >
                {dish.emoji}
              </div>
            )}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(18,12,8,0.88) 0%, rgba(18,12,8,0.22) 55%, rgba(18,12,8,0.08) 100%)',
              }}
            />

            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-white/95 backdrop-blur-md text-[#1B1612] px-2.5 py-1 text-[11px] font-semibold shadow-sm">
                <VegDot veg={dish.veg} />
                {dish.state}
              </span>
              {dish.serves === 2 && (
                <span className="inline-flex items-center gap-1 rounded-pill bg-accent text-white px-2.5 py-1 text-[11px] font-semibold">
                  <Users className="w-3 h-3" strokeWidth={2} />
                  Serves 2
                </span>
              )}
            </div>

            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
              <div>
                <h3 className="font-display text-[24px] font-semibold leading-tight drop-shadow-sm">
                  {dish.name}
                </h3>
                <p className="text-[11.5px] text-white/90 flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-3 h-3" strokeWidth={2} />
                  {dish.prepMins} min · {dish.restaurant}
                </p>
              </div>
              <span className="font-display text-[22px] font-semibold tabular-nums">
                ₹{dish.price}
              </span>
            </div>
          </div>

          <p className="text-[13px] text-muted leading-relaxed">{dish.description}</p>

          {dish.serves === 2 && (
            <div className="inline-flex items-center gap-1.5 rounded-pill bg-[var(--ok-soft)] text-ok px-3 py-1 text-[11.5px] font-semibold">
              <PackageCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>1 shared box (₹0) or 2 sealed boxes (+₹5 each)</span>
            </div>
          )}

          {/* Why this? */}
          {rankedInfo && (
            <div className="rounded-2xl bg-surface-2 px-3.5 py-3 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                  Why this pick
                </p>
                <p className="text-[12.5px] font-medium text-ink mt-0.5">{rankedInfo.whyThis}</p>
              </div>
            </div>
          )}

          {/* Pocket Impact Bar */}
          <div className="rounded-[22px] bg-surface-2 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-ink flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-accent" strokeWidth={1.75} />
                Pocket impact
              </span>
              <AffordabilityPill status={affordability} />
            </div>

            <div className="space-y-2.5 text-[11.5px]">
              <div>
                <div className="flex justify-between text-muted mb-1">
                  <span>Safe to spend today</span>
                  <span className="font-semibold text-ink tabular-nums">₹{pocket.safeToday}</span>
                </div>
                <div className="h-2 rounded-full bg-surface overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(8, safeBarPct)}%` }}
                    transition={{ type: 'spring', stiffness: 160, damping: 24 }}
                    className="h-full rounded-full bg-ok"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-muted mb-1">
                  <span>Order solo (₹{dish.price} + ₹{DEFAULT_DELIVERY_FEE} del)</span>
                  <span className="font-semibold text-bad tabular-nums">₹{soloTotal}</span>
                </div>
                <div className="h-2 rounded-full bg-surface overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${soloBarPct}%` }}
                    transition={{ type: 'spring', stiffness: 160, damping: 24, delay: 0.05 }}
                    className="h-full rounded-full bg-bad"
                  />
                </div>
              </div>

              {dish.serves === 2 && (
                <div>
                  <div className="flex justify-between text-muted mb-1">
                    <span>
                      Half-Plate (₹{split.dishHalf} dish + ₹{split.deliveryHalf} del)
                    </span>
                    <span className="font-semibold text-accent-deep tabular-nums">
                      ₹{split.perPerson} each
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${splitBarPct}%` }}
                      transition={{ type: 'spring', stiffness: 160, damping: 24, delay: 0.1 }}
                      className="h-full rounded-full bg-accent"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5 pt-1">
            {dish.serves === 2 ? (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => openHalfPlateSetup(userId, dish.id)}
                >
                  <Users className="w-4 h-4" strokeWidth={2} />
                  Half-Plate · ₹{split.perPerson} each
                </Button>
                <p className="text-center text-[12px] font-semibold text-ok">
                  You save ₹{split.savedEach} vs. ordering alone
                </p>
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  onClick={() => placeSoloOrder(userId, dish.id)}
                >
                  Order solo · ₹{soloTotal}
                </Button>
                {soloTotal > pocket.remaining && (
                  <p className="text-center text-[11px] font-medium text-bad">
                    Ordering solo exceeds your ₹{pocket.remaining.toLocaleString('en-IN')} remaining
                    monthly pocket by ₹{(soloTotal - pocket.remaining).toLocaleString('en-IN')}.
                  </p>
                )}
              </>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => placeSoloOrder(userId, dish.id)}
                >
                  Order solo · ₹{soloTotal}
                </Button>
                <p className="text-center text-[11.5px] text-muted">
                  Single-serving dish. Look for &ldquo;Serves 2&rdquo; dishes to split with Half-Plate.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
