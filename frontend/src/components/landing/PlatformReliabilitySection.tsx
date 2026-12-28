import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Activity,
  Boxes,
  CheckCircle2,
  FileLock2,
  Fingerprint,
  FolderTree,
  Layers,
  Lock,
  Refrigerator,
  ShieldCheck,
  Snowflake,
  Store,
  Video,
  WashingMachine,
} from 'lucide-react';
import { EASE_PREMIUM, Reveal, SectionEyebrow } from './MotionPrimitives';

const INDUSTRIES = [
  { name: 'Air Conditioner (AC)', short: 'AC', icon: Snowflake, angle: -90 },
  { name: 'Refrigerator (Fridge)', short: 'Fridge', icon: Refrigerator, angle: 30 },
  { name: 'Washing Machine', short: 'Washer', icon: WashingMachine, angle: 150 },
];

const TRUST_SEALS = [
  { label: '5-Doc KYC + Live Selfie', sub: 'Appliance tech verified', icon: Fingerprint },
  { label: 'Verified Supplier Network', sub: 'Physically checked shops', icon: Store },
  { label: 'Manual Bank Verify', sub: 'Never auto-approved', icon: ShieldCheck },
  { label: 'Locked PDF Invoices', sub: 'Immutable final bills', icon: FileLock2 },
  { label: 'Private Disk Storage', sub: 'nosniff + auth streams', icon: Lock },
  { label: 'Full Audit Ledger', sub: 'Every action logged', icon: Activity },
];

const MARQUEE_ROW_1 = [
  'SPLIT & WINDOW AC PARTS',
  'COMPRESSORS & FAN MOTORS',
  'REFRIGERATOR COILS',
  'THERMOSTATS & RELAYS',
  'FRONT-LOAD WASHERS',
  'TOP-LOAD DRUMS & BELTS',
  'INVERTER PCBs & SENSORS',
  'DRAIN PUMPS & VALVES',
];

const MARQUEE_ROW_2 = [
  'SHA-256 HASHED KYC',
  'LOCKED FINAL INVOICES',
  '50 MB VIDEO EVIDENCE',
  'DUAL STOCK ISOLATION',
  'VERIFIED SUPPLIER NETWORK',
  'IMMUTABLE AUDIT TRAIL',
];

/** Hardware-grade 3D Tilt + Cursor-Tracking Flashlight Bento Card */
function TiltSpotlightCard({
  children,
  className = '',
  glowColor = 'rgba(53, 183, 161, 0.22)',
  dark = false,
}: {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  dark?: boolean;
}) {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const rotateX = useSpring(rxRaw, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(ryRaw, { stiffness: 220, damping: 24 });
  const [hovering, setHovering] = useState(false);

  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${glowColor}, transparent 65%)`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    ryRaw.set(px * 8);
    rxRaw.set(-py * 8);
  };

  const onLeave = () => {
    setHovering(false);
    rxRaw.set(0);
    ryRaw.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseEnter={() => setHovering(true)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={
        reduced
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: 'preserve-3d',
            }
      }
      className={`group relative overflow-hidden rounded-3xl border transition-colors duration-300 ${
        dark
          ? 'bg-gradient-to-br from-[#08181F] via-[#102A35] to-[#0E4441] border-[#35B7A1]/25 text-white shadow-[0_24px_60px_-24px_rgba(16,42,53,0.5)]'
          : 'bg-white border-[#DCE5E0] hover:border-[#147D72]/55 text-[#102A35] shadow-[0_14px_38px_-22px_rgba(16,42,53,0.22)]'
      } ${className}`}
    >
      {/* Dynamic cursor flashlight overlay */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight, opacity: hovering && !reduced ? 1 : 0 }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />
      {/* Top edge hover shimmer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#35B7A1] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/** Magnetic pull pill badge */
function MagneticSeal({
  label,
  sub,
  icon: Icon,
}: {
  label: string;
  sub: string;
  icon: typeof ShieldCheck;
}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18 });
  const sy = useSpring(y, { stiffness: 260, damping: 18 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.2);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.25);
  };

  return (
    <motion.div
      onMouseMove={onMove}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={reduced ? undefined : { x: sx, y: sy }}
      className="group flex items-center gap-3 rounded-2xl border border-[#DCE5E0] bg-[#F4F7F5]/85 hover:bg-[#102A35] hover:border-[#35B7A1] px-4 py-3.5 transition-colors duration-300 cursor-default"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#DCE5E0] text-[#147D72] group-hover:bg-[#35B7A1]/20 group-hover:border-[#35B7A1]/40 group-hover:text-[#35B7A1] transition-colors">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div className="min-w-0">
        <div className="text-xs font-bold text-[#102A35] group-hover:text-white truncate transition-colors">
          {label}
        </div>
        <div className="text-[10.5px] text-[#5A6B7C] group-hover:text-[#CBD8D2] truncate transition-colors">
          {sub}
        </div>
      </div>
    </motion.div>
  );
}

/** Smooth animated count-up number (strictly real focus: 3 Core Appliances) */
function AnimatedApplianceCounter() {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const val = useMotionValue(reduced ? 3 : 0);
  const rounded = useTransform(val, (v) => Math.round(v));
  const [text, setText] = useState(reduced ? 3 : 0);

  useEffect(() => {
    const unsub = rounded.on('change', (v) => setText(v));
    return () => unsub();
  }, [rounded]);

  useEffect(() => {
    if (!inView || reduced) return;
    const start = performance.now();
    const duration = 850;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      val.set(eased * 3);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, val]);

  return (
    <span
      ref={ref}
      className="font-display text-7xl sm:text-8xl lg:text-[112px] font-extrabold leading-none tracking-tight text-white tabular-nums"
    >
      {text}
    </span>
  );
}

/**
 * Awwwards-inspired Bento Trust & Reliability Section focused strictly on:
 * Air Conditioner (AC), Refrigerator (Fridge), and Washing Machine spare parts.
 */
export function PlatformReliabilitySection() {
  const reduced = useReducedMotion();
  const [hoveredIndustry, setHoveredIndustry] = useState<string>('Air Conditioner (AC)');

  return (
    <section
      id="trust"
      className="relative bg-white text-[#243447] py-16 sm:py-20 lg:py-24 overflow-hidden border-t border-[#E2EAE6]"
    >
      {/* Subtle radial dot mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: 'radial-gradient(#CBD8D2 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-10">
          <div className="max-w-2xl">
            <Reveal>
              <SectionEyebrow>Platform Reliability &amp; Trust</SectionEyebrow>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-display text-[clamp(1.75rem,3.3vw,2.75rem)] font-extrabold text-[#102A35] leading-[1.08] tracking-[-0.03em] mt-3.5">
                Engineered for Trust.{' '}
                <span className="bg-gradient-to-r from-[#147D72] via-[#35B7A1] to-[#D9B77E] bg-clip-text text-transparent">
                  Proven by Architecture.
                </span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.14}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#147D72]/30 bg-[#E8F4F2] px-4 py-2 text-xs font-semibold text-[#102A35]">
              <ShieldCheck className="h-4 w-4 text-[#147D72]" />
              Zero fake metrics • Built strictly on real workflows
            </div>
          </Reveal>
        </div>

        {/* ASYMMETRIC BENTO GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* HERO BENTO CARD: 6 Core Industries + Orbiting Radar */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: EASE_PREMIUM }}
            className="lg:col-span-5"
          >
            <TiltSpotlightCard dark className="h-full p-7 sm:p-8 flex flex-col justify-between min-h-[420px]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[10.5px] font-bold uppercase tracking-widest text-[#35B7A1]">
                  <span className="relative flex h-2 w-2">
                    {!reduced && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#35B7A1] opacity-75" />
                    )}
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#35B7A1]" />
                  </span>
                  Universal Ecosystem
                </div>
                <div className="mt-4 flex items-baseline gap-3">
                  <AnimatedApplianceCounter />
                  <div>
                    <div className="font-display text-xl sm:text-2xl font-bold text-[#D9B77E]">Core Appliances</div>
                    <div className="text-xs text-[#CBD8D2] mt-0.5">AC • Refrigerator • Washing Machine</div>
                  </div>
                </div>
              </div>

              {/* Orbiting 6-Industry Verification Radar */}
              <div className="relative mx-auto my-6 h-56 w-56 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[#35B7A1]/25" />
                <motion.div
                  animate={reduced ? undefined : { rotate: 360 }}
                  transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-5 rounded-full border border-dashed border-[#D9B77E]/35"
                />
                {/* Sweeping Radar Beam */}
                {!reduced && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-2 rounded-full"
                    style={{
                      background:
                        'conic-gradient(from 0deg, rgba(53,183,161,0.34), transparent 65deg, transparent 360deg)',
                    }}
                  />
                )}
                {/* Center Display */}
                <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[#08181F]/90 border border-[#35B7A1]/45 text-center shadow-2xl px-2">
                  <ShieldCheck className="h-5 w-5 text-[#35B7A1] mb-1" />
                  <span className="text-[10px] font-bold leading-tight text-white">{hoveredIndustry}</span>
                </div>

                {/* 6 Satellite Nodes */}
                {INDUSTRIES.map((ind) => {
                  const Icon = ind.icon;
                  const rad = (ind.angle * Math.PI) / 180;
                  const radius = 94;
                  const cx = Math.cos(rad) * radius;
                  const cy = Math.sin(rad) * radius;
                  const active = hoveredIndustry === ind.name;
                  return (
                    <button
                      key={ind.name}
                      type="button"
                      onMouseEnter={() => setHoveredIndustry(ind.name)}
                      onFocus={() => setHoveredIndustry(ind.name)}
                      aria-label={ind.name}
                      style={{ transform: `translate(${cx}px, ${cy}px)` }}
                      className={`absolute z-20 flex h-14 w-14 flex-col items-center justify-center gap-0.5 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#D9B77E] border-white text-[#08181F] scale-110 shadow-[0_0_24px_rgba(217,183,126,0.65)]'
                          : 'bg-[#102A35] border-[#35B7A1]/50 text-[#35B7A1] hover:border-[#D9B77E]'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      <span className="text-[9px] font-bold">{ind.short}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-[#CBD8D2] leading-relaxed text-center">
                Hover any node to highlight our 3 dedicated home-appliance verticals — built exclusively for AC, Fridge &amp; Washing Machine repairs.
              </p>
            </TiltSpotlightCard>
          </motion.div>

          {/* RIGHT 2x2 INTERACTIVE PILLARS */}
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-5">
            {/* Pillar 01: Universal Structure */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.05, ease: EASE_PREMIUM }}
            >
              <TiltSpotlightCard className="h-full p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#147D72]">
                      01 • Universal Structure
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-[#E8F4F2] text-[#147D72] flex items-center justify-center">
                      <FolderTree className="h-4.5 w-4.5" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#102A35]">AC, Fridge &amp; Washer Hierarchy</h3>
                  <p className="text-xs text-[#5A6B7C] leading-relaxed mt-2">
                    Clean database-driven tree unifying Air Conditioner, Refrigerator, and Washing Machine spare parts in one fast searchable catalogue.
                  </p>
                </div>
                {/* Animated Micro-Demo: Cascading Tree */}
                <div className="mt-5 flex flex-wrap items-center gap-1.5 text-[10px] font-mono font-bold">
                  {['Appliance', 'Part Type', 'Model SKU'].map((node, i) => (
                    <span key={node} className="inline-flex items-center gap-1.5">
                      <motion.span
                        animate={reduced ? undefined : { opacity: [0.65, 1, 0.65] }}
                        transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4 }}
                        className="rounded-lg bg-[#102A35] text-[#35B7A1] px-2.5 py-1"
                      >
                        {node}
                      </motion.span>
                      {i < 2 && <span className="text-[#147D72]">→</span>}
                    </span>
                  ))}
                </div>
              </TiltSpotlightCard>
            </motion.div>

            {/* Pillar 02: Verified Network */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.1, ease: EASE_PREMIUM }}
            >
              <TiltSpotlightCard className="h-full p-6 flex flex-col justify-between" glowColor="rgba(217, 183, 126, 0.26)">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#8A611C]">
                      02 • Verified Network
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-[#FBF6EC] text-[#8A611C] flex items-center justify-center">
                      <Fingerprint className="h-4.5 w-4.5" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#102A35]">Admin-Reviewed Access</h3>
                  <p className="text-xs text-[#5A6B7C] leading-relaxed mt-2">
                    Technicians complete 4-doc KYC + live camera selfie. Suppliers submit their shop details and go through structured Super Admin verification.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4F2] border border-[#147D72]/30 px-2.5 py-1 font-mono text-[10px] font-bold text-[#147D72]">
                    <CheckCircle2 className="h-3 w-3" /> 4-Doc KYC
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF6EC] border border-[#D9B77E]/70 px-2.5 py-1 font-mono text-[10px] font-bold text-[#8A611C]">
                    <ShieldCheck className="h-3 w-3" /> Physical Shop Check
                  </span>
                </div>
              </TiltSpotlightCard>
            </motion.div>

            {/* Pillar 03: Stock Integrity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.15, ease: EASE_PREMIUM }}
            >
              <TiltSpotlightCard className="h-full p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#147D72]">
                      03 • Stock Integrity
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-[#E8F4F2] text-[#147D72] flex items-center justify-center">
                      <Boxes className="h-4.5 w-4.5" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#102A35]">Dual-Ledger Isolation</h3>
                  <p className="text-xs text-[#5A6B7C] leading-relaxed mt-2">
                    Our Stock and Supplier Stock never mix. Reaching zero auto-deactivates listings; restocking cleanly restores availability.
                  </p>
                </div>
                {/* Animated Split Ledger Bars */}
                <div className="mt-5 space-y-2">
                  <div>
                    <div className="flex justify-between font-mono text-[9.5px] font-bold text-[#147D72] mb-1">
                      <span>OUR_STOCK</span><span>ISOLATED</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E8F4F2] overflow-hidden">
                      <motion.div
                        animate={reduced ? { width: '74%' } : { width: ['52%', '80%', '64%', '74%'] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-[#102A35] to-[#35B7A1]"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-mono text-[9.5px] font-bold text-[#8A611C] mb-1">
                      <span>SUPPLIER_STOCK</span><span>SEPARATE</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#FBF6EC] overflow-hidden">
                      <motion.div
                        animate={reduced ? { width: '58%' } : { width: ['68%', '46%', '62%', '58%'] }}
                        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-[#D9B77E] to-[#B68436]"
                      />
                    </div>
                  </div>
                </div>
              </TiltSpotlightCard>
            </motion.div>

            {/* Pillar 04: Order Traceability */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EASE_PREMIUM }}
            >
              <TiltSpotlightCard className="h-full p-6 flex flex-col justify-between" glowColor="rgba(53, 183, 161, 0.24)">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#147D72]">
                      04 • Order Traceability
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-[#E8F4F2] text-[#147D72] flex items-center justify-center">
                      <Video className="h-4.5 w-4.5" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#102A35]">Complete Order Evidence</h3>
                  <p className="text-xs text-[#5A6B7C] leading-relaxed mt-2">
                    Invoices, packing photos/videos, courier tracking, unboxing evidence, and full audit history stay locked inside each order.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {['PDF', 'PACK VID', 'TRACK', 'UNBOX', 'AUDIT'].map((chip, i) => (
                    <motion.span
                      key={chip}
                      animate={
                        reduced
                          ? undefined
                          : {
                              backgroundColor: ['#F4F7F5', '#147D72', '#F4F7F5'],
                              color: ['#102A35', '#FFFFFF', '#102A35'],
                            }
                      }
                      transition={{ duration: 3.5, repeat: Infinity, delay: i * 0.55 }}
                      className="rounded-md border border-[#DCE5E0] px-2 py-1 font-mono text-[9.5px] font-bold"
                    >
                      {chip}
                    </motion.span>
                  ))}
                </div>
              </TiltSpotlightCard>
            </motion.div>
          </div>
        </div>

        {/* MAGNETIC SECURITY & RELIABILITY SEAL MATRIX */}
        <Reveal delay={0.12}>
          <div className="mt-8 rounded-3xl border border-[#DCE5E0] bg-white/90 p-5 sm:p-6 shadow-[0_12px_32px_-20px_rgba(16,42,53,0.18)]">
            <div className="flex items-center gap-2 mb-4 px-1">
              <Layers className="h-4 w-4 text-[#147D72]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#5A6B7C]">
                Verified Platform Safeguards (Hover for Magnetic Pull)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TRUST_SEALS.map((seal) => (
                <MagneticSeal key={seal.label} label={seal.label} sub={seal.sub} icon={seal.icon} />
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* DUAL COUNTER-SCROLLING INFINITE MARQUEE (Pause on hover!) */}
      <div className="sp-marquee-wrap relative mt-14 space-y-3 overflow-hidden select-none">
        {/* Edge Fade Masks */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-white to-transparent z-10" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-white to-transparent z-10" />

        {/* Row 1: Left */}
        <div className="sp-marquee-left gap-3">
          {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((txt, i) => (
            <span
              key={`r1-${i}`}
              className="inline-flex items-center gap-3 rounded-full border border-[#DCE5E0] bg-[#F4F7F5] px-5 py-2 font-display text-xs font-extrabold tracking-[0.12em] text-[#102A35] hover:bg-[#102A35] hover:text-[#35B7A1] hover:border-[#35B7A1] transition-colors"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#147D72]" />
              {txt}
            </span>
          ))}
        </div>

        {/* Row 2: Right */}
        <div className="sp-marquee-right gap-3">
          {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((txt, i) => (
            <span
              key={`r2-${i}`}
              className="inline-flex items-center gap-3 rounded-full border border-[#D9B77E]/45 bg-[#FBF6EC] px-5 py-2 font-mono text-[11px] font-bold tracking-[0.08em] text-[#8A611C] hover:bg-[#147D72] hover:text-white hover:border-[#147D72] transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {txt}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
