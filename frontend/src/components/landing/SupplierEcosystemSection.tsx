import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  MapPin,
  Pause,
  Play,
  Refrigerator,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Store,
  WashingMachine,
} from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { EASE_PREMIUM, MagneticButton, SectionEyebrow } from './MotionPrimitives';

interface SupplierStage {
  num: string;
  key: string;
  status: string;
  statusColor: string;
  title: string;
  shortDesc: string;
  consoleNote: string;
  icon: typeof Store;
  checks: boolean[];
  badge: string;
}

const STAGES: SupplierStage[] = [
  {
    num: '01',
    key: 'apply',
    status: 'SUBMITTED',
    statusColor: '#D9B77E',
    title: 'Self Registration',
    shortDesc: 'Submit your name, email, and mobile number online in under a minute to start your supplier profile.',
    consoleNote: 'Application recorded under a unique Supplier ID and queued for Super Admin review.',
    icon: Store,
    checks: [true, false, false, false],
    badge: 'Online Application',
  },
  {
    num: '02',
    key: 'visit',
    status: 'SHOP CHECK',
    statusColor: '#38BDF8',
    title: 'Physical Shop Verification',
    shortDesc: 'Super Admin schedules and records a physical verification visit confirming shop existence and real stock.',
    consoleNote: 'Confirming shop premises, contact details, and AC, Fridge & Washing Machine spares.',
    icon: MapPin,
    checks: [true, true, false, false],
    badge: 'On-Site Check',
  },
  {
    num: '03',
    key: 'docs',
    status: 'UNDER REVIEW',
    statusColor: '#35B7A1',
    title: 'Documents & Proof Review',
    shortDesc: 'Supplier photo, business proof, address, and verification documents are reviewed in private Admin storage.',
    consoleNote: 'Documents verified safely in private encrypted storage with Admin-only access.',
    icon: FileCheck2,
    checks: [true, true, true, false],
    badge: 'Proof Review',
  },
  {
    num: '04',
    key: 'live',
    status: 'VERIFIED',
    statusColor: '#35B7A1',
    title: 'Approval & Supplier Activation',
    shortDesc: 'Approved suppliers become active in the network with catalogue parts, pricing, and dedicated Supplier Stock.',
    consoleNote: 'Supplier activated and ready to fulfil verified technician spare-parts orders.',
    icon: ShieldCheck,
    checks: [true, true, true, true],
    badge: 'Active Network',
  },
];

const CHECKLIST_LABELS = [
  'Supplier Profile & Contact Submitted',
  'Physical Shop Existence Confirmed',
  'Business Proof & Photo Reviewed',
  'Activated for Verified Supply Network',
];

const SUPPLIER_TYPES = [
  { label: 'AC Compressors, Coils & Inverter PCBs', icon: Snowflake, color: '#35B7A1' },
  { label: 'Refrigerator Thermostats, Relays & Gaskets', icon: Refrigerator, color: '#D9B77E' },
  { label: 'Washing Machine Drums, Motors & Pumps', icon: WashingMachine, color: '#35B7A1' },
];

export function SupplierEcosystemSection() {
  const reduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!playing || hovered || reduced) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % STAGES.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [playing, hovered, reduced]);

  const stage = STAGES[activeIdx];
  const checkedCount = stage.checks.filter(Boolean).length;

  return (
    <section
      id="suppliers"
      className="relative scroll-mt-24 bg-[#07151B] text-white pt-24 pb-16 sm:pt-28 sm:pb-20 lg:py-24 overflow-x-clip border-t border-white/10"
    >
      <BlueprintGrid dark />

      {/* Subtle Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[-10%] h-[380px] w-[380px] rounded-full bg-[#147D72]/20 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[-8%] h-[420px] w-[420px] rounded-full bg-[#D9B77E]/12 blur-[140px]"
      />

      <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Header — plenty of top clearance below floating pill */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-10">
          <div className="max-w-2xl">
            <SectionEyebrow dark>Verified Supplier Network</SectionEyebrow>
            <h2 className="font-display text-[clamp(1.75rem,3.3vw,2.65rem)] font-extrabold text-white leading-[1.1] tracking-[-0.03em] mt-3.5">
              Become a Verified{' '}
              <span className="bg-gradient-to-r from-[#D9B77E] via-[#F1D59B] to-[#35B7A1] bg-clip-text text-transparent">
                Appliance Supplier
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#D2DFDA] leading-relaxed max-w-xl">
              Supply AC, Refrigerator and Washing Machine spare parts to verified technicians through a structured and trusted supply network.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <MagneticButton className="inline-block">
              <Link
                to="/supplier-register"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D9B77E] to-[#E9CE9B] hover:from-[#35B7A1] hover:to-[#147D72] text-[#07151B] hover:text-white font-bold text-sm px-7 py-3.5 transition-all shadow-[0_14px_34px_-12px_rgba(217,183,126,0.42)]"
              >
                <Store className="h-4 w-4" />
                Register as a Supplier
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </MagneticButton>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause live preview' : 'Play live preview'}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] px-4 py-3 text-xs font-semibold text-[#E8F1EE] transition cursor-pointer"
            >
              {playing ? (
                <Pause className="h-3.5 w-3.5 text-[#35B7A1]" />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#D9B77E]" />
              )}
              {playing ? 'Live Preview' : 'Paused'}
            </button>
          </div>
        </div>

        {/* MAIN SPLIT: Connected 4-Step Verification Journey + Preview Card */}
        <div
          className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* LEFT: 4 Independent Verification Cards (vertical connecting line removed) */}
          <div className="lg:col-span-6 space-y-3.5">
            {STAGES.map((st, idx) => {
              const Icon = st.icon;
              const active = idx === activeIdx;
              const done = idx < activeIdx;
              return (
                <motion.button
                  key={st.key}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  className={`relative w-full flex items-start gap-4 rounded-2xl border p-4 sm:p-5 text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#102A35] via-[#0E393B] to-[#0B1E26] border-[#35B7A1]/70 shadow-[0_18px_40px_-20px_rgba(53,183,161,0.38)]'
                      : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.07] hover:border-white/25'
                  }`}
                >
                  <div
                    className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all ${
                      active
                        ? 'bg-[#35B7A1] border-white/60 text-[#07151B] shadow-[0_0_22px_rgba(53,183,161,0.5)]'
                        : done
                          ? 'bg-[#147D72]/40 border-[#35B7A1]/60 text-[#35B7A1]'
                          : 'bg-[#0B1E26] border-white/18 text-[#B5C6C0]'
                    }`}
                  >
                    {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-bold tracking-widest text-[#D9B77E]">
                        STEP {st.num} • {st.badge}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[9.5px] font-bold border"
                        style={{
                          color: st.statusColor,
                          borderColor: `${st.statusColor}55`,
                          backgroundColor: `${st.statusColor}18`,
                        }}
                      >
                        {st.status}
                      </span>
                    </div>
                    <h3 className={`font-display text-base sm:text-lg font-bold mt-1 ${active ? 'text-white' : 'text-[#E3ECE8]'}`}>
                      {st.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#B8CAC3] leading-relaxed mt-1">{st.shortDesc}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* RIGHT: Clean Verification Preview Card */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl border border-[#35B7A1]/35 bg-[#0B1E26]/95 backdrop-blur-xl shadow-[0_28px_72px_-28px_rgba(0,0,0,0.75)] overflow-hidden">
              {/* Top Accent Beam */}
              {!reduced && (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute top-0 left-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-[#35B7A1] to-transparent z-20"
                />
              )}

              {/* Preview Card Header */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#08161C]/92 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#35B7A1]/85" />
                  <span className="font-mono text-[11px] text-[#B8CAC3]">Supplier Verification Preview</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#35B7A1]/15 border border-[#35B7A1]/35 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#35B7A1]">
                  <Sparkles className="h-2.5 w-2.5" /> STEP {stage.num}
                </span>
              </div>

              {/* Preview Card Body */}
              <div className="p-5 sm:p-7 space-y-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={stage.key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-widest text-[#9FB3AA]">
                          Verification Stage
                        </div>
                        <div className="font-display text-lg font-bold text-white mt-0.5">
                          {stage.title}
                        </div>
                      </div>
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-extrabold border"
                        style={{
                          color: stage.statusColor,
                          borderColor: `${stage.statusColor}66`,
                          backgroundColor: `${stage.statusColor}18`,
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: stage.statusColor }}
                        />
                        {stage.status}
                      </span>
                    </div>

                    {/* 4-Step Verification Checklist */}
                    <div className="rounded-2xl border border-white/10 bg-[#07151B]/80 p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-[10.5px] font-mono text-[#B5C6C0] mb-1">
                        <span>VERIFICATION CHECKLIST</span>
                        <span className="text-[#D9B77E] font-bold">{checkedCount} / 4</span>
                      </div>
                      {CHECKLIST_LABELS.map((lbl, idx) => {
                        const checked = stage.checks[idx];
                        return (
                          <div
                            key={lbl}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs sm:text-[13px] transition-all border ${
                              checked
                                ? 'bg-[#147D72]/22 border-[#35B7A1]/45 text-white'
                                : 'bg-white/[0.03] border-white/8 text-[#92A7AE]'
                            }`}
                          >
                            <div
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors ${
                                checked ? 'bg-[#35B7A1] text-[#07151B]' : 'border border-white/25 bg-transparent'
                              }`}
                            >
                              {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                            </div>
                            <span className="font-medium">{lbl}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-xl bg-[#102A35]/85 border border-[#35B7A1]/28 px-4 py-3 text-xs sm:text-[13px] text-[#DCE6EA] leading-relaxed">
                      <span className="text-[#35B7A1] font-mono font-bold mr-1.5">&gt;</span>
                      {stage.consoleNote}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Positive Trusted-Network Status Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#35B7A1]/30 bg-[#147D72]/14 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#E8F4F2]">
                    <ShieldCheck className="h-4 w-4 text-[#35B7A1]" />
                    <span>Super Admin Verified &amp; Managed Supply Network</span>
                  </div>
                  <span className="rounded-full bg-[#35B7A1]/20 border border-[#35B7A1]/40 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#35B7A1]">
                    TRUSTED
                  </span>
                </div>
              </div>

              {/* Progress Hairline */}
              <div className="h-1 w-full bg-white/10">
                <motion.div
                  key={`sprog-${activeIdx}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: playing && !hovered && !reduced ? 1 : (activeIdx + 1) / STAGES.length }}
                  transition={{ duration: playing && !hovered && !reduced ? 3.6 : 0.4, ease: 'linear' }}
                  className="h-full origin-left bg-gradient-to-r from-[#D9B77E] via-[#35B7A1] to-[#147D72]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Appliance Supplier Categories Strip */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {SUPPLIER_TYPES.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.label}
                className="flex items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.04] hover:border-[#35B7A1]/45 px-5 py-4 transition-colors"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                  style={{
                    backgroundColor: `${st.color}1C`,
                    borderColor: `${st.color}55`,
                    color: st.color,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-[#E8F4F2]">{st.label}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-[#B5C6C0]">
          <ClipboardCheck className="h-4 w-4 text-[#35B7A1]" />
          <span>Structured intake • Physical shop verification • Private document review • Active supply network</span>
        </div>
      </div>
    </section>
  );
}
