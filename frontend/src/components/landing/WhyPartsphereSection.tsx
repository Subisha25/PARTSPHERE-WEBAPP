import { Eye, Layers, Lock, ShieldCheck, Target, Truck } from 'lucide-react';
import { Reveal, SectionEyebrow } from './MotionPrimitives';

const VALUES = [
  { icon: Eye, title: 'Transparency', text: 'Clear quotation breakdowns, GST calculations, revision history, and status visibility across every order.' },
  { icon: ShieldCheck, title: 'Verified Supply', text: 'Technicians and suppliers are verified through structured document reviews and physical inspection records.' },
  { icon: Target, title: 'Compatibility Confidence', text: 'Part numbers are validated against vehicle brand, model, year, variant, engine, and chassis fitment.' },
  { icon: Layers, title: 'Inventory Visibility', text: 'Owned warehouse inventory and external supplier availability stay strictly separated at all times.' },
  { icon: Lock, title: 'Accountable Transactions', text: 'Independent offline payment verification, locked final tax invoices, and comprehensive audit logging.' },
  { icon: Truck, title: 'Delivery Traceability', text: 'Packing photos, videos, courier tracking, and unboxing evidence create a verifiable fulfilment trail.' },
];

export function WhyPartsphereSection() {
  return (
    <section id="why-partsphere" className="bg-white py-24 sm:py-32">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <Reveal>
            <SectionEyebrow>Why PARTSPHERE</SectionEyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#102A35] mt-4 tracking-[-0.025em]">
              Engineered for Reliability at Every Step
            </h2>
          </Reveal>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {VALUES.map((val, idx) => {
            const Icon = val.icon;
            return (
              <Reveal key={val.title} delay={0.05 * idx}>
                <div className="h-full border-t-2 border-[#147D72]/25 hover:border-[#147D72] pt-5 pb-2 transition-colors duration-200">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-9 w-9 rounded-lg bg-[#E8F4F2] text-[#147D72] flex items-center justify-center">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="text-base font-semibold text-[#102A35]">{val.title}</h3>
                  </div>
                  <p className="text-sm text-[#5A6B7C] leading-relaxed">{val.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
