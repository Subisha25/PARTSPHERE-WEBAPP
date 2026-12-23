import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Reveal, SectionEyebrow } from './MotionPrimitives';

export function BrandIntroSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section
      id="intro"
      ref={ref}
      className="bg-[#F4F7F5] py-24 sm:py-32 relative overflow-hidden"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-6 space-y-6">
          <Reveal>
            <SectionEyebrow>About PARTSPHERE</SectionEyebrow>
          </Reveal>

          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#102A35] leading-[1.1] tracking-[-0.025em]">
              More Than Spare Parts.
              <span className="block text-[#147D72] mt-1">
                A Smarter Supply Experience.
              </span>
            </h2>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="text-[15px] sm:text-base text-[#243447]/85 leading-relaxed">
              PARTSPHERE is a centralized automotive spare-parts sourcing and management platform designed to connect verified technicians with trusted suppliers through structured verification, compatibility checks, transparent quotations and tracked delivery.
            </p>
          </Reveal>

          <Reveal delay={0.22}>
            <div className="grid sm:grid-cols-2 gap-3.5 pt-2">
              {[
                'Verified technician onboarding',
                'Vehicle compatibility confirmation',
                'Transparent GST-ready quotations',
                'Packing-to-unboxing evidence trail',
              ].map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-2.5 rounded-xl bg-white border border-[#E2EAE6] px-4 py-3 text-xs font-medium text-[#102A35]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#147D72] shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-6">
          <Reveal delay={0.14}>
            <div className="relative rounded-2xl overflow-hidden border border-[#E2EAE6] shadow-[0_24px_60px_-20px_rgba(16,42,53,0.22)] aspect-[4/3] bg-[#102A35]">
              <motion.img
                style={{ y: imageY, scale: 1.12 }}
                src="/assets/workshop-inspection.jpg"
                alt="Automotive specialist inspecting a precision brake rotor with a stainless steel caliper"
                loading="lazy"
                className="w-full h-full object-cover will-change-transform"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#102A35]/85 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#D9B77E] font-semibold">
                    Engineering Discipline
                  </p>
                  <p className="text-sm font-medium mt-0.5">
                    Physical inspection before every quotation
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
