import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EASE_PREMIUM, SectionEyebrow } from './MotionPrimitives';
import { SplitCharLine } from './SplitCharLine';

interface CategoryPanel {
  id: string;
  num: string;
  title: string;
  shortTitle: string;
  subcategories: string[];
  description: string;
  image: string;
}

const CATEGORY_PANELS: CategoryPanel[] = [
  {
    id: 'auto',
    num: '01',
    title: 'Automotive Parts',
    shortTitle: 'Automotive',
    subcategories: ['Cars & SUVs', 'Two-Wheelers', 'Braking Systems', 'Engine Parts'],
    description: 'Precision mechanical, braking, electrical, and engine spare parts for cars, bikes, and commercial vehicles.',
    image: '/assets/hero-engine.jpg',
  },
  {
    id: 'hvac',
    num: '02',
    title: 'AC & Cooling Parts',
    shortTitle: 'AC & Cooling',
    subcategories: ['Compressors', 'Fan Motors', 'Copper Coils', 'Capacitors'],
    description: 'Outdoor condenser units, inverter blower motors, flare fittings, and cooling system components.',
    image: '/assets/cat-hvac.jpg',
  },
  {
    id: 'fridge',
    num: '03',
    title: 'Refrigerator Parts',
    shortTitle: 'Refrigeration',
    subcategories: ['Evaporators', 'Thermostats', 'Filter Driers', 'Relays'],
    description: 'Hermetic compressors, defrost sensors, evaporator coils, and service hardware for cooling appliances.',
    image: '/assets/cat-refrigerator.jpg',
  },
  {
    id: 'washer',
    num: '04',
    title: 'Washing Machine Parts',
    shortTitle: 'Appliances',
    subcategories: ['Stainless Drums', 'Drive Motors', 'Ribbed Belts', 'Control PCBs'],
    description: 'Front-load & top-load drums, heavy-duty drive motors, drain pumps, belts, and electronic control boards.',
    image: '/assets/cat-washer.jpg',
  },
  {
    id: 'electrical',
    num: '05',
    title: 'Electrical Components',
    shortTitle: 'Electrical',
    subcategories: ['MCB Breakers', 'Relays', 'Busbars', 'Control Wiring'],
    description: 'Industrial switchboard breakers, PCB control modules, relays, copper busbars, and wiring harnesses.',
    image: '/assets/cat-electrical.jpg',
  },
  {
    id: 'machinery',
    num: '06',
    title: 'Industrial Machinery',
    shortTitle: 'Machinery',
    subcategories: ['Helical Gears', 'Ball Bearings', 'Hydraulic Valves', 'Seals'],
    description: 'Heavy-duty bearings, machined valve blocks, gears, drive belts, and plant maintenance components.',
    image: '/assets/cat-machinery.jpg',
  },
];

/**
 * OWO-style expanding horizontal image panels (adapted for universal Sphere Parts categories).
 * Hovering or tapping any vertical panel expands it smoothly while siblings contract naturally.
 */
export function CategoriesShowcaseSection() {
  const [activeId, setActiveId] = useState<string>('auto');

  return (
    <section
      id="categories"
      className="relative bg-[#0B1E26] text-white py-16 sm:py-20 lg:py-24 overflow-hidden border-t border-white/10"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-9">
          <div className="max-w-3xl">
            <SectionEyebrow dark>Universal Parts Categories</SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-bold text-white leading-[1.08] tracking-[-0.025em] mt-4">
              <SplitCharLine text="Six Industries." />{' '}
              <span className="text-[#35B7A1]">
                <SplitCharLine text="One Platform." delayBase={0.18} />
              </span>
            </h2>
          </div>
          <p className="text-sm text-[#9FB3AA] max-w-md leading-relaxed">
            Hover or tap any panel to expand its category. Super Admin manages dynamic categories and subcategories from the database — no code changes required.
          </p>
        </div>

        {/* OWO-Style Expanding Horizontal Accordion */}
        <div
          className="flex flex-col lg:flex-row gap-3 lg:h-[460px]"
          onMouseLeave={() => setActiveId('auto')}
        >
          {CATEGORY_PANELS.map((panel, idx) => {
            const isActive = activeId === panel.id;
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
                transition={{ duration: 0.65, delay: idx * 0.06, ease: EASE_PREMIUM }}
                onMouseEnter={() => setActiveId(panel.id)}
                onFocus={() => setActiveId(panel.id)}
                onClick={() => setActiveId(panel.id)}
                className={`sp-owo-panel group relative rounded-2xl overflow-hidden border cursor-pointer min-h-[150px] lg:min-h-0 ${
                  isActive ? 'border-[#35B7A1]/70 min-h-[300px]' : 'border-white/12 hover:border-white/30'
                }`}
              >
                {/* Photo with smooth zoom/pan motion on active */}
                <img
                  src={panel.image}
                  alt={`${panel.title} — ${panel.subcategories.join(', ')}`}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out ${
                    isActive ? 'scale-108 opacity-95' : 'scale-100 opacity-55 grayscale-[25%]'
                  }`}
                />

                {/* Cinematic dark-teal scrim */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? 'bg-gradient-to-t from-[#0B1E26]/95 via-[#0B1E26]/35 to-[#0B1E26]/20'
                      : 'bg-gradient-to-t from-[#0B1E26]/95 via-[#0B1E26]/65 to-[#0B1E26]/45'
                  }`}
                />

                {/* Top index */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className={`font-mono text-xs px-2 py-0.5 rounded border backdrop-blur-sm ${
                    isActive ? 'border-[#D9B77E]/60 text-[#D9B77E] bg-[#0B1E26]/75' : 'border-white/20 text-white/70 bg-[#0B1E26]/50'
                  }`}>
                    {panel.num}
                  </span>
                  {isActive && (
                    <span className="h-8 w-8 rounded-full bg-[#147D72]/90 text-white flex items-center justify-center">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  )}
                </div>

                {/* Collapsed vertical label (Desktop only) */}
                {!isActive && (
                  <div className="hidden lg:flex absolute inset-x-0 bottom-6 justify-center">
                    <span className="[writing-mode:vertical-rl] rotate-180 font-display text-base font-semibold tracking-wider text-white/85 whitespace-nowrap">
                      {panel.shortTitle}
                    </span>
                  </div>
                )}

                {/* Expanded / Mobile content */}
                <div
                  className={`absolute inset-x-0 bottom-0 p-5 sm:p-6 transition-all duration-500 ${
                    isActive ? 'opacity-100 translate-y-0' : 'lg:opacity-0 lg:translate-y-4 lg:pointer-events-none'
                  }`}
                >
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {panel.title}
                  </h3>
                  <p className={`text-xs sm:text-sm text-[#CBD8D2] mt-2 max-w-md leading-relaxed ${!isActive ? 'hidden sm:block lg:hidden' : ''}`}>
                    {panel.description}
                  </p>
                  <div className={`mt-3.5 flex flex-wrap gap-1.5 ${!isActive ? 'hidden lg:flex' : ''}`}>
                    {panel.subcategories.map((sub) => (
                      <span
                        key={sub}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#102A35]/85 border border-[#35B7A1]/35 text-[#35B7A1]"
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
      </div>
    </section>
  );
}
