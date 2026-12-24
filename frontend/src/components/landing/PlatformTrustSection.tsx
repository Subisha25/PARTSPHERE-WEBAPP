import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Check, MapPin, ShieldCheck, Video } from 'lucide-react';
import { ClipReveal, Reveal, SectionEyebrow } from './MotionPrimitives';

export function PlatformTrustSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const shiftA = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);
  const shiftB = useTransform(scrollYProgress, [0, 1], ['5%', '-5%']);

  return (
    <section
      id="trust"
      ref={ref}
      className="relative bg-white text-[#243447] py-24 sm:py-28 lg:py-32 overflow-hidden border-t border-[#E2EAE6]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-24">
        {/* Row 1: Verification */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-5">
            <Reveal>
              <SectionEyebrow>Reliability &amp; Verification</SectionEyebrow>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#102A35] leading-[1.1] tracking-[-0.025em]">
                Trust Built Into Every Approval.
              </h2>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="text-sm sm:text-base text-[#5A6B7C] leading-relaxed">
                Before any technician submits a parts request or any supplier supplies stock, Sphere Parts requires clear, admin-reviewed verification backed by private document storage.
              </p>
            </Reveal>
            <ul className="space-y-2.5 text-sm text-[#243447] pt-1">
              {[
                { icon: ShieldCheck, text: 'Technician registration with workshop documents, live camera selfie, and secure account activation link.' },
                { icon: MapPin, text: 'Interactive shop map pinning with latitude, longitude, and verified address selection.' },
                { icon: Check, text: 'Supplier verification with inline document preview, physical visit checklist, and rejection reason tracking.' },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <Reveal key={row.text} delay={0.18}>
                    <li className="flex items-start gap-2.5">
                      <Icon className="h-4.5 w-4.5 text-[#147D72] shrink-0 mt-0.5" />
                      <span>{row.text}</span>
                    </li>
                  </Reveal>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <ClipReveal direction="right" className="rounded-2xl overflow-hidden border border-[#CBD8D2] bg-[#102A35]">
              <motion.img
                style={{ y: shiftA, scale: 1.1 }}
                src="/assets/workshop-inspection.jpg"
                alt="Technician inspecting spare parts inside a verified workshop"
                loading="lazy"
                className="w-full aspect-[4/3] object-cover"
              />
            </ClipReveal>
          </div>
        </div>

        {/* Row 2: Order Evidence & Stock Discipline */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 lg:order-2 space-y-5">
            <Reveal>
              <SectionEyebrow>Traceable Fulfilment</SectionEyebrow>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#102A35] leading-[1.1] tracking-[-0.025em]">
                Complete Order Details. One Timeline.
              </h2>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="text-sm sm:text-base text-[#5A6B7C] leading-relaxed">
                Every order keeps its technician details, supplier linkage, part images, unified PDF invoices, packing media, courier tracking, delivery evidence, and dispute history tied to the exact order record.
              </p>
            </Reveal>
            <ul className="space-y-2.5 text-sm text-[#243447] pt-1">
              {[
                { icon: Video, text: 'Packing photos & videos captured before dispatch and stored privately.' },
                { icon: Check, text: 'Courier company, tracking number, delivery photos, and unboxing evidence linked per order.' },
                { icon: ShieldCheck, text: 'Every critical admin action, approval, and stock adjustment recorded in the audit log.' },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <Reveal key={row.text} delay={0.18}>
                    <li className="flex items-start gap-2.5">
                      <Icon className="h-4.5 w-4.5 text-[#147D72] shrink-0 mt-0.5" />
                      <span>{row.text}</span>
                    </li>
                  </Reveal>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-6 lg:order-1">
            <ClipReveal direction="left" className="rounded-2xl overflow-hidden border border-[#CBD8D2] bg-[#102A35]">
              <motion.img
                style={{ y: shiftB, scale: 1.1 }}
                src="/assets/warehouse-parts.jpg"
                alt="Organized spare-parts shelving and dispatch readiness"
                loading="lazy"
                className="w-full aspect-[4/3] object-cover"
              />
            </ClipReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
