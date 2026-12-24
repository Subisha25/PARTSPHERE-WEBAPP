import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Boxes,
  ClipboardCheck,
  FileCheck2,
  MapPin,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { Reveal, SectionEyebrow } from './MotionPrimitives';

const SUPPLIER_FEATURES = [
  {
    icon: Store,
    title: 'Public Supplier Registration',
    desc: 'Submit your shop details, products supplied, and business proof online in minutes — no supplier login needed.',
  },
  {
    icon: MapPin,
    title: 'Physical Shop Verification',
    desc: 'Our team reviews applications and records scheduled physical shop visits before approving suppliers.',
  },
  {
    icon: FileCheck2,
    title: 'Business & Document Review',
    desc: 'Shop photographs, visiting cards, and business documents are reviewed privately by Super Admin.',
  },
  {
    icon: Boxes,
    title: 'Parts & Stock Managed by Admin',
    desc: 'Approved suppliers have their parts, prices, and stock availability tracked accurately under Supplier Stock by the Sphere Parts administration team.',
  },
];

export function SupplierEcosystemSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const bgShift = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const fgShift = useTransform(scrollYProgress, [0, 1], ['4%', '-4%']);

  return (
    <section
      id="suppliers"
      ref={ref}
      className="relative bg-[#0B1E26] text-white py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      <BlueprintGrid dark />
      <div
        aria-hidden="true"
        className="absolute right-0 bottom-0 w-[540px] h-[540px] rounded-full bg-[#147D72]/15 blur-[120px] pointer-events-none"
      />

      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Layered Parallax Imagery */}
        <div className="lg:col-span-6 relative">
          <motion.div
            style={{ y: bgShift }}
            className="rounded-2xl overflow-hidden border border-white/12 bg-[#102A35] shadow-2xl"
          >
            <img
              src="/assets/workshop-inspection.jpg"
              alt="Supplier verification and spare-parts inspection workshop"
              loading="lazy"
              className="w-full aspect-[4/3] object-cover opacity-90"
            />
          </motion.div>

          <motion.div
            style={{ y: fgShift }}
            className="hidden sm:block absolute -bottom-8 -right-4 w-[58%] rounded-xl overflow-hidden border border-[#35B7A1]/35 bg-[#102A35]/95 backdrop-blur-md p-4 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-[#35B7A1] text-[11px] font-mono uppercase tracking-[0.12em]">
              <ShieldCheck className="h-4 w-4 text-[#D9B77E]" />
              Admin-Managed Network
            </div>
            <p className="text-xs text-[#DCE6EA] mt-1.5 leading-relaxed">
              Pending applications are reviewed directly by Super Admin. Suppliers do not receive login credentials or separate dashboards.
            </p>
          </motion.div>
        </div>

        {/* Supplier Content & Prominent CTA */}
        <div className="lg:col-span-6 space-y-6">
          <Reveal>
            <SectionEyebrow dark>Supplier Network</SectionEyebrow>
          </Reveal>

          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold text-white leading-[1.08] tracking-[-0.025em]">
              Become a Part of Our
              <span className="block text-[#D9B77E] mt-1">Supplier Network</span>
            </h2>
          </Reveal>

          <Reveal delay={0.14}>
            <p className="text-[15px] sm:text-base text-[#CBD8D2] leading-relaxed">
              Connect your AC, Refrigerator, and Washing Machine spare-parts business with Sphere Parts and supply verified appliance technicians across India.
            </p>
          </Reveal>

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            {SUPPLIER_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <Reveal key={feat.title} delay={0.18 + idx * 0.06}>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 h-full hover:border-[#35B7A1]/40 transition-colors">
                    <Icon className="h-4.5 w-4.5 text-[#35B7A1] mb-2.5" />
                    <h3 className="text-sm font-semibold text-white">{feat.title}</h3>
                    <p className="text-xs text-[#9FB3AA] leading-relaxed mt-1">{feat.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.34}>
            <div className="pt-3 flex flex-wrap items-center gap-4">
              <Link
                to="/supplier-register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D9B77E] hover:bg-[#e5c997] text-[#0B1E26] font-bold text-sm px-6 py-3.5 transition-colors shadow-lg shadow-[#0B1E26]/30"
              >
                Register as a Supplier
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#9FB3AA]">
                <ClipboardCheck className="h-4 w-4 text-[#35B7A1]" />
                No login required • Reviewed by Super Admin
              </span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
