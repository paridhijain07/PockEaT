import { useEffect, useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  ArrowLeft,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Sliders,
  ClipboardList,
  Building2,
  CalendarRange,
  Store,
  Cpu,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import surveyRaw from '../../data/survey.json';
import {
  foodDataSource,
  getMcpTraceLog,
  subscribeMcpTrace,
  type McpTraceEntry,
} from '../../services/swiggyMcpAdapter';
import {
  computeUnitEconomics,
  DEFAULT_ECONOMICS_INPUTS,
  type UnitEconomicsInputs,
} from '../../lib/insights';
import type { SurveyData } from '../../types';
import { Wordmark } from '../../components/Wordmark';
import { DataTag } from '../../components/Badge';
import { AnimatedNumber } from '../../components/AnimatedNumber';

const surveyData = surveyRaw as SurveyData;

const MATCH_BY_HOUR = [
  { hour: '8 AM', matchRate: 34 },
  { hour: '10 AM', matchRate: 42 },
  { hour: '12 PM', matchRate: 78 },
  { hour: '1 PM', matchRate: 88 },
  { hour: '3 PM', matchRate: 48 },
  { hour: '5 PM', matchRate: 62 },
  { hour: '8 PM', matchRate: 91 },
  { hour: '9 PM', matchRate: 86 },
  { hour: '11 PM', matchRate: 74 },
  { hour: '1 AM', matchRate: 59 },
];

const HOSTEL_ZONES = [
  {
    block: 'Block A',
    density: 'High',
    ordersPerWeek: 310,
    peakWindow: '8:30 PM – 10:00 PM',
    topMood: 'Exam stress',
    intensity: 0.78,
  },
  {
    block: 'Block B',
    density: 'Peak',
    ordersPerWeek: 425,
    peakWindow: '1:00 PM & 9:00 PM',
    topMood: 'Homesick',
    intensity: 0.95,
  },
  {
    block: 'Block C',
    density: 'High',
    ordersPerWeek: 370,
    peakWindow: '9:00 PM – 11:30 PM',
    topMood: 'Late night',
    intensity: 0.85,
  },
  {
    block: 'Block D',
    density: 'Growing',
    ordersPerWeek: 245,
    peakWindow: '12:30 PM – 2:00 PM',
    topMood: 'Broke but hungry',
    intensity: 0.62,
  },
];

const PILOT_WEEKS = [
  {
    phase: 'Weeks 1–2',
    title: 'Pocket Meter + Half-Plate',
    desc: 'Launch verified campus ID gating, 10-min fixed lunch/dinner windows, and Hostel Gate drop-point OTPs.',
    metrics: ['≥65% 10-min match rate', '−50% delivery cost/user', '0 private-room drops'],
  },
  {
    phase: 'Weeks 3–4',
    title: 'Mood Picks + Hinglish Search',
    desc: 'Roll out opt-in mood chips, Hinglish free-text ranking, and transparent "Why this?" cards.',
    metrics: ['+22% browse-to-cart', 'Month-end retention', 'Opt-in only mood'],
  },
  {
    phase: 'Weeks 5–6',
    title: 'Roots + Cuisine-Gap Report',
    desc: 'Surface home-state dishes, aggregate "Request on campus" votes, and onboard top 3 unmet regional vendors.',
    metrics: ['Top 3 gap vendors live', '2x regional conversion', 'Go/No-Go scale gate'],
  },
];

export default function InsightsDashboard() {
  const setShowInsights = useAppStore((s) => s.setShowInsights);
  const cuisineGaps = useAppStore((s) => s.cuisineGaps);

  const [econ, setEcon] = useState<UnitEconomicsInputs>(DEFAULT_ECONOMICS_INPUTS);
  const [showFormula, setShowFormula] = useState(false);
  const [mcpTraces, setMcpTraces] = useState<McpTraceEntry[]>(() => getMcpTraceLog());

  useEffect(() => {
    return subscribeMcpTrace(() => setMcpTraces(getMcpTraceLog()));
  }, []);

  const econOut = useMemo(() => computeUnitEconomics(econ), [econ]);

  const topGaps = useMemo(() => {
    return [...cuisineGaps]
      .map((g) => ({
        ...g,
        gapRatio: Number((g.searchesThisWeek / Math.max(1, g.nearbyVendors)).toFixed(1)),
      }))
      .sort((a, b) => b.gapRatio - a.gapRatio)
      .slice(0, 7);
  }, [cuisineGaps]);

  const surveyMetrics = [
    {
      label: 'Skip dishes due to price / delivery fee',
      value:
        surveyData.skippedForPricePct !== null ? `${surveyData.skippedForPricePct}%` : '—',
    },
    {
      label: 'Would split with verified college mate',
      value:
        surveyData.wouldShareWithCollegeMatePct !== null
          ? `${surveyData.wouldShareWithCollegeMatePct}%`
          : '—',
    },
    {
      label: 'Miss home-state food on campus',
      value: surveyData.missHomeFoodPct !== null ? `${surveyData.missHomeFoodPct}%` : '—',
    },
    {
      label: 'Actively track monthly food spend',
      value: surveyData.trackFoodSpendPct !== null ? `${surveyData.trackFoodSpendPct}%` : '—',
    },
  ];

  const hasSurveyData = surveyData.respondents !== null;

  return (
    <div className="min-h-screen w-full studio-backdrop text-ink overflow-y-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-surface/95 border border-line px-5 py-4 shadow-warm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowInsights(false)}
              className="min-h-[40px] rounded-pill bg-surface-2 hover:bg-accent-soft text-ink hover:text-accent-deep px-3.5 text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={2} />
              Back to Student App
            </button>
            <div className="h-6 w-px bg-line hidden sm:block" />
            <div>
              <div className="flex items-center gap-2">
                <Wordmark size="sm" />
                <span className="rounded-pill bg-[var(--plum-soft)] text-plum px-2.5 py-0.5 text-[11px] font-bold">
                  Campus Growth Insights (Swiggy View)
                </span>
              </div>
              <p className="text-[12px] text-muted mt-0.5">
                Sunrise Institute of Technology (Demo Campus) · Business-case telemetry &amp; unit
                economics
              </p>
            </div>
          </div>

          <DataTag label="Simulated / Projected" />
        </header>

        {/* 1. KPI Row */}
        <section aria-label="Projected campus KPIs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              title: '10-Min Match Rate',
              value: '74%',
              sub: 'Peaks at 88–91% during lunch & dinner windows',
              tag: 'Simulated' as const,
            },
            {
              title: 'Orders / Student / Week',
              value: '1.6 → 2.2',
              sub: '+38% order frequency via month-end Half-Plate',
              tag: 'Projected' as const,
            },
            {
              title: 'Delivery Cost / Person',
              value: '₹40 → ₹20',
              sub: '50% lower per student on 1 combined drop',
              tag: 'Simulated' as const,
            },
            {
              title: 'Regional Search → Order',
              value: '14% → 31%',
              sub: 'Unlocking unmet home-state cuisine demand',
              tag: 'Projected' as const,
            },
          ].map((kpi) => (
            <div
              key={kpi.title}
              className="rounded-card bg-surface border border-line p-4 shadow-warm-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-muted">{kpi.title}</span>
                <DataTag label={kpi.tag} />
              </div>
              <p className="font-display text-[30px] font-semibold text-ink tabular-nums mt-2 leading-none">
                {kpi.value}
              </p>
              <p className="text-[11.5px] text-muted mt-2 leading-snug">{kpi.sub}</p>
            </div>
          ))}
        </section>

        {/* 2 & 3. Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Match rate by time-of-day */}
          <section className="rounded-card bg-surface border border-line p-5 shadow-warm-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-[19px] font-semibold text-ink">
                  Half-Plate Match Rate by Time of Day
                </h2>
                <p className="text-[12px] text-muted">
                  Fixed 10-minute match windows concentrate campus liquidity at meals
                </p>
              </div>
              <DataTag label="Simulated" />
            </div>

            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MATCH_BY_HOUR} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="matchOrange" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FC8019" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#FC8019" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                  <XAxis dataKey="hour" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                  <YAxis
                    unit="%"
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: 'var(--muted)' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--line)',
                      borderRadius: '14px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="matchRate"
                    name="Match rate (%)"
                    stroke="#FC8019"
                    strokeWidth={2.5}
                    fill="url(#matchOrange)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Cuisine-Gap Bar Chart + Vendors to onboard */}
          <section className="rounded-card bg-surface border border-line p-5 shadow-warm-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-[19px] font-semibold text-ink">
                  Campus Cuisine-Gap (Searches vs. Vendors)
                </h2>
                <p className="text-[12px] text-muted">
                  Live updates when students tap &ldquo;Request on campus&rdquo; in Roots
                </p>
              </div>
              <DataTag label="Simulated" />
            </div>

            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topGaps} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                  <XAxis dataKey="state" tick={{ fontSize: 10.5, fill: 'var(--muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--line)',
                      borderRadius: '14px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="searchesThisWeek"
                    name="Weekly searches"
                    fill="#FC8019"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="nearbyVendors"
                    name="Nearby vendors"
                    fill="#4A2C4F"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Vendors to onboard ranked list */}
            <div className="mt-3 pt-3 border-t border-line/70">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5 mb-2">
                <Store className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
                Priority vendors to onboard (ranked by searches/vendor ratio)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {topGaps.slice(0, 3).map((g, i) => (
                  <div
                    key={g.state}
                    className="rounded-xl bg-surface-2/80 border border-line/70 px-3 py-2 text-[11.5px]"
                  >
                    <div className="flex items-center justify-between font-semibold text-ink">
                      <span>
                        #{i + 1} {g.state}
                      </span>
                      <span className="text-accent-deep tabular-nums">{g.gapRatio}x gap</span>
                    </div>
                    <p className="text-muted text-[11px] truncate mt-0.5">
                      {g.suggestedVendorType}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* 5. Interactive Unit-Economics Playground */}
        <section className="rounded-card bg-surface border border-line p-5 shadow-warm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-[21px] font-semibold text-ink flex items-center gap-2">
                <Sliders className="w-5 h-5 text-accent" strokeWidth={2} />
                Campus Unit-Economics Playground
              </h2>
              <p className="text-[12.5px] text-muted">
                Adjust assumptions live during Q&amp;A to test incremental orders, delivery savings,
                and pilot break-even.
              </p>
            </div>
            <DataTag label="Projected" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Sliders */}
            <div className="lg:col-span-6 space-y-4 rounded-2xl bg-surface-2/70 border border-line/70 p-4">
              <div>
                <div className="flex justify-between text-[12.5px] font-semibold">
                  <span>Students using Half-Plate (adoption)</span>
                  <span className="text-accent-deep tabular-nums">{econ.adoptionPct}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={65}
                  step={1}
                  value={econ.adoptionPct}
                  onChange={(e) => setEcon({ ...econ, adoptionPct: Number(e.target.value) })}
                  className="w-full warm-slider mt-1.5"
                />
              </div>

              <div>
                <div className="flex justify-between text-[12.5px] font-semibold">
                  <span>Average Order Value (AOV)</span>
                  <span className="text-accent-deep tabular-nums">₹{econ.averageOrderValue}</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={360}
                  step={10}
                  value={econ.averageOrderValue}
                  onChange={(e) =>
                    setEcon({ ...econ, averageOrderValue: Number(e.target.value) })
                  }
                  className="w-full warm-slider mt-1.5"
                />
              </div>

              <div>
                <div className="flex justify-between text-[12.5px] font-semibold">
                  <span>Delivery cost per order</span>
                  <span className="text-accent-deep tabular-nums">₹{econ.deliveryCostPerOrder}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={70}
                  step={2}
                  value={econ.deliveryCostPerOrder}
                  onChange={(e) =>
                    setEcon({ ...econ, deliveryCostPerOrder: Number(e.target.value) })
                  }
                  className="w-full warm-slider mt-1.5"
                />
              </div>

              <div>
                <div className="flex justify-between text-[12.5px] font-semibold">
                  <span>Campus size (students)</span>
                  <span className="text-accent-deep tabular-nums">
                    {econ.campusSize.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={10000}
                  step={250}
                  value={econ.campusSize}
                  onChange={(e) => setEcon({ ...econ, campusSize: Number(e.target.value) })}
                  className="w-full warm-slider mt-1.5"
                />
              </div>

              <div className="pt-2 border-t border-line/70">
                <div className="flex justify-between text-[12.5px] font-semibold">
                  <span>Solo cannibalization stress test</span>
                  <span className="text-plum tabular-nums">{econ.cannibalizationPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={econ.cannibalizationPct}
                  onChange={(e) =>
                    setEcon({ ...econ, cannibalizationPct: Number(e.target.value) })
                  }
                  className="w-full warm-slider mt-1.5"
                />
                <p className="text-[11px] text-muted mt-1">
                  Tests what happens if {econ.cannibalizationPct}% of Half-Plate splits replace
                  existing solo orders instead of recovering month-end drop-offs.
                </p>
              </div>
            </div>

            {/* Live Projected Outputs */}
            <div className="lg:col-span-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-surface-2/80 border border-line p-3.5">
                  <p className="text-[11.5px] text-muted font-medium">Half-Plate orders / wk</p>
                  <AnimatedNumber
                    value={econOut.halfPlateOrdersPerWeek}
                    className="font-display text-[28px] font-semibold text-ink tabular-nums block mt-1"
                  />
                </div>
                <div className="rounded-2xl bg-surface-2/80 border border-line p-3.5">
                  <p className="text-[11.5px] text-muted font-medium">Net incremental orders / wk</p>
                  <AnimatedNumber
                    value={econOut.netIncrementalOrdersPerWeek}
                    prefix={econOut.netIncrementalOrdersPerWeek >= 0 ? '+' : ''}
                    className="font-display text-[28px] font-semibold text-accent-deep tabular-nums block mt-1"
                  />
                </div>
                <div className="rounded-2xl bg-[var(--ok-soft)] border border-ok/25 p-3.5">
                  <p className="text-[11.5px] text-ok font-semibold">Delivery cost saved / wk</p>
                  <AnimatedNumber
                    value={econOut.deliveryCostSavedPerWeek}
                    prefix="₹"
                    className="font-display text-[28px] font-semibold text-ok tabular-nums block mt-1"
                  />
                </div>
                <div className="rounded-2xl bg-[var(--plum-soft)] border border-plum/25 p-3.5">
                  <p className="text-[11.5px] text-plum font-semibold">Pilot break-even</p>
                  <p className="font-display text-[28px] font-semibold text-plum tabular-nums mt-1">
                    {econOut.weeklyNetValue > 0 ? `~${econOut.breakEvenWeeks} wks` : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[var(--ok-soft)]/70 border border-ok/25 px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px]">
                <span className="font-semibold text-ok flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={2} />
                  Net weekly contribution (after {econ.cannibalizationPct}% cannibalization)
                </span>
                <span className="font-display font-bold text-[17px] text-ok tabular-nums">
                  ₹{econOut.weeklyNetValue.toLocaleString('en-IN')}/wk
                </span>
              </div>

              {/* Collapsible formulas */}
              <div className="rounded-2xl border border-line bg-surface-2/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowFormula(!showFormula)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-[12px] font-semibold text-ink"
                >
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
                    How this is calculated
                  </span>
                  {showFormula ? (
                    <ChevronUp className="w-4 h-4 text-muted" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted" />
                  )}
                </button>
                {showFormula && (
                  <div className="px-3.5 pb-3 pt-1 text-[11.5px] text-muted space-y-1 font-mono border-t border-line/70">
                    <p>
                      halfPlateOrders/wk = students × adoption% × orders/student/wk ({econ.ordersPerStudentPerWeek}) × shareRate ({econ.shareRatePct}%)
                    </p>
                    <p>
                      deliveryCostSaved/wk = halfPlateOrders/wk × (deliveryCost / 2)
                    </p>
                    <p>
                      incrementalOrders/wk = students × adoption% × uplift ({econ.upliftPerStudentPerWeek}/wk)
                    </p>
                    <p>
                      netIncrementalOrders/wk = incrementalOrders − (halfPlateOrders × cannibalization% × 0.5)
                    </p>
                    <p>
                      breakEven = pilotSetup (₹{econ.pilotSetupCost.toLocaleString('en-IN')}) ÷ (netIncrementalGMV × {econ.platformMarginPct}% + deliveryCostSaved)
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4 & 7. Hostel Heat Tiles + Primary Survey Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Hostel-zone heat tiles */}
          <section className="rounded-card bg-surface border border-line p-5 shadow-warm-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-display text-[19px] font-semibold text-ink flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-accent" strokeWidth={2} />
                  Hostel-Zone Demand Density (Blocks A–D)
                </h2>
                <p className="text-[12px] text-muted">
                  Identifies highest-density public drop points for Half-Plate batching
                </p>
              </div>
              <DataTag label="Simulated" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {HOSTEL_ZONES.map((z) => (
                <div
                  key={z.block}
                  className="rounded-2xl border border-accent/25 p-3.5"
                  style={{
                    backgroundColor: `rgba(252, 128, 25, ${0.06 + z.intensity * 0.14})`,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-semibold text-[16px] text-ink">
                      {z.block}
                    </span>
                    <span className="rounded-pill bg-surface px-2 py-0.5 text-[10px] font-bold text-accent-deep border border-line">
                      {z.density}
                    </span>
                  </div>
                  <p className="font-display text-[22px] font-semibold text-ink tabular-nums mt-1.5">
                    {z.ordersPerWeek} <span className="text-[11px] font-sans text-muted">ord/wk</span>
                  </p>
                  <p className="text-[11px] text-muted mt-1">Peak: {z.peakWindow}</p>
                  <p className="text-[11px] text-ink/80 font-medium">Top mood: {z.topMood}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Primary Survey Evidence Panel (never fabricated!) */}
          <section className="rounded-card bg-surface border border-line p-5 shadow-warm-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="font-display text-[19px] font-semibold text-ink flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-plum" strokeWidth={2} />
                    Primary Campus Survey Evidence
                  </h2>
                  <p className="text-[12px] text-muted">
                    Source: {surveyData.source}
                    {hasSurveyData ? ` · n = ${surveyData.respondents}` : ''}
                  </p>
                </div>
                <span className="rounded-pill border border-line bg-surface-2 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                  {hasSurveyData ? `n=${surveyData.respondents}` : 'Awaiting survey'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {surveyMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl bg-surface-2/80 border border-line/80 p-3"
                  >
                    <p className="font-display text-[26px] font-semibold text-ink tabular-nums leading-none">
                      {m.value}
                    </p>
                    <p className="text-[11.5px] text-muted mt-1.5 leading-snug">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-2xl bg-surface-2 border border-dashed border-line p-3 text-[11.5px] text-muted">
              {surveyData.topSafetyConcern ? (
                <p>
                  <strong className="text-ink">Top student safety concern:</strong>{' '}
                  {surveyData.topSafetyConcern}
                </p>
              ) : (
                <p>
                  <strong className="text-ink">Add survey data:</strong> Replace the{' '}
                  <code className="text-accent-deep">null</code> fields in{' '}
                  <code className="text-ink">src/data/survey.json</code> with your real campus
                  survey results. Placeholder metrics are never fabricated.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* 6. 6-Week Pilot Plan Timeline */}
        <section className="rounded-card bg-surface border border-line p-5 shadow-warm-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-[19px] font-semibold text-ink flex items-center gap-1.5">
                <CalendarRange className="w-5 h-5 text-accent" strokeWidth={2} />
                6-Week Single-Campus Pilot Plan
              </h2>
              <p className="text-[12px] text-muted">
                Staged rollout to validate liquidity, safety, and repeat uplift before multi-campus
                scaling
              </p>
            </div>
            <DataTag label="Projected" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PILOT_WEEKS.map((w, idx) => (
              <div
                key={w.phase}
                className="relative rounded-2xl bg-surface-2/75 border border-line p-4 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center rounded-pill bg-accent text-white px-2.5 py-0.5 text-[11px] font-bold">
                    {w.phase}
                  </span>
                  <h3 className="font-display text-[17px] font-semibold text-ink mt-2">
                    {idx + 1}. {w.title}
                  </h3>
                  <p className="text-[12px] text-muted mt-1 leading-relaxed">{w.desc}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-line/70 flex flex-wrap gap-1.5">
                  {w.metrics.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-pill bg-surface border border-line px-2 py-0.5 text-[10.5px] font-semibold text-ink"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Swiggy MCP Architecture & Live Tool Trace */}
        <section className="rounded-card bg-surface border border-line p-5 shadow-warm-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-[19px] font-semibold text-ink flex items-center gap-2">
                <Cpu className="w-5 h-5 text-accent" strokeWidth={2} />
                Swiggy MCP Integration Boundary &amp; Live Trace
              </h2>
              <p className="text-[12px] text-muted">
                Clear separation between Swiggy MCP capabilities and PockEaT&apos;s campus matching
                layer
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-2 border border-line px-3 py-1 text-[11px] font-semibold text-ink">
              <Layers className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
              Active adapter: {foodDataSource.label} (MCP-ready)
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-2.5">
              <div className="rounded-2xl bg-accent-soft/60 border border-accent/30 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent-deep">
                  Swiggy MCP Layer (FoodDataSource)
                </p>
                <ul className="mt-1.5 text-[12px] text-ink/90 space-y-1 list-disc pl-4">
                  <li>
                    <code className="font-mono text-[11px]">searchDishes</code> → feeds Mood Picks
                    &amp; Roots regional search
                  </li>
                  <li>
                    <code className="font-mono text-[11px]">getRestaurantMenu</code> → live portion
                    &amp; price lookup
                  </li>
                  <li>
                    <code className="font-mono text-[11px]">buildCart</code> → combined Half-Plate
                    cart preview (explicit student approval)
                  </li>
                </ul>
              </div>
              <div className="rounded-2xl bg-[var(--plum-soft)]/70 border border-plum/25 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-plum">
                  PockEaT Campus Layer (Custom)
                </p>
                <ul className="mt-1.5 text-[12px] text-ink/90 space-y-1 list-disc pl-4">
                  <li>Verified college ID gating &amp; scope-safe 10-min Half-Plate matcher</li>
                  <li>Pocket Meter daily safe-spend &amp; month-end re-ranking</li>
                  <li>Campus Cuisine-Gap demand pooling for vendor onboarding</li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-surface-2/80 border border-line p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Recent Adapter Calls ({mcpTraces.length})
                </span>
                <DataTag label="Simulated" />
              </div>
              <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1">
                {mcpTraces.slice(0, 6).map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl bg-surface border border-line/80 px-3 py-2 flex items-center justify-between gap-2 text-[11.5px]"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-accent-deep">{t.tool}()</span>{' '}
                      <span className="text-ink/90">{t.summary}</span>
                    </div>
                    {t.requiresApproval && (
                      <span className="shrink-0 rounded-pill bg-[var(--warn-soft)] text-warn px-2 py-0.5 text-[10px] font-semibold">
                        User approval
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <footer className="text-center text-[11.5px] text-muted pb-6">
          Concept prototype for Swiggy Food for Thought 2.0 — not an official Swiggy product. All
          non-survey figures shown above are labelled Simulated or Projected.
        </footer>
      </div>
    </div>
  );
}
