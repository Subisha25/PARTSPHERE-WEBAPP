import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Store } from 'lucide-react';
import { BrandLogo } from '../layout/BrandLogo';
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
  shape: 0 | 1 | 2;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

const PALETTE = [
  '53, 183, 161',  // Mint #35B7A1
  '20, 125, 114',  // Emerald #147D72
  '217, 183, 126', // Champagne #D9B77E
  '203, 216, 210', // Soft mist #CBD8D2
];

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Lusion-inspired interactive particle physics canvas with directional pointer force,
 * wake ripples, damped spring return, IntersectionObserver pause, and reduced-motion fallback.
 */
function InteractiveParticleField({ containerRef }: { containerRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    const ripples: Ripple[] = [];
    let rafId = 0;
    let isVisible = true;
    let destroyed = false;

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      active: false,
      lastRippleTime: 0,
    };

    const buildParticles = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(380, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 480 : width < 1024 ? 980 : 1800;
      const spacing = Math.sqrt((width * height) / targetCount);
      const cols = Math.max(12, Math.floor(width / spacing));
      const rows = Math.max(8, Math.floor(height / spacing));
      const cellW = width / cols;
      const cellH = height / rows;

      const list: Particle[] = [];
      let seed = 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          seed += 1;
          const ox = (c + 0.5) * cellW + (seeded(seed * 3) - 0.5) * cellW * 0.78;
          const oy = (r + 0.5) * cellH + (seeded(seed * 5) - 0.5) * cellH * 0.78;

          const nx = (ox - width * 0.5) / (width * 0.42);
          const ny = (oy - height * 0.5) / (height * 0.36);
          const centerDist = Math.sqrt(nx * nx + ny * ny);
          if (centerDist < 0.5 && seeded(seed * 13) < 0.32) continue;

          const pick = seeded(seed * 7);
          const color =
            pick < 0.48 ? PALETTE[0] : pick < 0.74 ? PALETTE[1] : pick < 0.9 ? PALETTE[2] : PALETTE[3];
          const shapeRoll = seeded(seed * 17);
          const shape: 0 | 1 | 2 = shapeRoll < 0.54 ? 0 : shapeRoll < 0.8 ? 1 : 2;
          const edgeBoost = Math.min(1, centerDist * 0.85);

          list.push({
            ox,
            oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            size: 1.1 + seeded(seed * 11) * 1.95,
            phase: seeded(seed * 19) * Math.PI * 2,
            speed: 0.45 + seeded(seed * 23) * 0.65,
            color,
            baseAlpha: 0.16 + edgeBoost * 0.38 + seeded(seed * 29) * 0.14,
            shape,
          });
        }
      }
      particles = list;
    };

    const drawStaticFrame = () => {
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
      if (destroyed) return;
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 5.4;
        rp.strength *= 0.962;
        if (rp.radius > rp.maxRadius || rp.strength < 0.02) ripples.splice(i, 1);
      }

      pointer.vx *= 0.86;
      pointer.vy *= 0.86;
      const pSpeed = Math.hypot(pointer.vx, pointer.vy);
      const influenceRadius = width < 640 ? 115 : 170;
      const influenceRadiusSq = influenceRadius * influenceRadius;
      const springK = 0.055;
      const damping = 0.84;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const waveX = Math.sin(t * p.speed + p.phase + p.oy * 0.008) * 6.5;
        const waveY = Math.cos(t * (p.speed * 0.85) + p.phase + p.ox * 0.006) * 5.2;
        const targetX = p.ox + waveX;
        const targetY = p.oy + waveY;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < influenceRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / influenceRadius;
            const eased = falloff * falloff;
            const push = (1.2 + Math.min(pSpeed * 0.14, 4.4)) * eased;
            p.vx += (dx / dist) * push + pointer.vx * 0.08 * eased;
            p.vy += (dy / dist) * push + pointer.vy * 0.08 * eased;
          }
        }

        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const rdx = p.x - rp.x;
          const rdy = p.y - rp.y;
          const rDist = Math.hypot(rdx, rdy);
          const delta = Math.abs(rDist - rp.radius);
          if (delta < 36 && rDist > 0.5) {
            const w = (1 - delta / 36) * rp.strength;
            p.vx += (rdx / rDist) * w * 1.5;
            p.vy += (rdy / rDist) * w * 1.5;
          }
        }

        p.vx += (targetX - p.x) * springK;
        p.vy += (targetY - p.y) * springK;
        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx;
        p.y += p.vy;

        const disp = Math.hypot(p.x - targetX, p.y - targetY);
        const energy = Math.min(1, disp / 38);
        const alpha = Math.min(0.95, p.baseAlpha + energy * 0.48);
        const drawSize = p.size + energy * 1.35;

        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(3)})`;
        if (p.shape === 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, drawSize, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 1) {
          const half = drawSize * 0.9;
          ctx.fillRect(p.x - half, p.y - half, half * 2, half * 2);
        } else {
          const d = drawSize * 1.15;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - d);
          ctx.lineTo(p.x + d, p.y);
          ctx.lineTo(p.x, p.y + d);
          ctx.lineTo(p.x - d, p.y);
          ctx.closePath();
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced || destroyed || rafId !== 0 || !isVisible) return;
      rafId = window.requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (!pointer.active) {
        pointer.prevX = x;
        pointer.prevY = y;
      }
      pointer.vx = Math.max(-42, Math.min(42, x - pointer.prevX));
      pointer.vy = Math.max(-42, Math.min(42, y - pointer.prevY));
      pointer.x = x;
      pointer.y = y;
      pointer.prevX = x;
      pointer.prevY = y;
      pointer.active = true;

      const speed = Math.hypot(pointer.vx, pointer.vy);
      const now = performance.now();
      if (speed > 10 && now - pointer.lastRippleTime > 150 && ripples.length < 5) {
        pointer.lastRippleTime = now;
        ripples.push({
          x,
          y,
          radius: 12,
          maxRadius: Math.min(width, 460) * 0.72,
          strength: Math.min(1.1, 0.35 + speed * 0.025),
        });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (ripples.length < 6) {
        ripples.push({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          radius: 10,
          maxRadius: Math.min(width, 520) * 0.85,
          strength: 1.35,
        });
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (destroyed) return;
        buildParticles();
        if (prefersReduced) drawStaticFrame();
      }, 120);
    };

    buildParticles();
    if (prefersReduced) {
      drawStaticFrame();
    } else {
      container.addEventListener('pointermove', onPointerMove, { passive: true });
      container.addEventListener('pointerdown', onPointerDown, { passive: true });
      container.addEventListener('pointerleave', onPointerLeave, { passive: true });
      startLoop();
    }

    window.addEventListener('resize', onResize, { passive: true });
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    return () => {
      destroyed = true;
      stopLoop();
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerleave', onPointerLeave);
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
  'Separate Our Stock & Supplier Stock',
  'Documented Order Evidence',
];

export function FinalCtaFooter() {
  const navigate = useNavigate();
  const ctaRef = useRef<HTMLElement>(null);

  return (
    <>
      <section
        id="contact"
        ref={ctaRef}
        className="relative bg-[#07151B] text-white py-20 sm:py-24 lg:py-28 overflow-hidden border-t border-white/10 select-none"
      >
        {/* Subtle Real Industrial Texture Under Particles */}
        <img
          src="/assets/warehouse-parts.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-[0.11] sp-drift-slow pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(20,125,114,0.28)_0%,rgba(8,22,28,0.8)_52%,#07151B_100%)] pointer-events-none"
        />

        {/* Subtle 3D Industrial Gyroscopic Core */}
        <Suspense fallback={null}>
          <ClosingScene3D containerRef={ctaRef} />
        </Suspense>

        {/* Lusion-inspired interactive particle wave canvas */}
        <InteractiveParticleField containerRef={ctaRef} />

        {/* Subtle editorial corner tags */}
        <div aria-hidden="true" className="hidden md:flex absolute top-6 left-8 right-8 justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#7D9299] pointer-events-none z-10">
          <span>SPHERE PARTS // B2B SUPPLY</span>
          <span>3D GYROSCOPIC CORE • PARTICLE FIELD</span>
        </div>

        {/* Always-Visible Foreground Content (never trapped at opacity: 0!) */}
        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#35B7A1]/40 bg-[#0D252F]/85 backdrop-blur-md px-4 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#D9B77E] mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-[#35B7A1]" />
            Verified Parts. Trusted Supply.
          </p>

          <h2 className="font-display text-[clamp(2.4rem,6.6vw,5.4rem)] font-bold uppercase tracking-[-0.035em] leading-[0.99] text-white">
            <SplitCharLine text="FIND THE RIGHT" delayBase={0.02} immediate />
            <span className="block text-[#35B7A1] mt-1">
              <SplitCharLine text="PART TODAY!" delayBase={0.18} immediate />
            </span>
          </h2>

          <p className="text-sm sm:text-base lg:text-[17px] text-[#D6E2DD] mt-6 leading-relaxed max-w-2xl mx-auto select-text">
            Join Sphere Parts to source verified <strong className="text-white">Air Conditioner, Refrigerator &amp; Washing Machine</strong> spare parts, manage separate stock ledgers, and track every order from request to delivery evidence.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#A9BCB5]">
            {ASSURANCE_POINTS.map((pt) => (
              <span key={pt} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#35B7A1]" />
                {pt}
              </span>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <MagneticButton
              onClick={() => navigate('/register')}
              className="inline-flex items-center gap-2 rounded-full bg-[#147D72] hover:bg-[#35B7A1] hover:text-[#07151B] text-white font-semibold text-sm px-7 py-3.5 transition-colors border border-[#35B7A1]/50 cursor-pointer shadow-lg shadow-[#147D72]/25"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <Link
              to="/supplier-register"
              className="inline-flex items-center gap-2 rounded-full bg-[#D9B77E] hover:bg-[#e5c997] text-[#07151B] font-bold text-sm px-6 py-3.5 transition-colors shadow-lg shadow-[#07151B]/30"
            >
              <Store className="h-4 w-4" />
              Register as a Supplier
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0B1E26]/75 backdrop-blur-md hover:bg-white/12 text-white font-medium text-sm px-6 py-3.5 transition-colors"
            >
              Sign In
            </Link>
          </div>

          <p className="mt-7 text-[10px] font-mono uppercase tracking-[0.18em] text-[#7D9299]">
            Move cursor or click anywhere to ripple the particle field
          </p>
        </div>
      </section>

      <footer className="bg-[#061116] text-[#9FB3AA] border-t border-white/10 py-10">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-sm space-y-2.5">
            <BrandLogo inverted />
            <p className="text-xs leading-relaxed text-[#9FB3AA]">
              A dedicated B2B spare-parts sourcing platform connecting verified technicians with admin-managed suppliers for Air Conditioners (AC), Refrigerators (Fridge), and Washing Machines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
            <a href="#intro" className="hover:text-[#35B7A1] transition-colors">About</a>
            <a href="#categories" className="hover:text-[#35B7A1] transition-colors">Categories</a>
            <a href="#how-it-works" className="hover:text-[#35B7A1] transition-colors">Workflow</a>
            <a href="#suppliers" className="hover:text-[#35B7A1] transition-colors">Suppliers</a>
            <a href="#order-journey" className="hover:text-[#35B7A1] transition-colors">Journey</a>
            <a href="#trust" className="hover:text-[#35B7A1] transition-colors">Trust</a>
            <Link to="/register" className="text-[#DCE6EA] hover:text-[#35B7A1] transition-colors">Technician Registration</Link>
            <Link to="/supplier-register" className="text-[#D9B77E] hover:text-white transition-colors">Register as a Supplier</Link>
            <Link to="/login" className="text-[#DCE6EA] hover:text-[#35B7A1] transition-colors">Sign In</Link>
          </div>
        </div>

        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-[#7D9299]">
          <span>© {CURRENT_YEAR} SPHERE PARTS (PARTSPHERE). All rights reserved.</span>
          <span>Verified Parts. Trusted Supply.</span>
        </div>
      </footer>
    </>
  );
}
