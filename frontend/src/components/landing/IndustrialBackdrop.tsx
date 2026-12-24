import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

function gearPath(outerR: number, innerR: number, teeth: number, cx = 200, cy = 200): string {
  const step = (Math.PI * 2) / teeth;
  let d = '';
  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const pts: Array<[number, number]> = [
      [cx + innerR * Math.cos(a0), cy + innerR * Math.sin(a0)],
      [cx + innerR * Math.cos(a1), cy + innerR * Math.sin(a1)],
      [cx + outerR * Math.cos(a2), cy + outerR * Math.sin(a2)],
      [cx + outerR * Math.cos(a3), cy + outerR * Math.sin(a3)],
      [cx + innerR * Math.cos(a4), cy + innerR * Math.sin(a4)],
    ];
    d += pts.map((p, idx) => `${i === 0 && idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' ';
  }
  return `${d}Z`;
}

const BIG_GEAR = gearPath(168, 144, 18);
const SMALL_GEAR = gearPath(106, 86, 12);

/**
 * Scroll-linked + gently spinning technical gear train for industrial backdrops.
 */
export function MechanicalGearTrain({
  className = '',
  strokeColor = '#35B7A1',
  opacity = 0.14,
}: {
  className?: string;
  strokeColor?: string;
  opacity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const rotateA = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const rotateB = useTransform(scrollYProgress, [0, 1], [0, -165]);

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <svg viewBox="0 0 600 420" fill="none" className="w-full h-full">
        <motion.g style={{ rotate: rotateA, transformOrigin: '210px 210px' }} opacity={opacity}>
          <path d={BIG_GEAR} stroke={strokeColor} strokeWidth="1.5" transform="translate(10,10)" />
          <circle cx="210" cy="210" r="108" stroke={strokeColor} strokeWidth="1" strokeDasharray="6 8" />
          <circle cx="210" cy="210" r="54" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="210" cy="210" r="24" stroke="#D9B77E" strokeWidth="1.2" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="210"
              y1="210"
              x2={210 + 104 * Math.cos((deg * Math.PI) / 180)}
              y2={210 + 104 * Math.sin((deg * Math.PI) / 180)}
              stroke={strokeColor}
              strokeWidth="0.9"
              opacity="0.5"
            />
          ))}
        </motion.g>

        <motion.g style={{ rotate: rotateB, transformOrigin: '435px 155px' }} opacity={opacity * 0.9}>
          <path d={SMALL_GEAR} stroke="#D9B77E" strokeWidth="1.4" transform="translate(235,-45)" />
          <circle cx="435" cy="155" r="58" stroke={strokeColor} strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="435" cy="155" r="26" stroke="#D9B77E" strokeWidth="1.2" />
        </motion.g>
      </svg>
    </div>
  );
}

/**
 * Subtle technical blueprint drafting grid (low opacity, non-distracting).
 */
export function BlueprintGrid({
  dark = true,
  className = '',
}: {
  dark?: boolean;
  className?: string;
}) {
  const line = dark ? 'rgba(53, 183, 161, 0.08)' : 'rgba(16, 42, 53, 0.045)';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
        backgroundSize: '56px 56px',
      }}
    />
  );
}

/**
 * Precision bearing cross-section wireframe that gently counter-rotates on scroll.
 */
export function WireframeBearing({ className = '', dark = false }: { className?: string; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rot = useTransform(scrollYProgress, [0, 1], [-45, 85]);
  const stroke = dark ? '#35B7A1' : '#147D72';

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <svg viewBox="0 0 320 320" fill="none" className="w-full h-full">
        <motion.g style={{ rotate: rot, transformOrigin: '160px 160px' }} opacity={dark ? 0.14 : 0.09}>
          <circle cx="160" cy="160" r="144" stroke={stroke} strokeWidth="1.5" />
          <circle cx="160" cy="160" r="118" stroke={stroke} strokeWidth="1" strokeDasharray="5 7" />
          <circle cx="160" cy="160" r="82" stroke={stroke} strokeWidth="1.5" />
          <circle cx="160" cy="160" r="56" stroke="#D9B77E" strokeWidth="1.2" />
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            return (
              <circle
                key={i}
                cx={160 + 100 * Math.cos(ang)}
                cy={160 + 100 * Math.sin(ang)}
                r="13"
                stroke={stroke}
                strokeWidth="1.2"
              />
            );
          })}
          <line x1="0" y1="160" x2="320" y2="160" stroke={stroke} strokeWidth="0.6" strokeDasharray="3 5" />
          <line x1="160" y1="0" x2="160" y2="320" stroke={stroke} strokeWidth="0.6" strokeDasharray="3 5" />
        </motion.g>
      </svg>
    </div>
  );
}

/**
 * Animated schematic circuit/routing paths for sourcing & workflow sections.
 */
export function EngineeringTraceOverlay({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 220"
      fill="none"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <motion.path
        d="M0 160 H180 L230 110 H480 L520 60 H780 L830 110 H1200"
        stroke="#35B7A1"
        strokeWidth="1.2"
        strokeOpacity="0.22"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M0 185 H260 L300 140 H620 L660 180 H940 L990 130 H1200"
        stroke="#D9B77E"
        strokeWidth="1"
        strokeOpacity="0.18"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 2.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}
