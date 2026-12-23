import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, ShieldCheck } from 'lucide-react';
import { EASE_PREMIUM, MagneticButton } from './MotionPrimitives';

const PARTICLES = [
  { left: '12%', top: '24%', size: 4, delay: '0s' },
  { left: '28%', top: '72%', size: 3, delay: '1.2s' },
  { left: '46%', top: '18%', size: 5, delay: '2.1s' },
  { left: '64%', top: '64%', size: 3, delay: '0.6s' },
  { left: '78%', top: '28%', size: 4, delay: '1.7s' },
  { left: '88%', top: '70%', size: 3, delay: '2.8s' },
];

export function HeroSection() {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  const scrollToIntro = () => {
    document.querySelector('#intro')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-[100svh] flex items-center bg-[#0B1E26] text-white overflow-hidden"
    >
      {/* Parallax Engine Background */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
        aria-hidden="true"
      >
        <img
          src="/assets/hero-engine.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-75"
        />
      </motion.div>

      {/* Deep Cinematic Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0B1E26]/95 via-[#102A35]/80 to-[#0B1E26]/45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0B1E26] via-transparent to-[#0B1E26]/45"
      />

      {/* Precision Mechanical Geometric Ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/2 -translate-y-1/2 h-[640px] w-[640px] opacity-20 hidden md:block"
      >
        <svg viewBox="0 0 400 400" className="h-full w-full animate-slow-spin" fill="none">
          <circle cx="200" cy="200" r="185" stroke="#35B7A1" strokeWidth="0.7" strokeDasharray="6 10" />
          <circle cx="200" cy="200" r="145" stroke="#D9B77E" strokeWidth="0.6" strokeDasharray="2 14" />
          <circle cx="200" cy="200" r="102" stroke="#147D72" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Subtle Floating Particles */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#35B7A1] animate-float-subtle"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              boxShadow: '0 0 12px rgba(53, 183, 161, 0.7)',
            }}
          />
        ))}
      </div>

      {/* Content */}
      <motion.div
        style={{ y: textY }}
        className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 pt-28 pb-24 w-full"
      >
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_PREMIUM }}
            className="inline-flex items-center gap-2 rounded-full border border-[#D9B77E]/40 bg-[#D9B77E]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D9B77E] mb-7"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Parts. Trusted Supply.
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: EASE_PREMIUM }}
            className="font-display text-4xl sm:text-6xl lg:text-[68px] font-bold text-white leading-[1.04] tracking-[-0.03em]"
          >
            The Right Part.
            <span className="block text-[#35B7A1] mt-1">The Right Fit.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.18, ease: EASE_PREMIUM }}
            className="mt-6 text-base sm:text-lg text-[#DCE6EA]/85 leading-relaxed max-w-xl"
          >
            Discover a smarter way to source, verify and manage automotive spare parts. PARTSPHERE connects technicians with trusted parts supply through a transparent and reliable process.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.28, ease: EASE_PREMIUM }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <MagneticButton
              onClick={() => navigate('/register')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#147D72] hover:bg-[#35B7A1] hover:text-[#0B1E26] text-white font-semibold text-sm px-6 py-3.5 transition-colors duration-200 border border-[#35B7A1]/40 shadow-[0_12px_32px_-8px_rgba(20,125,114,0.55)] cursor-pointer"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <button
              type="button"
              onClick={scrollToIntro}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/[0.04] hover:bg-white/[0.1] backdrop-blur-sm text-white font-medium text-sm px-6 py-3.5 transition-colors cursor-pointer"
            >
              Explore PARTSPHERE
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll Indicator */}
      <button
        type="button"
        onClick={scrollToIntro}
        aria-label="Scroll to introduction"
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#CBD8D2]/75 hover:text-[#35B7A1] transition-colors cursor-pointer"
      >
        <span>Scroll</span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>
    </section>
  );
}
