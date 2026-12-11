import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, ArrowRight, CheckCircle2, GraduationCap, Wallet } from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../store/useAppStore';
import { COLLEGES } from '../../data/users';
import { ALL_STATES } from '../../data/dishes';
import { Wordmark } from '../../components/Wordmark';
import { Button } from '../../components/Button';
import { DataTag } from '../../components/Badge';

export function OnboardingFlow() {
  const user = useAppStore((s) => s.users.u1);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [collegeId, setCollegeId] = useState(COLLEGES[0].id);
  const [verified, setVerified] = useState(false);
  const [homeState, setHomeState] = useState(user.homeState);
  const [budget, setBudget] = useState(user.monthlyBudget);
  const [block, setBlock] = useState<'A' | 'B' | 'C' | 'D'>(user.block);
  const [year, setYear] = useState<1 | 2 | 3 | 4>(user.year);
  const [branch, setBranch] = useState<'IT' | 'CSE' | 'ECE' | 'ME' | 'CE'>(user.branch);

  const selectedCollege = COLLEGES.find((c) => c.id === collegeId) ?? COLLEGES[0];

  const handleVerify = () => {
    setVerified(true);
  };

  const handleFinish = () => {
    completeOnboarding({
      collegeId: selectedCollege.id,
      collegeName: selectedCollege.name,
      verified: true,
      homeState,
      monthlyBudget: budget,
      block,
      year,
      branch,
    });
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col app-canvas overflow-hidden">
      {/* Top bar with progress dots + Skip */}
      <div className="px-5 pt-4 pb-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5" aria-label={`Step ${step + 1} of 3`}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={clsx(
                'h-1.5 rounded-full transition-all',
                i === step ? 'w-6 bg-accent' : i < step ? 'w-3 bg-ok' : 'w-3 bg-line'
              )}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => completeOnboarding()}
          className="text-[12px] font-semibold text-muted hover:text-ink px-2 py-1"
        >
          Skip
        </button>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-5 pb-6 flex flex-col">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="flex-1 flex flex-col justify-between py-6 text-center"
            >
              <div className="my-auto space-y-5">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  className="mx-auto w-20 h-20 rounded-[28px] bg-gradient-to-br from-accent to-accent-deep shadow-glow flex items-center justify-center text-4xl"
                  aria-hidden="true"
                >
                  🍛
                </motion.div>

                <div>
                  <Wordmark size="xl" />
                  <p className="mt-3 text-[15px] text-ink/90 font-medium leading-relaxed max-w-[290px] mx-auto">
                    Eat what you crave, from home, with a buddy, within your pocket.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {['Half-Plate', 'Pocket Meter', 'Roots', 'Mood Picks'].map((f) => (
                    <span
                      key={f}
                      className="rounded-pill bg-surface border border-line px-3 py-1 text-[11.5px] font-semibold text-ink shadow-warm-sm"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-6">
                <Button variant="primary" size="lg" fullWidth onClick={() => setStep(1)}>
                  Get started
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Button>
                <p className="text-[11px] text-muted">
                  Concept prototype for Swiggy Food for Thought 2.0 — not an official Swiggy
                  product.
                </p>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col justify-between py-4"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-accent-deep">
                    <GraduationCap className="w-4 h-4" strokeWidth={2} />
                    Student Rewards ID Check
                  </span>
                  <DataTag label="Simulated" />
                </div>

                <div>
                  <h2 className="font-display text-[25px] font-semibold text-ink leading-tight">
                    Verify your college
                  </h2>
                  <p className="text-[13px] text-muted mt-1">
                    Half-Plate only matches verified students from the same campus.
                  </p>
                </div>

                <div className="space-y-2">
                  {COLLEGES.map((col) => {
                    const active = collegeId === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          setCollegeId(col.id);
                          setVerified(false);
                        }}
                        className={clsx(
                          'w-full text-left rounded-2xl border p-3.5 transition-all',
                          active
                            ? 'bg-accent-soft/60 border-accent shadow-warm-sm'
                            : 'bg-surface border-line hover:bg-surface-2'
                        )}
                      >
                        <p className="text-[13.5px] font-semibold text-ink">{col.name}</p>
                        <p className="text-[11.5px] text-muted">{col.city}</p>
                      </button>
                    );
                  })}
                </div>

                {verified ? (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                    className="rounded-2xl bg-[var(--ok-soft)] border border-ok/30 p-4 flex items-center gap-3"
                  >
                    <CheckCircle2 className="w-8 h-8 text-ok shrink-0" strokeWidth={2} />
                    <div>
                      <p className="font-display font-semibold text-[16px] text-ok">
                        Verified student!
                      </p>
                      <p className="text-[12px] text-ink/80">
                        {selectedCollege.name} · Simulated ID check passed.
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <Button variant="secondary" fullWidth onClick={handleVerify}>
                    <ShieldCheck className="w-4 h-4 text-ok" strokeWidth={2} />
                    Run simulated Student ID check
                  </Button>
                )}
              </div>

              <div className="pt-4">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => {
                    if (!verified) setVerified(true);
                    setStep(2);
                  }}
                >
                  Continue to Pocket setup
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col justify-between py-3 space-y-5"
            >
              <div className="space-y-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-accent-deep">
                    <Wallet className="w-4 h-4" strokeWidth={2} />
                    Personalise PockEaT
                  </span>
                  <h2 className="font-display text-[24px] font-semibold text-ink leading-tight mt-0.5">
                    Set up your pocket
                  </h2>
                </div>

                {/* Budget Slider */}
                <div className="rounded-2xl bg-surface border border-line p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12.5px] font-semibold text-ink">Monthly food budget</span>
                    <span className="font-display text-[26px] font-semibold text-accent-deep tabular-nums">
                      ₹{budget.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1500}
                    max={8000}
                    step={100}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    aria-label="Monthly food budget"
                    className="w-full warm-slider mt-3"
                  />
                  <div className="flex justify-between text-[11px] text-muted mt-1 tabular-nums">
                    <span>₹1,500</span>
                    <span>₹4,500</span>
                    <span>₹8,000</span>
                  </div>
                </div>

                {/* Home state */}
                <div>
                  <label className="text-[12px] font-semibold text-ink block mb-1.5">
                    Home state (optional, for Roots)
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-[108px] overflow-y-auto pr-1">
                    {ALL_STATES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setHomeState(st)}
                        className={clsx(
                          'rounded-pill px-3 py-1 text-[12px] font-medium border transition-colors',
                          homeState === st
                            ? 'bg-plum text-white border-plum'
                            : 'bg-surface text-ink border-line hover:bg-surface-2'
                        )}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Block, Year, Branch */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-muted block mb-1">
                      Hostel Block
                    </label>
                    <select
                      value={block}
                      onChange={(e) => setBlock(e.target.value as 'A' | 'B' | 'C' | 'D')}
                      className="w-full min-h-[40px] rounded-btn bg-surface border border-line px-2.5 text-[12.5px] text-ink"
                    >
                      {(['A', 'B', 'C', 'D'] as const).map((b) => (
                        <option key={b} value={b}>
                          Block {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted block mb-1">Year</label>
                    <select
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value) as 1 | 2 | 3 | 4)}
                      className="w-full min-h-[40px] rounded-btn bg-surface border border-line px-2.5 text-[12.5px] text-ink"
                    >
                      {[1, 2, 3, 4].map((y) => (
                        <option key={y} value={y}>
                          Year {y}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted block mb-1">Branch</label>
                    <select
                      value={branch}
                      onChange={(e) =>
                        setBranch(e.target.value as 'IT' | 'CSE' | 'ECE' | 'ME' | 'CE')
                      }
                      className="w-full min-h-[40px] rounded-btn bg-surface border border-line px-2.5 text-[12.5px] text-ink"
                    >
                      {(['IT', 'CSE', 'ECE', 'ME', 'CE'] as const).map((br) => (
                        <option key={br} value={br}>
                          {br}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <Button variant="primary" size="lg" fullWidth onClick={handleFinish}>
                Start exploring PockEaT
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
