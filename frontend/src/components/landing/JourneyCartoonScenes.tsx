import { motion, useReducedMotion } from 'framer-motion';

export type SceneMood = 'scan' | 'quote' | 'invoice' | 'stock' | 'dispatch' | 'delivered';

/**
 * Shared adorable glossy AI mascot ("SPHERE-BOT") with expressive eyes,
 * hovering thruster glow, blinking animation, and pulsing antenna.
 */
function SphereBot({
  mood = 'scan',
  x = 120,
  y = 140,
  scale = 1,
}: {
  mood?: SceneMood;
  x?: number;
  y?: number;
  scale?: number;
}) {
  const reduced = useReducedMotion();
  const isHappy = mood === 'delivered' || mood === 'invoice';
  const isFocused = mood === 'scan' || mood === 'quote';

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <motion.g
      animate={
        reduced
          ? undefined
          : mood === 'delivered'
            ? { y: [0, -14, 0, -8, 0], rotate: [0, -4, 4, -2, 0] }
            : mood === 'dispatch'
              ? { y: [0, -6, 0], rotate: [3, 6, 3] }
              : { y: [0, -9, 0] }
      }
      transition={{ duration: mood === 'delivered' ? 1.8 : 2.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Hover Shadow Ring */}
      <motion.ellipse
        cx="0"
        cy="74"
        rx="28"
        ry="7"
        fill="#102A35"
        opacity="0.16"
        animate={reduced ? undefined : { rx: [28, 22, 28], opacity: [0.16, 0.08, 0.16] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Glowing Jet Thruster */}
      <motion.ellipse
        cx="0"
        cy="56"
        rx="14"
        ry="7"
        fill="#35B7A1"
        opacity="0.45"
        animate={reduced ? undefined : { ry: [6, 11, 6], opacity: [0.35, 0.75, 0.35] }}
        transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Antenna */}
      <line x1="0" y1="-44" x2="0" y2="-62" stroke="#102A35" strokeWidth="3.5" strokeLinecap="round" />
      <motion.circle
        cx="0"
        cy="-66"
        r="7"
        fill="#D9B77E"
        stroke="#102A35"
        strokeWidth="2.5"
        animate={reduced ? undefined : { scale: [1, 1.25, 1] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <circle cx="-2" cy="-68" r="2" fill="#FFFFFF" opacity="0.85" />

      {/* Ears / Side Pods */}
      <rect x="-46" y="-14" width="12" height="24" rx="6" fill="#147D72" stroke="#102A35" strokeWidth="2.5" />
      <rect x="34" y="-14" width="12" height="24" rx="6" fill="#147D72" stroke="#102A35" strokeWidth="2.5" />

      {/* Cute Floating Hands */}
      <motion.g
        animate={
          reduced
            ? undefined
            : mood === 'delivered'
              ? { y: [0, -18, 0], rotate: [0, -18, 0] }
              : { y: [0, -5, 0] }
        }
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="-48" cy="24" r="10" fill="#FFFFFF" stroke="#102A35" strokeWidth="2.5" />
        <circle cx="-50" cy="21" r="3" fill="#E8F4F2" />
      </motion.g>
      <motion.g
        animate={
          reduced
            ? undefined
            : mood === 'delivered'
              ? { y: [0, -18, 0], rotate: [0, 18, 0] }
              : mood === 'invoice'
                ? { y: [0, -10, 0] }
                : { y: [0, 5, 0] }
        }
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
      >
        <circle cx="48" cy="24" r="10" fill="#FFFFFF" stroke="#102A35" strokeWidth="2.5" />
        <circle cx="46" cy="21" r="3" fill="#E8F4F2" />
      </motion.g>

      {/* Body Capsule */}
      <rect x="-26" y="18" width="52" height="36" rx="18" fill="url(#botBodyGrad)" stroke="#102A35" strokeWidth="2.8" />
      {/* Chest Core Badge */}
      <circle cx="0" cy="36" r="9" fill="#102A35" />
      <motion.circle
        cx="0"
        cy="36"
        r="5"
        fill={isHappy ? '#D9B77E' : '#35B7A1'}
        animate={reduced ? undefined : { opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />

      {/* Rounded Glossy Head */}
      <rect x="-39" y="-44" width="78" height="60" rx="28" fill="url(#botHeadGrad)" stroke="#102A35" strokeWidth="3" />
      {/* Head Specular Highlight */}
      <ellipse cx="-14" cy="-33" rx="15" ry="5" fill="#FFFFFF" opacity="0.8" transform="rotate(-10 -14 -33)" />

      {/* Dark Glass Visor Screen */}
      <rect x="-29" y="-29" width="58" height="32" rx="14" fill="#0A1F28" stroke="#147D72" strokeWidth="1.5" />
      <path d="M-20 -24 Q-4 -27 12 -22" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.18" fill="none" />

      {/* Expressive Eyes */}
      {isHappy ? (
        <>
          <path d="M-19 -11 Q-12 -20 -5 -11" stroke="#35B7A1" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M5 -11 Q12 -20 19 -11" stroke="#35B7A1" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M-6 -4 Q0 1 6 -4" stroke="#D9B77E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <motion.g
          animate={reduced ? undefined : { scaleY: [1, 1, 0.12, 1, 1] }}
          transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
          style={{ transformOrigin: '0px -13px' }}
        >
          <rect x="-18" y="-20" width="12" height={isFocused ? 14 : 12} rx="6" fill="#35B7A1" />
          <rect x="6" y="-20" width="12" height={isFocused ? 14 : 12} rx="6" fill="#35B7A1" />
          <circle cx="-14" cy="-16" r="2.2" fill="#FFFFFF" />
          <circle cx="10" cy="-16" r="2.2" fill="#FFFFFF" />
        </motion.g>
      )}
      {/* Cute Cheek Blush */}
      <circle cx="-21" cy="-6" r="3" fill="#D9B77E" opacity="0.45" />
      <circle cx="21" cy="-6" r="3" fill="#D9B77E" opacity="0.45" />
    </motion.g>
    </g>
  );
}

function FloatingDefs() {
  return (
    <defs>
      <linearGradient id="stageSky" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#EFF8F6" />
        <stop offset="52%" stopColor="#DDF0EC" />
        <stop offset="100%" stopColor="#F8F2E6" />
      </linearGradient>
      <linearGradient id="botHeadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#D8E7E4" />
      </linearGradient>
      <linearGradient id="botBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#CFE2DE" />
      </linearGradient>
      <linearGradient id="tealCard" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#147D72" />
        <stop offset="100%" stopColor="#102A35" />
      </linearGradient>
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F1D59B" />
        <stop offset="100%" stopColor="#C99A4E" />
      </linearGradient>
      <linearGradient id="scanBeam" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#35B7A1" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#35B7A1" stopOpacity="0" />
      </linearGradient>
      <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

function Gear({ cx, cy, r, color = '#102A35', speed = 10 }: { cx: number; cy: number; r: number; color?: string; speed?: number }) {
  const reduced = useReducedMotion();
  const teeth = 8;
  return (
    <motion.g
      style={{ transformOrigin: `${cx}px ${cy}px` }}
      animate={reduced ? undefined : { rotate: 360 }}
      transition={{ duration: speed, repeat: Infinity, ease: 'linear' }}
    >
      {Array.from({ length: teeth }).map((_, i) => (
        <rect
          key={i}
          x={cx - r * 0.2}
          y={cy - r - r * 0.28}
          width={r * 0.4}
          height={r * 0.42}
          rx="3"
          fill={color}
          transform={`rotate(${(i * 360) / teeth} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={color} stroke="#102A35" strokeWidth="2.5" />
      <circle cx={cx} cy={cy} r={r * 0.48} fill="#E8F4F2" stroke="#102A35" strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r * 0.2} fill="#D9B77E" />
    </motion.g>
  );
}

function Sparkle({ x, y, color = '#D9B77E', size = 10, delay = 0 }: { x: number; y: number; color?: string; size?: number; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.path
      d={`M${x} ${y - size} L${x + size * 0.28} ${y - size * 0.28} L${x + size} ${y} L${x + size * 0.28} ${y + size * 0.28} L${x} ${y + size} L${x - size * 0.28} ${y + size * 0.28} L${x - size} ${y} L${x - size * 0.28} ${y - size * 0.28} Z`}
      fill={color}
      style={{ transformOrigin: `${x}px ${y}px` }}
      animate={reduced ? undefined : { scale: [0.4, 1.25, 0.4], opacity: [0.25, 1, 0.25], rotate: [0, 35, 0] }}
      transition={{ duration: 2.2, repeat: Infinity, delay, ease: 'easeInOut' }}
    />
  );
}

function SpeechBubble({ x, y, text, accent = '#147D72' }: { x: number; y: number; text: string; accent?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.g
      initial={{ scale: 0.7, opacity: 0, y: 10 }}
      animate={reduced ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1, y: [0, -5, 0] }}
      transition={{
        scale: { duration: 0.35 },
        opacity: { duration: 0.35 },
        y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
      }}
    >
      <rect x={x} y={y} width="128" height="34" rx="17" fill="#FFFFFF" stroke={accent} strokeWidth="2.4" />
      <circle cx={x + 18} cy={y + 17} r="5" fill={accent} />
      <text x={x + 30} y={y + 21} fontSize="11.5" fontWeight="700" fill="#102A35" fontFamily="Plus Jakarta Sans, sans-serif">
        {text}
      </text>
    </motion.g>
  );
}

/* =========================================================
   6 CUSTOM ANIMATED PARTSPHERE AI-CARTOON SCENES
   ========================================================= */

export function JourneyCartoonScene({ mood }: { mood: SceneMood }) {
  const reduced = useReducedMotion();

  return (
    <svg viewBox="0 0 460 300" className="w-full h-full select-none" role="img" aria-label={`Animated PARTSPHERE cartoon scene for ${mood}`}>
      <FloatingDefs />
      {/* Bright Airy Studio Backdrop */}
      <rect width="460" height="300" rx="22" fill="url(#stageSky)" />
      {/* Soft Pastel Background Blobs */}
      <circle cx="88" cy="60" r="68" fill="#35B7A1" opacity="0.12" />
      <circle cx="385" cy="240" r="80" fill="#D9B77E" opacity="0.18" />
      {/* Studio Floor */}
      <ellipse cx="230" cy="264" rx="195" ry="20" fill="#102A35" opacity="0.07" />

      {/* SCENE 01: REQUEST (AI SCANNING SPARE PART) */}
      {mood === 'scan' && (
        <>
          <Gear cx={315} cy={176} r={42} color="#35B7A1" speed={11} />
          <Gear cx={368} cy={130} r={20} color="#D9B77E" speed={7} />
          {/* Holographic Scan Box */}
          <rect x="248" y="96" width="145" height="145" rx="16" fill="#35B7A1" opacity="0.06" stroke="#147D72" strokeWidth="2.5" strokeDasharray="10 6" />
          {/* Laser Beam sweeping down */}
          <motion.g
            animate={reduced ? undefined : { y: [0, 128, 0] }}
            transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="252" y="102" width="137" height="18" fill="url(#scanBeam)" />
            <line x1="250" y1="102" x2="391" y2="102" stroke="#35B7A1" strokeWidth="3.5" filter="url(#softGlow)" />
          </motion.g>
          {/* Floating Photo Badge */}
          <motion.g animate={reduced ? undefined : { y: [0, -6, 0] }} transition={{ duration: 2.6, repeat: Infinity }}>
            <rect x="28" y="42" width="76" height="58" rx="12" fill="#FFFFFF" stroke="#102A35" strokeWidth="2.5" />
            <circle cx="66" cy="70" r="14" fill="#E8F4F2" stroke="#147D72" strokeWidth="2.5" />
            <circle cx="66" cy="70" r="6" fill="#35B7A1" />
            <circle cx="88" cy="54" r="4" fill="#D9B77E" />
          </motion.g>
          <SphereBot mood="scan" x={150} y={168} scale={1.08} />
          <SpeechBubble x={176} y={28} text="AI Part Scan!" accent="#147D72" />
          <Sparkle x={408} y={92} color="#D9B77E" size={11} />
          <Sparkle x={236} y={232} color="#35B7A1" size={9} delay={0.6} />
        </>
      )}

      {/* SCENE 02: QUOTE & ACCEPT (HOLOGRAPHIC QUOTE + COINS) */}
      {mood === 'quote' && (
        <>
          {/* Floating Holographic Quote Card */}
          <motion.g animate={reduced ? undefined : { y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
            <rect x="242" y="54" width="166" height="190" rx="18" fill="#FFFFFF" stroke="#102A35" strokeWidth="3" />
            <rect x="242" y="54" width="166" height="44" rx="16" fill="url(#tealCard)" />
            <text x="262" y="81" fontSize="13" fontWeight="800" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif">
              QUOTE • GST
            </text>
            <rect x="262" y="114" width="102" height="9" rx="4.5" fill="#D8E7E4" />
            <rect x="262" y="134" width="124" height="9" rx="4.5" fill="#D8E7E4" />
            <rect x="262" y="154" width="84" height="9" rx="4.5" fill="#35B7A1" opacity="0.6" />
            {/* Animated Approve Pill */}
            <motion.g animate={reduced ? undefined : { scale: [1, 1.07, 1] }} transition={{ duration: 1.8, repeat: Infinity }} style={{ transformOrigin: '325px 206px' }}>
              <rect x="262" y="186" width="126" height="36" rx="12" fill="#147D72" />
              <text x="286" y="209" fontSize="12" fontWeight="800" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif">
                ACCEPTED ✓
              </text>
            </motion.g>
          </motion.g>
          {/* Floating Rupee Coins */}
          <motion.g animate={reduced ? undefined : { y: [0, -14, 0], rotate: [0, 12, 0] }} transition={{ duration: 2.5, repeat: Infinity }} style={{ transformOrigin: '216px 86px' }}>
            <circle cx="216" cy="86" r="18" fill="url(#goldGrad)" stroke="#102A35" strokeWidth="2.5" />
            <text x="210" y="92" fontSize="16" fontWeight="900" fill="#102A35">₹</text>
          </motion.g>
          <motion.g animate={reduced ? undefined : { y: [0, -10, 0] }} transition={{ duration: 2.9, repeat: Infinity, delay: 0.4 }}>
            <circle cx="418" cy="108" r="13" fill="url(#goldGrad)" stroke="#102A35" strokeWidth="2" />
            <text x="413" y="113" fontSize="12" fontWeight="900" fill="#102A35">₹</text>
          </motion.g>
          <SphereBot mood="quote" x={135} y={172} scale={1.06} />
          <SpeechBubble x={42} y={32} text="Quote Ready!" accent="#D9B77E" />
          <Sparkle x={422} y={64} color="#35B7A1" size={11} />
          <Sparkle x={236} y={246} color="#D9B77E" size={10} delay={0.5} />
        </>
      )}

      {/* SCENE 03: ORDER & INVOICE (BOX + LOCKED GOLDEN SHIELD) */}
      {mood === 'invoice' && (
        <>
          {/* Glowing 3D Parcel Box */}
          <g transform="translate(260, 138)">
            <rect x="0" y="24" width="128" height="90" rx="14" fill="url(#tealCard)" stroke="#102A35" strokeWidth="3" />
            <path d="M-8 24 L22 0 L106 0 L136 24 Z" fill="#35B7A1" stroke="#102A35" strokeWidth="3" strokeLinejoin="round" />
            <rect x="52" y="24" width="24" height="90" fill="#D9B77E" opacity="0.88" />
          </g>
          {/* Floating Locked Tax Invoice Scroll */}
          <motion.g animate={reduced ? undefined : { y: [0, -10, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
            <rect x="282" y="34" width="90" height="104" rx="12" fill="#FFFFFF" stroke="#102A35" strokeWidth="2.8" />
            <rect x="296" y="52" width="54" height="7" rx="3.5" fill="#147D72" />
            <rect x="296" y="68" width="62" height="6" rx="3" fill="#CBD8D2" />
            <rect x="296" y="82" width="48" height="6" rx="3" fill="#CBD8D2" />
            <text x="296" y="116" fontSize="11" fontWeight="900" fill="#102A35" fontFamily="JetBrains Mono, monospace">
              PDF PAID
            </text>
          </motion.g>
          {/* Golden Padlock Shield */}
          <motion.g
            animate={reduced ? undefined : { scale: [1, 1.12, 1] }}
            transition={{ duration: 1.9, repeat: Infinity }}
            style={{ transformOrigin: '386px 96px' }}
          >
            <circle cx="386" cy="96" r="24" fill="url(#goldGrad)" stroke="#102A35" strokeWidth="2.8" />
            <rect x="376" y="94" width="20" height="16" rx="4" fill="#102A35" />
            <path d="M380 94 V89 A6 6 0 0 1 392 89 V94" fill="none" stroke="#102A35" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="386" cy="102" r="2.2" fill="#D9B77E" />
          </motion.g>
          <SphereBot mood="invoice" x={135} y={170} scale={1.08} />
          <SpeechBubble x={40} y={32} text="PDF Locked!" accent="#147D72" />
          <Sparkle x={252} y={66} color="#D9B77E" size={12} />
          <Sparkle x={412} y={156} color="#35B7A1" size={10} delay={0.4} />
        </>
      )}

      {/* SCENE 04: DUAL STOCK ADJUSTMENT (ISOLATED RACKS) */}
      {mood === 'stock' && (
        <>
          {/* Left Rack: OUR STOCK (Teal) */}
          <rect x="34" y="64" width="118" height="186" rx="14" fill="#FFFFFF" stroke="#147D72" strokeWidth="3" />
          <rect x="34" y="64" width="118" height="32" rx="12" fill="#147D72" />
          <text x="53" y="85" fontSize="10.5" fontWeight="800" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif">
            OUR STOCK
          </text>
          <rect x="52" y="114" width="36" height="30" rx="6" fill="#35B7A1" stroke="#102A35" strokeWidth="2" />
          <rect x="96" y="114" width="36" height="30" rx="6" fill="#147D72" stroke="#102A35" strokeWidth="2" />
          <rect x="52" y="160" width="36" height="30" rx="6" fill="#E8F4F2" stroke="#147D72" strokeWidth="2" strokeDasharray="4 3" />
          <motion.rect
            x="96" y="160" width="36" height="30" rx="6" fill="#D9B77E" stroke="#102A35" strokeWidth="2"
            animate={reduced ? undefined : { opacity: [1, 0.25, 1], y: [0, 8, 0] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          />
          <rect x="52" y="206" width="80" height="24" rx="6" fill="#102A35" />
          <text x="64" y="222" fontSize="10" fontWeight="700" fill="#35B7A1" fontFamily="JetBrains Mono, monospace">
            LEDGER -1
          </text>

          {/* Right Rack: SUPPLIER STOCK (Gold) */}
          <rect x="308" y="64" width="118" height="186" rx="14" fill="#FFFFFF" stroke="#D9B77E" strokeWidth="3" />
          <rect x="308" y="64" width="118" height="32" rx="12" fill="#D9B77E" />
          <text x="328" y="85" fontSize="10.5" fontWeight="800" fill="#102A35" fontFamily="Plus Jakarta Sans, sans-serif">
            SUPPLIER
          </text>
          <rect x="326" y="114" width="36" height="30" rx="6" fill="#F1D59B" stroke="#102A35" strokeWidth="2" />
          <rect x="370" y="114" width="36" height="30" rx="6" fill="#D9B77E" stroke="#102A35" strokeWidth="2" />
          <rect x="326" y="160" width="36" height="30" rx="6" fill="#F1D59B" stroke="#102A35" strokeWidth="2" />
          <rect x="370" y="160" width="36" height="30" rx="6" fill="#D9B77E" stroke="#102A35" strokeWidth="2" />
          <rect x="326" y="206" width="80" height="24" rx="6" fill="#102A35" />
          <text x="342" y="222" fontSize="10" fontWeight="700" fill="#D9B77E" fontFamily="JetBrains Mono, monospace">
            SAFE ✓
          </text>

          {/* Center Barrier Line */}
          <line x1="230" y1="74" x2="230" y2="250" stroke="#102A35" strokeWidth="2" strokeDasharray="6 6" opacity="0.22" />
          <SphereBot mood="stock" x={230} y={168} scale={0.94} />
          <SpeechBubble x={166} y={24} text="Zero Mix-Up!" accent="#147D72" />
          <Sparkle x={172} y={106} color="#35B7A1" size={9} />
          <Sparkle x={290} y={106} color="#D9B77E" size={9} delay={0.5} />
        </>
      )}

      {/* SCENE 05: PACK & DISPATCH (EXPRESS VAN + REC VIDEO) */}
      {mood === 'dispatch' && (
        <>
          {/* Curved Mint Road */}
          <path d="M-10 238 Q160 198 470 238" fill="none" stroke="#102A35" strokeWidth="18" opacity="0.14" strokeLinecap="round" />
          <path d="M-10 238 Q160 198 470 238" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="14 12" strokeLinecap="round" />

          {/* Floating REC Camera Badge */}
          <motion.g animate={reduced ? undefined : { y: [0, -7, 0] }} transition={{ duration: 2.2, repeat: Infinity }}>
            <rect x="36" y="42" width="114" height="44" rx="14" fill="#102A35" stroke="#35B7A1" strokeWidth="2.5" />
            <motion.circle
              cx="60" cy="64" r="6" fill="#F43F5E"
              animate={reduced ? undefined : { opacity: [1, 0.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <text x="74" y="69" fontSize="11.5" fontWeight="800" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              REC PACK
            </text>
          </motion.g>

          {/* Animated Cute Express Van */}
          <motion.g
            animate={reduced ? undefined : { x: [0, 26, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Speed Lines */}
            <motion.line x1="168" y1="184" x2="206" y2="184" stroke="#35B7A1" strokeWidth="3.5" strokeLinecap="round" animate={reduced ? undefined : { opacity: [0.2, 1, 0.2] }} transition={{ duration: 0.7, repeat: Infinity }} />
            <motion.line x1="182" y1="202" x2="212" y2="202" stroke="#D9B77E" strokeWidth="3" strokeLinecap="round" animate={reduced ? undefined : { opacity: [1, 0.2, 1] }} transition={{ duration: 0.7, repeat: Infinity }} />

            {/* Van Body */}
            <rect x="218" y="148" width="124" height="72" rx="16" fill="url(#tealCard)" stroke="#102A35" strokeWidth="3" />
            <path d="M332 162 H374 Q388 162 394 176 L402 204 Q404 220 388 220 H332 Z" fill="#35B7A1" stroke="#102A35" strokeWidth="3" strokeLinejoin="round" />
            <rect x="344" y="170" width="38" height="22" rx="6" fill="#E8F4F2" stroke="#102A35" strokeWidth="2" />
            <rect x="238" y="172" width="76" height="10" rx="5" fill="#D9B77E" />
            <text x="238" y="200" fontSize="11" fontWeight="900" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif">
              PARTSPHERE
            </text>
            {/* Spinning Wheels */}
            <circle cx="258" cy="222" r="18" fill="#102A35" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="258" cy="222" r="6" fill="#D9B77E" />
            <circle cx="368" cy="222" r="18" fill="#102A35" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="368" cy="222" r="6" fill="#D9B77E" />
          </motion.g>

          <SphereBot mood="dispatch" x={118} y={168} scale={0.95} />
          <SpeechBubble x={252} y={38} text="On The Way!" accent="#D9B77E" />
          <Sparkle x={412} y={106} color="#35B7A1" size={11} />
        </>
      )}

      {/* SCENE 06: DELIVERED (UNBOXING + CONFETTI CELEBRATION) */}
      {mood === 'delivered' && (
        <>
          {/* Bursting Confetti Stars */}
          <Sparkle x={88} y={76} color="#D9B77E" size={12} delay={0} />
          <Sparkle x={386} y={66} color="#35B7A1" size={14} delay={0.3} />
          <Sparkle x={238} y={44} color="#147D72" size={10} delay={0.6} />
          <Sparkle x={416} y={156} color="#D9B77E" size={11} delay={0.2} />
          <Sparkle x={62} y={198} color="#35B7A1" size={10} delay={0.7} />
          <motion.circle cx="195" cy="64" r="5" fill="#D9B77E" animate={reduced ? undefined : { y: [0, -18, 0], opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />
          <motion.circle cx="330" cy="48" r="5" fill="#35B7A1" animate={reduced ? undefined : { y: [0, -16, 0], opacity: [1, 0.3, 1] }} transition={{ duration: 2.3, repeat: Infinity, delay: 0.4 }} />

          {/* Open Celebrating Parcel + Rising Golden Gear */}
          <g transform="translate(262, 134)">
            <motion.g animate={reduced ? undefined : { y: [-24, -40, -24] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
              <Gear cx={66} cy={18} r={28} color="#D9B77E" speed={6} />
            </motion.g>
            {/* Open Box Flaps */}
            <path d="M0 32 L-22 10 L18 4 L34 32 Z" fill="#35B7A1" stroke="#102A35" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M132 32 L154 10 L114 4 L98 32 Z" fill="#35B7A1" stroke="#102A35" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="0" y="30" width="132" height="86" rx="14" fill="url(#tealCard)" stroke="#102A35" strokeWidth="3" />
            <circle cx="66" cy="73" r="22" fill="#35B7A1" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M56 73 L63 80 L77 65" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          <SphereBot mood="delivered" x={132} y={168} scale={1.1} />
          <SpeechBubble x={42} y={26} text="Delivered! ★" accent="#147D72" />
        </>
      )}
    </svg>
  );
}

/** Tiny mini mascot head riding the bottom highway track */
export function MiniTrackBot() {
  return (
    <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-white to-[#CFE2DE] border-2 border-[#102A35] shadow-lg">
      <div className="flex h-4 w-6 items-center justify-center gap-1 rounded-md bg-[#0A1F28]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#35B7A1]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#35B7A1]" />
      </div>
      <span className="absolute -top-1.5 h-2.5 w-2.5 rounded-full bg-[#D9B77E] border border-[#102A35]" />
    </div>
  );
}
