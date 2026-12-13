import type {
  Dish,
  DropPoint,
  GroupOrder,
  HalfPlateRequest,
  MatchScope,
  OrderStatus,
  UserProfile,
} from '../types';
import { calculateSplit } from './budget';
import { DEFAULT_DELIVERY_FEE } from '../data/dishes';

export const MATCH_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const DEFAULT_DROP_POINT: DropPoint = 'Hostel Gate';

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'PLACED',
  'PREPARING',
  'ON_THE_WAY',
  'AT_GATE',
  'DELIVERED',
];

export function satisfiesScope(scope: MatchScope, requester: UserProfile, candidate: UserProfile): boolean {
  if (requester.collegeId !== candidate.collegeId) return false;
  switch (scope) {
    case 'COLLEGE':
      return true;
    case 'BLOCK':
      return requester.block === candidate.block;
    case 'YEAR':
      return requester.year === candidate.year;
    case 'BRANCH':
      return requester.branch === candidate.branch;
    case 'FRIENDS':
      return requester.friendIds.includes(candidate.id);
  }
}

export function canRequestsMatch(
  a: HalfPlateRequest,
  b: HalfPlateRequest,
  users: Record<string, UserProfile>,
  dish: Dish,
  now: number = Date.now()
): boolean {
  if (a.status !== 'OPEN' || b.status !== 'OPEN') return false;
  if (a.id === b.id) return false;
  if (a.userId === b.userId) return false;
  if (a.dishId !== b.dishId) return false;
  if (a.collegeId !== b.collegeId) return false;
  if (a.expiresAt <= now || b.expiresAt <= now) return false;

  const userA = users[a.userId];
  const userB = users[b.userId];
  if (!userA || !userB) return false;

  // Mutual scope compatibility
  if (!satisfiesScope(a.scope, userA, userB)) return false;
  if (!satisfiesScope(b.scope, userB, userA)) return false;

  // Veg preference compatibility
  if ((a.vegOnly || b.vegOnly) && !dish.veg) return false;

  return true;
}

export function resolveDropPoint(a: DropPoint, b: DropPoint): DropPoint {
  if (a === b) return a;
  return DEFAULT_DROP_POINT;
}

export function findBestMatchCandidate(
  incoming: HalfPlateRequest,
  openRequests: HalfPlateRequest[],
  users: Record<string, UserProfile>,
  dish: Dish,
  now: number = Date.now()
): HalfPlateRequest | null {
  const candidates = openRequests
    .filter((req) => canRequestsMatch(incoming, req, users, dish, now))
    .sort((x, y) => x.createdAt - y.createdAt);

  return candidates[0] ?? null;
}

export function generateOtp(seed?: number): string {
  const n = seed ?? Math.floor(1000 + Math.random() * 9000);
  const four = ((Math.abs(n) % 9000) + 1000).toString();
  return four;
}

export function createGroupOrder(
  reqA: HalfPlateRequest,
  reqB: HalfPlateRequest,
  dish: Dish,
  now: number = Date.now()
): GroupOrder {
  const dualBoxPackaging = Boolean(reqA.dualBoxPackaging || reqB.dualBoxPackaging);
  const split = calculateSplit(dish.price, DEFAULT_DELIVERY_FEE, dualBoxPackaging);
  const dropPoint = resolveDropPoint(reqA.dropPoint, reqB.dropPoint);

  return {
    id: `grp-${now}-${Math.floor(Math.random() * 1000)}`,
    dishId: dish.id,
    requestIds: [reqA.id, reqB.id],
    userIds: [reqA.userId, reqB.userId],
    collegeId: reqA.collegeId,
    dropPoint,
    dualBoxPackaging,
    otp: generateOtp(),
    etaMins: dish.prepMins + 6,
    split,
    status: 'PLACED',
    paidByUserIds: [],
    budgetDebitedUserIds: [],
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function getNextOrderStatus(current: OrderStatus): OrderStatus {
  const idx = ORDER_STATUS_SEQUENCE.indexOf(current);
  if (idx === -1 || idx >= ORDER_STATUS_SEQUENCE.length - 1) return 'DELIVERED';
  return ORDER_STATUS_SEQUENCE[idx + 1];
}

export function getNextMatchWindowLabel(now: Date = new Date()): string {
  const h = now.getHours();
  const m = now.getMinutes();
  let targetH = h;
  let targetM = Math.ceil((m + 1) / 15) * 15;
  if (targetM >= 60) {
    targetH = (h + 1) % 24;
    targetM = 0;
  }
  const period = targetH >= 12 ? 'pm' : 'am';
  const displayH = targetH % 12 === 0 ? 12 : targetH % 12;
  const displayM = targetM === 0 ? '00' : String(targetM);
  return `${displayH}:${displayM} ${period} round`;
}
