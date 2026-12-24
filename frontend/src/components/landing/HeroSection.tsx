import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, Compass, Store } from 'lucide-react';
import { BlueprintGrid, MechanicalGearTrain } from './IndustrialBackdrop';
import { EASE_PREMIUM, MagneticButton } from './MotionPrimitives';
import { SplitCharLine } from './SplitCharLine';

const INDUSTRY_TAGS = [
  'Automotive',
  'AC & Cooling',
  'Refrigeration',
  'Home Appliances',
  'Electrical',
  'Industrial Machinery',
];

/**
 * Drop a real local looping HD video at /public/assets/hero-industrial.mp4 and flip this path on.
 * Until then, a seamless 4-scene Ken Burns crossfading HD industrial reel plays with zero broken requests.
 */
const HERO_VIDEO_URL: string | null = null;

const REEL_SCENES = [
  { src: '/assets/hero-engine.jpg', label: 'Precision Engine Assembly', alt: 'Automotive engine and precision spare parts' },
  { src: '/assets/warehouse-parts.jpg', label: 'Structured Spare-Parts Warehouse', alt: 'Organized multi-industry spare parts inventory' },
  { src: '/assets/cat-machinery.jpg', label: 'Industrial Machinery & Gears', alt: 'Machined industrial gears, bearings, and valves' },
  { src: '/assets/workshop-inspection.jpg', label: 'Verified Part Inspection', alt: 'Technician inspecting verified spare components' },
];

export function HeroSection() {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const [sceneIdx, setSceneIdx] = useState(0);

  useEffect(() => {
    if (HERO_VIDEO_URL) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % REEL_SCENES.length);
    }, 6200);
    return () => window.clearInterval(id);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.16]);
  const fgY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);
  const gearY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smoothX = useSpring(mx, { stiffness: 70, damping: 24 });
  const smoothY = useSpring(my, { stiffness: 70, damping: 24 });
  const gearMouseX = useTransform(smoothX, [-1, 1], [-22, 22]);
  const gearMouseY = useTransform(smoothY, [-1, 1], [-14, 14]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
    my.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[100svh] flex items-center bg-[#08161C] text-white overflow-hidden pt-24 pb-16"
    >
      {/* Full-Cover Looping Industrial Video Slot OR Seamless Multi-Scene Ken Burns HD Reel */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
        aria-hidden="true"
      >
        {HERO_VIDEO_URL ? (
          <video
            src={HERO_VIDEO_URL}
            poster="/assets/hero-engine.jpg"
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
              animate={{ opacity: 0.44 }}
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
        className="absolute inset-0 bg-gradient-to-br from-[#07141A]/92 via-[#0D252F]/70 to-[#07141A]/88 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_40%,rgba(53,183,161,0.14)_0%,transparent_58%)] pointer-events-none"
      />
      <BlueprintGrid dark />

      {/* Layered Moving Mechanical Gear Assembly */}
      <motion.div
        style={{ y: gearY, x: gearMouseX }}
        className="hidden md:block absolute -right-28 top-1/2 -translate-y-1/2 w-[560px] lg:w-[760px] h-[520px] pointer-events-none"
      >
        <motion.div style={{ y: gearMouseY }} className="w-full h-full">
          <MechanicalGearTrain opacity={0.2} />
        </motion.div>
      </motion.div>

      {/* Foreground Editorial Content */}
      <motion.div
        style={{ y: fgY, opacity: contentOpacity }}
        className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 w-full"
      >
        <div className="max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_PREMIUM }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#35B7A1]/35 bg-[#0C222B]/80 backdrop-blur-md px-4 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.16em] text-[#35B7A1] mb-6"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#D9B77E] animate-pulse" />
            Sphere Parts • Verified Parts. Trusted Supply.
          </motion.div>

          {/* Single-glyph staggered character headline — zero duplicate text */}
          <h1 className="font-display text-[clamp(2.85rem,7.8vw,6.8rem)] font-bold tracking-[-0.04em] leading-[0.98] text-white">
            <span className="block">
              <SplitCharLine text="The Right Part." delayBase={0.05} immediate />
            </span>
            <span className="block text-[#35B7A1] mt-1">
              <SplitCharLine text="The Right Fit." delayBase={0.26} immediate />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.56, ease: EASE_PREMIUM }}
            className="mt-6 text-base sm:text-lg text-[#D2DFDA] max-w-2xl leading-relaxed"
          >
            One universal spare-parts platform connecting verified technicians, admin-reviewed suppliers, multi-industry inventory, and fully traceable fulfilment.
          </motion.p>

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
        </div>
      </motion.div>

      <motion.a
        href="#intro"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector('#intro')?.scrollIntoView({ behavior: 'smooth' });
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.05 }}
        aria-label="Scroll to About Sphere Parts"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#9FB3AA] hover:text-[#35B7A1] transition-colors"
      >
        <span>Scroll</span>
        <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
          <ArrowDown className="h-3.5 w-3.5 text-[#35B7A1]" />
        </motion.span>
      </motion.a>
    </section>
  );
}
