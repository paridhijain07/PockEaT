import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  RotateCcw,
  Columns2,
  BarChart3,
  Flame,
  FastForward,
  Sparkles,
  CheckCircle2,
  Play,
  Sliders,
  Cpu,
} from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../store/useAppStore';
import {
  getMcpTraceLog,
  subscribeMcpTrace,
  type McpTraceEntry,
} from '../../services/swiggyMcpAdapter';

const SCRIPT_STEPS = [
  'Priya Home · Bihar, ₹180 left (Safe today ₹30)',
  'Tap Homesick chip → Litti Chokha rises #1',
  'Open dish sheet → Pocket impact & Half-Plate ₹95',
  'Tap Half-Plate → Whole college → "I\'ll take half"',
  'Radar match → Rohan accepts → Match found!',
  'Split breakdown counts up: Save ₹95',
  'Order advances → OTP → "You ate together"',
  'Roots tab → Cuisine gap → "Request on campus"',
  'Insights (Swiggy view) → KPIs & Unit Economics',
];

export function DemoDirector() {
  const open = useAppStore((s) => s.showDemoDirector);
  const setOpen = useAppStore((s) => s.setShowDemoDirector);
  const splitView = useAppStore((s) => s.splitView);
  const toggleSplitView = useAppStore((s) => s.toggleSplitView);
  const showInsights = useAppStore((s) => s.showInsights);
  const toggleInsights = useAppStore((s) => s.toggleInsights);
  const monthEndForced = useAppStore((s) => s.monthEndForced);
  const setMonthEndForced = useAppStore((s) => s.setMonthEndForced);
  const autoMatchSeconds = useAppStore((s) => s.autoMatchSeconds);
  const setAutoMatchSeconds = useAppStore((s) => s.setAutoMatchSeconds);
  const autoAdvanceOrder = useAppStore((s) => s.autoAdvanceOrder);
  const setAutoAdvanceOrder = useAppStore((s) => s.setAutoAdvanceOrder);
  const loadBiharScenario = useAppStore((s) => s.loadBiharScenario);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const openOnboarding = useAppStore((s) => s.openOnboarding);
  const advanceGroupOrderStatus = useAppStore((s) => s.advanceGroupOrderStatus);
  const triggerAutoMatchForRequest = useAppStore((s) => s.triggerAutoMatchForRequest);

  // Derive active script step automatically from app state
  const priyaUi = useAppStore((s) => s.phoneUi.u1);
  const requests = useAppStore((s) => s.requests);
  const groupOrders = useAppStore((s) => s.groupOrders);
  const requestedGapStates = useAppStore((s) => s.requestedGapStates);

  const [showMcpTrace, setShowMcpTrace] = useState(false);
  const [mcpTraces, setMcpTraces] = useState<McpTraceEntry[]>(() => getMcpTraceLog());

  useEffect(() => {
    return subscribeMcpTrace(() => setMcpTraces(getMcpTraceLog()));
  }, []);

  const openPriyaReq = requests.find((r) => r.userId === 'u1' && r.status === 'OPEN');
  const activeOrder = groupOrders[0];

  const allBuddiesPaid =
    activeOrder &&
    activeOrder.userIds.every((uid) => activeOrder.paidByUserIds.includes(uid));

  let activeStepIndex = 0;
  if (showInsights) {
    activeStepIndex = 8;
  } else if (priyaUi.activeTab === 'roots' || requestedGapStates.length > 0) {
    activeStepIndex = 7;
  } else if (allBuddiesPaid) {
    activeStepIndex = 6;
  } else if (activeOrder) {
    activeStepIndex = 5;
  } else if (openPriyaReq) {
    activeStepIndex = 4;
  } else if (priyaUi.halfPlateSetupDishId) {
    activeStepIndex = 3;
  } else if (priyaUi.selectedDishId) {
    activeStepIndex = 2;
  } else if (priyaUi.activeMoods.includes('homesick')) {
    activeStepIndex = 1;
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ x: 340, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 340, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          aria-label="Demo Director Panel"
          className="fixed top-4 right-4 bottom-4 z-50 w-[320px] max-w-[calc(100vw-32px)] rounded-[28px] bg-surface/95 backdrop-blur-xl border border-line shadow-warm-lg flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-line flex items-center justify-between bg-surface-2/60">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-accent" strokeWidth={2} />
              <div>
                <h2 className="font-display text-[15px] font-semibold text-ink leading-tight">
                  Demo Director
                </h2>
                <p className="text-[10.5px] text-muted">Keys: D · S · I · R</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Demo Director"
              className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:bg-surface-2 hover:text-ink"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12.5px]">
            {/* Scenario Seed */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={loadBiharScenario}
                className="w-full min-h-[42px] rounded-btn bg-gradient-to-r from-accent to-accent-deep text-white font-semibold px-3.5 py-2 flex items-center justify-center gap-1.5 shadow-glow hover:brightness-105 transition"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2} />
                Load Bihar Scenario
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleSplitView}
                  className={clsx(
                    'min-h-[38px] rounded-btn border px-2.5 py-1.5 font-semibold flex items-center justify-center gap-1.5 transition',
                    splitView
                      ? 'bg-accent-soft text-accent-deep border-accent'
                      : 'bg-surface text-ink border-line hover:bg-surface-2'
                  )}
                >
                  <Columns2 className="w-3.5 h-3.5" strokeWidth={2} />
                  Split View
                </button>
                <button
                  type="button"
                  onClick={toggleInsights}
                  className={clsx(
                    'min-h-[38px] rounded-btn border px-2.5 py-1.5 font-semibold flex items-center justify-center gap-1.5 transition',
                    showInsights
                      ? 'bg-[var(--plum-soft)] text-plum border-plum/40'
                      : 'bg-surface text-ink border-line hover:bg-surface-2'
                  )}
                >
                  <BarChart3 className="w-3.5 h-3.5" strokeWidth={2} />
                  Swiggy View
                </button>
              </div>
            </div>

            {/* Live Match & Order Controls */}
            <div className="rounded-2xl bg-surface-2/80 border border-line/80 p-3 space-y-3">
              <div>
                <div className="flex justify-between text-[11.5px] font-semibold text-ink mb-1">
                  <span>Auto-match delay</span>
                  <span className="tabular-nums text-accent-deep">
                    {splitView ? 'Paused (Split)' : `${autoMatchSeconds}s`}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={15}
                  step={1}
                  value={autoMatchSeconds}
                  onChange={(e) => setAutoMatchSeconds(Number(e.target.value))}
                  aria-label="Auto-match delay in seconds"
                  className="w-full warm-slider"
                />
              </div>

              {openPriyaReq && (
                <button
                  type="button"
                  onClick={() => triggerAutoMatchForRequest(openPriyaReq.id)}
                  className="w-full min-h-[36px] rounded-btn bg-ok text-white font-semibold text-[12px] flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" strokeWidth={2} />
                  Match with Rohan now
                </button>
              )}

              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-ink flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
                  Force Month-end mode
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={monthEndForced === true}
                  onClick={() => setMonthEndForced(monthEndForced === true ? false : true)}
                  className={`w-10 h-5 rounded-full transition-colors ${
                    monthEndForced === true ? 'bg-accent' : 'bg-line'
                  }`}
                >
                  <span
                    className={`block w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${
                      monthEndForced === true ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-ink">Auto-advance order</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoAdvanceOrder}
                  onClick={() => setAutoAdvanceOrder(!autoAdvanceOrder)}
                  className={`w-10 h-5 rounded-full transition-colors ${
                    autoAdvanceOrder ? 'bg-ok' : 'bg-line'
                  }`}
                >
                  <span
                    className={`block w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${
                      autoAdvanceOrder ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {activeOrder && activeOrder.status !== 'DELIVERED' && (
                <button
                  type="button"
                  onClick={() => advanceGroupOrderStatus(activeOrder.id)}
                  className="w-full min-h-[36px] rounded-btn bg-surface border border-line text-ink font-semibold text-[12px] flex items-center justify-center gap-1.5 hover:bg-surface-2"
                >
                  <FastForward className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
                  Advance order status
                </button>
              )}
            </div>

            {/* 9-Step Demo Script Tracker */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-2">
                90–120s Demo Path (Section 9.3)
              </p>
              <ol className="space-y-1.5">
                {SCRIPT_STEPS.map((label, idx) => {
                  const done = idx < activeStepIndex;
                  const current = idx === activeStepIndex;
                  return (
                    <li
                      key={label}
                      className={clsx(
                        'rounded-xl px-2.5 py-1.5 text-[11.5px] flex items-start gap-2 transition-colors',
                        current
                          ? 'bg-accent-soft text-accent-deep font-semibold border border-accent/30'
                          : done
                          ? 'text-muted'
                          : 'text-ink/80'
                      )}
                    >
                      <span className="shrink-0 mt-0.5">
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-ok" strokeWidth={2.2} />
                        ) : (
                          <span
                            className={clsx(
                              'w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] font-bold',
                              current ? 'bg-accent text-white' : 'bg-surface-2 text-muted'
                            )}
                          >
                            {idx + 1}
                          </span>
                        )}
                      </span>
                      <span className="leading-snug">{label}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Live Swiggy MCP Adapter Trace (collapsible) */}
            <div className="rounded-2xl bg-surface-2/80 border border-line/80 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowMcpTrace(!showMcpTrace)}
                className="w-full px-3 py-2 flex items-center justify-between text-[11.5px] font-semibold text-ink"
              >
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
                  MCP Adapter Trace ({mcpTraces.length})
                </span>
                <span className="text-[10px] text-muted uppercase">
                  {showMcpTrace ? 'Hide' : 'Mock'}
                </span>
              </button>
              {showMcpTrace && (
                <div className="px-3 pb-2.5 space-y-1 border-t border-line/70 pt-2 max-h-[120px] overflow-y-auto">
                  {mcpTraces.slice(0, 4).map((t) => (
                    <p key={t.id} className="text-[10.5px] text-muted leading-snug">
                      <span className="font-mono font-semibold text-accent-deep">{t.tool}()</span>{' '}
                      {t.summary}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Utilities */}
            <div className="pt-2 border-t border-line flex gap-2">
              <button
                type="button"
                onClick={openOnboarding}
                className="flex-1 min-h-[36px] rounded-btn bg-surface border border-line text-[11.5px] font-semibold text-ink hover:bg-surface-2"
              >
                Onboarding
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="flex-1 min-h-[36px] rounded-btn bg-[var(--bad-soft)] text-bad text-[11.5px] font-semibold flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                Reset (R)
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
