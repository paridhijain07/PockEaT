import type { Affordability, Dish, MoodTag, RankedDish, UserProfile } from '../types';
import { calculateSplit, getAffordability } from './budget';
import { MOOD_TAG_LABELS } from '../data/moods';

export interface RankingOptions {
  activeMoods: MoodTag[];
  user: Pick<UserProfile, 'homeState' | 'vegOnly'>;
  safeToday: number;
  monthEndMode: boolean;
  maxPriceFilter?: number;
  vegFilterOnly?: boolean;
}

function affordabilityNumeric(aff: Affordability): number {
  if (aff === 'fits') return 1;
  if (aff === 'stretch') return 0.5;
  return 0;
}

function buildWhyThis(params: {
  dish: Dish;
  matchedMoods: MoodTag[];
  homeStateMatch: boolean;
  affordability: Affordability;
  halfPlateAffordability: Affordability;
  perPersonPrice: number;
  monthEndMode: boolean;
}): string {
  const { dish, matchedMoods, homeStateMatch, affordability, halfPlateAffordability, perPersonPrice, monthEndMode } =
    params;

  const reasons: string[] = [];

  if (matchedMoods.length > 0) {
    const primary = MOOD_TAG_LABELS[matchedMoods[0]];
    if (matchedMoods[0] === 'homesick' && homeStateMatch) {
      reasons.push(`Because you're homesick & this is from ${dish.state}`);
    } else {
      reasons.push(`${primary} pick`);
    }
  }

  if (homeStateMatch && !(matchedMoods[0] === 'homesick')) {
    reasons.push(`from ${dish.state}`);
  }

  if (affordability === 'fits') {
    reasons.push('fits today’s pocket');
  } else if (dish.serves === 2) {
    if (halfPlateAffordability === 'fits') {
      reasons.push(`fits your pocket after splitting (₹${perPersonPrice})`);
    } else {
      reasons.push(`split Half-Plate for ₹${perPersonPrice} each`);
    }
  } else if (affordability === 'stretch') {
    reasons.push('slightly above today’s safe spend');
  } else if (monthEndMode && dish.price <= 80) {
    reasons.push('month-end saver');
  }

  if (reasons.length === 0) {
    reasons.push(`${dish.state} campus favourite`);
  }

  return reasons.slice(0, 2).join(' · ');
}

export function rankDishes(dishes: Dish[], options: RankingOptions): RankedDish[] {
  const { activeMoods, user, safeToday, monthEndMode, maxPriceFilter, vegFilterOnly } = options;
  const maxPrice = dishes.reduce((m, d) => Math.max(m, d.price), 1);

  const filtered = dishes.filter((d) => {
    if (vegFilterOnly && !d.veg) return false;
    if (typeof maxPriceFilter === 'number' && maxPriceFilter > 0) {
      const effectivePrice = d.serves === 2 ? d.price / 2 : d.price;
      if (d.price > maxPriceFilter && effectivePrice > maxPriceFilter) return false;
    }
    return true;
  });

  const ranked: RankedDish[] = filtered.map((dish) => {
    const matchedMoods = dish.moods.filter((m) => activeMoods.includes(m));
    const moodMatch = matchedMoods.length > 0 ? 1 : 0;
    const homeStateMatch = dish.state.toLowerCase() === user.homeState.toLowerCase();
    const homeStateScore = homeStateMatch ? 1 : 0;

    const affordability = getAffordability(dish.price, safeToday);
    const split = calculateSplit(dish.price);
    const halfPlateAffordability =
      dish.serves === 2 ? getAffordability(split.dishHalf, safeToday) : affordability;

    const affScore = affordabilityNumeric(affordability);
    const overBudgetPenalty = affordability === 'over' ? 1 : 0;
    const sharePotential = dish.serves === 2 && halfPlateAffordability === 'fits' ? 1 : 0;

    let score =
      3 * moodMatch +
      2 * homeStateScore +
      2 * affScore +
      1 * sharePotential -
      1 * overBudgetPenalty;

    if (monthEndMode) {
      score += 2 * (1 - dish.price / maxPrice);
    }

    const whyThis = buildWhyThis({
      dish,
      matchedMoods,
      homeStateMatch,
      affordability,
      halfPlateAffordability,
      perPersonPrice: split.perPerson,
      monthEndMode,
    });

    return {
      dish,
      score: Number(score.toFixed(4)),
      affordability,
      halfPlateAffordability,
      split,
      whyThis,
      matchedMoods,
      homeStateMatch,
    };
  });

  return ranked.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.dish.price - b.dish.price;
  });
}
