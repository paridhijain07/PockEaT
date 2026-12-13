export type MoodTag =
  | 'homesick'
  | 'exam'
  | 'celebrating'
  | 'broke'
  | 'latenight'
  | 'comfort'
  | 'spicy';

export type MatchScope = 'BLOCK' | 'YEAR' | 'BRANCH' | 'FRIENDS' | 'COLLEGE';

export type DropPoint = 'Hostel Gate' | 'Common Room' | 'Library Lobby';

export type OrderStatus =
  | 'PLACED'
  | 'PREPARING'
  | 'ON_THE_WAY'
  | 'AT_GATE'
  | 'DELIVERED';

export type Affordability = 'fits' | 'stretch' | 'over';

export type TabId = 'home' | 'roots' | 'halfplate' | 'pocket' | 'me';

export type ThemeMode = 'light' | 'dark';

export interface Dish {
  id: string;
  name: string;
  state: string;
  price: number;
  serves: 1 | 2;
  veg: boolean;
  moods: MoodTag[];
  emoji: string;
  restaurantId: string;
  restaurant: string;
  description: string;
  prepMins: number;
  plateGradient: [string, string];
  /** Local offline studio dish image path under /dishes/ */
  image?: string;
  /** Optional Half-Plate packaging / portion split note for Serves-2 dishes */
  splitPackaging?: string;
  /** True for gravy/curry dishes where 2 sealed boxes are especially helpful */
  dualPackRecommended?: boolean;
}

export interface SpendingRecord {
  id: string;
  dishId: string;
  dishName: string;
  restaurant: string;
  amountPaid: number;
  savedAmount: number;
  isHalfPlate: boolean;
  buddyName?: string;
  dateLabel: string;
  createdAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  collegeId: string;
  collegeName: string;
  verified: boolean;
  homeState: string;
  block: 'A' | 'B' | 'C' | 'D';
  year: 1 | 2 | 3 | 4;
  branch: 'IT' | 'CSE' | 'ECE' | 'ME' | 'CE';
  friendIds: string[];
  monthlyBudget: number;
  spentThisMonth: number;
  daysLeftOverride?: number;
  defaultScope: MatchScope;
  vegOnly: boolean;
  halfPlateStreak: number;
  history: SpendingRecord[];
}

export interface HalfPlateRequest {
  id: string;
  userId: string;
  dishId: string;
  collegeId: string;
  scope: MatchScope;
  vegOnly: boolean;
  dropPoint: DropPoint;
  dualBoxPackaging: boolean;
  createdAt: number;
  expiresAt: number;
  status: 'OPEN' | 'MATCHED' | 'EXPIRED' | 'CANCELLED';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: number;
}

export interface SplitBreakdown {
  dishPrice: number;
  deliveryFee: number;
  packagingFee: number;
  dishHalf: number;
  deliveryHalf: number;
  packagingHalf: number;
  perPerson: number;
  soloTotal: number;
  savedEach: number;
}

export interface GroupOrder {
  id: string;
  dishId: string;
  requestIds: [string, string];
  userIds: [string, string];
  collegeId: string;
  dropPoint: DropPoint;
  dualBoxPackaging: boolean;
  otp: string;
  etaMins: number;
  split: SplitBreakdown;
  status: OrderStatus;
  paidByUserIds: string[];
  budgetDebitedUserIds: string[];
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface CuisineGapItem {
  state: string;
  label: string;
  searchesThisWeek: number;
  nearbyVendors: number;
  topRequestedDish: string;
  suggestedVendorType: string;
  userRequests: number;
}

export interface SurveyData {
  respondents: number | null;
  skippedForPricePct: number | null;
  wouldShareWithCollegeMatePct: number | null;
  missHomeFoodPct: number | null;
  trackFoodSpendPct: number | null;
  topSafetyConcern: string | null;
  source: string;
}

export interface RankedDish {
  dish: Dish;
  score: number;
  affordability: Affordability;
  halfPlateAffordability: Affordability;
  split: SplitBreakdown;
  whyThis: string;
  matchedMoods: MoodTag[];
  homeStateMatch: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'default' | 'ok' | 'warn';
}
