import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ClipboardList,
  FileCheck2,
  PackageCheck,
  Receipt,
  RefreshCcw,
  Truck,
} from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { EASE_PREMIUM, Reveal, SectionEyebrow } from './MotionPrimitives';

const MILESTONES = [
  { icon: ClipboardList, label: 'Request', detail: 'Multi-item requirement submitted by a verified technician.' },
  { icon: FileCheck2, label: 'Quote & Accept', detail: 'Admin prepares inspection-backed quote; technician accepts.' },
  { icon: Receipt, label: 'Order & Invoice', detail: 'Confirmed order generated with unified Proforma / Final PDF invoice.' },
  { icon: RefreshCcw, label: 'Stock Adjusted', detail: 'Deducts Our Stock or the exact owning Supplier Stock only.' },
  { icon: Truck, label: 'Pack & Dispatch', detail: 'Packing photos/videos uploaded with courier tracking recorded.' },
  { icon: PackageCheck, label: 'Delivered', detail: 'Unboxing evidence uploaded and order timeline completed.' },
];

export function OrderJourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 72%', 'end 62%'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });
  const markerLeft = useTransform(smoothProgress, [0, 1], ['0%', '100%']);

  return (
    <section
      id="order-journey"
      ref={sectionRef}
      className="relative bg-[#F4F7F5] text-[#243447] py-16 sm:py-20 lg:py-24 overflow-hidden border-t border-[#E2EAE6]"
    >
      <BlueprintGrid dark={false} />

      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Reveal>
            <SectionEyebrow>Order &amp; Inventory Journey</SectionEyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold text-[#102A35] leading-[1.08] tracking-[-0.025em] mt-4">
              Every Order. Complete Evidence.
              <span className="block text-[#147D72] mt-1">Accurate Stock Every Time.</span>
            </h2>
          </Reveal>
        </div>

        {/* Scroll-Controlled Horizontal Progress Track */}
        <div className="relative mb-10 hidden lg:block px-8">
          <div className="h-[3px] w-full rounded-full bg-[#DCE5E0] relative">
            <motion.div
              style={{ scaleX: smoothProgress }}
              className="absolute inset-y-0 left-0 right-0 origin-left rounded-full bg-gradient-to-r from-[#102A35] via-[#147D72] to-[#35B7A1]"
            />
            <motion.div
              style={{ left: markerLeft }}
              aria-hidden="true"
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-[#102A35] border-2 border-[#D9B77E] shadow-md"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
          {MILESTONES.map((m, idx) => {
            const Icon = m.icon;
            return (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.07, ease: EASE_PREMIUM }}
                className="flex flex-col border-t-2 border-[#147D72]/35 lg:border-t-0 pt-4 lg:pt-0 lg:text-center lg:items-center"
              >
                <div className="h-11 w-11 rounded-xl bg-white border border-[#CBD8D2] text-[#147D72] shadow-xs flex items-center justify-center mb-3">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-[#102A35]">{m.label}</h3>
                <p className="text-xs text-[#5A6B7C] leading-relaxed mt-1">{m.detail}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Stock Behaviour Callout */}
        <Reveal delay={0.2}>
          <div className="mt-14 grid md:grid-cols-3 gap-4 border-t border-[#DCE5E0] pt-8 text-xs">
            <div className="flex items-start gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#147D72] mt-1.5 shrink-0" />
              <p className="text-[#4A5C6D] leading-relaxed">
                <strong className="text-[#102A35]">Ledger Isolation:</strong> Confirming a supplier-sourced order reduces only that supplier&apos;s stock — never Our Stock or another supplier&apos;s quantity.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#D9B77E] mt-1.5 shrink-0" />
              <p className="text-[#4A5C6D] leading-relaxed">
                <strong className="text-[#102A35]">Automatic Out-of-Stock:</strong> Reaching zero automatically marks the part Out of Stock and Inactive, removing it from active request pickers.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#35B7A1] mt-1.5 shrink-0" />
              <p className="text-[#4A5C6D] leading-relaxed">
                <strong className="text-[#102A35]">Clean Reactivation:</strong> Replenishing stock recalculates status and reactivates the part automatically unless manually disabled by Super Admin.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
