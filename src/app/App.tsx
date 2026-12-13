import { lazy, Suspense, useEffect, useState } from 'react';
import { Columns2, BarChart3, Sliders, RotateCcw } from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../store/useAppStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { Wordmark } from '../components/Wordmark';
import { PhoneInstance } from './PhoneInstance';
import { DemoDirector } from '../features/demo/DemoDirector';

const InsightsDashboard = lazy(() => import('../features/insights/InsightsDashboard'));

export function App() {
  const splitView = useAppStore((s) => s.splitView);
  const splitActiveFallbackUser = useAppStore((s) => s.splitActiveFallbackUser);
  const showInsights = useAppStore((s) => s.showInsights);
  const showDemoDirector = useAppStore((s) => s.showDemoDirector);
  const requests = useAppStore((s) => s.requests);
  const autoMatchSeconds = useAppStore((s) => s.autoMatchSeconds);

  const toggleSplitView = useAppStore((s) => s.toggleSplitView);
  const setSplitFallbackUser = useAppStore((s) => s.setSplitFallbackUser);
  const toggleInsights = useAppStore((s) => s.toggleInsights);
  const toggleDemoDirector = useAppStore((s) => s.toggleDemoDirector);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const triggerAutoMatchForRequest = useAppStore((s) => s.triggerAutoMatchForRequest);

  const theme = useSettingsStore((s) => s.theme);
  const hasExplicitTheme = useSettingsStore((s) => s.hasExplicitTheme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  // Apply data-theme attribute to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#14110E' : '#FFF8F0');
    }
  }, [theme]);

  // Respect prefers-color-scheme unless user toggled manually
  useEffect(() => {
    if (hasExplicitTheme || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      if (!useSettingsStore.getState().hasExplicitTheme) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [hasExplicitTheme, setTheme]);

  // Track viewport width for graceful split-view degradation below 1100px
  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Global auto-match watcher: persists across tab switches, automatically pauses during Split View
  // so the presenter can manually accept on the second phone without interruption.
  const firstOpenRequest = requests.find((r) => r.status === 'OPEN');
  useEffect(() => {
    if (!firstOpenRequest || splitView) return;
    const timer = window.setTimeout(() => {
      triggerAutoMatchForRequest(firstOpenRequest.id);
    }, autoMatchSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [firstOpenRequest?.id, splitView, autoMatchSeconds, triggerAutoMatchForRequest]);

  // Global demo keyboard shortcuts: D, S, I, R
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'd') {
        e.preventDefault();
        toggleDemoDirector();
      } else if (key === 's') {
        e.preventDefault();
        toggleSplitView();
      } else if (key === 'i') {
        e.preventDefault();
        toggleInsights();
      } else if (key === 'r') {
        e.preventDefault();
        resetDemo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleDemoDirector, toggleSplitView, toggleInsights, resetDemo]);

  const canRenderDualFrames = splitView && viewportWidth >= 1100;
  const showCompactSplitSwitcher = splitView && viewportWidth < 1100;

  return (
    <>
      {showInsights ? (
        <Suspense
          fallback={
            <div className="min-h-screen w-full studio-backdrop flex items-center justify-center p-6">
              <div className="rounded-card bg-surface border border-line px-6 py-5 shadow-warm text-center space-y-2">
                <Wordmark size="md" />
                <p className="text-[13px] text-muted">Loading Insights dashboard…</p>
              </div>
            </div>
          }
        >
          <InsightsDashboard />
        </Suspense>
      ) : (
        <div className="min-h-[100dvh] w-full md:studio-backdrop flex flex-col">
          {/* Desktop Studio Bar (floating frosted glass keynote header, hidden on mobile <768px) */}
          <header className="hidden md:flex items-center justify-between px-6 py-3 shrink-0">
            <div className="flex items-center gap-3 warm-glass border rounded-pill px-4 py-1.5 shadow-warm-sm">
              <Wordmark size="sm" />
              <span className="h-4 w-px bg-line hidden lg:inline-block" />
              <span className="text-[12px] text-muted hidden lg:inline font-medium">
                Eat what you crave, from home, with a buddy, within your pocket.
              </span>
            </div>

            <div className="flex items-center gap-2 warm-glass border rounded-pill p-1.5 shadow-warm-sm">
              <button
                type="button"
                onClick={toggleSplitView}
                className={clsx(
                  'min-h-[34px] rounded-pill border px-3.5 text-[12px] font-semibold inline-flex items-center gap-1.5 transition',
                  splitView
                    ? 'bg-accent text-white border-accent shadow-glow'
                    : 'bg-surface/80 text-ink border-transparent hover:bg-surface-2'
                )}
              >
                <Columns2 className="w-3.5 h-3.5" strokeWidth={2} />
                Split View (S)
              </button>

              <button
                type="button"
                onClick={toggleInsights}
                className="min-h-[34px] rounded-pill bg-surface/80 text-ink border border-transparent hover:bg-surface-2 px-3.5 text-[12px] font-semibold inline-flex items-center gap-1.5 transition"
              >
                <BarChart3 className="w-3.5 h-3.5 text-plum" strokeWidth={2} />
                Swiggy View (I)
              </button>

              <button
                type="button"
                onClick={toggleDemoDirector}
                className={clsx(
                  'min-h-[34px] rounded-pill border px-3.5 text-[12px] font-semibold inline-flex items-center gap-1.5 transition',
                  showDemoDirector
                    ? 'bg-ink text-bg border-ink'
                    : 'bg-surface/80 text-ink border-transparent hover:bg-surface-2'
                )}
              >
                <Sliders className="w-3.5 h-3.5" strokeWidth={2} />
                Director (D)
              </button>

              <button
                type="button"
                onClick={resetDemo}
                title="Reset demo (R)"
                aria-label="Reset demo scenario"
                className="w-8 h-8 rounded-full bg-surface/80 text-muted hover:text-ink flex items-center justify-center transition"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          </header>

          {/* Compact Split View Switcher when viewport < 1100px */}
          {showCompactSplitSwitcher && (
            <div className="flex justify-center py-2 px-4 bg-surface/90 md:bg-transparent border-b md:border-b-0 border-line shrink-0">
              <div className="inline-flex rounded-pill bg-surface border border-line p-1 shadow-warm-sm">
                <button
                  type="button"
                  onClick={() => setSplitFallbackUser('u1')}
                  className={clsx(
                    'rounded-pill px-4 py-1.5 text-[12px] font-semibold transition',
                    splitActiveFallbackUser === 'u1'
                      ? 'bg-accent text-white shadow-sm'
                      : 'text-muted hover:text-ink'
                  )}
                >
                  Priya (Bihar · Block B)
                </button>
                <button
                  type="button"
                  onClick={() => setSplitFallbackUser('u2')}
                  className={clsx(
                    'rounded-pill px-4 py-1.5 text-[12px] font-semibold transition',
                    splitActiveFallbackUser === 'u2'
                      ? 'bg-plum text-white shadow-sm'
                      : 'text-muted hover:text-ink'
                  )}
                >
                  Rohan (Bihar · Block C)
                </button>
              </div>
            </div>
          )}

          {/* Main Stage: Single Phone or Dual Split-View Phones */}
          <div className="flex-1 flex items-center justify-center md:px-6 md:pb-5">
            {canRenderDualFrames ? (
              <div className="flex items-start justify-center gap-6 lg:gap-10">
                <PhoneInstance userId="u1" showUserLabel compact />
                <PhoneInstance userId="u2" showUserLabel compact />
              </div>
            ) : (
              <PhoneInstance
                userId={showCompactSplitSwitcher ? splitActiveFallbackUser : 'u1'}
                showUserLabel={showCompactSplitSwitcher}
              />
            )}
          </div>
        </div>
      )}

      {/* Floating Demo Director */}
      <DemoDirector />
    </>
  );
}
