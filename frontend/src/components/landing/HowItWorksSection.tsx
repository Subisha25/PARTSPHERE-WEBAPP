import { lazy, Suspense, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import {
  Boxes,
  Check,
  ClipboardList,
  Cpu,
  FileCheck2,
  PackageCheck,
  RefreshCcw,
  ShieldCheck,
} from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { EASE_PREMIUM, SectionEyebrow } from './MotionPrimitives';

const WorkflowPartsScene3D = lazy(() => import('./WorkflowPartsScene3D'));

interface WorkflowCardData {
  num: string;
  phase: string;
  componentTag: string;
  Icon: typeof ShieldCheck;
  title: string;
  summary: string;
  points: string[];
  accent: string;
  glowRgba: string;
  borderTint: string;
  blueprintCode: string;
}

const WORKFLOW_CARDS: WorkflowCardData[] = [
  {
    num: '01',
    phase: 'SUPPLIERS',
    componentTag: 'Verified Supply Node',
    Icon: ShieldCheck,
    title: 'Supplier Registration & Verification',
    summary: 'Online supplier intake followed by physical shop inspection and Super Admin activation.',
    points: ['Online supplier application', 'Shop & business proof review', 'Active supplier onboarding'],
    accent: '#35B7A1',
    glowRgba: 'rgba(53, 183, 161, 0.24)',
    borderTint: 'rgba(53, 183, 161, 0.42)',
    blueprintCode: 'NODE // SUP-01',
  },
  {
    num: '02',
    phase: 'CATALOGUE',
    componentTag: 'AC • Fridge • Washer Tree',
    Icon: Boxes,
    title: 'Universal Parts Catalogue',
    summary: 'Compressors, PCBs, motors, drums, and coils organized with multi-image and Excel bulk import.',
    points: ['Dynamic category hierarchy', 'Bulk Excel import & validation', 'Bulk exact-name image upload'],
    accent: '#D9B77E',
    glowRgba: 'rgba(217, 183, 126, 0.22)',
    borderTint: 'rgba(217, 183, 126, 0.42)',
    blueprintCode: 'NODE // CAT-02',
  },
  {
    num: '03',
    phase: 'REQUESTS',
    componentTag: 'Multi-Item Intake',
    Icon: ClipboardList,
    title: 'Technician Parts Requests',
    summary: 'Verified technicians request catalogue or custom parts with specs, quantities, and photos.',
    points: ['Searchable catalogue selector', 'Custom manual part entries', 'Optional problem description'],
    accent: '#38BDF8',
    glowRgba: 'rgba(56, 189, 248, 0.22)',
    borderTint: 'rgba(56, 189, 248, 0.4)',
    blueprintCode: 'NODE // REQ-03',
  },
  {
    num: '04',
    phase: 'QUOTATIONS',
    componentTag: 'Auto Price Engine',
    Icon: FileCheck2,
    title: 'Transparent Quotations',
    summary: 'Catalogue prices auto-populate cleanly with live qty × price totals, optional GST, and courier charges.',
    points: ['Editable catalogue pricing', 'Live GST & grand total calc', 'Full revision history'],
    accent: '#35B7A1',
    glowRgba: 'rgba(53, 183, 161, 0.24)',
    borderTint: 'rgba(53, 183, 161, 0.42)',
    blueprintCode: 'NODE // QT-04',
  },
  {
    num: '05',
    phase: 'FULFILMENT',
    componentTag: 'Video-Backed Dispatch',
    Icon: PackageCheck,
    title: 'Order Fulfilment & Evidence',
    summary: 'Compressed packing video proof, custom shipped date, PDF invoices, and technician unboxing verification.',
    points: ['Packing & unboxing video proof', 'Saved shipped date & courier', 'Consolidated PDF invoice'],
    accent: '#D9B77E',
    glowRgba: 'rgba(217, 183, 126, 0.22)',
    borderTint: 'rgba(217, 183, 126, 0.42)',
    blueprintCode: 'NODE // ORD-05',
  },
  {
    num: '06',
    phase: 'INVENTORY',
    componentTag: 'Dual-Ledger Engine',
    Icon: RefreshCcw,
    title: 'Isolated Stock Synchronization',
    summary: 'Our Stock and Supplier Stock update independently with real-time IN STOCK / OUT OF STOCK status.',
    points: ['Warehouse & Supplier separation', 'Exact movement audit trail', 'Zero cross-ledger mixing'],
    accent: '#35B7A1',
    glowRgba: 'rgba(53, 183, 161, 0.24)',
    borderTint: 'rgba(53, 183, 161, 0.42)',
    blueprintCode: 'NODE // STK-06',
  },
];

/**
 * Metallic-glass 3D perspective tilt card with dynamic specular lighting response.
 * Replaces ordinary 180-degree flip cards with subtle depth, glowing network accents,
 * and smooth expandable details on hover or tap.
 */
function MetallicWorkflowCard({
  card,
  index,
  isExpanded,
  onToggle,
}: {
  card: WorkflowCardData;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const rotateX = useSpring(rxRaw, { stiffness: 200, damping: 26 });
  const rotateY = useSpring(ryRaw, { stiffness: 200, damping: 26 });
  const [hovering, setHovering] = useState(false);

  const sheen = useMotionTemplate`radial-gradient(340px circle at ${mx}px ${my}px, ${card.glowRgba}, transparent 65%)`;
  const Icon = card.Icon;
  const active = hovering || isExpanded;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mx.set(x);
    my.set(y);
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    ryRaw.set(px * 9);
    rxRaw.set(-py * 9);
  };

  const onLeave = () => {
    setHovering(false);
    rxRaw.set(0);
    ryRaw.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.07, 0.35), ease: EASE_PREMIUM }}
      style={{ perspective: 1100 }}
    >
      <motion.article
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-expanded={active}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        onMouseEnter={() => setHovering(true)}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={
          reduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className="group relative h-full rounded-2xl border bg-gradient-to-br from-[#0F2A36]/90 via-[#0A1E26]/92 to-[#07151C]/96 backdrop-blur-xl p-6 sm:p-7 shadow-[0_24px_56px_-26px_rgba(0,0,0,0.75)] transition-colors duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
        animate={{ borderColor: active ? card.borderTint : 'rgba(255,255,255,0.12)' }}
      >
        {/* Dynamic cursor metallic sheen */}
        <motion.div
          aria-hidden="true"
          style={{ background: sheen, opacity: hovering && !reduced ? 1 : 0 }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />

        {/* Subtle brushed-metal top edge accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300"
          style={{
            background: `linear-gradient(90deg, transparent, ${card.accent}, transparent)`,
            opacity: active ? 1 : 0.35,
          }}
        />

        {/* Top Blueprint Row */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <span
              className="font-mono text-[11px] font-bold tracking-[0.14em]"
              style={{ color: card.accent }}
            >
              {card.num}
            </span>
            <span className="h-3 w-px bg-white/18" />
            <span className="font-mono text-[10px] tracking-[0.12em] text-[#A9BCB5]">
              {card.phase}
            </span>
          </div>
          <span className="font-mono text-[9.5px] tracking-[0.1em] text-[#7D9299]">
            {card.blueprintCode}
          </span>
        </div>

        {/* 3D Floating Metallic Icon Medallion + Title */}
        <div className="relative z-10 flex items-start gap-4 mb-4">
          <div
            className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 border transition-transform duration-300 group-hover:-translate-y-0.5"
            style={{
              background: `linear-gradient(145deg, ${card.accent}28, rgba(7,21,27,0.85))`,
              borderColor: `${card.accent}60`,
              color: card.accent,
              boxShadow: active ? `0 0 28px -8px ${card.accent}` : 'none',
            }}
          >
            <Icon className="h-5.5 w-5.5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-white leading-snug">
              {card.title}
            </h3>
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono text-[#D9B77E] mt-1">
              <Cpu className="h-3 w-3 opacity-80" />
              <span>{card.componentTag}</span>
            </div>
          </div>
        </div>

        {/* Readable Summary */}
        <p className="relative z-10 text-[13px] sm:text-[13.5px] text-[#C8D7D2] leading-relaxed mb-4">
          {card.summary}
        </p>

        {/* Key Workflow Highlights (always crisp, subtly emphasized on hover/tap) */}
        <ul className="relative z-10 space-y-2 pt-3.5 border-t border-white/10">
          {card.points.map((pt) => (
            <li
              key={pt}
              className="flex items-center gap-2 text-xs text-[#E3ECE8] transition-colors"
            >
              <span
                className="h-4 w-4 rounded-full flex items-center justify-center shrink-0 border"
                style={{
                  borderColor: `${card.accent}65`,
                  backgroundColor: `${card.accent}1A`,
                  color: card.accent,
                }}
              >
                <Check className="h-2.5 w-2.5" />
              </span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </motion.article>
    </motion.div>
  );
}

/**
 * Redesigned 3D Spare-Parts Ecosystem Workflow Section:
 * - Lazy-loaded ambient Three.js metallic components + glowing supply-network curves.
 * - 6 glass-and-metallic perspective-tilt cards (no ordinary 180° flip cards).
 * - Tap interactions on mobile, subtle tilt & specular lighting on desktop.
 */
export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedNum, setExpandedNum] = useState<string | null>(null);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative scroll-mt-24 bg-[#07151B] text-white py-16 sm:py-20 lg:py-24 overflow-x-clip border-t border-white/10"
    >
      {/* Ambient Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_20%,rgba(53,183,161,0.14)_0%,transparent_52%),radial-gradient(ellipse_at_80%_78%,rgba(217,183,126,0.1)_0%,transparent_50%)]"
      />
      <BlueprintGrid dark />

      {/* Lazy-loaded 3D metallic AC/fridge/washer spare-parts ecosystem */}
      <div aria-hidden="true" className="hidden sm:block opacity-75">
        <Suspense fallback={null}>
          <WorkflowPartsScene3D containerRef={sectionRef} />
        </Suspense>
      </div>

      <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-10 lg:mb-12">
          <div className="max-w-2xl">
            <SectionEyebrow dark>3D Supply Ecosystem</SectionEyebrow>
            <h2 className="font-display text-[clamp(1.75rem,3.3vw,2.65rem)] font-bold text-white leading-[1.08] tracking-[-0.03em] mt-3.5">
              Connected Spare-Parts{' '}
              <span className="bg-gradient-to-r from-[#35B7A1] via-[#7DE0CE] to-[#D9B77E] bg-clip-text text-transparent">
                Workflow Modules
              </span>
            </h2>
          </div>
          <p className="text-sm text-[#B8CAC3] max-w-md leading-relaxed">
            Metallic components, verified suppliers, isolated stock ledgers, and video-backed fulfilment working as one connected platform. Move cursor over any module to inspect depth and lighting.
          </p>
        </div>

        {/* 6 Glass & Metallic 3D Tilt Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {WORKFLOW_CARDS.map((card, index) => (
            <MetallicWorkflowCard
              key={card.num}
              card={card}
              index={index}
              isExpanded={expandedNum === card.num}
              onToggle={() => setExpandedNum((prev) => (prev === card.num ? null : card.num))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
