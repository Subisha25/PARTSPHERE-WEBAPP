import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { WireframeBearing } from './IndustrialBackdrop';
import { SectionEyebrow } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

const HIGHLIGHTS = [
  {
    tag: 'Universal Structure',
    title: 'Multi-Industry Category Hierarchy',
    text: 'Sphere Parts covers Automotive, AC & Cooling, Refrigerators, Washing Machines, Electrical Components, and Industrial Machinery in one expandable database-driven Category → Subcategory → Part hierarchy.',
  },
  {
    tag: 'Verified Network',
    title: 'Admin-Reviewed Technicians & Suppliers',
    text: 'Technicians verify documents, live camera selfie, and activate via secure email link. Suppliers register publicly in 3 simple fields and are approved by Super Admin with no supplier login access.',
  },
  {
    tag: 'Stock Integrity',
    title: 'Separate Ownership & Automatic Status Rules',
    text: 'Our Stock and Supplier Stock are never mixed. Confirmed orders reduce only the owning ledger, zero-stock parts auto-deactivate, and restocking reactivates parts unless manually disabled.',
  },
  {
    tag: 'Order Traceability',
    title: 'Complete Evidence Inside Every Order',
    text: 'Technician info, supplier linkage, part images, unified PDF invoices, packing photos/videos, courier tracking, delivery/unboxing evidence, and timeline stay tied to the exact order record.',
  },
];

/**
 * PCS Feedback-style pinned fixed-counter + scroll-driven right content section.
 * Displays real count (6 supported core industries) — zero fake reviews or invented stats.
 */
export function PlatformReliabilitySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const numEl = numberRef.current;
    const divider = dividerRef.current;
    if (!section || !numEl || !divider) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1025px) and (prefers-reduced-motion: no-preference)', () => {
        const slides = slideRefs.current.filter(Boolean) as HTMLDivElement[];
        if (slides.length < 2) return undefined;

        gsap.set(divider, { scaleY: 0, transformOrigin: 'top center' });
        slides.forEach((s, i) => {
          gsap.set(s, { yPercent: i === 0 ? 0 : 40, opacity: i === 0 ? 1 : 0 });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=1700',
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const countProgress = Math.min(1, p / 0.25);
              numEl.textContent = `${Math.round(countProgress * 6)}`;
              const idx = Math.min(
                slides.length - 1,
                Math.floor(Math.max(0, (p - 0.1) / 0.85) * slides.length),
              );
              setActiveIndex(idx);
            },
          },
        });
        stRef.current = tl.scrollTrigger ?? null;

        tl.to(divider, { scaleY: 1, duration: 0.4 }, 0);
        slides.forEach((_, i) => {
          if (i === slides.length - 1) return;
          const start = 0.28 + i * 0.55;
          tl.to(slides[i], { yPercent: -35, opacity: 0, duration: 0.45, ease: 'power2.inOut' }, start);
          tl.to(slides[i + 1], { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power2.inOut' }, start + 0.08);
        });

        return () => {
          tl.kill();
          stRef.current = null;
        };
      });

      return () => mm.revert();
    }, section);

    return () => ctx.revert();
  }, []);

  const jumpTo = useCallback((idx: number) => {
    setActiveIndex(idx);
    const st = stRef.current;
    if (st) {
      const targetProgress = 0.14 + (idx / HIGHLIGHTS.length) * 0.82;
      window.scrollTo({
        top: st.start + (st.end - st.start) * targetProgress,
        behavior: 'smooth',
      });
    }
  }, []);

  const current = HIGHLIGHTS[activeIndex];

  return (
    <section
      id="trust"
      ref={sectionRef}
      className="relative bg-white text-[#243447] py-16 sm:py-20 lg:py-0 lg:min-h-screen flex items-center overflow-hidden border-t border-[#E2EAE6]"
    >
      <WireframeBearing className="hidden lg:block absolute -right-24 -bottom-24 w-[420px] h-[420px]" />
      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 w-full">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Fixed Left Counter Anchor */}
          <div className="lg:col-span-5 flex flex-col items-start space-y-4">
            <SectionEyebrow>Platform Reliability</SectionEyebrow>
            <div className="flex items-baseline gap-3">
              <span
                ref={numberRef}
                className="font-display text-7xl sm:text-8xl lg:text-[128px] font-bold leading-none text-[#102A35] tracking-tight tabular-nums"
              >
                6
              </span>
              <span className="font-display text-xl sm:text-2xl font-bold text-[#147D72]">
                Core Industries
              </span>
            </div>
            <p className="text-sm text-[#5A6B7C] max-w-sm leading-relaxed">
              Verified workflows powering automotive, AC &amp; cooling, refrigeration, washing machines, electrical, and industrial machinery supply.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#102A35] bg-[#E8F4F2] border border-[#147D72]/25 px-3 py-1.5 rounded-full">
              <ShieldCheck className="h-4 w-4 text-[#147D72]" />
              Zero fake metrics • Built on real workflows
            </div>
          </div>

          {/* Vertical Divider Line */}
          <div className="hidden lg:flex lg:col-span-1 justify-center h-72">
            <div ref={dividerRef} className="w-[2px] h-full bg-gradient-to-b from-[#147D72] via-[#35B7A1] to-[#D9B77E] rounded-full" />
          </div>

          {/* Right Scroll-Driven Content Area */}
          <div className="lg:col-span-6 space-y-6">
            {/* Desktop animated stack */}
            <div className="hidden lg:block relative min-h-[240px]">
              {HIGHLIGHTS.map((item, i) => (
                <div
                  key={item.title}
                  ref={(el) => {
                    slideRefs.current[i] = el;
                  }}
                  className="absolute inset-0 flex flex-col justify-center space-y-3"
                >
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#147D72] font-semibold">
                    0{i + 1} • {item.tag}
                  </span>
                  <h3 className="font-display text-3xl font-bold text-[#102A35] leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-base text-[#5A6B7C] leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Mobile/Tablet direct view */}
            <div className="lg:hidden rounded-2xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-6 space-y-2.5">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#147D72] font-semibold">
                0{activeIndex + 1} • {current.tag}
              </span>
              <h3 className="font-display text-2xl font-bold text-[#102A35]">
                {current.title}
              </h3>
              <p className="text-sm text-[#5A6B7C] leading-relaxed">{current.text}</p>
            </div>

            {/* Manual Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E2EAE6]">
              <div className="flex items-center gap-2">
                {HIGHLIGHTS.map((h, i) => (
                  <button
                    key={h.title}
                    type="button"
                    aria-label={`View highlight ${i + 1}`}
                    onClick={() => jumpTo(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      activeIndex === i ? 'w-8 bg-[#147D72]' : 'w-2 bg-[#CBD8D2] hover:bg-[#147D72]/50'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous highlight"
                  onClick={() => jumpTo((activeIndex - 1 + HIGHLIGHTS.length) % HIGHLIGHTS.length)}
                  className="h-9 w-9 rounded-lg border border-[#CBD8D2] flex items-center justify-center text-[#102A35] hover:bg-[#E8F4F2] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next highlight"
                  onClick={() => jumpTo((activeIndex + 1) % HIGHLIGHTS.length)}
                  className="h-9 w-9 rounded-lg border border-[#CBD8D2] flex items-center justify-center text-[#102A35] hover:bg-[#E8F4F2] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
