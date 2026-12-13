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
  ArrowRight,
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

  // Regional dishes for the Roots story gallery (prefer photo-backed home & regional picks)
  const rootsRail = useMemo(() => {
    const fromHome = rankedDishes.filter((r) => r.dish.state === user.homeState);
    const photoOthers = rankedDishes.filter(
      (r) => r.dish.state !== user.homeState && Boolean(r.dish.image)
    );
    const rest = rankedDishes.filter(
      (r) => r.dish.state !== user.homeState && !r.dish.image && r.dish.moods.includes('homesick')
    );
    return [...fromHome, ...photoOthers, ...rest].slice(0, 5);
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
    <div className="flex-1 overflow-y-auto pb-6">
      {/* Editorial Header */}
      <header className="px-5 pt-5 pb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-muted truncate">
            {user.collegeName}
          </p>
          <h1 className="font-display text-[25px] font-semibold text-ink leading-[1.15] truncate mt-0.5">
            Hey {user.name}, <span className="text-accent italic font-medium">kya mood hai?</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="w-10 h-10 rounded-full bg-surface card-tactile flex items-center justify-center text-ink hover:scale-105 transition-transform"
          >
            {theme === 'light' ? (
              <Moon className="w-[17px] h-[17px]" strokeWidth={1.75} />
            ) : (
              <Sun className="w-[17px] h-[17px]" strokeWidth={1.75} />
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

      {/* Signature Dark Warm Espresso Pocket Pass (Apple Wallet / CRED anchor) */}
      <div className="sticky top-0 z-10 px-5 py-2 bg-gradient-to-b from-bg via-bg/92 to-transparent">
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={() => setTab(userId, 'pocket')}
          className="w-full rounded-[22px] espresso-card px-4 py-3 flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <PocketRing
              spentPct={pocket.spentPct}
              safeToday={pocket.safeToday}
              paceStatus={pocket.paceStatus}
              size={44}
              strokeWidth={4.5}
              compact
              onDark
            />
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#CBBBA9]">
                  Safe today
                </span>
                {monthEndMode && (
                  <span className="rounded-pill bg-[#FC8019]/25 text-[#FFB36B] px-2 py-0.5 text-[9.5px] font-semibold">
                    Month-end
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-display font-semibold tabular-nums text-[22px] text-[#FFF9F2] leading-none">
                  ₹{pocket.safeToday}
                </span>
                <span className="text-[11.5px] text-[#B8A796] truncate tabular-nums">
                  ₹{pocket.remaining.toLocaleString('en-IN')} left · {pocket.daysLeft}d
                </span>
              </div>
            </div>
          </div>

          <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#FFF8F0] shrink-0">
            <ChevronRight className="w-4 h-4" strokeWidth={2} />
          </span>
        </motion.button>
      </div>

      {/* Live Half-Plate classmate request alert (Split View hero banner) */}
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
                className="rounded-[24px] bg-surface card-tactile ring-1 ring-accent/35 p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-accent-deep">
                    <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                    Live Campus Split
                  </span>
                  {requester.homeState === user.homeState && (
                    <span className="rounded-pill bg-[var(--plum-soft)] text-plum px-2.5 py-0.5 text-[10.5px] font-semibold">
                      Also from {requester.homeState}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <DishPlate
                    dishId={dish.id}
                    image={dish.image}
                    emoji={dish.emoji}
                    gradient={dish.plateGradient}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink truncate">
                      {requester.name} (Block {requester.block}) · {dish.name}
                    </p>
                    <p className="text-[11.5px] text-muted">
                      {req.dropPoint} ·{' '}
                      {req.dualBoxPackaging ? '2 sealed boxes (+₹5)' : '1 shared box (₹0)'} ·{' '}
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
                  className="mt-3 w-full min-h-[44px] rounded-[15px] bg-gradient-to-r from-accent to-accent-deep text-white font-semibold text-[13px] shadow-glow flex items-center justify-center gap-1.5"
                >
                  <Users className="w-4 h-4" strokeWidth={2} />
                  I&apos;ll take half · ₹{perPerson}
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Airy Mood Selector + Hinglish Search */}
      <section className="mt-4" aria-label="Mood picks">
        <div className="flex gap-2 overflow-x-auto no-scrollbar px-5 py-1 snap-x snap-mandatory">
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
                  'snap-start shrink-0 min-h-[40px] rounded-pill px-4 py-1.5 flex items-center gap-1.5 text-[13px] font-medium transition-all select-none',
                  isActive
                    ? 'bg-accent text-white shadow-glow font-semibold'
                    : 'bg-surface text-ink card-tactile hover:bg-surface-2'
                )}
              >
                <span aria-hidden="true" className="text-[14px]">
                  {chip.emoji}
                </span>
                <span>{chip.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Sleek Borderless Hinglish Mood Search */}
        <form onSubmit={handleMoodSubmit} className="px-5 mt-3">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-muted absolute left-4 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={moodText}
              onChange={(e) => setMoodText(e.target.value)}
              placeholder="Kuch spicy aur sasta chahiye…"
              aria-label="Describe your mood in English or Hinglish"
              className="w-full min-h-[46px] rounded-pill bg-surface card-tactile pl-11 pr-14 text-[13px] text-ink placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
            <button
              type="submit"
              disabled={parsing}
              aria-label="Find dishes for mood"
              className="absolute right-1.5 w-9 h-9 rounded-full bg-accent text-white flex items-center justify-center shadow-warm-sm hover:brightness-105 transition"
            >
              {parsing ? '…' : <ArrowRight className="w-4 h-4" strokeWidth={2.2} />}
            </button>
          </div>
        </form>

        {/* Active Mood Tags */}
        {(ui.activeMoods.length > 0 || ui.maxPriceFilter) && (
          <div className="px-5 mt-2.5 flex items-center flex-wrap gap-1.5">
            {ui.activeMoods.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => removeMoodTag(userId, tag)}
                className="inline-flex items-center gap-1 rounded-pill bg-accent-soft text-accent-deep px-3 py-1 text-[11.5px] font-semibold"
              >
                <Sparkles className="w-3 h-3" strokeWidth={2} />
                {MOOD_TAG_LABELS[tag]}
                <X className="w-3 h-3 ml-0.5" strokeWidth={2} />
              </button>
            ))}
            {ui.maxPriceFilter && (
              <span className="inline-flex items-center gap-1 rounded-pill bg-[var(--ok-soft)] text-ok px-3 py-1 text-[11.5px] font-semibold">
                Under ₹{ui.maxPriceFilter}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setMoodText('');
                clearMoodFilters(userId);
              }}
              className="text-[11.5px] font-medium text-muted hover:text-ink ml-1"
            >
              Reset
            </button>
          </div>
        )}
      </section>

      {/* Main Ranked Recommendations (Hero #1 Spotlight comes first for immediate visual punch!) */}
      <section className="mt-5 px-5" aria-label="Recommended dishes">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="font-display text-[20px] font-semibold text-ink leading-tight">
            {ui.activeMoods.length > 0 ? 'Picked for your mood' : 'Curated for today'}
          </h2>
          <span className="text-[11.5px] font-medium text-muted tabular-nums">
            {rankedDishes.length} dishes
          </span>
        </div>

        {rankedDishes.length === 0 ? (
          <div className="rounded-[24px] bg-surface card-tactile p-6 text-center">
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
          <div className="flex flex-col gap-3.5">
            {rankedDishes.slice(0, 1).map((item) => (
              <DishCard
                key={item.dish.id}
                item={item}
                index={0}
                featured
                onSelect={() => openDishSheet(userId, item.dish.id)}
                onQuickSplit={() => openHalfPlateSetup(userId, item.dish.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Roots Photo Story Gallery ("From home") */}
      <section className="mt-6" aria-label={`From home (${user.homeState})`}>
        <div className="px-5 flex items-baseline justify-between mb-3">
          <div>
            <h2 className="font-display text-[19px] font-semibold text-ink leading-tight">
              From home <span className="text-muted font-normal italic">({user.homeState})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setTab(userId, 'roots')}
            className="text-[12px] font-semibold text-accent-deep flex items-center gap-0.5"
          >
            All states
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-2">
          {rootsRail.map((item) => (
            <motion.button
              key={item.dish.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => openDishSheet(userId, item.dish.id)}
              className="shrink-0 w-[162px] rounded-[22px] bg-surface card-tactile text-left overflow-hidden flex flex-col group"
            >
              <div className="relative h-[106px] w-full overflow-hidden">
                {item.dish.image ? (
                  <img
                    src={item.dish.image}
                    alt={item.dish.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-4xl"
                    style={{
                      background: `radial-gradient(circle at 30% 25%, ${item.dish.plateGradient[0]}, ${item.dish.plateGradient[1]})`,
                    }}
                  >
                    {item.dish.emoji}
                  </div>
                )}
                <span className="absolute bottom-2 right-2 rounded-pill bg-white/92 backdrop-blur-sm text-[#1B1612] px-2.5 py-0.5 font-display font-semibold tabular-nums text-[12px] shadow-sm">
                  ₹{item.dish.price}
                </span>
              </div>
              <div className="p-3">
                <p className="font-display font-semibold text-[14.5px] text-ink leading-snug line-clamp-1">
                  {item.dish.name}
                </p>
                <p className="text-[11px] text-muted truncate mt-0.5">
                  {item.dish.state}
                  {item.dish.serves === 2 ? ` · Split ₹${item.split.perPerson}` : ''}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Remaining Ranked Dishes */}
      {rankedDishes.length > 1 && (
        <section className="mt-5 px-5" aria-label="More dishes">
          <h2 className="font-display text-[18px] font-semibold text-ink mb-3">
            More around campus
          </h2>
          <div className="flex flex-col gap-3">
            {rankedDishes.slice(1).map((item, idx) => (
              <DishCard
                key={item.dish.id}
                item={item}
                index={idx + 1}
                onSelect={() => openDishSheet(userId, item.dish.id)}
                onQuickSplit={() => openHalfPlateSetup(userId, item.dish.id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
