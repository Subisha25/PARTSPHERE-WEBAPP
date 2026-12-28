import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Refrigerator, Snowflake, WashingMachine, Wrench } from 'lucide-react';
import { EASE_PREMIUM, SectionEyebrow } from './MotionPrimitives';
import { SplitCharLine } from './SplitCharLine';

interface CategoryPanel {
  id: string;
  num: string;
  title: string;
  shortTitle: string;
  applianceTypes: string;
  subcategories: string[];
  description: string;
  image: string;
  accent: string;
  icon: typeof Snowflake;
}

const CATEGORY_PANELS: CategoryPanel[] = [
  {
    id: 'ac',
    num: '01',
    title: 'Air Conditioner (AC) Parts',
    shortTitle: 'AC Parts',
    applianceTypes: 'Split AC • Window AC • Inverter AC • Cassette AC',
    subcategories: ['Compressors', 'Outdoor Fan Motors', 'Inverter PCBs', 'Copper Coils', 'Capacitors', 'Gas Valves & Fittings'],
    description:
      'Complete cooling spare parts including rotary & inverter compressors, indoor blower wheels, condenser fan motors, swing motors, sensors, and flare nuts.',
    image: '/assets/cat-hvac.jpg',
    accent: '#35B7A1',
    icon: Snowflake,
  },
  {
    id: 'fridge',
    num: '02',
    title: 'Refrigerator (Fridge) Parts',
    shortTitle: 'Fridge Parts',
    applianceTypes: 'Single Door • Double Door • Side-by-Side • Deep Freezer',
    subcategories: ['Hermetic Compressors', 'Evaporator Coils', 'Thermostats', 'Defrost Timers', 'Bi-Metal Sensors', 'Door Gaskets'],
    description:
      'Genuine cooling components for domestic and commercial refrigerators — relays, OLP protectors, filter driers, capillary tubes, cooling fans, and LED strips.',
    image: '/assets/cat-refrigerator.jpg',
    accent: '#D9B77E',
    icon: Refrigerator,
  },
  {
    id: 'washer',
    num: '03',
    title: 'Washing Machine Parts',
    shortTitle: 'Washer Parts',
    applianceTypes: 'Front Load • Top Load • Semi-Automatic',
    subcategories: ['Stainless Drums', 'Drive Motors', 'Control PCBs', 'Drain Pumps', 'Inlet Valves', 'Ribbed Belts'],
    description:
      'Heavy-duty mechanical and electronic spares — bearings, oil seals, shock absorbers, door locks, pulsators, spin timers, gearboxes, and water level sensors.',
    image: '/assets/cat-washer.jpg',
    accent: '#35B7A1',
    icon: WashingMachine,
  },
];

const QUICK_PARTS_STRIP = [
  { label: 'Split & Inverter AC', items: 'PCBs • Blower Motors • Capacitors • Remote Sensors', color: '#35B7A1' },
  { label: 'Single & Double Door Fridge', items: 'Thermostats • Relays • Defrost Heaters • Gaskets', color: '#D9B77E' },
  { label: 'Front & Top Load Washer', items: 'Drain Pumps • Inlet Valves • Gearboxes • Belts', color: '#35B7A1' },
];

/**
 * Focused 3-Panel Flagship Expanding Showcase dedicated strictly to:
 * Air Conditioner (AC), Refrigerator (Fridge), and Washing Machine spare parts.
 */
export function CategoriesShowcaseSection() {
  const [activeId, setActiveId] = useState<string>('ac');

  return (
    <section
      id="categories"
      className="relative bg-[#0B1E26] text-white py-16 sm:py-20 lg:py-24 overflow-hidden border-t border-white/10"
    >
      {/* Subtle Ambient Glows */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-[#35B7A1]/15 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#D9B77E]/12 blur-[120px]" />

      <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-10">
          <div className="max-w-3xl">
            <SectionEyebrow dark>Dedicated Appliance Categories</SectionEyebrow>
            <h2 className="font-display text-[clamp(1.75rem,3.3vw,2.75rem)] font-bold text-white leading-[1.08] tracking-[-0.025em] mt-3.5">
              <SplitCharLine text="AC. Fridge. Washer." />{' '}
              <span className="text-[#35B7A1]">
                <SplitCharLine text="Every Spare Part." delayBase={0.18} />
              </span>
            </h2>
          </div>
          <p className="text-sm text-[#9FB3AA] max-w-md leading-relaxed">
            Built strictly around home-appliance servicing. Hover or tap any panel to explore subcategories managed dynamically by Super Admin.
          </p>
        </div>

        {/* 3-Panel Flagship Expanding Horizontal Accordion */}
        <div className="flex flex-col lg:flex-row gap-4 lg:h-[500px]">
          {CATEGORY_PANELS.map((panel, idx) => {
            const isActive = activeId === panel.id;
            const Icon = panel.icon;
            return (
              <motion.article
                key={panel.id}
                data-active={isActive}
                tabIndex={0}
                role="button"
                aria-expanded={isActive}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: EASE_PREMIUM }}
                onMouseEnter={() => setActiveId(panel.id)}
                onFocus={() => setActiveId(panel.id)}
                onClick={() => setActiveId(panel.id)}
                className={`sp-owo-panel group relative rounded-3xl overflow-hidden border cursor-pointer min-h-[210px] lg:min-h-0 ${
                  isActive
                    ? 'border-[#35B7A1]/80 min-h-[340px] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]'
                    : 'border-white/12 hover:border-white/30'
                }`}
              >
                <img
                  src={panel.image}
                  alt={`${panel.title} — ${panel.subcategories.join(', ')}`}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out ${
                    isActive ? 'scale-108 opacity-95' : 'scale-100 opacity-50 grayscale-[20%]'
                  }`}
                />

                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? 'bg-gradient-to-t from-[#08161C]/96 via-[#08161C]/42 to-[#08161C]/20'
                      : 'bg-gradient-to-t from-[#08161C]/95 via-[#08161C]/68 to-[#08161C]/45'
                  }`}
                />

                {/* Top Index + Appliance Icon Badge */}
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-xs px-2.5 py-1 rounded-lg border backdrop-blur-md font-bold ${
                        isActive
                          ? 'border-[#D9B77E]/60 text-[#D9B77E] bg-[#08161C]/80'
                          : 'border-white/20 text-white/75 bg-[#08161C]/60'
                      }`}
                    >
                      {panel.num}
                    </span>
                    <span
                      className="h-9 w-9 rounded-xl flex items-center justify-center border backdrop-blur-md"
                      style={{
                        backgroundColor: isActive ? `${panel.accent}26` : 'rgba(8,22,28,0.55)',
                        borderColor: isActive ? `${panel.accent}80` : 'rgba(255,255,255,0.18)',
                        color: panel.accent,
                      }}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  {isActive && (
                    <span className="h-9 w-9 rounded-full bg-[#147D72] text-white flex items-center justify-center shadow-lg">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  )}
                </div>

                {/* Collapsed Label (Desktop) */}
                {!isActive && (
                  <div className="hidden lg:flex absolute inset-x-0 bottom-7 justify-center">
                    <span className="[writing-mode:vertical-rl] rotate-180 font-display text-lg font-bold tracking-wider text-white/90 whitespace-nowrap">
                      {panel.shortTitle}
                    </span>
                  </div>
                )}

                {/* Expanded / Mobile Content */}
                <div
                  className={`absolute inset-x-0 bottom-0 p-6 sm:p-7 transition-all duration-500 ${
                    isActive ? 'opacity-100 translate-y-0' : 'lg:opacity-0 lg:translate-y-4 lg:pointer-events-none'
                  }`}
                >
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#D9B77E] mb-2">
                    <Wrench className="h-3 w-3" />
                    {panel.applianceTypes}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold text-white tracking-tight">
                    {panel.title}
                  </h3>
                  <p className={`text-xs sm:text-sm text-[#CBD8D2] mt-2 max-w-lg leading-relaxed ${!isActive ? 'hidden sm:block lg:hidden' : ''}`}>
                    {panel.description}
                  </p>
                  <div className={`mt-4 flex flex-wrap gap-2 ${!isActive ? 'hidden lg:flex' : ''}`}>
                    {panel.subcategories.map((sub) => (
                      <span
                        key={sub}
                        className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#08161C]/85 border border-[#35B7A1]/40 text-[#35B7A1] backdrop-blur-sm"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Bottom Appliance Quick-Reference Strip */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {QUICK_PARTS_STRIP.map((strip) => (
            <div
              key={strip.label}
              className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm px-5 py-4 flex items-start gap-3"
            >
              <span
                className="h-2.5 w-2.5 rounded-full mt-1.5 shrink-0"
                style={{ backgroundColor: strip.color, boxShadow: `0 0 12px ${strip.color}` }}
              />
              <div>
                <div className="font-display text-sm font-bold text-white">{strip.label}</div>
                <div className="text-xs text-[#9FB3AA] mt-0.5">{strip.items}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
