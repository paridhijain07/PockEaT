import {
  ShieldCheck,
  Sun,
  Moon,
  RotateCcw,
  BarChart3,
  Cpu,
  Lock,
  Sparkles,
  Play,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { ALL_STATES } from '../../data/dishes';
import { foodDataSource } from '../../services/swiggyMcpAdapter';
import type { MatchScope } from '../../types';
import { Avatar } from '../../components/Avatar';
import { Wordmark } from '../../components/Wordmark';
import { Button } from '../../components/Button';

interface MeScreenProps {
  userId: string;
}

const SCOPE_OPTIONS: Array<{ value: MatchScope; label: string }> = [
  { value: 'COLLEGE', label: 'Whole college (default)' },
  { value: 'BLOCK', label: 'My hostel block' },
  { value: 'YEAR', label: 'My year' },
  { value: 'BRANCH', label: 'My branch' },
  { value: 'FRIENDS', label: 'Friends first' },
];

export function MeScreen({ userId }: MeScreenProps) {
  const user = useAppStore((s) => s.users[userId]);
  const updateUserProfile = useAppStore((s) => s.updateUserProfile);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const openOnboarding = useAppStore((s) => s.openOnboarding);
  const setShowInsights = useAppStore((s) => s.setShowInsights);

  const theme = useSettingsStore((s) => s.theme);
  const toggleTheme = useSettingsStore((s) => s.toggleTheme);

  return (
    <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Profile</p>
          <h1 className="font-display text-[24px] font-semibold text-ink leading-tight">
            Me &amp; Safety
          </h1>
        </div>
        <Wordmark size="sm" />
      </div>

      {/* Verified Student Card */}
      <div className="rounded-card bg-surface border border-line p-4 shadow-warm flex items-center gap-3.5">
        <Avatar initials={user.initials} bg={user.avatarBg} verified={user.verified} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h2 className="font-display text-[19px] font-semibold text-ink truncate">
              {user.name}
            </h2>
            <span className="inline-flex items-center gap-0.5 rounded-pill bg-[var(--ok-soft)] text-ok px-2 py-0.5 text-[10px] font-semibold">
              <ShieldCheck className="w-3 h-3" strokeWidth={2} />
              Verified
            </span>
          </div>
          <p className="text-[12.5px] text-ink/90 font-medium truncate">{user.collegeName}</p>
          <p className="text-[11.5px] text-muted">
            Block {user.block} · Year {user.year} {user.branch} · Home: {user.homeState}
          </p>
        </div>
      </div>

      {/* Preferences */}
      <div className="rounded-card bg-surface border border-line p-4 space-y-3.5 shadow-warm-sm">
        <h3 className="text-[12px] font-semibold uppercase tracking-wider text-muted">
          Preferences
        </h3>

        <div className="space-y-1.5">
          <label htmlFor={`home-state-${userId}`} className="text-[12.5px] font-semibold text-ink block">
            Home state (Roots)
          </label>
          <select
            id={`home-state-${userId}`}
            value={user.homeState}
            onChange={(e) => updateUserProfile(userId, { homeState: e.target.value })}
            className="w-full min-h-[42px] rounded-btn bg-surface-2 border border-line px-3 text-[13px] text-ink focus:border-accent focus:outline-none"
          >
            {ALL_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`scope-${userId}`} className="text-[12.5px] font-semibold text-ink block">
            Default Half-Plate scope
          </label>
          <select
            id={`scope-${userId}`}
            value={user.defaultScope}
            onChange={(e) =>
              updateUserProfile(userId, { defaultScope: e.target.value as MatchScope })
            }
            className="w-full min-h-[42px] rounded-btn bg-surface-2 border border-line px-3 text-[13px] text-ink focus:border-accent focus:outline-none"
          >
            {SCOPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {theme === 'light' ? (
              <Sun className="w-4 h-4 text-accent" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4 text-accent" strokeWidth={1.75} />
            )}
            <span className="text-[13px] font-semibold text-ink">
              {theme === 'light' ? 'Warm Light theme' : 'Cozy Dark theme'}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label="Toggle dark theme"
            onClick={toggleTheme}
            className={`w-12 h-7 rounded-full transition-colors ${
              theme === 'dark' ? 'bg-accent' : 'bg-line'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Quick Demo Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="secondary" size="md" onClick={() => setShowInsights(true)}>
          <BarChart3 className="w-4 h-4 text-plum" strokeWidth={1.9} />
          Swiggy View
        </Button>
        <Button variant="secondary" size="md" onClick={openOnboarding}>
          <Play className="w-4 h-4 text-accent" strokeWidth={1.9} />
          Onboarding
        </Button>
      </div>

      <Button variant="danger" fullWidth onClick={resetDemo}>
        <RotateCcw className="w-4 h-4" strokeWidth={2} />
        Reset demo scenario
      </Button>

      {/* About, Privacy & MCP Data Source */}
      <div className="rounded-card bg-surface border border-line p-4 space-y-3 shadow-warm-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-[16px] font-semibold text-ink flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-accent" strokeWidth={2} />
            About PockEaT
          </h3>
          <span className="inline-flex items-center gap-1 rounded-pill bg-surface-2 border border-line px-2.5 py-0.5 text-[10.5px] font-semibold text-ink">
            <Cpu className="w-3 h-3 text-accent" strokeWidth={2} />
            {foodDataSource.label}
          </span>
        </div>

        <p className="text-[12px] text-muted leading-relaxed">
          <em>Eat what you crave, from home, with a buddy, within your pocket.</em> A campus layer
          combining Half-Plate dish sharing, Pocket Meter budgeting, Roots regional discovery, and
          Mood Picks.
        </p>

        <div className="rounded-2xl bg-surface-2/80 p-3 space-y-1.5 text-[11.5px] text-muted">
          <p className="font-semibold text-ink flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-ok" strokeWidth={2} />
            Privacy &amp; Safety Principles
          </p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Matching is college-only; you choose block, year, branch, friends, or campus.</li>
            <li>Opt-in only — nobody is matched unless they tap &ldquo;I&apos;ll take half&rdquo;.</li>
            <li>Handoff happens only at public drop points, never private hostel rooms.</li>
            <li>Mood is chosen or typed by you — never guessed or profiled from behaviour.</li>
            <li>Parent top-up reveals the budget cap only, never individual orders.</li>
          </ul>
        </div>

        <p className="text-[11px] text-muted/90 pt-1 border-t border-line/70">
          Concept prototype for Swiggy Food for Thought 2.0 — not an official Swiggy product. Data
          source adapter uses {foodDataSource.label} (Swiggy MCP stub ready for verified tool
          wiring).
        </p>
      </div>
    </div>
  );
}
