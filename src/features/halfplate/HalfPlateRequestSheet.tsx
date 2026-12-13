import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, MapPin, Clock, Users, PackageCheck, Lock } from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../store/useAppStore';
import { DISHES, DEFAULT_DELIVERY_FEE } from '../../data/dishes';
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

  useEffect(() => {
    if (dishId) {
      setScope(user.defaultScope || 'COLLEGE');
      setVegOnly(user.vegOnly);
      setDropPoint('Hostel Gate');
    }
  }, [dishId, user.defaultScope, user.vegOnly]);

  const dish = useMemo(() => DISHES.find((d) => d.id === dishId) ?? null, [dishId]);
  const split = useMemo(
    () => (dish ? calculateSplit(dish.price, DEFAULT_DELIVERY_FEE) : null),
    [dish]
  );
  const windowLabel = useMemo(() => getNextMatchWindowLabel(), []);

  const handleConfirm = () => {
    if (!dish) return;
    createHalfPlateRequest({
      userId,
      dishId: dish.id,
      scope,
      vegOnly: dish.veg ? vegOnly : false,
      dropPoint,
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
              <p className="text-[11.5px] text-muted truncate">
                ₹{split.dishHalf} dish + ₹{split.deliveryHalf} delivery ={' '}
                <strong className="text-accent-deep">₹{split.perPerson} each</strong>
              </p>
            </div>
            <span className="rounded-pill bg-[var(--ok-soft)] text-ok px-2.5 py-1 text-[11px] font-bold shrink-0">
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

          {/* Veg-only preference */}
          {dish.veg && (
            <div className="rounded-2xl bg-surface border border-line px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold text-ink">Veg-only match</p>
                <p className="text-[11px] text-muted">
                  Only pair on vegetarian orders &amp; sealed packaging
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

          {/* 3. Match window */}
          <div className="rounded-2xl bg-surface-2 border border-line/70 px-3.5 py-2.5 flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-1.5 text-ink font-medium">
              <Clock className="w-4 h-4 text-accent" strokeWidth={1.75} />
              Next round: <strong>{windowLabel}</strong>
            </span>
            <span className="text-muted font-semibold tabular-nums">10:00 window</span>
          </div>

          {/* Hygiene & Pre-Auth Anti-Flake Guarantee */}
          <div className="rounded-2xl bg-[var(--ok-soft)]/70 border border-ok/25 px-3.5 py-2.5 space-y-1.5 text-[11.5px]">
            {dish.splitPackaging && (
              <p className="flex items-center gap-1.5 text-ink font-medium">
                <PackageCheck className="w-3.5 h-3.5 text-ok shrink-0" strokeWidth={2} />
                <span>
                  <strong>Sealed dual-pack:</strong> {dish.splitPackaging} (no messy sharing)
                </span>
              </p>
            )}
            <p className="flex items-center gap-1.5 text-muted">
              <Lock className="w-3.5 h-3.5 text-ok shrink-0" strokeWidth={2} />
              <span>
                Pre-authorized UPI hold · Kitchen gets KOT only after both buddies confirm.
              </span>
            </p>
          </div>

          {/* 4. CTA */}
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
