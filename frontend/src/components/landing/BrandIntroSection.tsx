import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Boxes,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  FileSpreadsheet,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { EASE_PREMIUM, SectionEyebrow } from './MotionPrimitives';

const ABOUT_POINTS = [
  'Universal catalogue for AC, Refrigerator, and Washing Machine spare parts.',
  'Structured multi-item parts requests with model details and photos.',
  'Super Admin manages catalogue, supplier verification, stock, and quotations.',
  'Verified technician and supplier network backed by physical shop checks.',
  'Traceable orders covering payment verification, dispatch, and delivery evidence.',
  'Consolidated digital PDF invoices generated for every order.',
];

const FEATURE_CARDS = [
  {
    icon: ClipboardList,
    num: '01',
    title: 'Universal Parts Catalogue',
    desc: 'Organized AC, Refrigerator, and Washing Machine categories, subcategories, and SKUs in one fast directory.',
  },
  {
    icon: ShieldCheck,
    num: '02',
    title: 'Verified Supplier Network',
    desc: 'Physically verified suppliers and KYC-approved technicians connected through a structured review process.',
  },
  {
    icon: FileCheck2,
    num: '03',
    title: 'Transparent Quotations',
    desc: 'Itemized pricing with auto-calculated amounts, optional GST, courier charges, and clear approval history.',
  },
  {
    icon: Boxes,
    num: '04',
    title: 'Isolated Stock Management',
    desc: 'Dedicated Our Stock and Supplier Stock ledgers with accurate real-time availability and movement history.',
  },
  {
    icon: Truck,
    num: '05',
    title: 'Order Tracking',
    desc: 'End-to-end order timeline with packing video proof, shipment dates, courier details, and unboxing evidence.',
  },
  {
    icon: FileSpreadsheet,
    num: '06',
    title: 'Digital Invoices',
    desc: 'Consolidated PDF invoices generated automatically with verified payment details and complete order records.',
  },
];

/**
 * Premium Animated About Section:
 * Choreographed entrance sequence:
 * 1. Eyebrow label -> 2. Heading glides up -> 3. Supporting copy fades in
 * 4. Right visual reveals with clip-path + subtle parallax depth
 * 5. 6 Feature cards stagger cleanly in (always readable, zero trapped opacity)
 */
export function BrandIntroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], ['-4%', '5%']);
  const insetParallaxY = useTransform(scrollYProgress, [0, 1], [18, -16]);

  return (
    <section
      id="intro"
      ref={sectionRef}
      className="relative scroll-mt-24 bg-[var(--color-page-bg)] text-[var(--color-text-secondary)] pt-24 pb-16 sm:pt-28 sm:pb-20 lg:py-24 border-t border-[var(--color-border)] overflow-x-clip"
    >
      <BlueprintGrid dark={false} />

      <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* 2-Column Editorial Introduction */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT: Sequential reveal heading & copy */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, ease: EASE_PREMIUM }}
            >
              <SectionEyebrow>About PARTSPHERE</SectionEyebrow>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_PREMIUM }}
              className="font-display text-[clamp(1.75rem,3.3vw,2.75rem)] font-bold text-[var(--color-heading)] leading-[1.08] tracking-[-0.03em]"
            >
              More Than Spare Parts.
              <span className="block text-[var(--color-secondary)] mt-1">
                A Smarter Supply System.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.52, delay: 0.16, ease: EASE_PREMIUM }}
              className="text-[15.5px] sm:text-[17px] text-[var(--color-text-secondary)] leading-relaxed max-w-xl"
            >
              AC, refrigerator, and washing machine repairs stop when one critical part is missing. PARTSPHERE replaces scattered phone calls by connecting technicians, verified suppliers, and Super Admin operations inside one structured spare-parts platform.
            </motion.p>

            <motion.ul
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.52, delay: 0.24, ease: EASE_PREMIUM }}
              className="grid sm:grid-cols-2 gap-x-5 gap-y-3 pt-1"
            >
              {ABOUT_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-[13px] sm:text-[13.5px] font-medium text-[var(--color-text-secondary)] leading-snug"
                >
                  <CheckCircle2 className="h-4 w-4 text-[var(--color-secondary)] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </motion.ul>
          </div>

          {/* RIGHT: Clip-path reveal warehouse image + parallax inspection badge */}
          <div className="lg:col-span-6 relative pb-8 sm:pb-10">
            <motion.div
              initial={{ clipPath: 'inset(12% 0% 0% 0% round 20px)', opacity: 0.8 }}
              whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 20px)', opacity: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.85, delay: 0.15, ease: EASE_PREMIUM }}
              className="relative rounded-2xl overflow-hidden border border-[var(--color-border-strong)] bg-[var(--color-primary)] shadow-[0_26px_58px_-22px_rgba(16,42,53,0.36)] aspect-[4/3]"
            >
              <motion.img
                style={{ y: imageParallaxY, scale: 1.09 }}
                src="/assets/warehouse-parts.jpg"
                alt="Organized AC, refrigerator, and washing machine spare-parts warehouse"
                className="w-full h-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#08161C]/84 via-[#08161C]/18 to-transparent pointer-events-none"
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#08161C]/84 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[10.5px] font-mono uppercase tracking-[0.13em] text-[#D9B77E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#35B7A1]" />
                AC • Fridge • Washing Machine Operations
              </div>
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-sm sm:text-base font-semibold leading-snug">
                  Compressors • PCBs • Fan Motors • Drums • Sensors
                </p>
                <p className="text-xs text-[#D2DFDA] mt-1">
                  Structured catalogue, isolated stock ledgers, and verified fulfilment.
                </p>
              </div>
            </motion.div>

            {/* Parallax Quality Inspection Inset */}
            <motion.div
              style={{ y: insetParallaxY }}
              className="hidden sm:flex items-center gap-3.5 absolute bottom-0 left-6 max-w-[338px] rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-2.5 shadow-[0_20px_40px_-18px_rgba(16,42,53,0.32)] will-change-transform"
            >
              <img
                src="/assets/workshop-inspection.jpg"
                alt="Spare part quality inspection"
                className="h-16 w-20 rounded-lg object-cover shrink-0"
              />
              <div className="pr-2">
                <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--color-secondary)] font-semibold">
                  Quality &amp; Verification
                </p>
                <p className="text-xs font-bold text-[var(--color-primary)] leading-snug mt-0.5">
                  Verified Technicians &amp; Physical Supplier Checks
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* 6 Staggered Premium Feature Cards */}
        <div className="mt-14 lg:mt-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {FEATURE_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5, delay: 0.08 + idx * 0.06, ease: EASE_PREMIUM }}
                className="group relative rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-secondary)]/55 p-5 sm:p-6 shadow-[var(--shadow-xs)] hover:shadow-[var(--shadow-md)] hover:-translate-y-1 transition-all duration-250 overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--color-accent)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                />
                <div className="flex items-center justify-between gap-3 mb-3.5">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-secondary)] border border-[var(--color-secondary)]/20 flex items-center justify-center shrink-0 group-hover:bg-[var(--color-secondary)] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-[15px] sm:text-base font-bold text-[var(--color-primary)]">
                      {card.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[var(--color-text-subtle)]">
                    {card.num}
                  </span>
                </div>
                <p className="text-[13px] text-[var(--color-text-muted)] leading-relaxed">
                  {card.desc}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
