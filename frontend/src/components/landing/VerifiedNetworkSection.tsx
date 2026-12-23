import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Reveal, SectionEyebrow } from './MotionPrimitives';

const PILLARS = [
  { title: 'Technician Document Verification', desc: 'Mandatory workshop front, visiting card, identity proof, address proof, and live selfie reviewed before approval.' },
  { title: 'Physical Vendor Verification', desc: 'Suppliers undergo scheduled physical shop visits, identity checks, and parts inspection before becoming active.' },
  { title: 'Part Inspection Before Quote', desc: 'Actual part photos, part numbers, and condition are verified prior to issuing a technician quotation.' },
  { title: 'Vehicle Compatibility Checks', desc: 'Fitment mapped against brand, model, manufacturing year, variant, engine, and chassis specifications.' },
  { title: 'Separate Warehouse & Vendor Inventory', desc: 'External vendor stock is never counted as owned warehouse inventory until purchased, received, and inspected.' },
];

export function VerifiedNetworkSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);

  return (
    <section
      ref={ref}
      className="relative bg-[#0B1E26] text-white py-24 sm:py-32 overflow-hidden"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <Reveal>
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.6)] aspect-[16/11] bg-[#102A35]">
              <motion.img
                style={{ y: imgY, scale: 1.12 }}
                src="/assets/warehouse-parts.jpg"
                alt="Organized modern automotive spare parts warehouse aisle with steel shelving racks"
                loading="lazy"
                className="w-full h-full object-cover grayscale-[45%] contrast-105 brightness-90 will-change-transform"
              />
              <div className="absolute inset-0 bg-[#102A35]/35 mix-blend-multiply" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E26]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#102A35]/90 border border-[#35B7A1]/40 px-3 py-1 text-[11px] font-medium text-[#35B7A1]">
                  Warehouse Ledger
                </span>
                <span className="rounded-full bg-[#102A35]/90 border border-[#D9B77E]/45 px-3 py-1 text-[11px] font-medium text-[#D9B77E]">
                  Vendor Ledger
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
          <Reveal>
            <SectionEyebrow dark>Verified Supply Network</SectionEyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-white leading-[1.1] tracking-[-0.025em]">
              Trust Begins
              <span className="block text-[#D9B77E] mt-1">With Verification.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-sm sm:text-base text-[#CBD8D2] leading-relaxed">
              PARTSPHERE eliminates informal guesswork in spare-parts sourcing by enforcing accountable verification gates across buyers, suppliers, stock ownership, and fulfilment.
            </p>
          </Reveal>

          <div className="space-y-3.5 pt-2">
            {PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.title} delay={0.05 * idx}>
                <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 hover:border-[#35B7A1]/40 transition-colors">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#35B7A1] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">{pillar.title}</h3>
                    <p className="text-xs text-[#B8C7CC] mt-0.5 leading-relaxed">{pillar.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
