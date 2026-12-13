import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users, Sparkles, Clock, Wallet, PackageCheck } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { DISHES, DEFAULT_DELIVERY_FEE } from '../../data/dishes';
import { calculateSplit, computePocketMetrics, getAffordability } from '../../lib/budget';
import { rankDishes } from '../../lib/ranking';
import { BottomSheet } from '../../components/BottomSheet';
import { DishPlate } from '../../components/DishPlate';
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

  // Bar percentages relative to remaining monthly pocket (so visual impact is crystal clear)
  const cap = Math.max(pocket.remaining, soloTotal, 1);
  const safeBarPct = Math.min(100, Math.round((pocket.safeToday / cap) * 100));
  const soloBarPct = Math.min(100, Math.round((soloTotal / cap) * 100));
  const splitBarPct = split ? Math.min(100, Math.round((split.perPerson / cap) * 100)) : 0;

  return (
    <BottomSheet
      open={Boolean(dish)}
      onClose={() => openDishSheet(userId, null)}
      title={dish?.restaurant}
      heightClass="max-h-[86%]"
    >
      {dish && split && (
        <div className="pb-2">
          {/* Plate Hero */}
          <div className="flex flex-col items-center text-center pt-2">
            <DishPlate
              dishId={dish.id}
              emoji={dish.emoji}
              gradient={dish.plateGradient}
              size="xl"
              steaming
            />

            <div className="flex items-center gap-2 mt-3.5">
              <VegDot veg={dish.veg} />
              <span className="rounded-pill bg-[var(--plum-soft)] text-plum px-2.5 py-0.5 text-[11px] font-semibold">
                {dish.state}
              </span>
              {dish.serves === 2 && (
                <span className="inline-flex items-center gap-1 rounded-pill bg-accent-soft text-accent-deep px-2.5 py-0.5 text-[11px] font-semibold">
                  <Users className="w-3 h-3" strokeWidth={2} />
                  Serves 2
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                <Clock className="w-3 h-3" strokeWidth={1.75} />
                {dish.prepMins} min
              </span>
            </div>

            <h3 className="font-display text-[26px] font-semibold text-ink leading-tight mt-2">
              {dish.name}
            </h3>
            <p className="text-[13px] text-muted leading-relaxed mt-1.5 max-w-[320px]">
              {dish.description}
            </p>

            {dish.serves === 2 && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-pill bg-[var(--ok-soft)] border border-ok/25 text-ok px-3 py-1 text-[11px] font-semibold">
                <PackageCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>
                  1 shared box (₹0) or 2 sealed boxes (+₹5 each)
                </span>
              </div>
            )}
          </div>

          {/* Why this? */}
          {rankedInfo && (
            <div className="mt-4 rounded-2xl bg-surface-2 border border-line/70 px-3.5 py-2.5 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Why this?
                </p>
                <p className="text-[12.5px] font-medium text-ink mt-0.5">{rankedInfo.whyThis}</p>
              </div>
            </div>
          )}

          {/* Pocket Impact Bar */}
          <div className="mt-4 rounded-2xl bg-surface border border-line p-3.5 shadow-warm-sm">
            <div className="flex items-center justify-between gap-2 mb-2.5">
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
                <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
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
                  <span>Order solo (₹{dish.price} + ₹{DEFAULT_DELIVERY_FEE} delivery)</span>
                  <span className="font-semibold text-bad tabular-nums">₹{soloTotal}</span>
                </div>
                <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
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
                      Half-Plate split (₹{split.dishHalf} dish + ₹{split.deliveryHalf} delivery)
                    </span>
                    <span className="font-semibold text-accent-deep tabular-nums">
                      ₹{split.perPerson} each
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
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

            <p className="text-[11px] text-muted mt-2.5 pt-2 border-t border-line/60 tabular-nums">
              Monthly remaining: ₹{pocket.remaining.toLocaleString('en-IN')} ·{' '}
              {dish.serves === 2
                ? `After Half-Plate you keep ₹${Math.max(0, pocket.remaining - split.perPerson)} for ${pocket.daysLeft - 1} days.`
                : `After solo order you keep ₹${Math.max(0, pocket.remaining - soloTotal)}.`}
            </p>
          </div>

          {/* Primary Actions */}
          <div className="mt-4 space-y-2.5">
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
                  You save ₹{split.savedEach} vs. ordering alone (₹{split.dishHalf} dish + ₹
                  {split.deliveryHalf} delivery)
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
                  Single-serving dish. Look for the &ldquo;Serves 2&rdquo; badge to split with Half-Plate.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
