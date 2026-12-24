import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EASE_PREMIUM, SectionEyebrow, TiltCard } from './MotionPrimitives';

interface ShowcasePanel {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  poster: string;
  /** Optional real video URL (.webm/.mp4); falls back gracefully to cinematic pan/zoom motion on the matched photo. */
  video?: string;
}

const SHOWCASE_PANELS: ShowcasePanel[] = [
  {
    id: 'ac-parts',
    index: '01',
    title: 'Air Conditioner (AC) Parts',
    subtitle: 'Split • Window • Inverter AC',
    description: 'Rotary & inverter compressors, outdoor fan motors, blower wheels, copper coils, capacitors, and swing motors ready to source.',
    tags: ['Compressors', 'Fan Motors', 'Capacitors'],
    poster: '/assets/cat-hvac.jpg',
  },
  {
    id: 'fridge-parts',
    index: '02',
    title: 'Refrigerator (Fridge) Parts',
    subtitle: 'Single • Double Door • Freezer',
    description: 'Hermetic compressors, evaporator coils, thermostats, defrost timers, bi-metal sensors, relays, and door gaskets.',
    tags: ['Thermostats', 'Evaporators', 'Relays & OLP'],
    poster: '/assets/cat-refrigerator.jpg',
  },
  {
    id: 'washer-parts',
    index: '03',
    title: 'Washing Machine Parts',
    subtitle: 'Front Load • Top Load • Semi',
    description: 'Stainless drums, drive motors, gearboxes, drain pumps, inlet valves, ribbed belts, shock absorbers, and door locks.',
    tags: ['Drums & Belts', 'Drain Pumps', 'Inlet Valves'],
    poster: '/assets/cat-washer.jpg',
  },
  {
    id: 'pcb-controls',
    index: '04',
    title: 'Control PCBs & Sensors',
    subtitle: 'Shared Appliance Electronics',
    description: 'Inverter PCBs, relay boards, thermistors, display panels, and wiring harnesses tracked via Excel bulk import and dual stock ledgers.',
    tags: ['Inverter PCBs', 'Sensors', 'Dual Stock Sync'],
    poster: '/assets/warehouse-parts.jpg',
  },
];

/**
 * PCS Products-style large interactive hover panels.
 * Uses smooth cinematic image motion fallback when video clips are not bundled,
 * keeping zero broken video requests while staying ready for optional .webm/.mp4 assets.
 */
export function CapabilityMediaPanels() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section id="capabilities" className="relative bg-[#F4F7F5] text-[#243447] py-16 sm:py-20 lg:py-24 overflow-hidden border-t border-[#E2EAE6]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-12">
          <div>
            <SectionEyebrow>Domain Capabilities</SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#102A35] leading-[1.08] tracking-[-0.025em] mt-4">
              Built for AC, Fridge &amp; Washer Service Teams.
            </h2>
          </div>
          <p className="text-sm text-[#5A6B7C] max-w-md leading-relaxed">
            Hover any panel to inspect motion previews and see how Sphere Parts organizes sourcing, inventory, and verification for home appliances.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SHOWCASE_PANELS.map((panel, idx) => {
            const active = hoveredId === panel.id;
            return (
              <TiltCard key={panel.id} glare className="rounded-2xl">
                <motion.article
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{ duration: 0.65, delay: idx * 0.08, ease: EASE_PREMIUM }}
                  onMouseEnter={() => setHoveredId(panel.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="group relative rounded-2xl overflow-hidden border border-[#CBD8D2] bg-[#0B1E26] aspect-[16/10] cursor-pointer shadow-[0_14px_34px_-20px_rgba(16,42,53,0.45)]"
                >
                <img
                  src={panel.poster}
                  alt={panel.title}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-[1800ms] ease-out ${
                    active ? 'scale-112 -translate-x-2 opacity-95' : 'scale-100 opacity-80'
                  }`}
                />
                {panel.video && active && (
                  <video
                    src={panel.video}
                    poster={panel.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    active
                      ? 'bg-gradient-to-t from-[#0B1E26]/95 via-[#0B1E26]/40 to-transparent'
                      : 'bg-gradient-to-t from-[#0B1E26]/90 via-[#0B1E26]/45 to-[#0B1E26]/15'
                  }`}
                />

                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#0B1E26]/75 border border-white/15 text-[#D9B77E]">
                    {panel.index} • {panel.subtitle}
                  </span>
                  <span
                    className={`h-9 w-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                      active ? 'bg-[#35B7A1] text-[#0B1E26] scale-105' : 'bg-white/10 text-white'
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="font-display text-2xl font-bold text-white">{panel.title}</h3>
                  <p className={`text-xs sm:text-sm text-[#CBD8D2] mt-1.5 leading-relaxed transition-all duration-300 ${active ? 'opacity-100 max-h-24' : 'opacity-85 max-h-16'}`}>
                    {panel.description}
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {panel.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/90 backdrop-blur-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  </div>
                </motion.article>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
