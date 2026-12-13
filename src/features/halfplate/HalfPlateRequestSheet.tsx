import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, MapPin, Clock, Users, PackageCheck, Lock, Leaf } from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../store/useAppStore';
import { DISHES, DEFAULT_DELIVERY_FEE, DUAL_BOX_PACKAGING_FEE } from '../../data/dishes';
import { calculateSplit } from '../../lib/budget';
import { getNextMatchWindowLabel } from '../../lib/matchEngine';
import type { DropPoint, MatchScope } from '../../types';
import { BottomSheet } from '../../components/BottomSheet';
import { DishPlate } from '../../components/DishPlate';
import { Button } from '../../components/Button';

interface HalfPlateRequestSheetProps {
  userId: string;
}

const SCOPES: Array<{ id: MatchScope; label: string }> = [
  { id: 'BLOCK', label: 'My hostel block' },
  { id: 'YEAR', label: 'My year' },
  { id: 'BRANCH', label: 'My branch' },
  { id: 'FRIENDS', label: 'Friends first' },
  { id: 'COLLEGE', label: 'Whole college' },
];

const DROP_POINTS: DropPoint[] = ['Hostel Gate', 'Common Room', 'Library Lobby'];

export function HalfPlateRequestSheet({ userId }: HalfPlateRequestSheetProps) {
  const user = useAppStore((s) => s.users[userId]);
  const dishId = useAppStore((s) => s.phoneUi[userId].halfPlateSetupDishId);
  const openHalfPlateSetup = useAppStore((s) => s.openHalfPlateSetup);
  const createHalfPlateRequest = useAppStore((s) => s.createHalfPlateRequest);

  const [scope, setScope] = useState<MatchScope>(user.defaultScope || 'COLLEGE');
  const [vegOnly, setVegOnly] = useState<boolean>(user.vegOnly);
  const [dropPoint, setDropPoint] = useState<DropPoint>('Hostel Gate');
  const [dualBoxPackaging, setDualBoxPackaging] = useState<boolean>(false);

  useEffect(() => {
    if (dishId) {
      setScope(user.defaultScope || 'COLLEGE');
      setVegOnly(user.vegOnly);
      setDropPoint('Hostel Gate');
      setDualBoxPackaging(false); // default ₹0 extra (1 standard shared pack); student opts into +₹5 dual boxes
    }
  }, [dishId, user.defaultScope, user.vegOnly]);

  const dish = useMemo(() => DISHES.find((d) => d.id === dishId) ?? null, [dishId]);
  const split = useMemo(
    () => (dish ? calculateSplit(dish.price, DEFAULT_DELIVERY_FEE, dualBoxPackaging) : null),
    [dish, dualBoxPackaging]
  );
  const windowLabel = useMemo(() => getNextMatchWindowLabel(), []);
  const perPersonPkg = Math.ceil(DUAL_BOX_PACKAGING_FEE / 2);

  const handleConfirm = () => {
    if (!dish) return;
    createHalfPlateRequest({
      userId,
      dishId: dish.id,
      scope,
      vegOnly: dish.veg ? vegOnly : false,
      dropPoint,
      dualBoxPackaging,
    });
  };

  return (
    <BottomSheet
      open={Boolean(dish)}
      onClose={() => openHalfPlateSetup(userId, null)}
      title="Half-Plate · Split with campus"
      heightClass="max-h-[88%]"
    >
      {dish && split && (
        <div className="space-y-4 pb-2">
          {/* Dish summary strip */}
          <div className="rounded-2xl bg-surface-2 border border-line/70 p-3 flex items-center gap-3">
            <DishPlate dishId={dish.id} emoji={dish.emoji} gradient={dish.plateGradient} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold text-[16px] text-ink truncate">
                {dish.name}
              </p>
              <p className="text-[11.5px] text-muted truncate tabular-nums">
                ₹{split.dishHalf} dish + ₹{split.deliveryHalf} del
                {split.packagingHalf > 0 ? ` + ₹${split.packagingHalf} boxes` : ''} ={' '}
                <strong className="text-accent-deep">₹{split.perPerson} each</strong>
              </p>
            </div>
            <span className="rounded-pill bg-[var(--ok-soft)] text-ok px-2.5 py-1 text-[11px] font-bold shrink-0 tabular-nums">
              Save ₹{split.savedEach}
            </span>
          </div>

          {/* 1. Scope selector */}
          <div>
            <label className="text-[12px] font-semibold uppercase tracking-wider text-muted block mb-2">
              Who can split with you?
            </label>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Match scope">
              {SCOPES.map((item) => {
                const active = scope === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setScope(item.id)}
                    className={clsx(
                      'min-h-[38px] rounded-pill px-3 py-1.5 text-[12px] font-semibold border transition-all',
                      active
                        ? 'bg-accent text-white border-accent shadow-warm-sm'
                        : 'bg-surface text-ink border-line hover:bg-surface-2'
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-[11.5px] text-ok">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.9} />
              <span>
                Only verified students from your own college. You choose how close to keep it.
              </span>
            </p>
          </div>

          {/* 2. Drop-point picker */}
          <div>
            <label className="text-[12px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1 mb-2">
              <MapPin className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
              Meet at (public drop points only)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DROP_POINTS.map((dp) => {
                const active = dropPoint === dp;
                return (
                  <button
                    key={dp}
                    type="button"
                    onClick={() => setDropPoint(dp)}
                    className={clsx(
                      'min-h-[44px] rounded-btn px-2 py-2 text-[12px] font-semibold border text-center transition-all',
                      active
                        ? 'bg-accent-soft text-accent-deep border-accent'
                        : 'bg-surface text-ink border-line hover:bg-surface-2'
                    )}
                  >
                    {dp}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Opt-in Dual-Box Restaurant Packaging Checkbox */}
          <label
            htmlFor={`dual-box-${userId}`}
            className={clsx(
              'block rounded-2xl border p-3.5 cursor-pointer transition-all select-none',
              dualBoxPackaging
                ? 'bg-accent-soft/55 border-accent/55 shadow-warm-sm'
                : 'bg-surface border-line hover:bg-surface-2/60'
            )}
          >
            <div className="flex items-start gap-3">
              <input
                id={`dual-box-${userId}`}
                type="checkbox"
                checked={dualBoxPackaging}
                onChange={(e) => setDualBoxPackaging(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-[#FC8019] cursor-pointer shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-ink flex items-center gap-1.5">
                    <PackageCheck className="w-4 h-4 text-accent shrink-0" strokeWidth={2} />
                    Pack in 2 sealed half-boxes
                  </span>
                  <span className="rounded-pill bg-surface-2 border border-line px-2 py-0.5 text-[11px] font-bold text-accent-deep shrink-0 tabular-nums">
                    +₹{perPersonPkg} each
                  </span>
                </div>

                <p className="text-[11.5px] text-muted mt-1 leading-snug">
                  {dualBoxPackaging ? (
                    <>
                      <strong className="text-ink">2 sealed containers</strong> (₹
                      {DUAL_BOX_PACKAGING_FEE} total goes to restaurant for extra boxes)
                      {dish.splitPackaging ? ` · ${dish.splitPackaging}` : ''}.
                    </>
                  ) : (
                    <>
                      Leave unchecked for <strong className="text-ok">1 standard box (₹0 extra)</strong>{' '}
                      — great with hostel friends &amp; less plastic waste.
                    </>
                  )}
                </p>

                <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                  {dish.dualPackRecommended && !dualBoxPackaging && (
                    <span className="inline-flex items-center rounded-pill bg-[var(--warn-soft)] text-warn px-2 py-0.5 text-[10px] font-semibold">
                      Recommended for gravy/curry dishes
                    </span>
                  )}
                  {!dualBoxPackaging && (
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-ok font-medium">
                      <Leaf className="w-3 h-3" strokeWidth={2} />
                      Eco default · ₹0 packaging add-on
                    </span>
                  )}
                </div>
              </div>
            </div>
          </label>

          {/* Veg-only preference */}
          {dish.veg && (
            <div className="rounded-2xl bg-surface border border-line px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold text-ink">Veg-only match</p>
                <p className="text-[11px] text-muted">
                  Only pair on vegetarian orders
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={vegOnly}
                aria-label="Veg-only preference"
                onClick={() => setVegOnly(!vegOnly)}
                className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${
                  vegOnly ? 'bg-ok' : 'bg-line'
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                    vegOnly ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Match window & Pre-Auth Anti-Flake Note */}
          <div className="rounded-2xl bg-surface-2 border border-line/70 px-3.5 py-2.5 space-y-1.5 text-[11.5px]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-ink font-medium">
                <Clock className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                Next round: <strong>{windowLabel}</strong>
              </span>
              <span className="text-muted font-semibold tabular-nums">10:00 window</span>
            </div>
            <p className="flex items-center gap-1.5 text-muted">
              <Lock className="w-3.5 h-3.5 text-ok shrink-0" strokeWidth={2} />
              <span>Pre-auth UPI hold · Kitchen gets KOT only after both buddies lock.</span>
            </p>
          </div>

          {/* CTA */}
          <div className="pt-1">
            <Button variant="primary" size="lg" fullWidth onClick={handleConfirm}>
              <Users className="w-4 h-4" strokeWidth={2} />
              I&apos;ll take half · ₹{split.perPerson}
            </Button>
            <p className="text-center text-[11px] text-muted mt-2">
              Opt-in only · Auto-released if no classmate joins within 10 minutes.
            </p>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
