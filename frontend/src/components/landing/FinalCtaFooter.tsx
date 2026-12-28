import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Store } from 'lucide-react';
import { BrandLogo } from '../layout/BrandLogo';
import { BlueprintGrid } from './IndustrialBackdrop';
import { MagneticButton } from './MotionPrimitives';
import { SplitCharLine } from './SplitCharLine';

const ClosingScene3D = lazy(() => import('./ClosingScene3D'));

interface Particle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  color: string;
  baseAlpha: number;
}

const PALETTE = [
  '53, 183, 161',  // Mint #35B7A1
  '20, 125, 114',  // Emerald #147D72
  '217, 183, 126', // Muted gold #D9B77E
  '190, 206, 212', // Neutral metallic
];

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Clean secondary micro-particle canvas layered behind the instanced 3D spheres
 * for rich density without compromising readability.
 */
function AmbientMicroParticles({ containerRef }: { containerRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let rafId = 0;
    let isVisible = true;
    let destroyed = false;
    const pointer = { x: -9999, y: -9999, active: false };

    const build = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(360, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 180 : width < 1024 ? 320 : 520;
      const list: Particle[] = [];
      for (let i = 1; i <= count; i++) {
        const ox = seeded(i * 3) * width;
        const oy = seeded(i * 5) * height;
        const pick = seeded(i * 7);
        const color = pick < 0.42 ? PALETTE[0] : pick < 0.66 ? PALETTE[1] : pick < 0.84 ? PALETTE[2] : PALETTE[3];
        list.push({
          ox,
          oy,
          x: ox,
          y: oy,
          vx: 0,
          vy: 0,
          size: 0.9 + seeded(i * 11) * 1.45,
          phase: seeded(i * 13) * Math.PI * 2,
          speed: 0.35 + seeded(i * 17) * 0.5,
          color,
          baseAlpha: 0.16 + seeded(i * 19) * 0.34,
        });
      }
      particles = list;
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillStyle = `rgba(${p.color}, ${p.baseAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.ox, p.oy, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (destroyed || !isVisible) {
        rafId = 0;
        return;
      }
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);
      const radius = width < 640 ? 95 : 140;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const tx = p.ox + Math.sin(t * p.speed + p.phase) * 5;
        const ty = p.oy + Math.cos(t * p.speed * 0.85 + p.phase) * 4;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 0.5) {
            const push = (1 - dist / radius) * 1.15;
            p.vx += (dx / dist) * push;
            p.vy += (dy / dist) * push;
          }
        }

        p.vx += (tx - p.x) * 0.05;
        p.vy += (ty - p.y) * 0.05;
        p.vx *= 0.85;
        p.vy *= 0.85;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = `rgba(${p.color}, ${p.baseAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    build();
    if (prefersReduced) {
      drawStatic();
    } else {
      container.addEventListener('pointermove', onMove, { passive: true });
      container.addEventListener('pointerleave', onLeave, { passive: true });
      rafId = window.requestAnimationFrame(tick);
    }

    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (destroyed) return;
        build();
        if (prefersReduced) drawStatic();
      }, 140);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !prefersReduced && rafId === 0) rafId = window.requestAnimationFrame(tick);
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

const CURRENT_YEAR = new Date().getFullYear();

const ASSURANCE_POINTS = [
  'Verified Technicians & Suppliers',
  'Isolated Our Stock & Supplier Stock',
  'Documented Order Evidence',
];

const FOOTER_TRUST_POINTS = [
  'Verified Supplier Network',
  'Structured Parts Requests',
  'Transparent Quotations',
  'Order Traceability',
];

const FOOTER_SPARKS = [
  { left: '8%', top: '24%', delay: '0s' },
  { left: '22%', top: '68%', delay: '1.2s' },
  { left: '41%', top: '18%', delay: '2.4s' },
  { left: '63%', top: '76%', delay: '0.8s' },
  { left: '79%', top: '30%', delay: '1.8s' },
  { left: '91%', top: '62%', delay: '2.9s' },
];

export function FinalCtaFooter() {
  const navigate = useNavigate();
  const ctaRef = useRef<HTMLElement>(null);

  return (
    <>
      <section
        id="contact"
        ref={ctaRef}
        className="relative bg-[#07151B] text-white py-24 sm:py-28 lg:py-32 overflow-hidden border-t border-white/10 select-none"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(20,125,114,0.28)_0%,rgba(8,22,28,0.82)_55%,#07151B_100%)] pointer-events-none"
        />

        {/* Dense multi-layer micro-particles */}
        <AmbientMicroParticles containerRef={ctaRef} />

        {/* Instanced 3D metallic spheres + gyroscopic rings */}
        <Suspense fallback={null}>
          <ClosingScene3D containerRef={ctaRef} />
        </Suspense>

        {/* Subtle Readability Vignette — keeps metallic 3D spheres crisp around text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,21,27,0.52)_0%,rgba(7,21,27,0.14)_52%,rgba(7,21,27,0.42)_100%)] pointer-events-none"
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#35B7A1]/40 bg-[#0D252F]/86 backdrop-blur-md px-4 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#D9B77E] mb-5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#35B7A1]" />
            Verified Parts. Trusted Supply.
          </p>

          <h2 className="font-display text-[clamp(2rem,4.9vw,4.15rem)] font-bold uppercase tracking-[-0.03em] leading-[1.03] text-white">
            <SplitCharLine text="FIND THE RIGHT" delayBase={0.02} immediate />
            <span className="block text-[#35B7A1] mt-1">
              <SplitCharLine text="PART TODAY!" delayBase={0.18} immediate />
            </span>
          </h2>

          <p className="text-sm sm:text-base lg:text-[17px] text-[#DCE6EA] mt-6 leading-relaxed max-w-2xl mx-auto select-text">
            Join PARTSPHERE to source verified <strong className="text-white">Air Conditioner, Refrigerator &amp; Washing Machine</strong> spare parts, manage isolated stock ledgers, and track every order from request to delivery evidence.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#C2D2CC]">
            {ASSURANCE_POINTS.map((pt) => (
              <span key={pt} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#35B7A1]" />
                {pt}
              </span>
            ))}
          </div>

          {/* Primary Actions Only — Sign In intentionally omitted from this final public CTA */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              onClick={() => navigate('/register')}
              className="inline-flex items-center gap-2 rounded-full bg-[#147D72] hover:bg-[#35B7A1] hover:text-[#07151B] text-white font-semibold text-sm px-8 py-3.5 transition-colors border border-[#35B7A1]/50 cursor-pointer shadow-lg shadow-[#147D72]/28"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <Link
              to="/supplier-register"
              className="inline-flex items-center gap-2 rounded-full bg-[#D9B77E] hover:bg-[#e5c997] text-[#07151B] font-bold text-sm px-7 py-3.5 transition-colors shadow-lg shadow-[#07151B]/30"
            >
              <Store className="h-4 w-4" />
              Register as a Supplier
            </Link>
          </div>
        </div>
      </section>

      {/* PREMIUM 4-COLUMN ANIMATED FOOTER */}
      <footer className="relative bg-[#051015] text-[#A9BCB5] border-t border-white/10 pt-14 pb-9 overflow-hidden">
        <BlueprintGrid dark />

        {/* Soft Teal / Gold Radial Ambient Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-[#147D72]/18 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/5 h-64 w-64 rounded-full bg-[#D9B77E]/12 blur-[110px]"
        />

        {/* Lightweight Rotating Gear Silhouette */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="pointer-events-none absolute -right-12 -bottom-12 h-56 w-56 text-[#35B7A1]/[0.06] animate-slow-spin"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="60" cy="60" r="34" />
          <circle cx="60" cy="60" r="14" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * Math.PI * 2) / 12;
            const x1 = 60 + Math.cos(a) * 34;
            const y1 = 60 + Math.sin(a) * 34;
            const x2 = 60 + Math.cos(a) * 50;
            const y2 = 60 + Math.sin(a) * 50;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="6" strokeLinecap="round" />;
          })}
        </svg>

        {/* Small Floating Sparks */}
        {FOOTER_SPARKS.map((sp, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#35B7A1]/45 animate-float-subtle"
            style={{ left: sp.left, top: sp.top, animationDelay: sp.delay }}
          />
        ))}

        <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-8">
            {/* COLUMN 1: BRAND */}
            <div className="lg:col-span-4 space-y-3.5">
              <BrandLogo inverted />
              <p className="text-xs leading-relaxed text-[#A9BCB5] max-w-sm">
                A dedicated B2B spare-parts platform connecting verified technicians and physically checked suppliers for Air Conditioners (AC), Refrigerators (Fridge), and Washing Machines.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#35B7A1]/30 bg-[#147D72]/12 px-3 py-1 text-[10.5px] font-mono text-[#35B7A1]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9B77E]" />
                Verified Parts. Trusted Supply.
              </div>
            </div>

            {/* COLUMN 2: EXPLORE */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
                Explore
              </h3>
              <ul className="space-y-2.5 text-xs font-medium">
                <li><a href="#intro" className="hover:text-[#35B7A1] transition-colors">About</a></li>
                <li><a href="#categories" className="hover:text-[#35B7A1] transition-colors">Categories</a></li>
                <li><a href="#how-it-works" className="hover:text-[#35B7A1] transition-colors">Workflow</a></li>
                <li><a href="#suppliers" className="hover:text-[#35B7A1] transition-colors">Suppliers</a></li>
              </ul>
            </div>

            {/* COLUMN 3: PLATFORM (Valid Existing Routes Only) */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
                Platform
              </h3>
              <ul className="space-y-2.5 text-xs font-medium">
                <li>
                  <Link to="/register" className="text-[#DCE6EA] hover:text-[#35B7A1] transition-colors">
                    Technician Registration
                  </Link>
                </li>
                <li>
                  <Link to="/supplier-register" className="text-[#D9B77E] hover:text-white transition-colors">
                    Supplier Registration
                  </Link>
                </li>
                <li>
                  <Link to="/our-spare-parts" className="hover:text-[#35B7A1] transition-colors">
                    Our Spare Parts
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="text-[#DCE6EA] hover:text-[#35B7A1] transition-colors">
                    Login
                  </Link>
                </li>
              </ul>
            </div>

            {/* COLUMN 4: TRUST */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
                Trust
              </h3>
              <ul className="space-y-2.5 text-xs">
                {FOOTER_TRUST_POINTS.map((pt) => (
                  <li key={pt} className="flex items-center gap-2 text-[#C2D2CC]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#35B7A1] shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* BOTTOM BAR */}
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[11px] text-[#83969D]">
            <span>© {CURRENT_YEAR} PARTSPHERE. All rights reserved.</span>
            <span>Verified Parts. Trusted Supply.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
