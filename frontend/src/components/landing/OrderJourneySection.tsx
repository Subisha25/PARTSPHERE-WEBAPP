import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  PackageCheck,
  Pause,
  Play,
  Receipt,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { JourneyCartoonScene, MiniTrackBot, type SceneMood } from './JourneyCartoonScenes';
import { EASE_PREMIUM, Reveal, SectionEyebrow } from './MotionPrimitives';

interface Milestone {
  step: string;
  label: string;
  cuteTag: string;
  shortTitle: string;
  actor: string;
  mood: SceneMood;
  detail: string;
  proof: string;
  accent: string;
  icon: typeof ClipboardList;
  highlights: string[];
}

const MILESTONES: Milestone[] = [
  {
    step: '01',
    label: 'Request',
    cuteTag: 'AI Scan',
    shortTitle: 'Snap & Request AC / Fridge / Washer Part',
    actor: 'Verified Technician',
    mood: 'scan',
    detail: 'Submit compressors, inverter PCBs, fan motors, drums, thermostats, or drain pumps with model specs and clear reference photos.',
    proof: 'PR-YYYYMMDD-XXXXX',
    accent: '#35B7A1',
    icon: ClipboardList,
    highlights: ['KYC-gated access', '1–25 parts per request', 'Photo proof attached'],
  },
  {
    step: '02',
    label: 'Quote & Accept',
    cuteTag: 'Smart Quote',
    shortTitle: 'Inspection-Backed Quote',
    actor: 'Super Admin → Tech',
    mood: 'quote',
    detail: 'Admin prepares a verified quote with GST, courier & discount. Technician reviews and accepts with one tap.',
    proof: 'QT-YYYYMMDD-R1-XXXX',
    accent: '#D9B77E',
    icon: FileCheck2,
    highlights: ['Line-item GST calc', 'Revision support', 'Clear validity window'],
  },
  {
    step: '03',
    label: 'Order & Invoice',
    cuteTag: 'PDF Locked',
    shortTitle: 'Confirmed Order & PDF Invoice',
    actor: 'System Automated',
    mood: 'invoice',
    detail: 'Confirmed order generated with Proforma Invoice now and locked Final Tax Invoice after payment verification.',
    proof: 'ORD- • PS-PI- → PS-INV-',
    accent: '#147D72',
    icon: Receipt,
    highlights: ['1:1 quote conversion', 'Frozen buyer snapshot', 'Manual bank verify'],
  },
  {
    step: '04',
    label: 'Stock Adjusted',
    cuteTag: 'Zero Mix-Up',
    shortTitle: 'Smart Dual-Stock Separation',
    actor: 'Stock Engine',
    mood: 'stock',
    detail: 'Deducts Our Stock or the exact owning Supplier Stock only — zero cross-contamination across ledgers.',
    proof: 'stock_movements ledger',
    accent: '#35B7A1',
    icon: RefreshCcw,
    highlights: ['Row-locked updates', 'Auto Out-of-Stock', 'Smart reactivation'],
  },
  {
    step: '05',
    label: 'Pack & Dispatch',
    cuteTag: 'Video Pack',
    shortTitle: 'Video-Verified Express Dispatch',
    actor: 'Super Admin',
    mood: 'dispatch',
    detail: 'Packing photos & videos (up to 50 MB) uploaded privately alongside courier company and live tracking ID.',
    proof: 'PACKING_VIDEO + Tracking',
    accent: '#D9B77E',
    icon: Truck,
    highlights: ['Private media stream', 'Courier recorded', 'Reserved stock cleared'],
  },
  {
    step: '06',
    label: 'Delivered',
    cuteTag: 'Yay! Verified',
    shortTitle: 'Unboxing Proof & Complete!',
    actor: 'Verified Technician',
    mood: 'delivered',
    detail: 'Unboxing video uploaded, quantity & condition confirmed, and order timeline completed with full evidence.',
    proof: 'UNBOXING_VIDEO • COMPLETE',
    accent: '#35B7A1',
    icon: PackageCheck,
    highlights: ['Mandatory proof', 'Claim fallback', 'Timeline archived'],
  },
];

const STOCK_RULES = [
  {
    tag: 'ISOLATED',
    color: '#147D72',
    title: 'Ledger Isolation',
    body: 'Confirming a supplier-sourced order reduces only that supplier’s stock — never Our Stock or another supplier’s quantity.',
    icon: ShieldCheck,
  },
  {
    tag: 'AUTO-SYNC',
    color: '#D9B77E',
    title: 'Automatic Out-of-Stock',
    body: 'Reaching zero automatically marks the part Out of Stock and Inactive, removing it from active request pickers.',
    icon: Zap,
  },
  {
    tag: 'SMART RESTORE',
    color: '#35B7A1',
    title: 'Clean Reactivation',
    body: 'Replenishing stock recalculates status and reactivates the part automatically unless manually disabled by Super Admin.',
    icon: RefreshCcw,
  },
];

const AUTO_INTERVAL_MS = 4500;

export function OrderJourneySection() {
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!autoPlay || isHovered || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % MILESTONES.length);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [autoPlay, isHovered, reducedMotion]);

  const active = MILESTONES[activeIndex];
  const botLeftPct = (activeIndex / (MILESTONES.length - 1)) * 100;

  return (
    <section
      id="order-journey"
      className="relative bg-[#F4F7F5] text-[#243447] py-20 sm:py-24 lg:py-28 overflow-hidden border-t border-[#E2EAE6]"
    >
      <BlueprintGrid dark={false} />

      {/* Soft playful background glows */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#35B7A1]/18 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 -left-20 h-80 w-80 rounded-full bg-[#D9B77E]/20 blur-3xl" />

      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Heading + Live Play Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <Reveal>
              <SectionEyebrow>Order &amp; Inventory Journey</SectionEyebrow>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-extrabold text-[#102A35] leading-[1.06] tracking-[-0.03em] mt-4">
                Meet{' '}
                <span className="bg-gradient-to-r from-[#147D72] via-[#35B7A1] to-[#D9B77E] bg-clip-text text-transparent">
                  SPHERE-BOT
                </span>{' '}
                in Action.
                <span className="block text-[#147D72] text-2xl sm:text-3xl lg:text-[34px] font-bold mt-1.5">
                  AC, Fridge &amp; Washing Machine Order Flow.
                </span>
              </h2>
            </Reveal>
          </div>

          <Reveal delay={0.14}>
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#CBD8D2] p-1.5 shadow-[0_10px_28px_-14px_rgba(16,42,53,0.2)]">
              <span className="inline-flex items-center gap-2 pl-3 pr-2 font-mono text-xs font-bold text-[#102A35] tabular-nums">
                <span className="relative flex h-2.5 w-2.5">
                  {autoPlay && !isHovered && !reducedMotion && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#35B7A1] opacity-75" />
                  )}
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#147D72]" />
                </span>
                {active.step} / 06
              </span>
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={autoPlay ? 'Pause story' : 'Play story'}
                className="h-8 w-8 rounded-full bg-[#F4F7F5] hover:bg-[#102A35] text-[#102A35] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((p) => (p - 1 + MILESTONES.length) % MILESTONES.length)}
                aria-label="Previous step"
                className="h-8 w-8 rounded-full bg-[#F4F7F5] hover:bg-[#147D72] text-[#102A35] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((p) => (p + 1) % MILESTONES.length)}
                aria-label="Next step"
                className="h-8 w-8 rounded-full bg-[#102A35] hover:bg-[#147D72] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </Reveal>
        </div>

        {/* MAIN AI CARTOON THEATER CARD */}
        <motion.div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EASE_PREMIUM }}
          className="rounded-[32px] bg-white border-2 border-[#D7E4DF] shadow-[0_24px_60px_-24px_rgba(16,42,53,0.22)] overflow-hidden"
        >
          <div className="grid lg:grid-cols-12 items-center">
            {/* LEFT: Live Animated 60fps AI Cartoon Stage */}
            <div className="lg:col-span-7 p-4 sm:p-6 bg-gradient-to-br from-[#EFF8F6] via-[#E2F2EE] to-[#F7F1E5]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.step}
                  initial={{ opacity: 0, scale: 0.94, rotate: -1 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.95, rotate: 1 }}
                  transition={{ duration: 0.36, ease: EASE_PREMIUM }}
                  className="aspect-[46/30] w-full overflow-hidden rounded-[22px] shadow-[0_14px_34px_-16px_rgba(16,42,53,0.28)] border border-white/80"
                >
                  <JourneyCartoonScene mood={active.mood} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* RIGHT: Story Content Card */}
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`text-${active.step}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.3, ease: EASE_PREMIUM }}
                >
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#147D72]/12 border border-[#147D72]/25 px-3 py-1 text-[11px] font-bold text-[#147D72]">
                      <Sparkles className="h-3 w-3" /> {active.cuteTag}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-[#FBF6EC] border border-[#D9B77E]/50 px-3 py-1 text-[11px] font-semibold text-[#8A611C]">
                      {active.actor}
                    </span>
                  </div>

                  <div className="font-mono text-xs font-bold tracking-widest text-[#8292A1] mb-1">
                    CHAPTER {active.step} OF 06
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#102A35] tracking-[-0.02em] leading-tight">
                    {active.shortTitle}
                  </h3>

                  <p className="mt-3 text-sm text-[#4A5C6D] leading-relaxed">
                    {active.detail}
                  </p>

                  <div className="mt-5 space-y-2">
                    {active.highlights.map((h) => (
                      <div key={h} className="flex items-center gap-2.5 text-xs font-semibold text-[#102A35]">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E8F4F2] text-[#147D72]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </span>
                        {h}
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-2xl bg-[#102A35] px-4 py-3 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#35B7A1] font-mono font-bold">PROOF</span>
                    <span className="font-mono text-[11px] text-[#F4F7F5] truncate">{active.proof}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Story Auto-Advance Bar */}
          <div className="h-1.5 w-full bg-[#E8F0EC] overflow-hidden">
            {autoPlay && !isHovered && !reducedMotion ? (
              <motion.div
                key={`prog-${activeIndex}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: AUTO_INTERVAL_MS / 1000, ease: 'linear' }}
                className="h-full origin-left bg-gradient-to-r from-[#147D72] via-[#35B7A1] to-[#D9B77E]"
              />
            ) : (
              <div
                style={{ width: `${((activeIndex + 1) / MILESTONES.length) * 100}%` }}
                className="h-full bg-gradient-to-r from-[#147D72] to-[#35B7A1] transition-all duration-300"
              />
            )}
          </div>
        </motion.div>

        {/* ANIMATED HIGHWAY TRACK WHERE MINI SPHERE-BOT RIDES ACROSS STEPS */}
        <div className="relative mt-9 mb-6 hidden lg:block px-10">
          <div className="relative h-2.5 w-full rounded-full bg-[#DCE6E2]">
            <motion.div
              animate={{ width: `${botLeftPct}%` }}
              transition={{ type: 'spring', stiffness: 160, damping: 24 }}
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#102A35] via-[#147D72] to-[#35B7A1]"
            />
            {/* Riding Mini Bot Avatar */}
            <motion.div
              animate={{ left: `${botLeftPct}%` }}
              transition={{ type: 'spring', stiffness: 150, damping: 20 }}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10"
            >
              <MiniTrackBot />
            </motion.div>
          </div>
        </div>

        {/* 6 PLAYFUL INTERACTIVE STORY CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mt-6 lg:mt-2">
          {MILESTONES.map((m, idx) => {
            const Icon = m.icon;
            const isActive = idx === activeIndex;
            const isDone = idx < activeIndex;
            return (
              <motion.button
                key={m.step}
                type="button"
                onClick={() => setActiveIndex(idx)}
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className={`relative flex flex-col items-start rounded-2xl p-4 border-2 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#102A35] border-[#35B7A1] text-white shadow-[0_16px_32px_-12px_rgba(16,42,53,0.42)]'
                    : isDone
                      ? 'bg-white border-[#35B7A1]/50 text-[#102A35] hover:border-[#147D72]'
                      : 'bg-white/90 border-[#DCE5E0] text-[#243447] hover:bg-white hover:border-[#147D72]/50'
                }`}
              >
                <div className="flex w-full items-center justify-between mb-2.5">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                      isActive
                        ? 'bg-gradient-to-br from-[#35B7A1] to-[#147D72] text-white shadow'
                        : isDone
                          ? 'bg-[#E8F4F2] text-[#147D72]'
                          : 'bg-[#F4F7F5] text-[#5A6B7C]'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </div>
                  <span className={`font-mono text-[10px] font-extrabold ${isActive ? 'text-[#D9B77E]' : 'text-[#8292A1]'}`}>
                    {m.step}
                  </span>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-[#35B7A1]' : 'text-[#147D72]'}`}>
                  {m.cuteTag}
                </span>
                <div className={`font-display text-sm font-bold leading-snug mt-0.5 ${isActive ? 'text-white' : 'text-[#102A35]'}`}>
                  {m.label}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* 3 STOCK RULE CARDS */}
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {STOCK_RULES.map((rule, idx) => {
            const Icon = rule.icon;
            return (
              <motion.div
                key={rule.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: EASE_PREMIUM }}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-white border border-[#DCE5E0] hover:border-[#147D72]/55 p-5 shadow-xs transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-[#E8F4F2] text-[#147D72] flex items-center justify-center">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h4 className="font-display text-sm font-bold text-[#102A35]">{rule.title}</h4>
                  </div>
                  <span
                    className="rounded-full px-2 py-0.5 font-mono text-[9.5px] font-bold border"
                    style={{
                      color: rule.color === '#D9B77E' ? '#8A611C' : rule.color,
                      backgroundColor: `${rule.color}18`,
                      borderColor: `${rule.color}45`,
                    }}
                  >
                    {rule.tag}
                  </span>
                </div>
                <p className="text-xs text-[#4A5C6D] leading-relaxed">{rule.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
