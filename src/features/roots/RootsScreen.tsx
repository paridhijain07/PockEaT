import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Megaphone, Check, Users, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../store/useAppStore';
import { ALL_STATES, DISHES } from '../../data/dishes';
import { calculateSplit, computePocketMetrics, getAffordability } from '../../lib/budget';
import { DishPlate } from '../../components/DishPlate';
import { AffordabilityPill, DataTag, VegDot } from '../../components/Badge';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { Button } from '../../components/Button';

interface RootsScreenProps {
  userId: string;
}

// Stylized coordinates on a decorative 240x240 India silhouette card
const STATE_PINS: Array<{ state: string; x: number; y: number; short: string }> = [
  { state: 'Jammu & Kashmir', x: 86, y: 28, short: 'J&K' },
  { state: 'Punjab', x: 78, y: 54, short: 'PB' },
  { state: 'Rajasthan', x: 64, y: 86, short: 'RJ' },
  { state: 'Gujarat', x: 46, y: 112, short: 'GJ' },
  { state: 'Madhya Pradesh', x: 96, y: 108, short: 'MP' },
  { state: 'Bihar', x: 146, y: 92, short: 'BR' },
  { state: 'West Bengal', x: 162, y: 112, short: 'WB' },
  { state: 'North East', x: 196, y: 86, short: 'NE' },
  { state: 'Maharashtra', x: 74, y: 142, short: 'MH' },
  { state: 'Telangana', x: 108, y: 152, short: 'TS' },
  { state: 'Goa', x: 68, y: 166, short: 'GA' },
  { state: 'Karnataka', x: 84, y: 182, short: 'KA' },
  { state: 'Andhra Pradesh', x: 118, y: 174, short: 'AP' },
  { state: 'Kerala', x: 86, y: 212, short: 'KL' },
  { state: 'Tamil Nadu', x: 106, y: 206, short: 'TN' },
];

export function RootsScreen({ userId }: RootsScreenProps) {
  const user = useAppStore((s) => s.users[userId]);
  const selectedState = useAppStore((s) => s.phoneUi[userId].selectedRootsState);
  const cuisineGaps = useAppStore((s) => s.cuisineGaps);
  const requestedGapStates = useAppStore((s) => s.requestedGapStates);

  const setRootsState = useAppStore((s) => s.setRootsState);
  const openDishSheet = useAppStore((s) => s.openDishSheet);
  const openHalfPlateSetup = useAppStore((s) => s.openHalfPlateSetup);
  const requestCuisineOnCampus = useAppStore((s) => s.requestCuisineOnCampus);

  const pocket = useMemo(() => computePocketMetrics(user), [user]);

  const orderedStates = useMemo(() => {
    const rest = ALL_STATES.filter((st) => st !== user.homeState);
    return [user.homeState, ...rest];
  }, [user.homeState]);

  const stateDishes = useMemo(
    () => DISHES.filter((d) => d.state === selectedState),
    [selectedState]
  );

  const activeGap = useMemo(
    () => cuisineGaps.find((g) => g.state === selectedState) ?? cuisineGaps[0],
    [cuisineGaps, selectedState]
  );

  const alreadyRequested = requestedGapStates.includes(selectedState);

  return (
    <div className="flex-1 overflow-y-auto pb-6">
      {/* Header */}
      <div className="px-5 pt-4 pb-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-plum">
          Roots · Ghar ka swaad
        </p>
        <h1 className="font-display text-[24px] font-semibold text-ink leading-tight">
          Taste of home on campus
        </h1>
        <p className="text-[12.5px] text-muted mt-0.5">
          Explore regional dishes and pool demand for missing home-state cuisines.
        </p>
      </div>

      {/* Horizontal State Selector */}
      <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar px-5 pb-1">
        {orderedStates.map((st) => {
          const isSelected = st === selectedState;
          const isHome = st === user.homeState;
          return (
            <motion.button
              key={st}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setRootsState(userId, st)}
              className={clsx(
                'shrink-0 min-h-[38px] rounded-pill px-3.5 py-1.5 text-[12.5px] font-semibold border transition-all flex items-center gap-1.5',
                isSelected
                  ? 'bg-plum text-white border-plum shadow-warm-sm'
                  : 'bg-surface text-ink border-line hover:bg-surface-2'
              )}
            >
              {isHome && <span aria-hidden="true">🏡</span>}
              <span>{st}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Campus Cuisine-Gap Card */}
      {activeGap && (
        <section className="px-5 mt-4" aria-label="Campus cuisine gap">
          <div className="rounded-card bg-gradient-to-br from-[var(--plum-soft)] via-surface to-surface border border-plum/25 p-4 shadow-warm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-plum flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
                Campus cuisine gap
              </span>
              <DataTag label="Simulated" />
            </div>

            <p className="font-display text-[19px] font-semibold text-ink leading-snug mt-2">
              {activeGap.label}:{' '}
              <span className="text-accent-deep tabular-nums">
                <AnimatedNumber value={activeGap.searchesThisWeek} /> searches
              </span>{' '}
              this week,{' '}
              <span className="underline decoration-bad/60">
                {activeGap.nearbyVendors} nearby{' '}
                {activeGap.nearbyVendors === 1 ? 'vendor' : 'vendors'}
              </span>
              .
            </p>

            <p className="text-[12px] text-muted mt-1.5">
              Most searched: <strong className="text-ink">{activeGap.topRequestedDish}</strong> ·
              Demand pooled:{' '}
              <strong className="text-plum tabular-nums">
                <AnimatedNumber value={activeGap.userRequests} /> students
              </strong>
            </p>

            <div className="mt-3.5 flex items-center gap-2">
              <Button
                variant={alreadyRequested ? 'secondary' : 'primary'}
                size="md"
                fullWidth
                disabled={alreadyRequested}
                onClick={() => requestCuisineOnCampus(selectedState)}
              >
                {alreadyRequested ? (
                  <>
                    <Check className="w-4 h-4 text-ok" strokeWidth={2.2} />
                    Voted! (+1 campus demand pooled)
                  </>
                ) : (
                  <>
                    <Megaphone className="w-4 h-4" strokeWidth={2} />
                    Request on campus
                  </>
                )}
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Dishes Grid for Selected State */}
      <section className="px-5 mt-5" aria-label={`${selectedState} dishes`}>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display text-[18px] font-semibold text-ink">
            {selectedState} picks
          </h2>
          <span className="text-[11.5px] text-muted tabular-nums">
            {stateDishes.length} {stateDishes.length === 1 ? 'dish' : 'dishes'} nearby
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {stateDishes.map((dish) => {
            const aff = getAffordability(dish.price, pocket.safeToday);
            const split = calculateSplit(dish.price);
            return (
              <div
                key={dish.id}
                className="rounded-card bg-surface border border-line/80 p-3.5 shadow-warm-sm"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openDishSheet(userId, dish.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openDishSheet(userId, dish.id);
                    }
                  }}
                  className="flex items-start gap-3 cursor-pointer"
                >
                  <DishPlate
                    dishId={dish.id}
                    emoji={dish.emoji}
                    gradient={dish.plateGradient}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <VegDot veg={dish.veg} />
                        {dish.serves === 2 && (
                          <span className="inline-flex items-center gap-0.5 rounded-pill bg-accent-soft text-accent-deep px-2 py-0.5 text-[10px] font-semibold">
                            <Users className="w-2.5 h-2.5" strokeWidth={2} />
                            Serves 2
                          </span>
                        )}
                      </div>
                      <span className="font-display font-semibold tabular-nums text-[16px] text-ink">
                        ₹{dish.price}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-[16px] text-ink mt-1 truncate">
                      {dish.name}
                    </h3>
                    <p className="text-[11.5px] text-muted truncate">{dish.restaurant}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <AffordabilityPill status={aff} />
                      {dish.serves === 2 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openHalfPlateSetup(userId, dish.id);
                          }}
                          className="text-[11.5px] font-semibold text-accent-deep hover:underline"
                        >
                          Split ₹{split.perPerson} →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Decorative Stylized India Home-State Map Card */}
      <section className="px-5 mt-5" aria-label="Campus home states map">
        <div className="rounded-card bg-surface border border-line p-4 shadow-warm-sm">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-display text-[16px] font-semibold text-ink flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-plum" strokeWidth={2} />
                Campus Roots Map
              </h2>
              <p className="text-[11px] text-muted">
                Tap a state pin to browse dishes from across India
              </p>
            </div>
            <DataTag label="Simulated" />
          </div>

          <div className="relative rounded-2xl bg-surface-2/80 border border-line/60 overflow-hidden flex items-center justify-center py-2">
            <svg
              viewBox="0 0 240 240"
              className="w-[220px] h-[220px]"
              role="img"
              aria-label="Decorative map of Indian states represented on campus"
            >
              {/* Stylized organic India silhouette */}
              <path
                d="M84,16 C100,14 114,26 112,42 C116,54 134,62 152,70 C172,76 196,68 212,78 C218,88 206,102 192,102 C180,104 174,118 166,126 C152,138 142,158 130,178 C118,198 106,224 96,226 C86,226 78,204 72,184 C64,162 56,144 46,128 C34,116 32,100 44,92 C54,84 58,70 68,54 C74,40 72,22 84,16 Z"
                fill="var(--surface)"
                stroke="var(--line)"
                strokeWidth="2"
              />

              {STATE_PINS.map((pin) => {
                const isSelected = pin.state === selectedState;
                const isHome = pin.state === user.homeState;
                return (
                  <g
                    key={pin.state}
                    onClick={() => setRootsState(userId, pin.state)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={pin.x}
                        cy={pin.y}
                        r={12}
                        fill="var(--accent)"
                        fillOpacity={0.22}
                      />
                    )}
                    <circle
                      cx={pin.x}
                      cy={pin.y}
                      r={isSelected ? 6 : isHome ? 5.5 : 4}
                      fill={
                        isSelected
                          ? 'var(--accent)'
                          : isHome
                          ? 'var(--plum)'
                          : 'var(--muted)'
                      }
                      stroke="var(--surface)"
                      strokeWidth="1.5"
                    />
                    {(isSelected || isHome) && (
                      <text
                        x={pin.x}
                        y={pin.y - 9}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill="var(--ink)"
                      >
                        {pin.short}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
}
