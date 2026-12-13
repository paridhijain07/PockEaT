import { create } from 'zustand';
import type {
  CuisineGapItem,
  DropPoint,
  GroupOrder,
  HalfPlateRequest,
  MatchScope,
  MoodTag,
  TabId,
  ToastItem,
  UserProfile,
} from '../types';
import { DISHES, DEFAULT_DELIVERY_FEE } from '../data/dishes';
import { createSeedUsers } from '../data/users';
import { INITIAL_CUISINE_GAPS } from '../data/cuisineGap';
import {
  MATCH_WINDOW_MS,
  createGroupOrder,
  findBestMatchCandidate,
  getNextOrderStatus,
} from '../lib/matchEngine';
import { foodDataSource } from '../services/swiggyMcpAdapter';

export interface PhoneUiState {
  activeTab: TabId;
  activeMoods: MoodTag[];
  freeTextQuery: string;
  maxPriceFilter?: number;
  selectedDishId: string | null;
  halfPlateSetupDishId: string | null;
  selectedRootsState: string;
}

function createInitialPhoneUi(users: Record<string, UserProfile>): Record<string, PhoneUiState> {
  return {
    u1: {
      activeTab: 'home',
      activeMoods: [],
      freeTextQuery: '',
      maxPriceFilter: undefined,
      selectedDishId: null,
      halfPlateSetupDishId: null,
      selectedRootsState: users.u1.homeState,
    },
    u2: {
      activeTab: 'home',
      activeMoods: [],
      freeTextQuery: '',
      maxPriceFilter: undefined,
      selectedDishId: null,
      halfPlateSetupDishId: null,
      selectedRootsState: users.u2.homeState,
    },
  };
}

interface AppState {
  // Core domain data (non-persisted so demo state always resets cleanly)
  users: Record<string, UserProfile>;
  requests: HalfPlateRequest[];
  groupOrders: GroupOrder[];
  cuisineGaps: CuisineGapItem[];
  requestedGapStates: string[];

  // Per-phone UI state (Priya u1 + Rohan u2)
  phoneUi: Record<string, PhoneUiState>;

  // App-wide shell & demo controls
  onboardingDone: boolean;
  showOnboarding: boolean;
  splitView: boolean;
  splitActiveFallbackUser: 'u1' | 'u2';
  showInsights: boolean;
  showDemoDirector: boolean;
  monthEndForced: boolean | null; // null = auto based on Pocket Meter
  autoMatchSeconds: number;
  autoAdvanceOrder: boolean;
  toasts: ToastItem[];

  // Per-phone navigation & Home actions
  setTab: (userId: string, tab: TabId) => void;
  toggleMoodChip: (userId: string, tags: MoodTag[]) => void;
  setMoodsAndFilter: (userId: string, moods: MoodTag[], maxPrice?: number, freeText?: string) => void;
  removeMoodTag: (userId: string, tag: MoodTag) => void;
  clearMoodFilters: (userId: string) => void;
  openDishSheet: (userId: string, dishId: string | null) => void;
  openHalfPlateSetup: (userId: string, dishId: string | null) => void;
  setRootsState: (userId: string, stateName: string) => void;

  // User profile & budget actions
  updateUserProfile: (userId: string, patch: Partial<UserProfile>) => void;
  updateBudget: (userId: string, monthlyBudget: number) => void;
  placeSoloOrder: (userId: string, dishId: string) => void;

  // Half-Plate matching & group order actions
  createHalfPlateRequest: (params: {
    userId: string;
    dishId: string;
    scope: MatchScope;
    vegOnly: boolean;
    dropPoint: DropPoint;
    dualBoxPackaging?: boolean;
  }) => { request: HalfPlateRequest; matchedOrder: GroupOrder | null };
  cancelHalfPlateRequest: (requestId: string) => void;
  expireHalfPlateRequest: (requestId: string) => void;
  triggerAutoMatchForRequest: (requestId: string) => GroupOrder | null;
  payForGroupOrder: (orderId: string, userId: string, forceBoth?: boolean) => void;
  sendGroupMessage: (orderId: string, userId: string, text: string) => void;
  advanceGroupOrderStatus: (orderId?: string) => void;
  dismissCompletedOrder: (orderId: string) => void;

  // Roots demand pooling
  requestCuisineOnCampus: (stateName: string) => void;

  // Shell & Demo Director controls
  completeOnboarding: (patch?: Partial<UserProfile>) => void;
  openOnboarding: () => void;
  setSplitView: (on: boolean) => void;
  toggleSplitView: () => void;
  setSplitFallbackUser: (userId: 'u1' | 'u2') => void;
  setShowInsights: (on: boolean) => void;
  toggleInsights: () => void;
  setShowDemoDirector: (on: boolean) => void;
  toggleDemoDirector: () => void;
  setMonthEndForced: (val: boolean | null) => void;
  setAutoMatchSeconds: (sec: number) => void;
  setAutoAdvanceOrder: (on: boolean) => void;
  loadBiharScenario: () => void;
  resetDemo: () => void;

  // Toasts
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
}

const seedUsers = createSeedUsers();

export const useAppStore = create<AppState>((set, get) => ({
  users: seedUsers,
  requests: [],
  groupOrders: [],
  cuisineGaps: INITIAL_CUISINE_GAPS.map((g) => ({ ...g })),
  requestedGapStates: [],
  phoneUi: createInitialPhoneUi(seedUsers),

  onboardingDone: true, // Default starts directly on Bihar demo scenario; onboarding accessible anytime
  showOnboarding: false,
  splitView: false,
  splitActiveFallbackUser: 'u1',
  showInsights: false,
  showDemoDirector: false,
  monthEndForced: null,
  autoMatchSeconds: 6,
  autoAdvanceOrder: true,
  toasts: [],

  setTab: (userId, tab) =>
    set((s) => ({
      phoneUi: {
        ...s.phoneUi,
        [userId]: { ...s.phoneUi[userId], activeTab: tab },
      },
    })),

  toggleMoodChip: (userId, tags) =>
    set((s) => {
      const ui = s.phoneUi[userId];
      const allActive = tags.every((t) => ui.activeMoods.includes(t));
      const next = allActive
        ? ui.activeMoods.filter((m) => !tags.includes(m))
        : Array.from(new Set([...ui.activeMoods, ...tags]));
      return {
        phoneUi: {
          ...s.phoneUi,
          [userId]: { ...ui, activeMoods: next },
        },
      };
    }),

  setMoodsAndFilter: (userId, moods, maxPrice, freeText) => {
    void foodDataSource.searchDishes(freeText ?? moods.join(' '), { maxPrice });
    set((s) => {
      const ui = s.phoneUi[userId];
      return {
        phoneUi: {
          ...s.phoneUi,
          [userId]: {
            ...ui,
            activeMoods: Array.from(new Set(moods)),
            maxPriceFilter: maxPrice,
            freeTextQuery: freeText ?? ui.freeTextQuery,
          },
        },
      };
    });
  },

  removeMoodTag: (userId, tag) =>
    set((s) => {
      const ui = s.phoneUi[userId];
      return {
        phoneUi: {
          ...s.phoneUi,
          [userId]: {
            ...ui,
            activeMoods: ui.activeMoods.filter((m) => m !== tag),
          },
        },
      };
    }),

  clearMoodFilters: (userId) =>
    set((s) => {
      const ui = s.phoneUi[userId];
      return {
        phoneUi: {
          ...s.phoneUi,
          [userId]: {
            ...ui,
            activeMoods: [],
            maxPriceFilter: undefined,
            freeTextQuery: '',
          },
        },
      };
    }),

  openDishSheet: (userId, dishId) => {
    if (dishId) {
      const found = DISHES.find((d) => d.id === dishId);
      if (found) void foodDataSource.getRestaurantMenu(found.restaurantId);
    }
    set((s) => ({
      phoneUi: {
        ...s.phoneUi,
        [userId]: {
          ...s.phoneUi[userId],
          selectedDishId: dishId,
        },
      },
    }));
  },

  openHalfPlateSetup: (userId, dishId) =>
    set((s) => ({
      phoneUi: {
        ...s.phoneUi,
        [userId]: {
          ...s.phoneUi[userId],
          selectedDishId: null,
          halfPlateSetupDishId: dishId,
        },
      },
    })),

  setRootsState: (userId, stateName) =>
    set((s) => ({
      phoneUi: {
        ...s.phoneUi,
        [userId]: {
          ...s.phoneUi[userId],
          selectedRootsState: stateName,
        },
      },
    })),

  updateUserProfile: (userId, patch) =>
    set((s) => {
      const existing = s.users[userId];
      if (!existing) return s;
      const updated = { ...existing, ...patch };
      const nextPhoneUi = { ...s.phoneUi };
      if (patch.homeState && nextPhoneUi[userId]) {
        nextPhoneUi[userId] = { ...nextPhoneUi[userId], selectedRootsState: patch.homeState };
      }
      return {
        users: { ...s.users, [userId]: updated },
        phoneUi: nextPhoneUi,
      };
    }),

  updateBudget: (userId, monthlyBudget) => {
    set((s) => {
      const existing = s.users[userId];
      if (!existing) return s;
      return {
        users: {
          ...s.users,
          [userId]: { ...existing, monthlyBudget },
        },
      };
    });
    get().pushToast(`Pocket budget updated to ₹${monthlyBudget.toLocaleString('en-IN')}`, 'ok');
  },

  placeSoloOrder: (userId, dishId) => {
    const dish = DISHES.find((d) => d.id === dishId);
    const user = get().users[userId];
    if (!dish || !user) return;
    const total = dish.price + DEFAULT_DELIVERY_FEE;
    const now = Date.now();
    const newSpent = user.spentThisMonth + total;
    const overBy = Math.max(0, newSpent - user.monthlyBudget);

    set((s) => ({
      // Clear any open or expired Half-Plate requests for this user so they aren't stuck on expired UI
      requests: s.requests.map((r) =>
        r.userId === userId && (r.status === 'OPEN' || r.status === 'EXPIRED')
          ? { ...r, status: 'CANCELLED' as const }
          : r
      ),
      users: {
        ...s.users,
        [userId]: {
          ...s.users[userId],
          spentThisMonth: newSpent,
          history: [
            {
              id: `solo-${now}`,
              dishId: dish.id,
              dishName: dish.name,
              restaurant: dish.restaurant,
              amountPaid: total,
              savedAmount: 0,
              isHalfPlate: false,
              dateLabel: 'Just now',
              createdAt: now,
            },
            ...s.users[userId].history,
          ],
        },
      },
      phoneUi: {
        ...s.phoneUi,
        [userId]: {
          ...s.phoneUi[userId],
          selectedDishId: null,
          halfPlateSetupDishId: null,
        },
      },
    }));
    get().pushToast(
      overBy > 0
        ? `Solo order placed (₹${total}) · ₹${overBy} over monthly budget`
        : `Simulated solo order placed · ₹${total} deducted from Pocket`,
      overBy > 0 ? 'warn' : 'default'
    );
  },

  createHalfPlateRequest: ({ userId, dishId, scope, vegOnly, dropPoint, dualBoxPackaging = false }) => {
    const state = get();
    const user = state.users[userId];
    const dish = DISHES.find((d) => d.id === dishId);
    if (!user || !dish) {
      throw new Error('Invalid user or dish for Half-Plate request');
    }

    const now = Date.now();
    const newReq: HalfPlateRequest = {
      id: `req-${userId}-${now}`,
      userId,
      dishId,
      collegeId: user.collegeId,
      scope,
      vegOnly,
      dropPoint,
      dualBoxPackaging,
      createdAt: now,
      expiresAt: now + MATCH_WINDOW_MS,
      status: 'OPEN',
    };

    // Cancel any existing open request by this same user
    const cleaned = state.requests.map((r) =>
      r.userId === userId && r.status === 'OPEN' ? { ...r, status: 'CANCELLED' as const } : r
    );

    const candidate = findBestMatchCandidate(newReq, cleaned, state.users, dish, now);

    if (candidate) {
      const order = createGroupOrder(candidate, newReq, dish, now);
      void foodDataSource.buildCart([{ dishId: dish.id, quantity: 1, isHalfPlate: true }]);
      const updatedRequests = [
        ...cleaned.map((r) => (r.id === candidate.id ? { ...r, status: 'MATCHED' as const } : r)),
        { ...newReq, status: 'MATCHED' as const },
      ];

      set((s) => ({
        requests: updatedRequests,
        groupOrders: [order, ...s.groupOrders],
        phoneUi: {
          ...s.phoneUi,
          [userId]: {
            ...s.phoneUi[userId],
            selectedDishId: null,
            halfPlateSetupDishId: null,
            activeTab: 'halfplate',
          },
          [candidate.userId]: s.phoneUi[candidate.userId]
            ? {
                ...s.phoneUi[candidate.userId],
                selectedDishId: null,
                halfPlateSetupDishId: null,
                activeTab: 'halfplate',
              }
            : s.phoneUi[candidate.userId],
        },
      }));

      const buddy = state.users[candidate.userId];
      get().pushToast(`Matched with ${buddy?.name ?? 'a classmate'}! Save ₹${order.split.savedEach}`, 'ok');
      return { request: { ...newReq, status: 'MATCHED' }, matchedOrder: order };
    }

    set((s) => ({
      requests: [...cleaned, newReq],
      phoneUi: {
        ...s.phoneUi,
        [userId]: {
          ...s.phoneUi[userId],
          selectedDishId: null,
          halfPlateSetupDishId: null,
          activeTab: 'halfplate',
        },
      },
    }));

    return { request: newReq, matchedOrder: null };
  },

  cancelHalfPlateRequest: (requestId) => {
    set((s) => ({
      requests: s.requests.map((r) => (r.id === requestId ? { ...r, status: 'CANCELLED' } : r)),
    }));
    get().pushToast('Half-Plate request cancelled', 'default');
  },

  expireHalfPlateRequest: (requestId) => {
    set((s) => ({
      requests: s.requests.map((r) =>
        r.id === requestId && r.status === 'OPEN' ? { ...r, status: 'EXPIRED' } : r
      ),
    }));
  },

  triggerAutoMatchForRequest: (requestId) => {
    const state = get();
    const req = state.requests.find((r) => r.id === requestId && r.status === 'OPEN');
    if (!req) return null;
    const dish = DISHES.find((d) => d.id === req.dishId);
    const requester = state.users[req.userId];
    if (!dish || !requester) return null;

    // Pick Rohan (u2) when Priya (u1) requests in Bihar scenario, or Priya when Rohan requests,
    // else pick any compatible seeded classmate
    const preferredBuddyId = req.userId === 'u1' ? 'u2' : 'u1';
    const candidateUserIds = [
      preferredBuddyId,
      ...Object.keys(state.users).filter((id) => id !== req.userId && id !== preferredBuddyId),
    ];

    const compatibleBuddyId = candidateUserIds.find((id) => {
      const candidate = state.users[id];
      if (!candidate || candidate.collegeId !== requester.collegeId) return false;
      if (req.scope === 'BLOCK' && candidate.block !== requester.block) return false;
      if (req.scope === 'YEAR' && candidate.year !== requester.year) return false;
      if (req.scope === 'BRANCH' && candidate.branch !== requester.branch) return false;
      if (req.scope === 'FRIENDS' && !requester.friendIds.includes(candidate.id)) return false;
      return true;
    });

    if (!compatibleBuddyId) return null;

    const result = get().createHalfPlateRequest({
      userId: compatibleBuddyId,
      dishId: req.dishId,
      scope: 'COLLEGE',
      vegOnly: dish.veg,
      dropPoint: req.dropPoint,
      dualBoxPackaging: req.dualBoxPackaging,
    });

    return result.matchedOrder;
  },

  payForGroupOrder: (orderId, userId, forceBoth = false) => {
    const state = get();
    const order = state.groupOrders.find((o) => o.id === orderId);
    if (!order) return;

    const dish = DISHES.find((d) => d.id === order.dishId);
    const now = Date.now();

    // In Split View (when not forced), require BOTH buddies to lock their pre-auth UPI hold
    // so the anti-flake flow is authentically visible across both phones!
    const shouldLockBoth = forceBoth || !state.splitView;
    const nextPaidIds = shouldLockBoth
      ? Array.from(new Set([...order.paidByUserIds, ...order.userIds]))
      : Array.from(new Set([...order.paidByUserIds, userId]));

    const allBuddiesPaid = order.userIds.every((uid) => nextPaidIds.includes(uid));

    if (!allBuddiesPaid) {
      set((s) => ({
        groupOrders: s.groupOrders.map((o) =>
          o.id === orderId ? { ...o, paidByUserIds: nextPaidIds, updatedAt: now } : o
        ),
      }));
      const payerName = state.users[userId]?.name ?? 'Student';
      const waitingBuddyId = order.userIds.find((uid) => !nextPaidIds.includes(uid));
      const waitingName = waitingBuddyId ? state.users[waitingBuddyId]?.name : 'buddy';
      get().pushToast(
        `${payerName}'s ₹${order.split.perPerson} UPI hold locked · Waiting for ${waitingName}`,
        'default'
      );
      return;
    }

    // Both buddies locked -> fire kitchen KOT and debit both Pocket Meters once
    const nextUsers = { ...state.users };
    const newlyDebited = [...order.budgetDebitedUserIds];

    for (const uid of order.userIds) {
      if (!newlyDebited.includes(uid) && nextUsers[uid]) {
        const buddyId = order.userIds.find((x) => x !== uid);
        const buddyName = buddyId ? nextUsers[buddyId]?.name : undefined;
        nextUsers[uid] = {
          ...nextUsers[uid],
          spentThisMonth: nextUsers[uid].spentThisMonth + order.split.perPerson,
          halfPlateStreak: nextUsers[uid].halfPlateStreak + 1,
          history: [
            {
              id: `hp-${order.id}-${uid}`,
              dishId: order.dishId,
              dishName: dish?.name ?? 'Half-Plate Order',
              restaurant: dish?.restaurant ?? 'Campus Kitchen',
              amountPaid: order.split.perPerson,
              savedAmount: order.split.savedEach,
              isHalfPlate: true,
              buddyName,
              dateLabel: 'Just now',
              createdAt: now,
            },
            ...nextUsers[uid].history,
          ],
        };
        newlyDebited.push(uid);
      }
    }

    set((s) => ({
      users: nextUsers,
      groupOrders: s.groupOrders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paidByUserIds: nextPaidIds,
              budgetDebitedUserIds: newlyDebited,
              status: o.status === 'PLACED' ? 'PREPARING' : o.status,
              updatedAt: now,
            }
          : o
      ),
    }));

    get().pushToast(
      `Both holds confirmed (₹${order.split.perPerson} each) · Order sent to kitchen!`,
      'ok'
    );
  },

  sendGroupMessage: (orderId, userId, text) => {
    const user = get().users[userId];
    if (!user || !text.trim()) return;
    set((s) => ({
      groupOrders: s.groupOrders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              messages: [
                ...o.messages,
                {
                  id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  senderId: userId,
                  senderName: user.name,
                  text: text.trim(),
                  createdAt: Date.now(),
                },
              ],
            }
          : o
      ),
    }));
  },

  advanceGroupOrderStatus: (orderId) => {
    const state = get();
    const target = orderId
      ? state.groupOrders.find((o) => o.id === orderId)
      : state.groupOrders.find((o) => o.status !== 'DELIVERED');
    if (!target) return;

    // Ensure both buddies are confirmed if manually advancing from PLACED via Demo Director
    const allPaid = target.userIds.every((uid) => target.paidByUserIds.includes(uid));
    if (!allPaid) {
      get().payForGroupOrder(target.id, target.userIds[0], true);
      return;
    }

    const nextStatus = getNextOrderStatus(target.status);
    set((s) => ({
      groupOrders: s.groupOrders.map((o) =>
        o.id === target.id ? { ...o, status: nextStatus, updatedAt: Date.now() } : o
      ),
    }));
  },

  dismissCompletedOrder: (orderId) => {
    set((s) => ({
      groupOrders: s.groupOrders.filter((o) => o.id !== orderId),
    }));
  },

  requestCuisineOnCampus: (stateName) => {
    const state = get();
    // Guard against duplicate vote inflation (1 campus vote per state per session)
    if (state.requestedGapStates.includes(stateName)) {
      state.pushToast(`Already voted for ${stateName} on campus!`, 'default');
      return;
    }
    set((s) => ({
      requestedGapStates: [...s.requestedGapStates, stateName],
      cuisineGaps: s.cuisineGaps.map((g) =>
        g.state === stateName
          ? {
              ...g,
              userRequests: g.userRequests + 1,
              searchesThisWeek: g.searchesThisWeek + 1,
            }
          : g
      ),
    }));
    get().pushToast(`Vote added! Pooling campus demand for ${stateName} food`, 'ok');
  },

  completeOnboarding: (patch) => {
    if (patch) {
      get().updateUserProfile('u1', patch);
    }
    set({ onboardingDone: true, showOnboarding: false });
    get().pushToast('Welcome to PockEaT! Your Pocket Meter is ready.', 'ok');
  },

  openOnboarding: () => set({ showOnboarding: true }),

  setSplitView: (on) => set({ splitView: on }),
  toggleSplitView: () => set((s) => ({ splitView: !s.splitView })),
  setSplitFallbackUser: (userId) => set({ splitActiveFallbackUser: userId }),

  setShowInsights: (on) => set({ showInsights: on }),
  toggleInsights: () => set((s) => ({ showInsights: !s.showInsights })),

  setShowDemoDirector: (on) => set({ showDemoDirector: on }),
  toggleDemoDirector: () => set((s) => ({ showDemoDirector: !s.showDemoDirector })),

  setMonthEndForced: (val) => set({ monthEndForced: val }),
  setAutoMatchSeconds: (sec) => set({ autoMatchSeconds: Math.max(2, Math.min(20, sec)) }),
  setAutoAdvanceOrder: (on) => set({ autoAdvanceOrder: on }),

  loadBiharScenario: () => {
    const freshUsers = createSeedUsers();
    set({
      users: freshUsers,
      requests: [],
      groupOrders: [],
      cuisineGaps: INITIAL_CUISINE_GAPS.map((g) => ({ ...g })),
      requestedGapStates: [],
      phoneUi: createInitialPhoneUi(freshUsers),
      onboardingDone: true,
      showOnboarding: false,
      showInsights: false,
      monthEndForced: null,
    });
    get().pushToast('Bihar scenario loaded · Priya (₹180 left, 6 days) & Rohan ready', 'ok');
  },

  resetDemo: () => {
    const freshUsers = createSeedUsers();
    set({
      users: freshUsers,
      requests: [],
      groupOrders: [],
      cuisineGaps: INITIAL_CUISINE_GAPS.map((g) => ({ ...g })),
      requestedGapStates: [],
      phoneUi: createInitialPhoneUi(freshUsers),
      onboardingDone: true,
      showOnboarding: false,
      showInsights: false,
      monthEndForced: null,
    });
    get().pushToast('Demo scenario reset', 'default');
  },

  pushToast: (message, tone = 'default') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({
      toasts: [...s.toasts.slice(-2), { id, message, tone }],
    }));
    globalThis.setTimeout(() => {
      get().dismissToast(id);
    }, 3200);
  },

  dismissToast: (id) =>
    set((s) => ({
      toasts: s.toasts.filter((t) => t.id !== id),
    })),
}));
