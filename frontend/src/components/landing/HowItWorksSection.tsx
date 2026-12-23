import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  ClipboardList,
  FileText,
  PackageCheck,
  SearchCheck,
  ShieldCheck,
  Store,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { Reveal, SectionEyebrow } from './MotionPrimitives';

const STEPS = [
  { num: '01', title: 'Technician Registration', text: 'Workshops register business, contact, and location details through a structured onboarding wizard.', icon: UserPlus },
  { num: '02', title: 'Profile Verification', text: 'Super Admin reviews mandatory workshop documents and live camera captures before approving access.', icon: ShieldCheck },
  { num: '03', title: 'Parts Request', text: 'Verified technicians submit multi-part vehicle requirements with model, year, variant, and photos.', icon: ClipboardList },
  { num: '04', title: 'Compatibility & Inspection', text: 'Part numbers, vehicle fitment, warehouse availability, and physical condition are verified.', icon: SearchCheck },
  { num: '05', title: 'Quotation & Approval', text: 'Transparent GST-ready quotations with validity and revisions are shared for technician approval.', icon: FileText },
  { num: '06', title: 'Trusted Procurement', text: 'When warehouse stock is short, parts are sourced from physically verified external vendors.', icon: Store },
  { num: '07', title: 'Secure Payment Verification', text: 'Offline payment references are independently verified against actual bank or UPI records.', icon: Wallet },
  { num: '08', title: 'Packing & Delivery', text: 'Orders are packed with photo/video evidence, dispatched with tracking, and confirmed upon unboxing.', icon: PackageCheck },
];

export function HowItWorksSection() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 70%', 'end 65%'],
  });
  const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section
      id="how-it-works"
      ref={containerRef}
      className="relative bg-[#102A35] text-white py-24 sm:py-32 overflow-hidden"
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #35B7A1 1px, transparent 1px), linear-gradient(to bottom, #35B7A1 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-16">
          <Reveal>
            <SectionEyebrow dark>Structured Workflow</SectionEyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-white leading-[1.1] tracking-[-0.025em] mt-4">
              How PARTSPHERE Works
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-sm sm:text-base text-[#CBD8D2] mt-4 leading-relaxed">
              Every spare part moves through an accountable, eight-stage pipeline engineered for precision, traceability, and B2B confidence.
            </p>
          </Reveal>
        </div>

        <div className="relative">
          {/* Desktop connecting progress track */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-white/10"
          >
            <motion.div
              style={{ scaleY: lineScale }}
              className="w-full h-full origin-top bg-gradient-to-b from-[#35B7A1] via-[#147D72] to-[#D9B77E]"
            />
          </div>

          <div className="grid gap-6 lg:gap-8">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isEven = index % 2 === 0;
              return (
                <Reveal key={step.num} delay={0.04 * index}>
                  <div className="grid lg:grid-cols-2 gap-6 lg:gap-14 items-center relative">
                    <div className={isEven ? 'lg:text-right' : 'lg:order-2'}>
                      <div
                        className={`inline-flex flex-col rounded-2xl border border-white/10 bg-[#183B4A]/55 backdrop-blur-sm p-6 hover:border-[#35B7A1]/50 transition-colors duration-200 max-w-lg w-full ${
                          isEven ? 'lg:ml-auto lg:items-end' : 'lg:items-start'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#D9B77E]">
                            {step.num}
                          </span>
                          <div className="h-9 w-9 rounded-lg bg-[#147D72]/25 border border-[#35B7A1]/30 text-[#35B7A1] flex items-center justify-center">
                            <Icon className="h-4.5 w-4.5" />
                          </div>
                        </div>
                        <h3 className="text-base sm:text-lg font-semibold text-white">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[#CBD8D2] mt-1.5 leading-relaxed">
                          {step.text}
                        </p>
                      </div>
                    </div>

                    {/* Center timeline node */}
                    <div
                      aria-hidden="true"
                      className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-4 rounded-full bg-[#102A35] border-2 border-[#35B7A1] items-center justify-center"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D9B77E]" />
                    </div>

                    <div className={isEven ? 'hidden lg:block' : 'hidden lg:block lg:order-1'} />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
