import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Compass, Store } from 'lucide-react';
import { BlueprintGrid, MechanicalGearTrain } from './IndustrialBackdrop';
import { EASE_PREMIUM, MagneticButton } from './MotionPrimitives';
import { SplitCharLine } from './SplitCharLine';

gsap.registerPlugin(ScrollTrigger);

const IndustrialHeroScene3D = lazy(() => import('./IndustrialHeroScene3D'));

const INDUSTRY_TAGS = [
  'Split & Window AC',
  'Refrigerators & Freezers',
  'Front-Load Washers',
  'Top-Load Washers',
  'Compressors & PCBs',
  'Motors, Pumps & Sensors',
];

/**
 * Drop a real local looping HD video at /public/assets/hero-industrial.mp4 and flip this path on.
 * Until then, a seamless 4-scene Ken Burns crossfading HD appliance reel plays with zero broken requests.
 */
const HERO_VIDEO_URL: string | null = null;

const REEL_SCENES = [
  { src: '/assets/cat-hvac.jpg', label: 'Air Conditioner (AC) Spare Parts', alt: 'AC compressor, copper coils, fan motors and cooling spare parts' },
  { src: '/assets/cat-refrigerator.jpg', label: 'Refrigerator Spare Parts', alt: 'Refrigerator evaporator coils, thermostats, relays and gaskets' },
  { src: '/assets/cat-washer.jpg', label: 'Washing Machine Spare Parts', alt: 'Washing machine stainless drums, drive motors, belts and PCBs' },
  { src: '/assets/warehouse-parts.jpg', label: 'Appliance Parts Warehouse', alt: 'Organized AC, refrigerator and washing machine spare parts warehouse' },
];

export function HeroSection() {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [webglReady, setWebglReady] = useState(true);
  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  const handleWebglUnavailable = useCallback(() => {
    setWebglReady(false);
  }, []);

  // Only track hero scroll while it sits in the viewport; preserve 3D exploded assembly scrub
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: () => `+=${Math.max(window.innerHeight, 600)}`,
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (HERO_VIDEO_URL) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % REEL_SCENES.length);
    }, 6200);
    return () => window.clearInterval(id);
  }, []);

  const { scrollY } = useScroll();
  const vh = typeof window !== 'undefined' ? Math.max(window.innerHeight, 640) : 820;

  // Scroll-linked hero text moves upward & fades progressively while 3D background stays continuous
  const bgY = useTransform(scrollY, [0, vh], ['0%', '8%']);
  const bgScale = useTransform(scrollY, [0, vh], [1.02, 1.09]);
  const headingY = useTransform(scrollY, [0, vh * 0.65], [0, -110]);
  const headingOpacity = useTransform(scrollY, [0, vh * 0.55], [1, 0]);
  const descY = useTransform(scrollY, [0, vh * 0.58], [0, -84]);
  const descOpacity = useTransform(scrollY, [0, vh * 0.48], [1, 0]);
  const ctaY = useTransform(scrollY, [0, vh * 0.52], [0, -56]);
  const ctaOpacity = useTransform(scrollY, [0, vh * 0.44], [1, 0]);
  const gearY = useTransform(scrollY, [0, vh], ['0%', '14%']);
  const scrollHintOpacity = useTransform(scrollY, [0, vh * 0.2], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smoothX = useSpring(mx, { stiffness: 70, damping: 24 });
  const smoothY = useSpring(my, { stiffness: 70, damping: 24 });
  const gearMouseX = useTransform(smoothX, [-1, 1], [-22, 22]);
  const gearMouseY = useTransform(smoothY, [-1, 1], [-14, 14]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    mx.set(nx);
    my.set(ny);
    mouseRef.current.x = nx;
    mouseRef.current.y = ny;
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
    mouseRef.current.x = 0;
    mouseRef.current.y = 0;
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[100svh] flex items-center bg-[#08161C] text-white overflow-hidden pt-24 pb-16"
    >
      {/* Full-Cover Real Industrial Reel (softly layered beneath live 3D, or primary fallback if WebGL is unavailable) */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
        aria-hidden="true"
      >
        {HERO_VIDEO_URL ? (
          <video
            src={HERO_VIDEO_URL}
            poster="/assets/cat-hvac.jpg"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover object-center opacity-50"
          />
        ) : (
          <AnimatePresence mode="sync">
            <motion.img
              key={REEL_SCENES[sceneIdx].src}
              src={REEL_SCENES[sceneIdx].src}
              alt={REEL_SCENES[sceneIdx].alt}
              initial={{ opacity: 0 }}
              animate={{ opacity: webglReady ? 0.24 : 0.44 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.6, ease: 'easeInOut' }}
              className={`absolute inset-0 w-full h-full object-cover object-center ${
                sceneIdx % 2 === 0 ? 'sp-kenburns' : 'sp-kenburns-rev'
              }`}
            />
          </AnimatePresence>
        )}
      </motion.div>

      {/* Cinematic Atmospheric Lighting & Readability Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#061116]/94 via-[#0B2029]/72 to-[#061116]/86 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_46%,rgba(53,183,161,0.22)_0%,rgba(20,125,114,0.08)_34%,transparent_64%)] pointer-events-none"
      />
      <BlueprintGrid dark />

      {/* Subtle Layered SVG Gear Train (primary fallback when WebGL is unavailable) */}
      {!webglReady && (
        <motion.div
          style={{ y: gearY, x: gearMouseX }}
          className="hidden md:block absolute -right-28 top-1/2 -translate-y-1/2 w-[560px] lg:w-[760px] h-[520px] pointer-events-none"
        >
          <motion.div style={{ y: gearMouseY }} className="w-full h-full">
            <MechanicalGearTrain opacity={0.22} />
          </motion.div>
        </motion.div>
      )}

      {/* Live Interactive Three.js Exploded Mechanical Assembly */}
      {webglReady && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] pointer-events-none opacity-45 sm:opacity-75 lg:opacity-100"
        >
          <Suspense fallback={null}>
            <IndustrialHeroScene3D
              scrollProgressRef={scrollProgressRef}
              mouseRef={mouseRef}
              onUnavailable={handleWebglUnavailable}
            />
          </Suspense>
        </div>
      )}

      {/* Extra left-side readability scrim on mobile/tablet so headline stays razor-sharp over 3D */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[3] bg-gradient-to-r from-[#061116]/82 via-[#061116]/40 to-transparent lg:from-[#061116]/72 lg:via-[#061116]/24 lg:to-transparent pointer-events-none"
      />

      {/* Active Theory–inspired CAD telemetry corner tag (desktop only) */}
      {webglReady && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.9, ease: EASE_PREMIUM }}
          aria-hidden="true"
          className="hidden xl:flex items-center gap-2.5 absolute top-24 right-8 z-10 rounded-full border border-white/12 bg-[#08161C]/65 backdrop-blur-md px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#A9BCB5] pointer-events-none"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#35B7A1] animate-pulse" />
          <span>Interactive 3D • Exploded Assembly</span>
        </motion.div>
      )}

      {/* Foreground Editorial Content — each layer smoothly glides up & fades independently of 3D gear */}
      <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 w-full pt-12 sm:pt-8">
        <div className="max-w-3xl lg:max-w-4xl">
          <motion.div
            style={{ y: headingY, opacity: headingOpacity }}
            className="will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_PREMIUM }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#35B7A1]/35 bg-[#0C222B]/80 backdrop-blur-md px-4 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.16em] text-[#35B7A1] mb-6"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#D9B77E] animate-pulse" />
              Sphere Parts • AC, Fridge &amp; Washing Machine Spares
            </motion.div>

            {/* Single-glyph staggered character headline — zero duplicate text */}
            <h1 className="font-display text-[clamp(2.15rem,5.2vw,4.45rem)] font-bold tracking-[-0.035em] leading-[1.03] text-white">
              <span className="block">
                <SplitCharLine text="The Right Part." delayBase={0.05} immediate />
              </span>
              <span className="block text-[#35B7A1] mt-1">
                <SplitCharLine text="The Right Fit." delayBase={0.26} immediate />
              </span>
            </h1>
          </motion.div>

          <motion.div
            style={{ y: descY, opacity: descOpacity }}
            className="will-change-transform"
          >
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.56, ease: EASE_PREMIUM }}
              className="mt-4 sm:mt-5 text-[clamp(0.9rem,1.2vw,1.08rem)] text-[#D2DFDA] max-w-xl leading-relaxed"
            >
              One dedicated spare-parts platform built exclusively for <strong className="text-white">Air Conditioners, Refrigerators &amp; Washing Machines</strong> — connecting verified technicians, admin-reviewed suppliers, isolated stock ledgers, and fully traceable fulfilment.
            </motion.p>
          </motion.div>

          <motion.div
            style={{ y: ctaY, opacity: ctaOpacity }}
            className="will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.68, ease: EASE_PREMIUM }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <MagneticButton
                onClick={() => navigate('/register')}
                className="inline-flex items-center gap-2 rounded-full bg-[#147D72] hover:bg-[#35B7A1] hover:text-[#08161C] text-white font-semibold text-sm px-7 py-3.5 transition-colors border border-[#35B7A1]/50 cursor-pointer shadow-lg shadow-[#147D72]/25"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <a
                href="#categories"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#categories')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.06] hover:bg-white/[0.12] text-white font-medium text-sm px-6 py-3.5 transition-colors backdrop-blur-md"
              >
                <Compass className="h-4 w-4 text-[#D9B77E]" />
                Explore Categories
              </a>
              <Link
                to="/supplier-register"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#D9B77E] hover:text-white px-3 py-2 transition-colors"
              >
                <Store className="h-4 w-4" />
                Register as a Supplier
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.85 }}
              className="mt-10 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] font-mono uppercase tracking-[0.09em] text-[#9FB3AA]">
                {INDUSTRY_TAGS.map((tag, idx) => (
                  <span key={tag} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="h-1 w-1 rounded-full bg-[#35B7A1]/70" />}
                    {tag}
                  </span>
                ))}
              </div>

              {!HERO_VIDEO_URL && (
                <div className="hidden sm:flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.14em] text-[#9FB3AA]">
                  <span className="text-[#D9B77E]">0{sceneIdx + 1} / 0{REEL_SCENES.length}</span>
                  <span className="w-px h-3 bg-white/20" />
                  <span>{REEL_SCENES[sceneIdx].label}</span>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#intro"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector('#intro')?.scrollIntoView({ behavior: 'smooth' });
        }}
        style={{ opacity: scrollHintOpacity }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.05 }}
        aria-label="Scroll to About Sphere Parts"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#9FB3AA] hover:text-[#35B7A1] transition-colors"
      >
        <span>Scroll</span>
        <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
          <ArrowDown className="h-3.5 w-3.5 text-[#35B7A1]" />
        </motion.span>
      </motion.a>
    </section>
  );
}
