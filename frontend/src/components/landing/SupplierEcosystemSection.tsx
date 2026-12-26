import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Lock,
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
import { EASE_PREMIUM, MagneticButton, Reveal, SectionEyebrow } from './MotionPrimitives';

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
    status: 'PENDING',
    statusColor: '#D9B77E',
    title: '3-Field Public Application',
    shortDesc: 'Submit your name, email, and mobile online in under a minute — zero login or password needed.',
    consoleNote: 'Creates SUP-YYYY-XXXXX record directly in vendors table (zero users rows).',
    icon: Store,
    checks: [false, false, false, false],
    badge: 'Self-Registration',
  },
  {
    num: '02',
    key: 'visit',
    status: 'VISIT SCHEDULED',
    statusColor: '#38BDF8',
    title: 'Physical Shop Verification',
    shortDesc: 'Super Admin schedules and logs an in-person visit to confirm shop existence and real stock.',
    consoleNote: 'Recording physical shop check for AC, Fridge & Washing Machine spares.',
    icon: MapPin,
    checks: [true, true, false, false],
    badge: '4-Point Visit',
  },
  {
    num: '03',
    key: 'docs',
    status: 'UNDER REVIEW',
    statusColor: '#35B7A1',
    title: 'Private Proof & Document Review',
    shortDesc: 'Owner photo, shop photo, GST certificate, or business proof stored privately for Admin review.',
    consoleNote: 'Encrypted private disk stream — zero public URLs, strict Admin-only access.',
    icon: FileCheck2,
    checks: [true, true, true, false],
    badge: 'Private Disk',
  },
  {
    num: '04',
    key: 'live',
    status: 'VERIFIED ✓',
    statusColor: '#35B7A1',
    title: 'Admin-Managed Supplier Stock',
    shortDesc: 'Approved suppliers get parts, pricing & stock managed under Supplier Stock — eligible for POs.',
    consoleNote: 'Active for POs & SUPPLIER_STOCK ledger. Zero supplier dashboard logins.',
    icon: ShieldCheck,
    checks: [true, true, true, true],
    badge: 'Active Network',
  },
];

const CHECKLIST_LABELS = [
  'Owner Identity Verified',
  'Shop Existence Confirmed',
  'AC / Fridge / Washer Parts Inspected',
  'Part Numbers & Quality Checked',
];

const SUPPLIER_TYPES = [
  { label: 'AC Compressors, Coils & Inverter PCBs', icon: Snowflake, color: '#35B7A1' },
  { label: 'Refrigerator Thermostats, Relays & Gaskets', icon: Refrigerator, color: '#D9B77E' },
  { label: 'Washing Machine Drums, Motors & Pumps', icon: WashingMachine, color: '#35B7A1' },
];

export function SupplierEcosystemSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothY = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const floatCardY = useTransform(smoothY, [0, 1], [32, -32]);
  const photoY = useTransform(smoothY, [0, 1], [-18, 22]);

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
      ref={sectionRef}
      className="relative bg-[#07151B] text-white py-20 sm:py-24 lg:py-28 overflow-hidden border-t border-white/10"
    >
      <BlueprintGrid dark />

      {/* Dramatic Ambient Mesh Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-[-10%] h-[420px] w-[420px] rounded-full bg-[#147D72]/22 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[-8%] h-[460px] w-[460px] rounded-full bg-[#D9B77E]/14 blur-[140px]"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        {/* Top Centered Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <Reveal>
              <SectionEyebrow dark>Supplier Network • Admin Managed</SectionEyebrow>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-extrabold text-white leading-[1.06] tracking-[-0.03em] mt-4">
                Become a Verified{' '}
                <span className="bg-gradient-to-r from-[#D9B77E] via-[#F1D59B] to-[#35B7A1] bg-clip-text text-transparent">
                  Appliance Supplier.
                </span>
              </h2>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-3.5 text-sm sm:text-base text-[#CBD8D2] leading-relaxed max-w-xl">
                Supply <strong className="text-white">AC, Refrigerator &amp; Washing Machine</strong> spare parts to verified technicians — with zero dashboard hassle and 100% Super Admin verification.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.18}>
            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton className="inline-block">
                <Link
                  to="/supplier-register"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D9B77E] to-[#e9ce9b] hover:from-[#35B7A1] hover:to-[#147D72] text-[#07151B] hover:text-white font-bold text-sm px-7 py-3.5 transition-all shadow-[0_14px_34px_-12px_rgba(217,183,126,0.45)]"
                >
                  <Store className="h-4 w-4" />
                  Register as a Supplier
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </MagneticButton>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause onboarding preview' : 'Play onboarding preview'}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] px-4 py-3 text-xs font-semibold text-[#DCE6EA] transition cursor-pointer"
              >
                {playing ? <Pause className="h-3.5 w-3.5 text-[#35B7A1]" /> : <Play className="h-3.5 w-3.5 text-[#D9B77E]" />}
                {playing ? 'Live Preview' : 'Paused'}
              </button>
            </div>
          </Reveal>
        </div>

        {/* MAIN SPLIT: Interactive 4-Step Pipeline + Live Verification Console */}
        <div
          className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* LEFT: Animated Vertical Pipeline Selector */}
          <div className="lg:col-span-6 relative space-y-3">
            {/* Vertical Connecting Rail (Desktop) */}
            <div className="hidden sm:block absolute left-[29px] top-6 bottom-6 w-[2px] bg-white/10 rounded-full overflow-hidden">
              <motion.div
                animate={{ height: `${((activeIdx + 1) / STAGES.length) * 100}%` }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="w-full bg-gradient-to-b from-[#D9B77E] via-[#35B7A1] to-[#147D72]"
              />
            </div>

            {STAGES.map((st, idx) => {
              const Icon = st.icon;
              const active = idx === activeIdx;
              const done = idx < activeIdx;
              return (
                <motion.button
                  key={st.key}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  whileHover={{ x: 6 }}
                  whileTap={{ scale: 0.99 }}
                  className={`relative w-full flex items-start gap-4 rounded-2xl border p-4 sm:p-5 text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#102A35] via-[#0E393B] to-[#0B1E26] border-[#35B7A1]/70 shadow-[0_18px_40px_-20px_rgba(53,183,161,0.4)]'
                      : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/25'
                  }`}
                >
                  {/* Step Node */}
                  <div
                    className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all ${
                      active
                        ? 'bg-[#35B7A1] border-white/60 text-[#07151B] shadow-[0_0_24px_rgba(53,183,161,0.55)]'
                        : done
                          ? 'bg-[#147D72]/35 border-[#35B7A1]/60 text-[#35B7A1]'
                          : 'bg-[#0B1E26] border-white/15 text-[#9FB3AA]'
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
                        className="rounded-full px-2 py-0.5 font-mono text-[9.5px] font-bold border"
                        style={{
                          color: st.statusColor,
                          borderColor: `${st.statusColor}55`,
                          backgroundColor: `${st.statusColor}18`,
                        }}
                      >
                        {st.status}
                      </span>
                    </div>
                    <h3 className={`font-display text-base sm:text-lg font-bold mt-1 ${active ? 'text-white' : 'text-[#DCE6EA]'}`}>
                      {st.title}
                    </h3>
                    <p className="text-xs text-[#9FB3AA] leading-relaxed mt-1">{st.shortDesc}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* RIGHT: Live Floating Glass Verification Console + Parallax Photo */}
          <div className="lg:col-span-6 relative">
            {/* Subtle Floating Background Photo Card */}
            <motion.div
              style={{ y: photoY }}
              className="hidden sm:block absolute -top-8 -right-4 w-56 h-36 rounded-2xl overflow-hidden border border-white/15 opacity-55 shadow-2xl pointer-events-none"
            >
              <img
                src="/assets/workshop-inspection.jpg"
                alt="Supplier workshop inspection"
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07151B]/85 to-transparent" />
            </motion.div>

            {/* Main Live Glass Console */}
            <motion.div
              style={{ y: floatCardY }}
              className="relative rounded-3xl border border-[#35B7A1]/35 bg-[#0B1E26]/92 backdrop-blur-2xl shadow-[0_32px_80px_-28px_rgba(0,0,0,0.8)] overflow-hidden"
            >
              {/* Animated Top Scan Beam */}
              {!reduced && (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute top-0 left-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-[#35B7A1] to-transparent z-20"
                />
              )}

              {/* Console Window Header */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#08161C]/90 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D9B77E]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#35B7A1]/80" />
                  <span className="ml-2 font-mono text-[10.5px] text-[#9FB3AA]">admin://supplier-verification</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#35B7A1]/15 border border-[#35B7A1]/35 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#35B7A1]">
                  <Sparkles className="h-2.5 w-2.5" /> LIVE
                </span>
              </div>

              {/* Console Body */}
              <div className="p-5 sm:p-7 space-y-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={stage.key}
                    initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                    transition={{ duration: 0.28, ease: EASE_PREMIUM }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-widest text-[#9FB3AA]">Supplier Record Preview</div>
                        <div className="font-mono text-sm font-bold text-white mt-0.5">SUP-2026-XXXXX</div>
                      </div>
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-extrabold border"
                        style={{
                          color: stage.statusColor,
                          borderColor: `${stage.statusColor}66`,
                          backgroundColor: `${stage.statusColor}18`,
                        }}
                      >
                        <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: stage.statusColor }} />
                        {stage.status}
                      </span>
                    </div>

                    {/* 4-Point Physical Verification Checklist */}
                    <div className="rounded-2xl border border-white/10 bg-[#07151B]/75 p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-[10.5px] font-mono text-[#9FB3AA] mb-1">
                        <span>4-POINT VERIFICATION CHECKLIST</span>
                        <span className="text-[#D9B77E] font-bold">{checkedCount} / 4</span>
                      </div>
                      {CHECKLIST_LABELS.map((lbl, idx) => {
                        const checked = stage.checks[idx];
                        return (
                          <div
                            key={lbl}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs transition-all border ${
                              checked
                                ? 'bg-[#147D72]/20 border-[#35B7A1]/40 text-white'
                                : 'bg-white/[0.02] border-white/5 text-[#7D9299]'
                            }`}
                          >
                            <div
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors ${
                                checked ? 'bg-[#35B7A1] text-[#07151B]' : 'border border-white/20 bg-transparent'
                              }`}
                            >
                              {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                            </div>
                            <span className="font-medium">{lbl}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* System Note */}
                    <div className="rounded-xl bg-[#102A35]/80 border border-[#35B7A1]/25 px-4 py-3 text-xs text-[#CBD8D2] font-mono leading-relaxed">
                      <span className="text-[#35B7A1] font-bold">&gt; </span>
                      {stage.consoleNote}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Permanent Zero-Login Security Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
                    <Ban className="h-4 w-4 text-rose-400" />
                    <span>Supplier Login Access:</span>
                    <span className="font-mono font-extrabold text-rose-300">STRICTLY BLOCKED</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300">
                    <Lock className="h-2.5 w-2.5" /> HTTP 403
                  </span>
                </div>
              </div>

              {/* Console Progress Hairline */}
              <div className="h-1 w-full bg-white/10">
                <motion.div
                  key={`sprog-${activeIdx}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: playing && !hovered && !reduced ? 1 : (activeIdx + 1) / STAGES.length }}
                  transition={{ duration: playing && !hovered && !reduced ? 3.6 : 0.4, ease: 'linear' }}
                  className="h-full origin-left bg-gradient-to-r from-[#D9B77E] via-[#35B7A1] to-[#147D72]"
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Appliance Supplier Categories Strip */}
        <Reveal delay={0.2}>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {SUPPLIER_TYPES.map((st) => {
              const Icon = st.icon;
              return (
                <motion.div
                  key={st.label}
                  whileHover={{ y: -4 }}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] hover:border-[#35B7A1]/45 px-5 py-4 transition-colors"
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
                </motion.div>
              );
            })}
          </div>
        </Reveal>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-[#9FB3AA]">
          <ClipboardCheck className="h-4 w-4 text-[#35B7A1]" />
          <span>3-field intake • Physical shop check • Private proofs • 100% Super Admin controlled</span>
        </div>
      </div>
    </section>
  );
}
