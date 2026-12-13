import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Users,
  MapPin,
  Clock,
  CheckCircle2,
  ShieldCheck,
  MessageCircle,
  Sparkles,
  Flame,
  ArrowRight,
  RotateCcw,
  Share2,
  ThumbsUp,
  Flag,
  Lock,
} from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../store/useAppStore';
import { DISHES, DEFAULT_DELIVERY_FEE } from '../../data/dishes';
import { calculateSplit } from '../../lib/budget';
import { ORDER_STATUS_SEQUENCE, satisfiesScope } from '../../lib/matchEngine';
import type { GroupOrder, HalfPlateRequest, OrderStatus } from '../../types';
import { Avatar } from '../../components/Avatar';
import { DishPlate } from '../../components/DishPlate';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { Button } from '../../components/Button';
import { DataTag } from '../../components/Badge';

interface HalfPlateScreenProps {
  userId: string;
}

const CANNED_CHATS = [
  'On my way to the gate! 🏃',
  'Ghar ke khaane ki craving 😄',
  'Grabbing extra chutney?',
];

const STATUS_STEPS: Array<{ status: OrderStatus; label: string; sub: string }> = [
  { status: 'PLACED', label: 'Placed', sub: 'Combined campus order sent' },
  { status: 'PREPARING', label: 'Preparing', sub: 'Kitchen is cooking your dish' },
  { status: 'ON_THE_WAY', label: 'On the way', sub: 'Rider heading to campus' },
  { status: 'AT_GATE', label: 'Reached the gate', sub: 'Show OTP at the drop point' },
];

function fireCelebrationConfetti() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;
  try {
    confetti({
      particleCount: 55,
      spread: 68,
      origin: { y: 0.6 },
      colors: ['#FC8019', '#2F7D5B', '#4A2C4F', '#F5A962'],
    });
  } catch {
    // ignore in headless environments
  }
}

export function HalfPlateScreen({ userId }: HalfPlateScreenProps) {
  const users = useAppStore((s) => s.users);
  const user = users[userId];
  const requests = useAppStore((s) => s.requests);
  const groupOrders = useAppStore((s) => s.groupOrders);
  const autoMatchSeconds = useAppStore((s) => s.autoMatchSeconds);
  const autoAdvanceOrder = useAppStore((s) => s.autoAdvanceOrder);
  const splitView = useAppStore((s) => s.splitView);

  const openHalfPlateSetup = useAppStore((s) => s.openHalfPlateSetup);
  const createHalfPlateRequest = useAppStore((s) => s.createHalfPlateRequest);
  const cancelHalfPlateRequest = useAppStore((s) => s.cancelHalfPlateRequest);
  const expireHalfPlateRequest = useAppStore((s) => s.expireHalfPlateRequest);
  const placeSoloOrder = useAppStore((s) => s.placeSoloOrder);
  const payForGroupOrder = useAppStore((s) => s.payForGroupOrder);
  const sendGroupMessage = useAppStore((s) => s.sendGroupMessage);
  const advanceGroupOrderStatus = useAppStore((s) => s.advanceGroupOrderStatus);
  const dismissCompletedOrder = useAppStore((s) => s.dismissCompletedOrder);
  const setTab = useAppStore((s) => s.setTab);
  const pushToast = useAppStore((s) => s.pushToast);

  // Active group order involving this user
  const activeOrder: GroupOrder | null = useMemo(
    () => groupOrders.find((o) => o.userIds.includes(userId)) ?? null,
    [groupOrders, userId]
  );

  // User's own open or recently expired request
  const myOpenRequest: HalfPlateRequest | null = useMemo(
    () => requests.find((r) => r.userId === userId && r.status === 'OPEN') ?? null,
    [requests, userId]
  );

  const myExpiredRequest: HalfPlateRequest | null = useMemo(
    () =>
      !myOpenRequest && !activeOrder
        ? requests.find((r) => r.userId === userId && r.status === 'EXPIRED') ?? null
        : null,
    [requests, userId, myOpenRequest, activeOrder]
  );

  // Open requests from OTHER verified classmates matching scope & veg privacy rules
  const classmateOpenRequests = useMemo(() => {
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

  const servesTwoDishes = useMemo(() => DISHES.filter((d) => d.serves === 2), []);

  // Confetti once per newly matched order (only trigger from primary u1 phone or sole frame)
  const celebratedOrderRef = useRef<string | null>(null);
  useEffect(() => {
    if (activeOrder && celebratedOrderRef.current !== activeOrder.id) {
      celebratedOrderRef.current = activeOrder.id;
      if (userId === 'u1' || !splitView) {
        fireCelebrationConfetti();
      }
    }
  }, [activeOrder, userId, splitView]);

  // Auto-advance order status in demo mode once BOTH buddies paid (handled by first participant to avoid double-tick)
  useEffect(() => {
    if (!activeOrder || !autoAdvanceOrder) return;
    const allBuddiesPaid = activeOrder.userIds.every((uid) =>
      activeOrder.paidByUserIds.includes(uid)
    );
    if (!allBuddiesPaid) return;
    if (activeOrder.status === 'AT_GATE' || activeOrder.status === 'DELIVERED') return;
    if (activeOrder.userIds[0] !== userId) return;

    const timer = window.setTimeout(() => {
      advanceGroupOrderStatus(activeOrder.id);
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [activeOrder, autoAdvanceOrder, userId, advanceGroupOrderStatus]);

  // Render S4 (Match Found) or S5 (Handoff & Eat together)
  if (activeOrder) {
    const dish = DISHES.find((d) => d.id === activeOrder.dishId)!;
    const buddyId = activeOrder.userIds.find((id) => id !== userId) ?? activeOrder.userIds[0];
    const buddy = users[buddyId];
    const iHavePaid = activeOrder.paidByUserIds.includes(userId);
    const buddyHasPaid = activeOrder.paidByUserIds.includes(buddyId);
    const allBuddiesPaid = activeOrder.userIds.every((uid) =>
      activeOrder.paidByUserIds.includes(uid)
    );
    const sameState = buddy && buddy.homeState === user.homeState;

    if (!allBuddiesPaid) {
      return (
        <MatchFoundView
          user={user}
          buddy={buddy}
          dish={dish}
          order={activeOrder}
          sameState={Boolean(sameState)}
          iHavePaid={iHavePaid}
          buddyHasPaid={buddyHasPaid}
          onPay={() => payForGroupOrder(activeOrder.id, userId)}
          onForceBuddyConfirm={() => payForGroupOrder(activeOrder.id, buddyId, true)}
          onSendMessage={(msg) => sendGroupMessage(activeOrder.id, userId, msg)}
        />
      );
    }

    return (
      <HandoffView
        user={user}
        buddy={buddy}
        dish={dish}
        order={activeOrder}
        onAdvance={() => advanceGroupOrderStatus(activeOrder.id)}
        onSendMessage={(msg) => sendGroupMessage(activeOrder.id, userId, msg)}
        onDone={() => {
          dismissCompletedOrder(activeOrder.id);
          setTab(userId, 'pocket');
        }}
        onFeedback={(msg, tone) => pushToast(msg, tone)}
      />
    );
  }

  // Render S3b (Matching Radar)
  if (myOpenRequest) {
    const dish = DISHES.find((d) => d.id === myOpenRequest.dishId)!;
    return (
      <MatchingRadarView
        user={user}
        dish={dish}
        request={myOpenRequest}
        autoMatchSeconds={autoMatchSeconds}
        splitView={splitView}
        onCancel={() => cancelHalfPlateRequest(myOpenRequest.id)}
        onOrderSolo={() => {
          cancelHalfPlateRequest(myOpenRequest.id);
          placeSoloOrder(userId, dish.id);
        }}
        onExpire={() => expireHalfPlateRequest(myOpenRequest.id)}
        onShareInvite={(text) => {
          if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
            void navigator.clipboard.writeText(text).catch(() => {});
          }
          pushToast('Hostel invite copied! Share in your WhatsApp group', 'ok');
        }}
      />
    );
  }

  // Expired fallback card
  if (myExpiredRequest) {
    const dish = DISHES.find((d) => d.id === myExpiredRequest.dishId)!;
    const soloTotal = dish.price + DEFAULT_DELIVERY_FEE;
    return (
      <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col justify-center">
        <div className="rounded-card bg-surface border border-line p-6 text-center shadow-warm">
          <div className="flex justify-center">
            <DishPlate emoji={dish.emoji} gradient={dish.plateGradient} size="lg" />
          </div>
          <h2 className="font-display text-[22px] font-semibold text-ink mt-4">
            No buddy joined this round
          </h2>
          <p className="text-[13px] text-muted mt-1.5">
            The 10-minute match window closed for <strong>{dish.name}</strong>. You were not
            charged.
          </p>
          <div className="mt-5 space-y-2.5">
            <Button
              variant="primary"
              fullWidth
              onClick={() => openHalfPlateSetup(userId, dish.id)}
            >
              <RotateCcw className="w-4 h-4" strokeWidth={2} />
              Try next match round
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => placeSoloOrder(userId, dish.id)}
            >
              Order solo instead · ₹{soloTotal}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Default Half-Plate Hub (shows live campus requests + Serves-2 dishes)
  return (
    <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-deep">
            Aadha plate, double maza
          </p>
          <h1 className="font-display text-[24px] font-semibold text-ink leading-tight">
            Half-Plate
          </h1>
          <p className="text-[12.5px] text-muted mt-0.5">
            Split any Serves-2 dish &amp; delivery fee with a verified {user.collegeName} student.
          </p>
        </div>
      </div>

      {/* Live open requests from classmates */}
      <section className="mt-4" aria-label="Live campus split requests">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted">
            Live on campus right now
          </h2>
          <DataTag label="Simulated" />
        </div>

        {classmateOpenRequests.length > 0 ? (
          <div className="space-y-2.5">
            {classmateOpenRequests.map((req) => {
              const requester = users[req.userId];
              const dish = DISHES.find((d) => d.id === req.dishId);
              if (!requester || !dish) return null;
              const split = calculateSplit(dish.price, undefined, req.dualBoxPackaging);
              return (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-card bg-gradient-to-br from-accent-soft/70 via-surface to-surface border border-accent/40 p-4 shadow-warm"
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <Avatar
                        initials={requester.initials}
                        bg={requester.avatarBg}
                        verified={requester.verified}
                        size="sm"
                      />
                      <div>
                        <p className="text-[13px] font-semibold text-ink leading-tight">
                          {requester.name} · Block {requester.block}
                        </p>
                        <p className="text-[11px] text-muted">
                          Year {requester.year} {requester.branch} · {req.dropPoint}
                        </p>
                      </div>
                    </div>
                    {requester.homeState === user.homeState && (
                      <span className="rounded-pill bg-[var(--plum-soft)] text-plum px-2.5 py-0.5 text-[10.5px] font-semibold">
                        Also from {requester.homeState}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl bg-surface/90 border border-line/80 p-2.5">
                    <DishPlate dishId={dish.id} emoji={dish.emoji} gradient={dish.plateGradient} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold text-[15px] text-ink truncate">
                        {dish.name}
                      </p>
                      <p className="text-[11.5px] text-muted">
                        Pay <strong className="text-ink">₹{split.perPerson}</strong> · Save{' '}
                        <strong className="text-ok">₹{split.savedEach}</strong> ·{' '}
                        {req.dualBoxPackaging ? '2 sealed boxes (+₹5)' : '1 shared box'}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    fullWidth
                    className="mt-3"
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
                  >
                    <Users className="w-4 h-4" strokeWidth={2} />
                    I&apos;ll take half · ₹{split.perPerson}
                  </Button>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-card bg-surface border border-line p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center text-accent shrink-0">
              <Users className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="text-[12.5px]">
              <p className="font-semibold text-ink">Start a new Half-Plate round</p>
              <p className="text-muted text-[11.5px]">
                Pick any Serves-2 dish below and we&apos;ll match you within 10 minutes.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Serves-2 catalogue */}
      <section className="mt-5" aria-label="Splittable dishes">
        <h2 className="font-display text-[17px] font-semibold text-ink mb-2.5">
          Ready to split (Serves 2)
        </h2>
        <div className="space-y-2.5">
          {servesTwoDishes.map((dish) => {
            const split = calculateSplit(dish.price);
            return (
              <div
                key={dish.id}
                className="rounded-card bg-surface border border-line/80 card-tactile p-3.5 flex items-center gap-3"
              >
                <DishPlate dishId={dish.id} emoji={dish.emoji} gradient={dish.plateGradient} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-[15px] text-ink truncate">
                    {dish.name}
                  </p>
                  <p className="text-[11.5px] text-muted truncate">
                    {dish.state} · Full ₹{dish.price} →{' '}
                    <strong className="text-accent-deep">₹{split.perPerson} each</strong>
                  </p>
                </div>
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => openHalfPlateSetup(userId, dish.id)}
                >
                  Split
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </Button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ---------- S3b: Matching Radar Animation ---------- */
function MatchingRadarView({
  user,
  dish,
  request,
  autoMatchSeconds,
  splitView,
  onCancel,
  onOrderSolo,
  onExpire,
  onShareInvite,
}: {
  user: ReturnType<typeof useAppStore.getState>['users'][string];
  dish: (typeof DISHES)[number];
  request: HalfPlateRequest;
  autoMatchSeconds: number;
  splitView: boolean;
  onCancel: () => void;
  onOrderSolo: () => void;
  onExpire: () => void;
  onShareInvite: (inviteText: string) => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.ceil((request.expiresAt - Date.now()) / 1000))
  );
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((request.expiresAt - Date.now()) / 1000));
      setSecondsLeft(rem);
      setElapsedSec((prev) => prev + 1);
      if (rem <= 0) {
        onExpire();
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [request.expiresAt, onExpire]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const split = calculateSplit(dish.price, undefined, request.dualBoxPackaging);

  const scopeStatusLine =
    request.scope === 'BLOCK'
      ? `Checking verified students in Block ${user.block}…`
      : request.scope === 'BRANCH'
      ? `Checking ${user.branch} classmates nearby…`
      : request.scope === 'YEAR'
      ? `Checking Year ${user.year} classmates nearby…`
      : request.scope === 'FRIENDS'
      ? 'Notifying your campus friends first…'
      : `Almost there… checking ${user.homeState} & nearby blocks`;

  const statusMessages = [
    'Looking for a classmate…',
    '2 verified students nearby',
    scopeStatusLine,
  ];
  const statusIdx = Math.min(statusMessages.length - 1, Math.floor(elapsedSec / 2));

  return (
    <div className="flex-1 flex flex-col items-center justify-between px-5 py-6 text-center overflow-y-auto">
      <div className="w-full flex items-center justify-between text-[12px]">
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface border border-line px-3 py-1 font-semibold text-ink">
          <Clock className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
          <span className="tabular-nums">
            {mins}:{secs}
          </span>
        </span>
        <span className="rounded-pill bg-[var(--ok-soft)] text-ok px-2.5 py-1 font-semibold text-[11px]">
          {request.scope === 'COLLEGE' ? 'Whole college' : request.scope}
        </span>
      </div>

      {/* Concentric pulsing radar */}
      <div className="relative my-4 w-[240px] h-[240px] flex items-center justify-center">
        {[0, 1, 2].map((ring) => (
          <motion.span
            key={ring}
            initial={{ scale: 0.45, opacity: 0.7 }}
            animate={{ scale: 1.12, opacity: 0 }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              delay: ring * 0.85,
              ease: 'easeOut',
            }}
            className="absolute inset-0 rounded-full border-2 border-accent/60 bg-accent/5"
            aria-hidden="true"
          />
        ))}

        {/* Static subtle radar guide rings */}
        <div className="absolute inset-6 rounded-full border border-dashed border-accent/25" />
        <div className="absolute inset-14 rounded-full border border-dashed border-accent/35" />

        {/* Campus student dots appearing */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.9, type: 'spring' }}
          className="absolute top-6 right-10 w-7 h-7 rounded-full bg-plum text-white text-[10px] font-bold flex items-center justify-center shadow-warm-sm"
          title="Verified classmate nearby"
        >
          RO
        </motion.div>
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.7, type: 'spring' }}
          className="absolute bottom-9 left-8 w-6 h-6 rounded-full bg-ok text-white text-[9px] font-bold flex items-center justify-center shadow-warm-sm"
        >
          AN
        </motion.div>

        {/* Center user avatar */}
        <div className="relative z-10 p-1.5 rounded-full bg-surface shadow-warm-lg border border-accent/40">
          <Avatar initials={user.initials} bg={user.avatarBg} verified size="lg" />
        </div>
      </div>

      {/* Rotating status text */}
      <div className="space-y-1.5 max-w-[290px]">
        <AnimatePresence mode="wait">
          <motion.h2
            key={statusIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="font-display text-[21px] font-semibold text-ink"
          >
            {statusMessages[statusIdx]}
          </motion.h2>
        </AnimatePresence>

        <p className="text-[13px] text-muted">
          Splitting <strong>{dish.name}</strong> at {request.dropPoint} ·{' '}
          <strong className="text-accent-deep">₹{split.perPerson} each</strong>
          {request.dualBoxPackaging ? ' (2 sealed boxes)' : ' (1 shared box)'}
        </p>
        <p className="text-[11px] text-muted/80">
          {splitView
            ? `Split View active — tap "I'll take half" on the other phone (or click Match now in Director).`
            : `Demo auto-match fires in ~${autoMatchSeconds}s, or press S for Split View.`}
        </p>
      </div>

      {/* Share-to-hostel invite + fallback controls */}
      <div className="w-full space-y-2 mt-4">
        <Button
          variant="subtle"
          fullWidth
          onClick={() =>
            onShareInvite(
              `Splitting ${dish.name} (${dish.state}) on PockEaT · ₹${split.perPerson} each (save ₹${split.savedEach}) at ${request.dropPoint}. Join my campus round!`
            )
          }
        >
          <Share2 className="w-4 h-4" strokeWidth={2} />
          Share to Hostel WhatsApp · ₹0 CAC invite
        </Button>
        <Button variant="secondary" fullWidth onClick={onOrderSolo}>
          Order solo instead · ₹{split.soloTotal}
        </Button>
        <Button variant="ghost" fullWidth onClick={onCancel}>
          Cancel request
        </Button>
      </div>
    </div>
  );
}

/* ---------- S4: Match Found ---------- */
function MatchFoundView({
  user,
  buddy,
  dish,
  order,
  sameState,
  iHavePaid,
  buddyHasPaid,
  onPay,
  onForceBuddyConfirm,
  onSendMessage,
}: {
  user: ReturnType<typeof useAppStore.getState>['users'][string];
  buddy: ReturnType<typeof useAppStore.getState>['users'][string];
  dish: (typeof DISHES)[number];
  order: GroupOrder;
  sameState: boolean;
  iHavePaid: boolean;
  buddyHasPaid: boolean;
  onPay: () => void;
  onForceBuddyConfirm: () => void;
  onSendMessage: (text: string) => void;
}) {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="flex-1 overflow-y-auto px-5 pt-4 pb-6 space-y-4"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-1 rounded-pill bg-[var(--ok-soft)] text-ok px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
          Match found!
        </span>
        <h1 className="font-display text-[25px] font-semibold text-ink mt-1.5">
          Splitting with {buddy.name}
        </h1>
      </div>

      {/* Two connected avatars */}
      <div className="rounded-card bg-surface border border-line p-4 shadow-warm">
        <div className="flex items-center justify-center gap-3">
          <div className="flex flex-col items-center">
            <Avatar initials={user.initials} bg={user.avatarBg} verified size="lg" />
            <span className="text-[12px] font-semibold text-ink mt-1.5">You</span>
          </div>

          <div className="flex-1 max-w-[100px] flex flex-col items-center">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="w-full h-[3px] rounded-full bg-gradient-to-r from-accent via-ok to-plum origin-left"
            />
            <span className="text-[10px] font-bold uppercase tracking-wider text-accent-deep mt-1">
              Half-Plate
            </span>
          </div>

          <div className="flex flex-col items-center">
            <Avatar initials={buddy.initials} bg={buddy.avatarBg} verified size="lg" />
            <span className="text-[12px] font-semibold text-ink mt-1.5">{buddy.name}</span>
          </div>
        </div>

        {/* Buddy details + mutual ground chip */}
        <div className="mt-3.5 pt-3 border-t border-line/70 flex flex-wrap items-center justify-center gap-1.5 text-[11.5px]">
          <span className="inline-flex items-center gap-1 rounded-pill bg-surface-2 px-2.5 py-0.5 font-medium text-ink">
            Block {buddy.block} · Yr {buddy.year} {buddy.branch}
          </span>
          <span className="inline-flex items-center gap-1 rounded-pill bg-[var(--ok-soft)] text-ok px-2.5 py-0.5 font-semibold">
            <ShieldCheck className="w-3 h-3" strokeWidth={2} />
            Verified
          </span>
          {sameState && (
            <span className="inline-flex items-center gap-1 rounded-pill bg-[var(--plum-soft)] text-plum px-2.5 py-0.5 font-semibold">
              🏡 Also from {buddy.homeState}
            </span>
          )}
        </div>
      </div>

      {/* Combined Order & Animated Split Breakdown */}
      <div className="rounded-card bg-surface border border-line card-tactile p-4 space-y-3">
        <div className="flex items-center gap-3">
          <DishPlate dishId={dish.id} emoji={dish.emoji} gradient={dish.plateGradient} size="sm" steaming />
          <div className="min-w-0 flex-1">
            <p className="font-display font-semibold text-[16px] text-ink truncate">{dish.name}</p>
            <p className="text-[11.5px] text-muted truncate">
              {dish.restaurant} · {order.dropPoint} · ~{order.etaMins} min
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-surface-2 p-3 space-y-1.5 text-[12.5px]">
          <div className="flex justify-between text-muted">
            <span>Dish ₹{order.split.dishPrice} ÷ 2</span>
            <span className="font-semibold text-ink tabular-nums">
              ₹{order.split.dishHalf} each
            </span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Delivery ₹{order.split.deliveryFee} ÷ 2</span>
            <span className="font-semibold text-ink tabular-nums">
              ₹{order.split.deliveryHalf} each
            </span>
          </div>
          {order.dualBoxPackaging ? (
            <div className="flex justify-between text-muted">
              <span>2 sealed half-boxes (₹{order.split.packagingFee} restro fee ÷ 2)</span>
              <span className="font-semibold text-accent-deep tabular-nums">
                +₹{order.split.packagingHalf} each
              </span>
            </div>
          ) : (
            <div className="flex justify-between text-muted">
              <span>Packaging (1 shared box · eco)</span>
              <span className="font-semibold text-ok tabular-nums">₹0 extra</span>
            </div>
          )}
          <div className="pt-2 mt-1 border-t border-dashed border-line flex items-baseline justify-between">
            <span className="font-semibold text-ink">You pay</span>
            <div className="text-right">
              <span className="text-[11.5px] text-muted line-through mr-2 tabular-nums">
                ₹{order.split.soloTotal}
              </span>
              <span className="font-display font-bold text-[22px] text-ink tabular-nums">
                ₹{order.split.perPerson}
              </span>
            </div>
          </div>
        </div>

        {/* Big green shimmering savings count-up */}
        <div className="shimmer-surface rounded-2xl bg-[var(--ok-soft)] border border-ok/30 px-4 py-2.5 flex items-center justify-between">
          <span className="text-[12.5px] font-semibold text-ok">You save vs. solo</span>
          <AnimatedNumber
            value={order.split.savedEach}
            prefix="₹"
            className="font-display font-bold text-[24px] text-ok tabular-nums"
          />
        </div>
      </div>

      {/* Quick Say Hi chat */}
      <div className="rounded-2xl bg-surface border border-line p-3">
        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          className="w-full flex items-center justify-between text-[12.5px] font-semibold text-ink"
        >
          <span className="flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4 text-accent" strokeWidth={1.75} />
            Say hi to {buddy.name}
          </span>
          <span className="text-[11px] text-muted">
            {order.messages.length > 0 ? `${order.messages.length} msgs` : 'Quick messages'}
          </span>
        </button>

        {order.messages.length > 0 && (
          <div className="mt-2 space-y-1.5 max-h-[84px] overflow-y-auto">
            {order.messages.map((m) => (
              <div
                key={m.id}
                className={clsx(
                  'text-[11.5px] px-2.5 py-1.5 rounded-xl max-w-[85%]',
                  m.senderId === user.id
                    ? 'ml-auto bg-accent-soft text-accent-deep font-medium'
                    : 'bg-surface-2 text-ink'
                )}
              >
                <span className="font-semibold">{m.senderName}: </span>
                {m.text}
              </div>
            ))}
          </div>
        )}

        {chatOpen && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {CANNED_CHATS.map((msg) => (
              <button
                key={msg}
                type="button"
                onClick={() => onSendMessage(msg)}
                className="rounded-pill bg-surface-2 hover:bg-accent-soft text-ink hover:text-accent-deep px-2.5 py-1 text-[11px] font-medium transition-colors"
              >
                {msg}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Pay button (simulated with real two-sided pre-auth anti-flake protection in Split View) */}
      <div>
        <div className="mb-2.5 rounded-xl bg-surface-2 border border-line/70 px-3 py-2 flex items-center gap-2 text-[11px] text-muted">
          <Lock className="w-3.5 h-3.5 text-ok shrink-0" strokeWidth={2} />
          <span>
            <strong className="text-ink">Anti-flake UPI hold:</strong> order reaches kitchen only
            when both shares lock ·{' '}
            {order.dualBoxPackaging
              ? dish.splitPackaging ?? '2 sealed half-boxes'
              : '1 standard shared box (₹0 extra)'}
            .
          </span>
        </div>

        {iHavePaid ? (
          <div className="rounded-2xl bg-[var(--ok-soft)] border border-ok/30 p-3.5 text-center space-y-2">
            <p className="text-[13px] font-semibold text-ok">
              ✓ Your ₹{order.split.perPerson} UPI hold is locked
            </p>
            <p className="text-[11.5px] text-muted">
              Waiting for <strong>{buddy.name}</strong> to lock their ₹{order.split.perPerson} hold
              on the other phone…
            </p>
            <Button variant="secondary" size="sm" fullWidth onClick={onForceBuddyConfirm}>
              Simulate {buddy.name}&apos;s confirmation now
            </Button>
          </div>
        ) : (
          <>
            {buddyHasPaid && (
              <div className="mb-2 rounded-xl bg-accent-soft border border-accent/35 px-3 py-1.5 text-center text-[11.5px] font-semibold text-accent-deep">
                ✓ {buddy.name} locked ₹{order.split.perPerson} — tap below to fire the kitchen order!
              </div>
            )}
            <Button variant="primary" size="lg" fullWidth onClick={onPay}>
              Pay ₹{order.split.perPerson} · Lock UPI Hold
            </Button>
          </>
        )}

        <p className="text-center text-[11px] text-muted mt-1.5">
          Simulated checkout · No real payment is charged.
        </p>
      </div>
    </motion.div>
  );
}

/* ---------- S5: Handoff & Eat Together ---------- */
function HandoffView({
  user,
  buddy,
  dish,
  order,
  onAdvance,
  onSendMessage,
  onDone,
  onFeedback,
}: {
  user: ReturnType<typeof useAppStore.getState>['users'][string];
  buddy: ReturnType<typeof useAppStore.getState>['users'][string];
  dish: (typeof DISHES)[number];
  order: GroupOrder;
  onAdvance: () => void;
  onSendMessage: (text: string) => void;
  onDone: () => void;
  onFeedback: (msg: string, tone?: 'default' | 'ok' | 'warn') => void;
}) {
  const [rated, setRated] = useState<'smooth' | 'reported' | null>(null);
  const currentStepIdx = Math.min(
    STATUS_STEPS.length - 1,
    ORDER_STATUS_SEQUENCE.indexOf(order.status)
  );
  const reachedGate = order.status === 'AT_GATE' || order.status === 'DELIVERED';

  return (
    <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ok">
            Combined order active
          </p>
          <h1 className="font-display text-[22px] font-semibold text-ink leading-tight">
            {reachedGate ? 'Order reached the gate!' : `Heading to ${order.dropPoint}`}
          </h1>
        </div>
        <DishPlate dishId={dish.id} emoji={dish.emoji} gradient={dish.plateGradient} size="sm" steaming />
      </div>

      {/* Celebration card when reached */}
      {reachedGate && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="rounded-card bg-gradient-to-br from-accent/15 via-[var(--ok-soft)] to-surface border border-ok/35 p-5 text-center shadow-warm"
        >
          <div className="text-3xl mb-1" aria-hidden="true">
            🍛
          </div>
          <h2 className="font-display text-[24px] font-semibold text-ink">
            You ate together!
          </h2>
          <p className="text-[13px] text-muted mt-1">
            You &amp; <strong>{buddy.name}</strong> split {dish.name} and saved{' '}
            <strong className="text-ok">₹{order.split.savedEach}</strong> each.
          </p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className="inline-flex items-center gap-1 rounded-pill bg-accent text-white px-3 py-1 text-[11.5px] font-bold shadow-warm-sm">
              +1 Half-Plate
            </span>
            <span className="inline-flex items-center gap-1 rounded-pill bg-surface border border-line px-3 py-1 text-[11.5px] font-semibold text-ink">
              <Flame className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
              {user.halfPlateStreak}-split streak
            </span>
          </div>
          <p className="text-[11.5px] text-ok font-medium mt-3">
            Pocket Meter updated live (−₹{order.split.perPerson})
          </p>

          {/* Quick Campus Safety Check-in */}
          <div className="mt-3 pt-3 border-t border-ok/20 flex items-center justify-center gap-2">
            {rated === null ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setRated('smooth');
                    onFeedback(`Thanks! ${buddy.name} gets a Verified Smooth Handoff badge.`, 'ok');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-pill bg-surface border border-ok/30 px-3 py-1.5 text-[11.5px] font-semibold text-ok hover:bg-[var(--ok-soft)] transition"
                >
                  <ThumbsUp className="w-3.5 h-3.5" strokeWidth={2} />
                  Smooth handoff
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRated('reported');
                    onFeedback('Simulated safety check logged · Campus support notified.', 'warn');
                  }}
                  className="inline-flex items-center gap-1 rounded-pill bg-surface border border-line px-2.5 py-1.5 text-[11px] font-medium text-muted hover:text-bad transition"
                >
                  <Flag className="w-3 h-3" strokeWidth={2} />
                  Report issue
                </button>
              </>
            ) : (
              <span className="text-[11.5px] font-semibold text-ok">
                {rated === 'smooth'
                  ? `✓ Rated smooth handoff with ${buddy.name}`
                  : 'Safety report recorded (simulated)'}
              </span>
            )}
          </div>

          <Button variant="primary" fullWidth className="mt-3.5" onClick={onDone}>
            View updated Pocket Meter
          </Button>
        </motion.div>
      )}

      {/* Perforated Luxury Hostel Gate Boarding-Pass OTP Ticket */}
      <div className="relative rounded-card bg-surface border border-line card-tactile overflow-hidden">
        {/* Top stub */}
        <div className="px-4 pt-3.5 pb-3 bg-gradient-to-r from-accent-soft/65 via-surface to-surface flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent-deep flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-accent" strokeWidth={2.2} />
              Half-Plate Gate Pass
            </p>
            <p className="font-display text-[16px] font-semibold text-ink mt-0.5">
              {order.dropPoint} · {dish.name}
            </p>
          </div>
          <span className="rounded-pill bg-surface border border-line px-2.5 py-1 text-[10.5px] font-semibold text-ink">
            with {buddy.name}
          </span>
        </div>

        {/* Perforation line with curved side punch notches */}
        <div className="relative flex items-center justify-between" aria-hidden="true">
          <span className="w-3.5 h-7 -ml-[1px] rounded-r-full bg-bg border-y border-r border-line" />
          <div className="flex-1 border-t-[1.5px] border-dashed border-line mx-2" />
          <span className="w-3.5 h-7 -mr-[1px] rounded-l-full bg-bg border-y border-l border-line" />
        </div>

        {/* Bottom OTP stamp */}
        <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-3">
          <div className="text-[11.5px] text-muted leading-snug">
            <p className="font-semibold text-ink">Show rider at handoff</p>
            <p>
              Block {buddy.block} ·{' '}
              {order.dualBoxPackaging ? '2 sealed half-boxes' : '1 shared box (eco)'}
            </p>
          </div>
          <div className="shimmer-surface rounded-2xl bg-gradient-to-br from-accent-soft to-accent/20 border border-accent/35 px-4 py-2 shadow-warm-sm">
            <span className="font-display font-bold text-[28px] tracking-[0.18em] text-accent-deep tabular-nums leading-none">
              {order.otp}
            </span>
          </div>
        </div>
      </div>

      {/* Order Status Stepper */}
      <div className="rounded-card bg-surface border border-line p-4 shadow-warm-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-muted">
            Live status
          </h2>
          {!reachedGate && (
            <button
              type="button"
              onClick={onAdvance}
              className="text-[11.5px] font-semibold text-accent-deep underline"
            >
              Advance step
            </button>
          )}
        </div>

        <ol className="space-y-3">
          {STATUS_STEPS.map((step, idx) => {
            const done = idx <= currentStepIdx;
            const current = idx === currentStepIdx;
            return (
              <li key={step.status} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={clsx(
                      'w-6 h-6 rounded-full flex items-center justify-center transition-colors',
                      done ? 'bg-ok text-white' : 'bg-surface-2 border border-line text-muted'
                    )}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </span>
                  {idx < STATUS_STEPS.length - 1 && (
                    <span
                      className={clsx(
                        'w-0.5 h-5 mt-1 rounded-full',
                        idx < currentStepIdx ? 'bg-ok' : 'bg-line'
                      )}
                    />
                  )}
                </div>
                <div className="pt-0.5">
                  <p
                    className={clsx(
                      'text-[13px] font-semibold leading-tight',
                      current ? 'text-accent-deep' : done ? 'text-ink' : 'text-muted'
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="text-[11.5px] text-muted">{step.sub}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Quick chat strip */}
      <div className="rounded-2xl bg-surface border border-line p-3 space-y-2">
        <p className="text-[11.5px] font-semibold text-muted">Quick ping to {buddy.name}</p>
        {order.messages.length > 0 && (
          <div className="space-y-1 max-h-[72px] overflow-y-auto">
            {order.messages.map((m) => (
              <div
                key={m.id}
                className={clsx(
                  'text-[11.5px] px-2.5 py-1 rounded-xl max-w-[85%]',
                  m.senderId === user.id
                    ? 'ml-auto bg-accent-soft text-accent-deep font-medium'
                    : 'bg-surface-2 text-ink'
                )}
              >
                <strong>{m.senderName}:</strong> {m.text}
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-1.5">
          {CANNED_CHATS.map((msg) => (
            <button
              key={msg}
              type="button"
              onClick={() => onSendMessage(msg)}
              className="rounded-pill bg-surface-2 hover:bg-accent-soft text-ink px-2.5 py-1 text-[11px] font-medium"
            >
              {msg}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
