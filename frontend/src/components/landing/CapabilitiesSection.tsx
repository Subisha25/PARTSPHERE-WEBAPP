import {
  AlertTriangle,
  Boxes,
  Car,
  CreditCard,
  FileText,
  PackageCheck,
  Store,
  Truck,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { Reveal, SectionEyebrow } from './MotionPrimitives';
import * as THREE from "three";

const CAPABILITIES = [
  { icon: UserCheck, title: 'Verified Technician Network', desc: 'Mandatory document review, live camera capture, and explicit approval before ordering access.' },
  { icon: Store, title: 'Trusted Supplier Management', desc: 'Admin-only supplier profiles backed by scheduled physical visits and verification logs. Zero supplier logins.' },
  { icon: Wrench, title: 'Intelligent Parts Catalogue', desc: 'Structured categories, OEM/manufacturer numbers, HSN codes, GST defaults, and part photography.' },
  { icon: Car, title: 'Vehicle Compatibility', desc: 'Brand, model, manufacturing year, variant, engine, and chassis fitment mappings.' },
  { icon: Boxes, title: 'Dual Inventory Management', desc: 'Strictly separates warehouse-owned stock from external supplier stock with an immutable movement ledger.' },
  { icon: FileText, title: 'Transparent Quotations', desc: 'Itemized GST, courier charges, discounts, validity windows, and complete revision history.' },
  { icon: CreditCard, title: 'Secure Offline Payment Verification', desc: 'UPI, bank transfer, and configurable cash workflows verified independently before final invoicing.' },
  { icon: Truck, title: 'Order Tracking', desc: 'Courier company records, tracking numbers, and clear lifecycle visibility from confirmation to delivery.' },
  { icon: PackageCheck, title: 'Delivery Evidence', desc: 'Packing checklists, dispatch photos/videos, and technician unboxing evidence prior to completion.' },
  { icon: AlertTriangle, title: 'Professional Dispute Management', desc: 'Dedicated discrepancy claims for wrong, damaged, or missing items with resolution audit trails.' },
];

export function CapabilitiesSection() {
  return (
    <section id="solutions" className="bg-white py-24 sm:py-32 border-t border-[#E2EAE6]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <Reveal>
            <SectionEyebrow>Platform Capabilities</SectionEyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#102A35] leading-[1.1] tracking-[-0.025em] mt-4">
              Built for Real Automotive B2B Operations
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-sm sm:text-base text-[#5A6B7C] mt-3.5 leading-relaxed">
              Purpose-built controls covering verification, procurement, dual stock visibility, offline payment assurance, and evidence-backed fulfilment.
            </p>
          </Reveal>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {CAPABILITIES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={0.03 * idx}>
                <div className="group h-full rounded-2xl border border-[#E2EAE6] bg-[#F4F7F5]/55 hover:bg-white hover:border-[#147D72]/45 hover:-translate-y-1 transition-all duration-200 p-5 flex flex-col">
                  <div className="h-10 w-10 rounded-xl bg-[#102A35] group-hover:bg-[#147D72] text-[#35B7A1] group-hover:text-white flex items-center justify-center transition-colors duration-200 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-[14px] font-semibold text-[#102A35] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5A6B7C] mt-2 leading-relaxed flex-1">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
