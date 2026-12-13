import { describe, it, expect } from 'vitest';
import { calculateSplit, computePocketMetrics, getAffordability } from '../budget';
import { rankDishes } from '../ranking';
import { canRequestsMatch, createGroupOrder, findBestMatchCandidate } from '../matchEngine';
import { parseMoodRules } from '../moodParser';
import { computeUnitEconomics, DEFAULT_ECONOMICS_INPUTS } from '../insights';
import { DISHES } from '../../data/dishes';
import { createSeedUsers } from '../../data/users';
import type { HalfPlateRequest } from '../../types';

describe('budget & split math (Section 8.1 & 8.4)', () => {
  it('computes Priya Bihar scenario pocket metrics accurately', () => {
    const users = createSeedUsers();
    const metrics = computePocketMetrics(users.u1);
    expect(metrics.remaining).toBe(180);
    expect(metrics.daysLeft).toBe(6);
    expect(metrics.safeToday).toBe(30);
    expect(metrics.isMonthEndAuto).toBe(true);
  });

  it('classifies affordability correctly', () => {
    expect(getAffordability(30, 30)).toBe('fits');
    expect(getAffordability(45, 30)).toBe('stretch');
    expect(getAffordability(46, 30)).toBe('over');
  });

  it('matches Section 8.4 split math exactly (₹150 + ₹40 -> ₹95 each, saving ₹95) and opt-in dual-box (+₹5 each)', () => {
    const split = calculateSplit(150, 40);
    expect(split.dishHalf).toBe(75);
    expect(split.deliveryHalf).toBe(20);
    expect(split.packagingFee).toBe(0);
    expect(split.packagingHalf).toBe(0);
    expect(split.perPerson).toBe(95);
    expect(split.soloTotal).toBe(190);
    expect(split.savedEach).toBe(95);

    const dualBoxSplit = calculateSplit(150, 40, true);
    expect(dualBoxSplit.packagingFee).toBe(10);
    expect(dualBoxSplit.packagingHalf).toBe(5);
    expect(dualBoxSplit.perPerson).toBe(100);
    expect(dualBoxSplit.savedEach).toBe(90);
  });
});

describe('ranking (Section 8.2)', () => {
  it('ranks Litti Chokha #1 when Priya taps Homesick in Bihar month-end scenario', () => {
    const users = createSeedUsers();
    const priya = users.u1;
    const metrics = computePocketMetrics(priya);
    const ranked = rankDishes(DISHES, {
      activeMoods: ['homesick'],
      user: priya,
      safeToday: metrics.safeToday,
      monthEndMode: true,
    });
    expect(ranked[0].dish.name).toBe('Litti Chokha');
    expect(ranked[0].dish.state).toBe('Bihar');
    expect(ranked[0].affordability).toBe('over');
    expect(ranked[0].split.perPerson).toBe(95);
  });
});

describe('matchEngine (Section 8.3)', () => {
  it('matches Priya and Rohan on Litti Chokha and enforces college/scope safety', () => {
    const users = createSeedUsers();
    const litti = DISHES.find((d) => d.name === 'Litti Chokha')!;
    const now = Date.now();

    const priyaReq: HalfPlateRequest = {
      id: 'req-1',
      userId: 'u1',
      dishId: litti.id,
      collegeId: 'sit-01',
      scope: 'COLLEGE',
      vegOnly: true,
      dropPoint: 'Hostel Gate',
      dualBoxPackaging: false,
      createdAt: now - 5000,
      expiresAt: now + 600000,
      status: 'OPEN',
    };

    const rohanReq: HalfPlateRequest = {
      id: 'req-2',
      userId: 'u2',
      dishId: litti.id,
      collegeId: 'sit-01',
      scope: 'COLLEGE',
      vegOnly: false,
      dropPoint: 'Common Room',
      dualBoxPackaging: false,
      createdAt: now,
      expiresAt: now + 600000,
      status: 'OPEN',
    };

    expect(canRequestsMatch(priyaReq, rohanReq, users, litti, now)).toBe(true);

    const best = findBestMatchCandidate(rohanReq, [priyaReq], users, litti, now);
    expect(best?.id).toBe('req-1');

    const group = createGroupOrder(priyaReq, rohanReq, litti, now);
    expect(group.dropPoint).toBe('Hostel Gate'); // falls back to Hostel Gate when different
    expect(group.split.perPerson).toBe(95);
    expect(group.split.savedEach).toBe(95);

    // Block scope fails when Priya is Block B and Rohan is Block C
    const blockReq: HalfPlateRequest = { ...priyaReq, scope: 'BLOCK' };
    expect(canRequestsMatch(blockReq, rohanReq, users, litti, now)).toBe(false);
  });
});

describe('moodParser (Section 8.5)', () => {
  it('parses Hinglish moods and price limits', () => {
    const res = parseMoodRules('Kuch spicy aur sasta chahiye under 100');
    expect(res.moods).toContain('spicy');
    expect(res.moods).toContain('broke');
    expect(res.maxPrice).toBe(100);

    const home = parseMoodRules('ghar ki yaad aa rahi hai ₹80 ke andar');
    expect(home.moods).toContain('homesick');
    expect(home.maxPrice).toBe(80);
  });
});

describe('insights unit economics (Section 8.6)', () => {
  it('computes projected weekly metrics and remains net positive under cannibalization stress test', () => {
    const out = computeUnitEconomics(DEFAULT_ECONOMICS_INPUTS);
    expect(out.halfPlateOrdersPerWeek).toBeGreaterThan(0);
    expect(out.deliveryCostSavedPerWeek).toBeGreaterThan(0);
    expect(out.incrementalOrdersPerWeek).toBeGreaterThan(0);
    expect(out.netIncrementalOrdersPerWeek).toBeLessThanOrEqual(out.incrementalOrdersPerWeek);
    expect(out.breakEvenWeeks).toBeGreaterThan(0);

    const stressed = computeUnitEconomics({
      ...DEFAULT_ECONOMICS_INPUTS,
      cannibalizationPct: 35,
    });
    expect(stressed.weeklyNetValue).toBeGreaterThan(0);
  });
});
