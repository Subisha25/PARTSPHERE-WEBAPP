import { motion } from 'framer-motion';
import {
  ClipboardCheck,
  FolderTree,
  Layers,
  PackageSearch,
  SearchCheck,
  Send,
} from 'lucide-react';
import { EngineeringTraceOverlay } from './IndustrialBackdrop';
import { EASE_PREMIUM, Reveal, SectionEyebrow } from './MotionPrimitives';

const FLOW = [
  { icon: Layers, step: '01', title: 'Category Selection', desc: 'Choose from Vehicles, Appliances, Electronics, Electrical, Plumbing, or Industrial.' },
  { icon: FolderTree, step: '02', title: 'Subcategory Selection', desc: 'Filter directly into the dependent subcategory matching your equipment.' },
  { icon: PackageSearch, step: '03', title: 'Part Identification', desc: 'Pick an active in-stock catalogue part or manually enter a custom requested item.' },
  { icon: Send, step: '04', title: 'Requirement Submission', desc: 'Add multiple items per request with quantities, condition, budget, and reference photos.' },
  { icon: SearchCheck, step: '05', title: 'Supplier Sourcing', desc: 'Super Admin checks Our Stock and verified Supplier Stock, prepares inspection & quotation.' },
  { icon: ClipboardCheck, step: '06', title: 'Order Confirmation', desc: 'Accepted quotation converts into a confirmed order with stock updated accurately.' },
];

export function SourcingExperienceSection() {
  return (
    <section id="sourcing" className="relative bg-[#102A35] text-white py-16 sm:py-20 lg:py-24 overflow-hidden border-t border-white/10">
      <EngineeringTraceOverlay className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-56 opacity-90" />

      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <Reveal>
            <SectionEyebrow dark>Part Sourcing Experience</SectionEyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.1] tracking-[-0.025em] mt-4">
              From Part Need to Confirmed Order.
              <span className="block text-[#35B7A1] mt-1">One Clear Request Flow.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-sm sm:text-base text-[#CBD8D2] mt-4 leading-relaxed">
              Verified technicians can combine existing catalogue items and custom manual requests in a single submission. Manually typed parts remain request items until reviewed — never auto-added to the approved catalogue.
            </p>
          </Reveal>
        </div>

        {/* Connected Horizontal Sequence */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {FLOW.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE_PREMIUM }}
                className="relative rounded-xl border border-white/12 bg-[#0B1E26]/70 backdrop-blur-sm p-5 hover:border-[#35B7A1]/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="h-9 w-9 rounded-lg bg-[#147D72]/20 border border-[#35B7A1]/30 text-[#35B7A1] flex items-center justify-center">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <span className="font-mono text-xs text-[#D9B77E]">{item.step}</span>
                </div>
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <p className="text-xs text-[#9FB3AA] leading-relaxed mt-1.5">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
