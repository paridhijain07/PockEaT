import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { PhoneFrame } from './PhoneFrame';
import { BottomTabBar } from './BottomTabBar';
import { ToastStack } from '../components/ToastStack';
import { HomeScreen } from '../features/home/HomeScreen';
import { RootsScreen } from '../features/roots/RootsScreen';
import { HalfPlateScreen } from '../features/halfplate/HalfPlateScreen';
import { PocketScreen } from '../features/pocket/PocketScreen';
import { MeScreen } from '../features/me/MeScreen';
import { DishDetailSheet } from '../features/halfplate/DishDetailSheet';
import { HalfPlateRequestSheet } from '../features/halfplate/HalfPlateRequestSheet';
import { OnboardingFlow } from '../features/onboarding/OnboardingFlow';

interface PhoneInstanceProps {
  userId: 'u1' | 'u2';
  showUserLabel?: boolean;
  compact?: boolean;
}

export function PhoneInstance({
  userId,
  showUserLabel = false,
  compact = false,
}: PhoneInstanceProps) {
  const user = useAppStore((s) => s.users[userId]);
  const activeTab = useAppStore((s) => s.phoneUi[userId].activeTab);
  const activeMoods = useAppStore((s) => s.phoneUi[userId].activeMoods);
  const setTab = useAppStore((s) => s.setTab);
  const showOnboarding = useAppStore((s) => s.showOnboarding);
  const requests = useAppStore((s) => s.requests);
  const groupOrders = useAppStore((s) => s.groupOrders);

  // Badge count on Half-Plate tab: active orders or open campus requests
  const halfPlateBadge = useMemo(() => {
    const activeOrderCount = groupOrders.filter((o) => o.userIds.includes(userId)).length;
    if (activeOrderCount > 0) return activeOrderCount;
    const now = Date.now();
    const openReqs = requests.filter(
      (r) => r.status === 'OPEN' && r.collegeId === user.collegeId && r.expiresAt > now
    ).length;
    return openReqs;
  }, [groupOrders, requests, userId, user.collegeId]);

  return (
    <PhoneFrame
      compact={compact}
      moodTint={activeMoods[0]}
      badgeLabel={showUserLabel ? `${user.name} · ${user.homeState}` : undefined}
      badgeSub={showUserLabel ? `Block ${user.block} · Yr ${user.year} ${user.branch}` : undefined}
    >
      {/* Top toast notifications (shown on primary phone or sole phone) */}
      {userId === 'u1' && <ToastStack />}

      {/* Active tab screen with subtle upward fade-slide */}
      <AnimatePresence mode="wait">
        <motion.main
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="flex-1 flex flex-col min-h-0 overflow-hidden"
        >
          {activeTab === 'home' && <HomeScreen userId={userId} />}
          {activeTab === 'roots' && <RootsScreen userId={userId} />}
          {activeTab === 'halfplate' && <HalfPlateScreen userId={userId} />}
          {activeTab === 'pocket' && <PocketScreen userId={userId} />}
          {activeTab === 'me' && <MeScreen userId={userId} />}
        </motion.main>
      </AnimatePresence>

      {/* Bottom 5-tab bar */}
      <BottomTabBar
        activeTab={activeTab}
        onSelect={(tab) => setTab(userId, tab)}
        phoneId={userId}
        halfPlateBadge={halfPlateBadge}
      />

      {/* Per-phone draggable bottom sheets */}
      <DishDetailSheet userId={userId} />
      <HalfPlateRequestSheet userId={userId} />

      {/* 3-step onboarding overlay (on primary phone u1) */}
      {userId === 'u1' && showOnboarding && <OnboardingFlow />}
    </PhoneFrame>
  );
}
