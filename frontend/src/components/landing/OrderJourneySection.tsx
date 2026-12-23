import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  PackageCheck,
  SearchCheck,
  Truck,
} from 'lucide-react';
import { Reveal, SectionEyebrow } from './MotionPrimitives';

const JOURNEY = [
  { label: 'Request', icon: ClipboardList },
  { label: 'Inspection', icon: SearchCheck },
  { label: 'Quotation', icon: FileText },
  { label: 'Confirmation', icon: CheckCircle2 },
  { label: 'Payment', icon: CreditCard },
  { label: 'Dispatch', icon: Truck },
  { label: 'Delivery', icon: PackageCheck },
];

export function OrderJourneySection() {
  return (
    <section className="bg-[#F4F7F5] py-24 sm:py-28 border-b border-[#E2EAE6]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Reveal>
            <SectionEyebrow>End-to-End Traceability</SectionEyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#102A35] mt-4 tracking-[-0.025em]">
              Complete Order Journey
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-sm sm:text-base text-[#5A6B7C] mt-3 leading-relaxed">
              From initial workshop requirement to verified delivery confirmation, every milestone stays connected and auditable.
            </p>
          </Reveal>
        </div>

        <div className="relative">
          {/* Horizontal connecting track on desktop */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-8 right-8 top-9 h-px bg-gradient-to-r from-[#147D72]/20 via-[#147D72] to-[#D9B77E]"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 relative z-10">
            {JOURNEY.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <Reveal key={stage.label} delay={0.06 * idx}>
                  <div className="flex flex-col items-center text-center group">
                    <div className="h-[72px] w-[72px] rounded-2xl bg-white border border-[#E2EAE6] group-hover:border-[#147D72] shadow-[0_8px_24px_-12px_rgba(16,42,53,0.12)] flex flex-col items-center justify-center gap-1 transition-all duration-200 group-hover:-translate-y-1">
                      <Icon className="h-5 w-5 text-[#147D72]" />
                      <span className="font-mono text-[10px] font-semibold text-[#8292A1]">
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#102A35] mt-3">
                      {stage.label}
                    </p>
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
