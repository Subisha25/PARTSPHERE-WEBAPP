import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  FolderTree,
  Layers,
  PackageSearch,
  SearchCheck,
  Send,
} from 'lucide-react';
import { SectionEyebrow } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

const FLOW = [
  { icon: Layers, step: '01', title: 'Appliance Selection', desc: 'Choose Air Conditioner (AC), Refrigerator (Fridge), or Washing Machine.' },
  { icon: FolderTree, step: '02', title: 'Subcategory Selection', desc: 'Pick Split/Window AC, Single/Double Door Fridge, or Front/Top-Load Washer.' },
  { icon: PackageSearch, step: '03', title: 'Part Identification', desc: 'Select an in-stock compressor, PCB, motor, coil, or manually enter a custom part.' },
  { icon: Send, step: '04', title: 'Requirement Submission', desc: 'Add multiple items per request with model details, quantity, budget, and photos.' },
  { icon: SearchCheck, step: '05', title: 'Supplier Sourcing', desc: 'Super Admin checks Our Stock and verified Supplier Stock, prepares inspection & quote.' },
  { icon: ClipboardCheck, step: '06', title: 'Order Confirmation', desc: 'Accepted quotation converts into a confirmed order with stock updated accurately.' },
];

/** Braided golden rope connector matching the 3D robot's exact rope texture & height */
function RopeLink({
  ropeRef,
}: {
  ropeRef?: (el: SVGPathElement | null) => void;
}) {
  return (
    <div
      className="relative flex w-9 shrink-0 items-center justify-center self-end mb-[233px] z-20"
      aria-hidden="true"
    >
      <svg width="42" height="18" viewBox="0 0 42 18" className="overflow-visible">
        <path d="M-3 7 Q21 12 45 7" fill="none" stroke="#5C421C" strokeWidth="7" strokeLinecap="round" />
        <path d="M-3 7 Q21 12 45 7" fill="none" stroke="#A88248" strokeWidth="4.6" strokeLinecap="round" />
        <path
          ref={ropeRef}
          d="M-3 7 Q21 12 45 7"
          fill="none"
          stroke="#DFBE84"
          strokeWidth="2.6"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** Single Card on Scroll-Driven Spinning Trolley Wheels */
function WheeledCard({
  item,
  isLead = false,
  wheelRefs,
  cardRef,
}: {
  item: (typeof FLOW)[number];
  isLead?: boolean;
  wheelRefs: React.MutableRefObject<Array<HTMLDivElement | null>>;
  cardRef: (el: HTMLDivElement | null) => void;
}) {
  const Icon = item.icon;
  return (
    <div className="relative flex w-[224px] sm:w-[238px] shrink-0 flex-col">
      {/* Main Card Body — exact 246px height + 28px wheels = 274px total */}
      <div
        ref={cardRef}
        className={`relative h-[246px] rounded-2xl border backdrop-blur-md p-5 flex flex-col justify-between shadow-[0_20px_40px_-18px_rgba(0,0,0,0.68)] will-change-transform ${
          isLead
            ? 'border-[#D9B77E]/65 bg-[#0B1E26]/92'
            : 'border-[#35B7A1]/35 bg-[#0B1E26]/88 hover:border-[#D9B77E]/75'
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-4 mt-2">
            <div className="h-10 w-10 rounded-xl bg-[#147D72]/25 border border-[#35B7A1]/40 text-[#35B7A1] flex items-center justify-center">
              <Icon className="h-5 w-5" />
            </div>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#D9B77E]/15 border border-[#D9B77E]/35 text-[#D9B77E]">
              {item.step}
            </span>
          </div>
          <h3 className="font-display text-[15px] font-bold text-white leading-snug">{item.title}</h3>
          <p className="text-xs text-[#9FB3AA] leading-relaxed mt-2">{item.desc}</p>
        </div>

        {/* Top Left Brass Hitch Ring (exact 24px from top to match robot rope!) */}
        <span
          className="absolute -left-2 top-[22px] z-30 h-4 w-4 rounded-full bg-gradient-to-br from-[#F1D59B] to-[#9E7632] border-2 border-[#08181F] shadow-md"
          aria-hidden="true"
        />
        {/* Top Right Brass Hitch Ring */}
        <span
          className="absolute -right-2 top-[22px] z-30 h-4 w-4 rounded-full bg-gradient-to-br from-[#F1D59B] to-[#9E7632] border-2 border-[#08181F] shadow-md"
          aria-hidden="true"
        />

        <div className="h-[2px] w-full bg-gradient-to-r from-[#35B7A1]/60 via-[#D9B77E]/40 to-transparent rounded-full" />
      </div>

      {/* Mini Wheeled Trolley Base (wheels spin strictly on scroll!) */}
      <div className="relative mx-4 -mt-1 flex items-center justify-between px-4 pt-1" aria-hidden="true">
        <div className="absolute left-3 right-3 top-0 h-2 rounded-b-md bg-[#183B4A] border-x border-b border-[#35B7A1]/35" />
        {[0, 1].map((w) => (
          <div
            key={w}
            ref={(el) => {
              wheelRefs.current.push(el);
            }}
            className="relative z-10 mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#08181F] border-2 border-[#35B7A1] shadow will-change-transform"
          >
            <span className="h-2 w-2 rounded-full bg-[#D9B77E]" />
            <span className="absolute h-4 w-[1.5px] bg-[#35B7A1]/70" />
            <span className="absolute w-4 h-[1.5px] bg-[#35B7A1]/40" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Scroll-scrubbed Part Sourcing Experience:
 * - Pinned stage on desktop: scrolling DOWN walks the 3D Robotic Technician FORWARD pulling all 6 cards;
 *   scrolling UP walks him BACKWARD in reverse!
 * - Zero auto-loop when stopped: robot gait, lean, rope tension, and trolley wheels are 100% bound to scroll progress.
 */
export function SourcingExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackWrapRef = useRef<HTMLDivElement>(null);
  const trainRef = useRef<HTMLDivElement>(null);
  const robotWrapRef = useRef<HTMLDivElement>(null);
  const robotFrameRefs = useRef<Array<HTMLImageElement | null>>([]);
  const shadowRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const wheelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const ropeRefs = useRef<Array<SVGPathElement | null>>([]);

  // Clear collector refs before render
  wheelRefs.current = [];

  const [direction, setDirection] = useState<'idle' | 'forward' | 'backward'>('idle');
  const [pct, setPct] = useState(0);
  const lastProgressRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const trackWrap = trackWrapRef.current;
    const train = trainRef.current;
    const robotWrap = robotWrapRef.current;
    if (!section || !trackWrap || !train || !robotWrap) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        // Compute exact corner-to-corner travel:
        // Start (p = 0): Robot stands at the RIGHT side corner facing LEFT, gripping Card 01.
        // End   (p = 1): Robot walks all the way across to/past the LEFT corner, pulling Cards 01 -> 06 into view!
        const getTravel = () => {
          const viewW = trackWrap.clientWidth;
          const trainW = train.scrollWidth;
          const startX = viewW - 280;
          const endX = viewW - trainW - 40;
          return { startX, endX };
        };

        const { startX } = getTravel();
        gsap.set(train, { x: startX });
        if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: 'right center' });

        // Ensure Frame 0 is shown crisply on mount
        robotFrameRefs.current.forEach((img, i) => {
          if (!img) return;
          img.style.opacity = i === 0 ? '1' : '0';
          img.style.zIndex = i === 0 ? '2' : '0';
        });

        let lastFrameIdx = 0;
        let smoothLean = 0;

        // Ground each sprite's planted sneaker sole to the exact same floor pixel (zero floating hop!)
        const frameGroundOffsetY = [6, 0, 2, 1];

        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=1600',
          pin: true,
          scrub: 0.25,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress; // 0 (right corner) -> 1 (left corner)
            const prev = lastProgressRef.current;
            const delta = p - prev;
            lastProgressRef.current = p;

            const { startX: sX, endX: eX } = getTravel();
            // Move whole train RIGHT -> LEFT smoothly as scroll increases, LEFT -> RIGHT when scrolling back!
            const currentX = sX + (eX - sX) * p;
            const distancePx = Math.abs(currentX - sX);
            gsap.set(train, { x: currentX });

            // Brisk, energetic human walking cadence (~135px per full 2-step cycle)
            const strideLenPx = 135;
            const phase = (distancePx / strideLenPx) * 4;
            const frameIdx = ((Math.floor(phase) % 4) + 4) % 4;

            // Razor-sharp frame swap (zero blurry double-leg ghosting!)
            if (frameIdx !== lastFrameIdx) {
              robotFrameRefs.current.forEach((img, i) => {
                if (!img) return;
                img.style.opacity = i === frameIdx ? '1' : '0';
                img.style.zIndex = i === frameIdx ? '2' : '0';
              });
              lastFrameIdx = frameIdx;
            }

            // Grounded natural human posture: subtle forward lean when pulling LEFT, slight recovery when reversing
            const targetLean = delta > 0.00015 ? -1.4 : delta < -0.00015 ? 1.4 : 0;
            smoothLean += (targetLean - smoothLean) * 0.2;
            const headSettle = frameGroundOffsetY[frameIdx] * 0.35; // gentle natural human rise/fall
            gsap.set(robotWrap, {
              y: headSettle,
              rotate: smoothLean,
              transformOrigin: '48% 96%',
            });

            // Floor contact shadow tracks planted vs passing foot cleanly
            if (shadowRef.current) {
              const isPassing = frameIdx === 1 || frameIdx === 3;
              gsap.set(shadowRef.current, {
                scaleX: isPassing ? 0.88 : 1.0,
                opacity: isPassing ? 0.42 : 0.56,
              });
            }

            // Smooth, heavy rolling glide on cards (no jerky bounce)
            cardRefs.current.forEach((card, i) => {
              if (!card) return;
              const jolt = Math.sin(phase * Math.PI * 0.5 + i * 0.65) * 0.65;
              gsap.set(card, { y: jolt });
            });

            // Distance-locked trolley wheel rotation (counter-clockwise moving LEFT, clockwise moving RIGHT)
            const wheelDeg = -(distancePx / 95) * 360;
            wheelRefs.current.forEach((w) => {
              if (w) gsap.set(w, { rotate: wheelDeg });
            });

            // Braided rope dashes glide locked to actual distance travelled
            const dashOffset = distancePx * 0.2;
            ropeRefs.current.forEach((r) => {
              if (r) r.setAttribute('stroke-dashoffset', `${dashOffset}`);
            });

            // Progress hairline
            if (progressBarRef.current) {
              gsap.set(progressBarRef.current, { scaleX: p });
            }

            setPct(Math.round(p * 100));

            if (Math.abs(delta) > 0.0002) {
              setDirection(delta > 0 ? 'forward' : 'backward');
              if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
              idleTimerRef.current = window.setTimeout(() => setDirection('idle'), 240);
            }
          },
        });
      });

      return () => mm.revert();
    }, section);

    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="sourcing"
      ref={sectionRef}
      className="relative scroll-mt-24 bg-[#132b35] text-white pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-28 lg:pb-16 lg:min-h-screen flex flex-col justify-center overflow-hidden border-t border-white/10"
    >
      {/* Top Scroll Progress Bar inside pinned stage */}
      <div className="hidden lg:block absolute top-0 left-0 right-0 h-[3px] bg-white/10 z-30" aria-hidden="true">
        <div
          ref={progressBarRef}
          className="h-full w-full bg-gradient-to-r from-[#D9B77E] via-[#35B7A1] to-[#147D72]"
        />
      </div>

      {/* Subtle Ambient Teal Glow Kept Far Away From Robot Silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-0 h-80 w-80 rounded-full bg-[#35B7A1]/10 blur-[120px]"
      />

      <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Header + Live Scroll-Walk Telemetry Pill */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-7 lg:mb-8">
          <div className="max-w-2xl">
            <SectionEyebrow dark>Part Sourcing Experience</SectionEyebrow>
            <h2 className="font-display text-[clamp(1.7rem,3.1vw,2.5rem)] font-bold text-white leading-[1.1] tracking-[-0.025em] mt-3.5">
              From Part Need to Confirmed Order.
              <span className="block text-[#35B7A1] mt-1">Scroll to Walk the Flow.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#CBD8D2] mt-3 leading-relaxed">
              Scroll down — our robotic technician walks from the <strong className="text-white">right corner to the left corner</strong> pulling every AC, Fridge &amp; Washing Machine request card. Scroll back up to reverse!
            </p>
          </div>

          {/* Live Scroll Direction Telemetry Pill */}
          <div className="hidden lg:inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#0B1E26]/90 backdrop-blur-md px-4 py-2.5 shadow-lg">
            <span className="flex items-center gap-2 font-mono text-[11px] font-bold">
              {direction === 'forward' ? (
                <>
                  <ArrowLeft className="h-3.5 w-3.5 text-[#35B7A1]" />
                  <span className="text-[#35B7A1]">PULLING LEFT</span>
                  <span className="h-2 w-2 rounded-full bg-[#35B7A1] animate-pulse" />
                </>
              ) : direction === 'backward' ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-[#D9B77E] animate-pulse" />
                  <span className="text-[#D9B77E]">WALKING BACK</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#D9B77E]" />
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-[#9FB3AA]" />
                  <span className="text-[#DCE6EA]">SCROLL TO WALK</span>
                </>
              )}
            </span>
            <span className="h-3.5 w-px bg-white/15" />
            <span className="font-mono text-xs font-extrabold text-[#D9B77E] tabular-nums w-10 text-right">
              {pct}%
            </span>
          </div>
        </div>
      </div>

      {/* FULL-BLEED SCROLL-DRIVEN ROPE TRAIN STAGE */}
      <div
        ref={trackWrapRef}
        className="relative z-10 mt-2 pt-4 pb-8 overflow-x-auto lg:overflow-hidden w-full"
      >
        {/* Subtle Edge Fade Masks on Desktop */}
        <div aria-hidden="true" className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#132b35] to-transparent z-20" />
        <div aria-hidden="true" className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#132b35] to-transparent z-20" />

        {/* Floor Guide Track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 bottom-8 h-[3px] bg-gradient-to-r from-transparent via-[#35B7A1]/50 to-transparent"
        />

        {/* Scroll-Driven Train Container: Robot leads on the LEFT edge, pulling Cards 01 -> 06 from RIGHT corner to LEFT corner! */}
        <div ref={trainRef} className="flex items-end px-5 sm:px-8 w-max will-change-transform">
          {/* Real 3D Robotic Technician (mirrored to face LEFT ←) — 4-Frame Scroll-Driven Walk Cycle! */}
          <div
            ref={robotWrapRef}
            className="relative shrink-0 -mr-[6px] -mb-[9px] select-none flex items-end z-10 will-change-transform"
            style={{ height: 367, width: 217 }}
            aria-hidden="true"
          >
            {/* Dynamic Ground Contact Shadow right beneath sneaker soles */}
            <div
              ref={shadowRef}
              className="pointer-events-none absolute left-[37px] bottom-[3px] z-20 h-2.5 w-[138px] rounded-full bg-black/60 blur-[5px]"
            />

            {[0, 1, 2, 3].map((frameIdx) => {
              // Align every frame's planted sneaker sole to the exact same floor pixel!
              const soleDropPx = [6, 0, 2, 1][frameIdx];
              return (
                <img
                  key={frameIdx}
                  ref={(el) => {
                    robotFrameRefs.current[frameIdx] = el;
                  }}
                  src={`/assets/robot-walk-${frameIdx}.jpg`}
                  alt={frameIdx === 0 ? 'Robotic technician walking right to left and pulling spare-parts cards with braided rope' : ''}
                  draggable={false}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    height: 367,
                    width: 217,
                    objectFit: 'contain',
                    transform: `translateY(${soleDropPx}px) scaleX(-1)`,
                    opacity: frameIdx === 0 ? 1 : 0,
                    zIndex: frameIdx === 0 ? 2 : 0,
                  }}
                  className="pointer-events-none block"
                />
              );
            })}
          </div>

          {/* Trailing Cards 01 -> 06 (normal readable text, pulled smoothly behind the robot!) */}
          {FLOW.map((item, idx) => (
            <div key={item.step} className="relative z-20 flex items-end">
              <WheeledCard
                item={item}
                isLead={idx === 0}
                wheelRefs={wheelRefs}
                cardRef={(el) => {
                  cardRefs.current[idx] = el;
                }}
              />
              {idx < FLOW.length - 1 && (
                <RopeLink
                  ropeRef={(el) => {
                    ropeRefs.current[idx] = el;
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Hint */}
      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 w-full mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9FB3AA]">
        <span>Scroll down ↓ to pull right → left • Scroll up ↑ to walk back • Stops instantly when you stop scrolling.</span>
        <span className="font-mono text-[11px] text-[#35B7A1]">01 → 06 • RIGHT-TO-LEFT SCROLL TRAIN</span>
      </div>
    </section>
  );
}
