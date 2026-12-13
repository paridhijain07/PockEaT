import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Sun,
  Moon,
  Search,
  X,
  ChevronRight,
  Sparkles,
  Users,
  Flame,
} from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../store/useAppStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { DISHES } from '../../data/dishes';
import { MOOD_CHIPS, MOOD_TAG_LABELS } from '../../data/moods';
import { calculateSplit, computePocketMetrics } from '../../lib/budget';
import { rankDishes } from '../../lib/ranking';
import { parseMoodInput } from '../../lib/moodParser';
import { satisfiesScope } from '../../lib/matchEngine';
import { Avatar } from '../../components/Avatar';
import { PocketRing } from '../../components/PocketRing';
import { DishPlate } from '../../components/DishPlate';
import { AffordabilityPill } from '../../components/Badge';
import { DishCard } from './DishCard';

interface HomeScreenProps {
  userId: string;
}

export function HomeScreen({ userId }: HomeScreenProps) {
  const user = useAppStore((s) => s.users[userId]);
  const ui = useAppStore((s) => s.phoneUi[userId]);
  const users = useAppStore((s) => s.users);
  const requests = useAppStore((s) => s.requests);
  const monthEndForced = useAppStore((s) => s.monthEndForced);

  const setTab = useAppStore((s) => s.setTab);
  const toggleMoodChip = useAppStore((s) => s.toggleMoodChip);
  const setMoodsAndFilter = useAppStore((s) => s.setMoodsAndFilter);
  const removeMoodTag = useAppStore((s) => s.removeMoodTag);
  const clearMoodFilters = useAppStore((s) => s.clearMoodFilters);
  const openDishSheet = useAppStore((s) => s.openDishSheet);
  const openHalfPlateSetup = useAppStore((s) => s.openHalfPlateSetup);
  const createHalfPlateRequest = useAppStore((s) => s.createHalfPlateRequest);

  const theme = useSettingsStore((s) => s.theme);
  const toggleTheme = useSettingsStore((s) => s.toggleTheme);

  const [moodText, setMoodText] = useState(ui.freeTextQuery);
  const [parsing, setParsing] = useState(false);

  const pocket = useMemo(() => computePocketMetrics(user), [user]);
  const monthEndMode = monthEndForced !== null ? monthEndForced : pocket.isMonthEndAuto;

  const rankedDishes = useMemo(
    () =>
      rankDishes(DISHES, {
        activeMoods: ui.activeMoods,
        user,
        safeToday: pocket.safeToday,
        monthEndMode,
        maxPriceFilter: ui.maxPriceFilter,
      }),
    [ui.activeMoods, user, pocket.safeToday, monthEndMode, ui.maxPriceFilter]
  );

  // Regional dishes for the Roots rail (user's home state first, padded with comfort regional picks)
  const rootsRail = useMemo(() => {
    const fromHome = rankedDishes.filter((r) => r.dish.state === user.homeState);
    const others = rankedDishes.filter(
      (r) => r.dish.state !== user.homeState && r.dish.moods.includes('homesick')
    );
    return [...fromHome, ...others].slice(0, 5);
  }, [rankedDishes, user.homeState]);

  // Any open Half-Plate request from a verified classmate that satisfies scope & veg rules
  const liveClassmateRequests = useMemo(() => {
    const now = Date.now();
    return requests.filter((r) => {
      if (r.status !== 'OPEN' || r.userId === userId || r.expiresAt <= now) return false;
      const requester = users[r.userId];
      const dish = DISHES.find((d) => d.id === r.dishId);
      if (!requester || !dish) return false;
      if (!satisfiesScope(r.scope, requester, user)) return false;
      if (r.vegOnly && !dish.veg) return false;
      return true;
    });
  }, [requests, userId, users, user]);

  const handleMoodSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!moodText.trim()) return;
    setParsing(true);
    try {
      const parsed = await parseMoodInput(moodText);
      if (parsed.moods.length > 0 || parsed.maxPrice) {
        setMoodsAndFilter(userId, parsed.moods, parsed.maxPrice, moodText);
      } else {
        setMoodsAndFilter(userId, ['comfort'], undefined, moodText);
      }
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto pb-5">
      {/* Header */}
      <header className="px-5 pt-4 pb-2 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1">
            <span>{user.collegeName}</span>
          </p>
          <h1 className="font-display text-[23px] font-semibold text-ink leading-tight truncate mt-0.5">
            Hey {user.name}, <span className="text-accent italic">kya mood hai?</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="w-10 h-10 rounded-full bg-surface border border-line flex items-center justify-center text-ink hover:bg-surface-2 transition-colors"
          >
            {theme === 'light' ? (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} />
            ) : (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab(userId, 'me')}
            aria-label={`Open ${user.name}'s profile`}
            className="rounded-full"
          >
            <Avatar initials={user.initials} bg={user.avatarBg} verified={user.verified} size="sm" />
          </button>
        </div>
      </header>

      {/* Sticky Pocket Strip (warm frosted glass) */}
      <div className="sticky top-0 z-10 px-5 py-2 bg-gradient-to-b from-bg/95 via-bg/80 to-transparent">
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={() => setTab(userId, 'pocket')}
          className="w-full rounded-2xl warm-glass border card-tactile px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:border-accent/45 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <PocketRing
              spentPct={pocket.spentPct}
              safeToday={pocket.safeToday}
              paceStatus={pocket.paceStatus}
              size={42}
              strokeWidth={4.5}
              compact
            />
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[12px] font-medium text-muted">Safe today:</span>
                <span className="font-display font-semibold tabular-nums text-[19px] text-ink leading-none">
                  ₹{pocket.safeToday}
                </span>
              </div>
              <p className="text-[11px] text-muted truncate mt-0.5 tabular-nums">
                ₹{pocket.remaining.toLocaleString('en-IN')} left · {pocket.daysLeft} days to go
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-semibold text-accent-deep shrink-0">
            <span>Pocket</span>
            <ChevronRight className="w-4 h-4" strokeWidth={2} />
          </div>
        </motion.button>
      </div>

      {/* Live Half-Plate classmate request alert (crucial for Split View!) */}
      {liveClassmateRequests.length > 0 && (
        <div className="px-5 mt-2">
          {liveClassmateRequests.slice(0, 1).map((req) => {
            const requester = users[req.userId];
            const dish = DISHES.find((d) => d.id === req.dishId);
            if (!requester || !dish) return null;
            const split = calculateSplit(dish.price, undefined, req.dualBoxPackaging);
            const perPerson = split.perPerson;
            return (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="rounded-card bg-gradient-to-r from-accent/15 via-accent-soft to-surface border border-accent/40 p-3.5 shadow-warm-sm"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent-deep">
                    <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                    Live Half-Plate on campus
                  </span>
                  {requester.homeState === user.homeState && (
                    <span className="rounded-pill bg-[var(--plum-soft)] text-plum px-2 py-0.5 text-[10px] font-semibold">
                      Also from {requester.homeState}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <DishPlate
                    dishId={dish.id}
                    emoji={dish.emoji}
                    gradient={dish.plateGradient}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-ink truncate">
                      {requester.name} (Block {requester.block}) wants {dish.name}
                    </p>
                    <p className="text-[11.5px] text-muted">
                      {req.dropPoint} ·{' '}
                      {req.dualBoxPackaging ? '2 sealed boxes (+₹5)' : '1 shared box (₹0 extra)'} ·{' '}
                      <strong className="text-ok">₹{perPerson} each</strong>
                    </p>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    createHalfPlateRequest({
                      userId,
                      dishId: dish.id,
                      scope: 'COLLEGE',
                      vegOnly: dish.veg,
                      dropPoint: req.dropPoint,
                      dualBoxPackaging: req.dualBoxPackaging,
                    })
                  }
                  className="mt-2.5 w-full min-h-[42px] rounded-btn bg-gradient-to-b from-accent to-accent-deep text-white font-semibold text-[13px] shadow-glow flex items-center justify-center gap-1.5"
                >
                  <Users className="w-4 h-4" strokeWidth={2} />
                  I&apos;ll take half · ₹{perPerson}
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Month-end banner */}
      {monthEndMode && (
        <div className="px-5 mt-2">
          <div className="rounded-2xl bg-[var(--warn-soft)] border border-[var(--warn-badge)]/30 px-3.5 py-2 flex items-center gap-2 text-[12px] text-warn">
            <Flame className="w-4 h-4 shrink-0 text-accent" strokeWidth={1.75} />
            <span className="font-medium">
              <strong>Month-end mode:</strong> prioritising pocket-friendly &amp; splittable picks.
            </span>
          </div>
        </div>
      )}

      {/* Mood Chips (horizontal scroll, snap) */}
      <section className="mt-3" aria-label="Mood picks">
        <div className="px-5 flex items-center justify-between mb-2">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted">
            Mood Picks
          </h2>
          <span className="text-[11px] text-muted">Tap a vibe or type below</span>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar px-5 pb-1 snap-x snap-mandatory">
          {MOOD_CHIPS.map((chip) => {
            const isActive = chip.tags.every((t) => ui.activeMoods.includes(t));
            return (
              <motion.button
                key={chip.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => toggleMoodChip(userId, chip.tags)}
                aria-pressed={isActive}
                className={clsx(
                  'snap-start shrink-0 min-h-[40px] rounded-pill px-3.5 py-1.5 flex items-center gap-1.5 text-[13px] font-medium border transition-all select-none',
                  isActive
                    ? 'bg-accent text-white border-accent shadow-glow scale-[1.02]'
                    : 'bg-surface text-ink border-line hover:bg-surface-2'
                )}
              >
                <span aria-hidden="true">{chip.emoji}</span>
                <span>{chip.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Free-text Hinglish mood input */}
        <form onSubmit={handleMoodSubmit} className="px-5 mt-2.5">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-muted absolute left-3.5 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={moodText}
              onChange={(e) => setMoodText(e.target.value)}
              placeholder="Kuch spicy aur sasta chahiye…"
              aria-label="Describe your mood in English or Hinglish"
              className="w-full min-h-[44px] rounded-pill bg-surface border border-line pl-10 pr-20 text-[13px] text-ink placeholder:text-muted/80 focus:border-accent focus:outline-none shadow-warm-sm"
            />
            <button
              type="submit"
              disabled={parsing}
              className="absolute right-1.5 min-h-[34px] px-3 rounded-pill bg-surface-2 hover:bg-accent-soft text-accent-deep text-[12px] font-semibold transition-colors"
            >
              {parsing ? '…' : 'Pick'}
            </button>
          </div>
        </form>

        {/* Detected / active mood filter tags */}
        {(ui.activeMoods.length > 0 || ui.maxPriceFilter) && (
          <div className="px-5 mt-2 flex items-center flex-wrap gap-1.5">
            {ui.activeMoods.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => removeMoodTag(userId, tag)}
                className="inline-flex items-center gap-1 rounded-pill bg-accent-soft text-accent-deep px-2.5 py-1 text-[11.5px] font-semibold"
              >
                <Sparkles className="w-3 h-3" strokeWidth={2} />
                {MOOD_TAG_LABELS[tag]}
                <X className="w-3 h-3 ml-0.5" strokeWidth={2} />
              </button>
            ))}
            {ui.maxPriceFilter && (
              <span className="inline-flex items-center gap-1 rounded-pill bg-[var(--ok-soft)] text-ok px-2.5 py-1 text-[11.5px] font-semibold">
                Under ₹{ui.maxPriceFilter}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setMoodText('');
                clearMoodFilters(userId);
              }}
              className="text-[11px] font-medium text-muted underline ml-1"
            >
              Clear
            </button>
          </div>
        )}
      </section>

      {/* Roots rail: From home */}
      <section className="mt-5" aria-label={`From home (${user.homeState})`}>
        <div className="px-5 flex items-center justify-between mb-2">
          <div>
            <h2 className="font-display text-[17px] font-semibold text-ink leading-tight">
              From home ({user.homeState})
            </h2>
            <p className="text-[11.5px] text-muted">Ghar ki yaad? Regional campus picks</p>
          </div>
          <button
            type="button"
            onClick={() => setTab(userId, 'roots')}
            className="text-[12px] font-semibold text-accent-deep flex items-center gap-0.5"
          >
            Explore
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-1">
          {rootsRail.map((item) => (
            <motion.button
              key={item.dish.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => openDishSheet(userId, item.dish.id)}
              className="shrink-0 w-[148px] rounded-card bg-surface border border-line/80 p-3 text-left shadow-warm-sm hover:border-accent/40 transition-colors flex flex-col items-start"
            >
              <div className="w-full flex items-start justify-between">
                <DishPlate
                  dishId={item.dish.id}
                  emoji={item.dish.emoji}
                  gradient={item.dish.plateGradient}
                  size="sm"
                />
                <span className="font-display font-semibold tabular-nums text-[14px] text-ink">
                  ₹{item.dish.price}
                </span>
              </div>
              <p className="font-display font-semibold text-[14px] text-ink mt-2.5 leading-snug line-clamp-1">
                {item.dish.name}
              </p>
              <p className="text-[11px] text-muted truncate w-full">{item.dish.state}</p>
              <div className="mt-2">
                <AffordabilityPill status={item.affordability} compact />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Main Ranked Recommendations */}
      <section className="mt-5 px-5" aria-label="Recommended dishes">
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <h2 className="font-display text-[18px] font-semibold text-ink leading-tight">
              {ui.activeMoods.length > 0 ? 'Ranked for your mood' : 'Picked for your pocket'}
            </h2>
            <p className="text-[11.5px] text-muted">
              Sorted by mood, {user.homeState} roots &amp; today&apos;s safe spend
            </p>
          </div>
          <span className="text-[11px] font-semibold text-muted tabular-nums">
            {rankedDishes.length} dishes
          </span>
        </div>

        {rankedDishes.length === 0 ? (
          <div className="rounded-card bg-surface border border-line p-6 text-center">
            <p className="font-display text-[17px] font-semibold text-ink">
              Nothing fits under ₹{ui.maxPriceFilter}
            </p>
            <p className="text-[12.5px] text-muted mt-1">
              Try clearing your price limit or splitting a Serves-2 dish with Half-Plate.
            </p>
            <button
              type="button"
              onClick={() => {
                setMoodText('');
                clearMoodFilters(userId);
              }}
              className="mt-3 rounded-pill bg-accent-soft text-accent-deep px-4 py-2 text-[12.5px] font-semibold"
            >
              Show all dishes
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {rankedDishes.map((item, idx) => (
              <DishCard
                key={item.dish.id}
                item={item}
                index={idx}
                featured={idx === 0}
                onSelect={() => openDishSheet(userId, item.dish.id)}
                onQuickSplit={() => openHalfPlateSetup(userId, item.dish.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
