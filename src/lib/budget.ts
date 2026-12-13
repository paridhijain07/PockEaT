import { getDaysInMonth, getDate } from 'date-fns';
import type { Affordability, SplitBreakdown, UserProfile } from '../types';
import { DEFAULT_DELIVERY_FEE, DUAL_BOX_PACKAGING_FEE } from '../data/dishes';

export interface PocketMetrics {
  monthlyBudget: number;
  spentThisMonth: number;
  remaining: number;
  overBudgetBy: number;
  daysLeft: number;
  daysInMonth: number;
  safeToday: number;
  spentPct: number;
  paceStatus: 'on-track' | 'caution' | 'tight';
  isMonthEndAuto: boolean;
  totalSavedThisMonth: number;
}

export function computeDaysLeft(now: Date = new Date(), override?: number): { daysLeft: number; daysInMonth: number } {
  const daysInMonth = getDaysInMonth(now);
  if (typeof override === 'number' && override >= 1) {
    return { daysLeft: Math.max(1, Math.floor(override)), daysInMonth };
  }
  const today = getDate(now);
  return { daysLeft: Math.max(1, daysInMonth - today + 1), daysInMonth };
}

export function computePocketMetrics(
  user: Pick<UserProfile, 'monthlyBudget' | 'spentThisMonth' | 'daysLeftOverride' | 'history'>,
  now: Date = new Date()
): PocketMetrics {
  const { daysLeft, daysInMonth } = computeDaysLeft(now, user.daysLeftOverride);
  const remaining = Math.max(0, user.monthlyBudget - user.spentThisMonth);
  const overBudgetBy = Math.max(0, user.spentThisMonth - user.monthlyBudget);
  const safeToday = Math.floor(remaining / daysLeft);
  const spentPct =
    user.monthlyBudget > 0 ? Math.min(100, Math.round((user.spentThisMonth / user.monthlyBudget) * 100)) : 100;

  let paceStatus: 'on-track' | 'caution' | 'tight' = 'on-track';
  if (spentPct >= 88 || safeToday <= 60 || overBudgetBy > 0) {
    paceStatus = 'tight';
  } else if (spentPct >= 70 || safeToday <= 110) {
    paceStatus = 'caution';
  }

  const isMonthEndAuto = daysLeft <= 7 || remaining <= user.monthlyBudget * 0.15;
  const totalSavedThisMonth = (user.history ?? []).reduce((acc, item) => acc + item.savedAmount, 0);

  return {
    monthlyBudget: user.monthlyBudget,
    spentThisMonth: user.spentThisMonth,
    remaining,
    overBudgetBy,
    daysLeft,
    daysInMonth,
    safeToday,
    spentPct,
    paceStatus,
    isMonthEndAuto,
    totalSavedThisMonth,
  };
}

export function getAffordability(price: number, safeToday: number): Affordability {
  if (price <= safeToday) return 'fits';
  if (price <= safeToday * 1.5) return 'stretch';
  return 'over';
}

export function calculateSplit(
  dishPrice: number,
  deliveryFee: number = DEFAULT_DELIVERY_FEE,
  dualBoxPackaging: boolean = false
): SplitBreakdown {
  const dishHalf = dishPrice / 2;
  const deliveryHalf = Math.ceil(deliveryFee / 2);
  const packagingFee = dualBoxPackaging ? DUAL_BOX_PACKAGING_FEE : 0;
  const packagingHalf = dualBoxPackaging ? Math.ceil(packagingFee / 2) : 0;
  const perPerson = dishHalf + deliveryHalf + packagingHalf;
  const soloTotal = dishPrice + deliveryFee;
  const savedEach = soloTotal - perPerson;

  return {
    dishPrice,
    deliveryFee,
    packagingFee,
    dishHalf,
    deliveryHalf,
    packagingHalf,
    perPerson,
    soloTotal,
    savedEach,
  };
}

export function formatRupees(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
