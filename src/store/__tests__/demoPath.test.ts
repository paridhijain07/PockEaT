import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../useAppStore';
import { DISHES } from '../../data/dishes';
import { computePocketMetrics } from '../../lib/budget';
import { rankDishes } from '../../lib/ranking';
import surveyRaw from '../../data/survey.json';
import type { SurveyData } from '../../types';

describe('End-to-End Demo Path (Section 9.3)', () => {
  beforeEach(() => {
    useAppStore.getState().loadBiharScenario();
  });

  it('executes the entire 9-step Bihar Month-End scenario without errors', () => {
    // Step 1: Open on Priya's Home (Bihar, month-end, ₹180 left -> Safe today ₹30)
    const initialPriya = useAppStore.getState().users.u1;
    const initialPocket = computePocketMetrics(initialPriya);
    expect(initialPriya.homeState).toBe('Bihar');
    expect(initialPocket.remaining).toBe(180);
    expect(initialPocket.daysLeft).toBe(6);
    expect(initialPocket.safeToday).toBe(30);
    expect(initialPocket.isMonthEndAuto).toBe(true);

    // Step 2: Tap Homesick chip -> Litti Chokha (Bihar) rises to #1
    useAppStore.getState().toggleMoodChip('u1', ['homesick']);
    const priyaUi = useAppStore.getState().phoneUi.u1;
    const ranked = rankDishes(DISHES, {
      activeMoods: priyaUi.activeMoods,
      user: initialPriya,
      safeToday: initialPocket.safeToday,
      monthEndMode: true,
    });
    expect(ranked[0].dish.name).toBe('Litti Chokha');
    expect(ranked[0].dish.state).toBe('Bihar');
    expect(ranked[0].affordability).toBe('over');
    expect(ranked[0].split.perPerson).toBe(95);
    expect(ranked[0].split.savedEach).toBe(95);

    // Step 3 & 4: Open dish sheet -> Half-Plate setup -> Priya taps "I'll take half"
    const littiId = ranked[0].dish.id;
    useAppStore.getState().openDishSheet('u1', littiId);
    expect(useAppStore.getState().phoneUi.u1.selectedDishId).toBe(littiId);

    useAppStore.getState().openHalfPlateSetup('u1', littiId);
    const priyaReqRes = useAppStore.getState().createHalfPlateRequest({
      userId: 'u1',
      dishId: littiId,
      scope: 'COLLEGE',
      vegOnly: true,
      dropPoint: 'Hostel Gate',
    });
    expect(priyaReqRes.matchedOrder).toBeNull();
    expect(priyaReqRes.request.status).toBe('OPEN');
    expect(useAppStore.getState().phoneUi.u1.activeTab).toBe('halfplate');

    // Step 5 & 6: Split view -> Rohan accepts on right phone -> Match Found immediately
    useAppStore.getState().setSplitView(true);
    const rohanReqRes = useAppStore.getState().createHalfPlateRequest({
      userId: 'u2',
      dishId: littiId,
      scope: 'COLLEGE',
      vegOnly: true,
      dropPoint: 'Hostel Gate',
    });
    expect(rohanReqRes.matchedOrder).not.toBeNull();
    const order = rohanReqRes.matchedOrder!;
    expect(order.userIds).toEqual(['u1', 'u2']);
    expect(order.split.dishHalf).toBe(75);
    expect(order.split.deliveryHalf).toBe(20);
    expect(order.split.perPerson).toBe(95);
    expect(order.split.savedEach).toBe(95);
    expect(order.otp).toMatch(/^\d{4}$/);

    // Both phones switched to halfplate tab synchronously
    expect(useAppStore.getState().phoneUi.u1.activeTab).toBe('halfplate');
    expect(useAppStore.getState().phoneUi.u2.activeTab).toBe('halfplate');

    // Quick chat syncs across both phones
    useAppStore.getState().sendGroupMessage(order.id, 'u1', 'On my way to the gate!');
    expect(useAppStore.getState().groupOrders[0].messages).toHaveLength(1);

    // Step 7: In Split View, Priya locks ₹95 hold first (kitchen KOT waits until Rohan also locks!)
    useAppStore.getState().payForGroupOrder(order.id, 'u1');
    expect(useAppStore.getState().groupOrders[0].status).toBe('PLACED');
    expect(useAppStore.getState().users.u1.spentThisMonth).toBe(3820); // Not debited until both lock

    // Now Rohan locks his ₹95 hold -> both Pocket Meters debit & order moves to PREPARING
    useAppStore.getState().payForGroupOrder(order.id, 'u2');
    expect(useAppStore.getState().groupOrders[0].status).toBe('PREPARING');
    const updatedPriya = useAppStore.getState().users.u1;
    const updatedRohan = useAppStore.getState().users.u2;
    const updatedPocket = computePocketMetrics(updatedPriya);
    expect(updatedPriya.spentThisMonth).toBe(3820 + 95);
    expect(updatedPocket.remaining).toBe(85);
    expect(updatedPocket.overBudgetBy).toBe(0);
    expect(updatedPocket.safeToday).toBe(Math.floor(85 / 6)); // ₹14
    expect(updatedPriya.halfPlateStreak).toBe(4);
    expect(updatedRohan.spentThisMonth).toBe(3780 + 95);

    useAppStore.getState().advanceGroupOrderStatus(order.id); // ON_THE_WAY
    useAppStore.getState().advanceGroupOrderStatus(order.id); // AT_GATE
    expect(useAppStore.getState().groupOrders[0].status).toBe('AT_GATE');

    // Step 8: Roots -> Bihar cuisine gap -> "Request on campus" increments ONCE (anti-spam guard)
    const biharBefore = useAppStore.getState().cuisineGaps.find((g) => g.state === 'Bihar')!;
    useAppStore.getState().requestCuisineOnCampus('Bihar');
    useAppStore.getState().requestCuisineOnCampus('Bihar'); // duplicate click ignored
    const biharAfter = useAppStore.getState().cuisineGaps.find((g) => g.state === 'Bihar')!;
    expect(biharAfter.userRequests).toBe(biharBefore.userRequests + 1);
    expect(biharAfter.searchesThisWeek).toBe(biharBefore.searchesThisWeek + 1);

    // Step 9: Survey honesty guarantee (no fabricated primary survey values)
    const survey = surveyRaw as SurveyData;
    expect(survey.respondents).toBeNull();
    expect(survey.skippedForPricePct).toBeNull();
    expect(survey.wouldShareWithCollegeMatePct).toBeNull();
  });

  it('clears expired requests on solo fallback and reports monthly overspend accurately', () => {
    const littiId = DISHES.find((d) => d.name === 'Litti Chokha')!.id;
    const { request } = useAppStore.getState().createHalfPlateRequest({
      userId: 'u1',
      dishId: littiId,
      scope: 'BLOCK',
      vegOnly: true,
      dropPoint: 'Hostel Gate',
    });
    useAppStore.getState().expireHalfPlateRequest(request.id);
    expect(useAppStore.getState().requests.find((r) => r.id === request.id)?.status).toBe(
      'EXPIRED'
    );

    // Solo Litti Chokha = ₹190 when Priya has ₹180 left -> clears EXPIRED + flags ₹10 over cap
    useAppStore.getState().placeSoloOrder('u1', littiId);
    expect(useAppStore.getState().requests.find((r) => r.id === request.id)?.status).toBe(
      'CANCELLED'
    );
    const metrics = computePocketMetrics(useAppStore.getState().users.u1);
    expect(metrics.remaining).toBe(0);
    expect(metrics.overBudgetBy).toBe(10);
  });

  it('applies opt-in dual-box restaurant packaging (+₹5 each -> ₹100 total, saving ₹90)', () => {
    useAppStore.getState().setSplitView(false);
    const littiId = DISHES.find((d) => d.name === 'Litti Chokha')!.id;
    const { request } = useAppStore.getState().createHalfPlateRequest({
      userId: 'u1',
      dishId: littiId,
      scope: 'COLLEGE',
      vegOnly: true,
      dropPoint: 'Hostel Gate',
      dualBoxPackaging: true,
    });
    expect(request.dualBoxPackaging).toBe(true);

    const matched = useAppStore.getState().triggerAutoMatchForRequest(request.id);
    expect(matched).not.toBeNull();
    expect(matched!.dualBoxPackaging).toBe(true);
    expect(matched!.split.packagingFee).toBe(10);
    expect(matched!.split.packagingHalf).toBe(5);
    expect(matched!.split.perPerson).toBe(100);
    expect(matched!.split.savedEach).toBe(90);

    // Single-phone confirmation debits ₹100 from Priya's Pocket Meter
    useAppStore.getState().payForGroupOrder(matched!.id, 'u1');
    expect(useAppStore.getState().users.u1.spentThisMonth).toBe(3820 + 100);
  });
});
