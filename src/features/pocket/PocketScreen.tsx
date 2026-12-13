import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Sparkles, Flame, Users, Calendar } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { computePocketMetrics } from '../../lib/budget';
import { PocketRing } from '../../components/PocketRing';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { BottomSheet } from '../../components/BottomSheet';
import { Button } from '../../components/Button';

interface PocketScreenProps {
  userId: string;
}

export function PocketScreen({ userId }: PocketScreenProps) {
  const user = useAppStore((s) => s.users[userId]);
  const monthEndForced = useAppStore((s) => s.monthEndForced);
  const setMonthEndForced = useAppStore((s) => s.setMonthEndForced);
  const updateBudget = useAppStore((s) => s.updateBudget);

  const [editOpen, setEditOpen] = useState(false);
  const [draftBudget, setDraftBudget] = useState(user.monthlyBudget);

  const pocket = useMemo(() => computePocketMetrics(user), [user]);
  const monthEndMode = monthEndForced !== null ? monthEndForced : pocket.isMonthEndAuto;

  const expectedSpentPct = Math.round(
    ((pocket.daysInMonth - pocket.daysLeft) / pocket.daysInMonth) * 100
  );
  const paceDiff = pocket.spentPct - expectedSpentPct;

  return (
    <div className="flex-1 overflow-y-auto px-5 pt-5 pb-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium tracking-wide text-muted">Pocket Meter</p>
          <h1 className="font-display text-[25px] font-semibold text-ink leading-tight">
            {user.name}&apos;s pocket
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraftBudget(user.monthlyBudget);
            setEditOpen(true);
          }}
          className="min-h-[40px] rounded-pill bg-surface card-tactile px-4 text-[12.5px] font-semibold text-ink flex items-center gap-1.5 hover:bg-surface-2 transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
          Edit cap
        </button>
      </div>

      {/* Flagship Deep Espresso Wallet Card with Glowing Watch-Dial Ring */}
      <div className="rounded-[28px] espresso-card p-6 flex flex-col items-center">
        <PocketRing
          spentPct={pocket.spentPct}
          safeToday={pocket.safeToday}
          paceStatus={pocket.paceStatus}
          size={194}
          strokeWidth={13}
          onDark
        />

        <div className="w-full grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-white/10 text-center">
          <div>
            <p className="text-[10.5px] uppercase tracking-wider text-[#B8A796]">Budget</p>
            <p className="font-display font-semibold tabular-nums text-[17px] text-[#FFF9F2] mt-0.5">
              ₹{pocket.monthlyBudget.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-[10.5px] uppercase tracking-wider text-[#B8A796]">Spent</p>
            <p className="font-display font-semibold tabular-nums text-[17px] text-[#FFF9F2] mt-0.5">
              ₹{pocket.spentThisMonth.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-[10.5px] uppercase tracking-wider text-[#B8A796]">
              {pocket.overBudgetBy > 0 ? 'Over cap' : 'Left'}
            </p>
            <p
              className={`font-display font-semibold tabular-nums text-[17px] mt-0.5 ${
                pocket.overBudgetBy > 0 ? 'text-[#FF8585]' : 'text-[#FFB36B]'
              }`}
            >
              {pocket.overBudgetBy > 0
                ? `+₹${pocket.overBudgetBy.toLocaleString('en-IN')}`
                : `₹${pocket.remaining.toLocaleString('en-IN')}`}
            </p>
          </div>
        </div>
      </div>

      {/* Half-Plate Savings Highlight */}
      <div className="shimmer-surface rounded-[22px] bg-[var(--ok-soft)] p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-ok flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
            Half-Plate savings
          </p>
          <p className="text-[13.5px] text-ink mt-1">
            Saved{' '}
            <AnimatedNumber
              value={pocket.totalSavedThisMonth}
              prefix="₹"
              className="font-display font-bold text-[22px] text-ok tabular-nums"
            />{' '}
            this month
          </p>
        </div>
        <div className="rounded-2xl bg-surface/90 px-3.5 py-2 text-center shrink-0 shadow-warm-sm">
          <p className="font-display font-bold text-[19px] text-ok leading-none tabular-nums">
            {user.halfPlateStreak}
          </p>
          <p className="text-[10px] text-muted font-medium mt-0.5">splits</p>
        </div>
      </div>

      {/* Calm Pace & Month-end Card */}
      <div className="rounded-[22px] bg-surface card-tactile p-4 space-y-3.5">
        <div>
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="font-semibold text-ink flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-accent" strokeWidth={1.75} />
              {pocket.daysLeft} days left
            </span>
            <span
              className={
                paceDiff > 8
                  ? 'font-semibold text-bad'
                  : paceDiff > 0
                  ? 'font-semibold text-warn'
                  : 'font-semibold text-ok'
              }
            >
              {paceDiff > 8
                ? `${paceDiff}% ahead of pace`
                : paceDiff > 0
                ? 'Slightly ahead'
                : 'Right on pace'}
            </span>
          </div>

          <div className="relative h-2 rounded-full bg-surface-2 overflow-hidden mt-2.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pocket.spentPct}%` }}
              transition={{ type: 'spring', stiffness: 140, damping: 24 }}
              className="h-full rounded-full"
              style={{
                backgroundColor:
                  pocket.paceStatus === 'tight'
                    ? 'var(--bad)'
                    : pocket.paceStatus === 'caution'
                    ? 'var(--warn-badge)'
                    : 'var(--ok)',
              }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-ink/50"
              style={{ left: `${Math.min(98, expectedSpentPct)}%` }}
            />
          </div>
          <p className="text-[11px] text-muted mt-1.5">
            ₹{pocket.remaining} remaining ÷ {pocket.daysLeft} days ={' '}
            <strong className="text-ink">₹{pocket.safeToday}/day</strong> safe spend
          </p>
        </div>

        <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-ink flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-accent shrink-0" strokeWidth={1.75} />
              Month-end mode
            </p>
            <p className="text-[11.5px] text-muted mt-0.5">
              {monthEndMode
                ? 'Prioritising pocket-friendly & Half-Plate picks'
                : 'Turns on automatically in the final 7 days'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={monthEndMode}
            aria-label="Toggle month-end mode"
            onClick={() => setMonthEndForced(!monthEndMode)}
            className={`relative shrink-0 w-12 h-7 rounded-full transition-colors ${
              monthEndMode ? 'bg-accent' : 'bg-surface-2'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                monthEndMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Clean Spending History */}
      <section aria-label="Recent orders" className="pt-1">
        <div className="flex items-baseline justify-between mb-2.5 gap-2">
          <h2 className="font-display text-[18px] font-semibold text-ink">Recent orders</h2>
          <span className="text-[11px] text-muted tabular-nums text-right">
            Last {Math.min(10, user.history.length)} shown · ₹
            {pocket.spentThisMonth.toLocaleString('en-IN')} mo. total
          </span>
        </div>

        {user.history.length === 0 ? (
          <div className="rounded-[22px] bg-surface card-tactile p-5 text-center text-[13px] text-muted">
            No orders logged yet this month.
          </div>
        ) : (
          <div className="rounded-[22px] bg-surface card-tactile divide-y divide-line overflow-hidden">
            {user.history.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="px-4 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[13.5px] font-semibold text-ink truncate">
                      {item.dishName}
                    </p>
                    {item.isHalfPlate && (
                      <span className="inline-flex items-center gap-0.5 rounded-pill bg-accent-soft text-accent-deep px-2 py-0.5 text-[10px] font-semibold shrink-0">
                        <Users className="w-2.5 h-2.5" strokeWidth={2} />
                        split
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] text-muted truncate mt-0.5">
                    {item.dateLabel}
                    {item.buddyName ? ` · with ${item.buddyName}` : ''} · {item.restaurant}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-display font-semibold tabular-nums text-[15.5px] text-ink">
                    ₹{item.amountPaid}
                  </p>
                  {item.savedAmount > 0 && (
                    <p className="text-[10.5px] font-semibold text-ok tabular-nums">
                      saved ₹{item.savedAmount}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Budget Bottom Sheet */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Adjust monthly food budget"
      >
        <div className="py-2">
          <div className="text-center">
            <span className="text-[12px] text-muted">Monthly budget</span>
            <p className="font-display text-[42px] font-semibold tabular-nums text-ink leading-tight">
              ₹{draftBudget.toLocaleString('en-IN')}
            </p>
            <p className="text-[12.5px] text-muted mt-1">
              New safe spend today:{' '}
              <strong className="text-accent-deep tabular-nums">
                ₹{Math.max(0, Math.floor((draftBudget - user.spentThisMonth) / pocket.daysLeft))}
              </strong>
              /day
            </p>
          </div>

          <div className="mt-6">
            <input
              type="range"
              min={1500}
              max={8000}
              step={100}
              value={draftBudget}
              onChange={(e) => setDraftBudget(Number(e.target.value))}
              aria-label="Monthly budget slider"
              className="w-full warm-slider"
            />
            <div className="flex justify-between text-[11px] text-muted mt-1.5 tabular-nums">
              <span>₹1,500</span>
              <span>₹4,500</span>
              <span>₹8,000</span>
            </div>
          </div>

          <p className="mt-4 text-[11.5px] text-muted bg-surface-2 rounded-2xl p-3">
            Privacy promise: if a parent tops up your Pocket later, they only see the monthly
            budget cap — never your individual dishes or restaurants.
          </p>

          <div className="mt-5 flex gap-2.5">
            <Button variant="secondary" fullWidth onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                updateBudget(userId, draftBudget);
                setEditOpen(false);
              }}
            >
              Save budget
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
