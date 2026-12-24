import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Boxes,
  ClipboardList,
  FileCheck2,
  PackageCheck,
  RefreshCcw,
  ShieldCheck,
} from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { SectionEyebrow } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

/**
 * Drop a real looping HD industrial video at /public/assets/workflow-bg.mp4 and set path here.
 */
const WORKFLOW_VIDEO_URL: string | null = null;

const WORKFLOW_CARDS = [
  {
    num: '01',
    phase: 'SUPPLIERS',
    Icon: ShieldCheck,
    title: 'Supplier Registration & Verification',
    text: 'Simple 3-field public application, private document review, optional shop verification, and active status controlled by Super Admin — no supplier login.',
    floatClass: 'sp-float-a',
    delay: '0s',
  },
  {
    num: '02',
    phase: 'CATALOGUE',
    Icon: Boxes,
    title: 'Product Catalogue & Categories',
    text: 'Database-driven Category → Subcategory → Part hierarchy with Our Stock / Supplier Stock ownership, multi-image uploads, and Excel bulk import.',
    floatClass: 'sp-float-b',
    delay: '0.6s',
  },
  {
    num: '03',
    phase: 'REQUESTS',
    Icon: ClipboardList,
    title: 'Technician Requests',
    text: 'Verified technicians submit multi-item requests using searchable catalogue pickers or manual entries, complete with photos and urgency details.',
    floatClass: 'sp-float-c',
    delay: '1.1s',
  },
  {
    num: '04',
    phase: 'QUOTATIONS',
    Icon: FileCheck2,
    title: 'Quotation Processing',
    text: 'Admin reviews availability, attaches inspection-backed pricing, applicable GST, and courier charges with full revision history before approval.',
    floatClass: 'sp-float-b',
    delay: '0.35s',
  },
  {
    num: '05',
    phase: 'FULFILMENT',
    Icon: PackageCheck,
    title: 'Order Fulfilment & Evidence',
    text: 'Verified offline payments generate Final Invoices, followed by packing photos/videos, courier tracking, delivery/unboxing proof, and dispute support.',
    floatClass: 'sp-float-c',
    delay: '0.9s',
  },
  {
    num: '06',
    phase: 'INVENTORY',
    Icon: RefreshCcw,
    title: 'Stock Synchronization',
    text: 'Confirmed orders reduce only the owning ledger. Zero stock auto-deactivates parts and restocking reactivates them unless manually disabled.',
    floatClass: 'sp-float-a',
    delay: '1.45s',
  },
];

/**
 * Full-screen sticky cinematic storytelling workflow section.
 * 1. Enters with a giant 2-line centered heading ("From Verified Suppliers / To Trusted Fulfilment").
 * 2. Scroll scrubs the heading smoothly from CENTER -> LEFT while shrinking and fading off-screen.
 * 3. Only after the heading clears, 6 Sphere Parts workflow cards emerge from the bottom into a
 *    balanced 3x2 grid with continuous out-of-phase subtle wave float & gentle alternating rotation.
 */
export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const heroTitleRef = useRef<HTMLDivElement>(null);
  const cardsHeaderRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heroTitle = heroTitleRef.current;
    const cardsHeader = cardsHeaderRef.current;
    if (!section || !heroTitle || !cardsHeader) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
      if (cards.length === 0) return undefined;

      // Initial state: giant centered heading visible, cards waiting below viewport
      gsap.set(heroTitle, { xPercent: 0, x: 0, scale: 1, opacity: 1 });
      gsap.set(cardsHeader, { opacity: 0, y: 24 });
      gsap.set(cards, { y: '95vh', opacity: 0, scale: 0.94 });
      if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: 'left center' });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=1650',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Scroll progress track
      if (progressBarRef.current) {
        tl.to(progressBarRef.current, { scaleX: 1, ease: 'none', duration: 2.2 }, 0);
      }

      // Phase 1: Centered giant heading drifts LEFT, shrinks progressively, and fades out past the edge
      tl.to(
        heroTitle,
        {
          x: '-62vw',
          scale: 0.56,
          opacity: 0,
          duration: 1.0,
          ease: 'power2.inOut',
        },
        0.05,
      );

      // Phase 2: Subtle header settles in right as cards rise
      tl.to(cardsHeader, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.78);

      // Phase 3: Staggered workflow cards emerge smoothly from the bottom
      cards.forEach((card, i) => {
        tl.to(
          card,
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.72,
            ease: 'power3.out',
          },
          0.72 + i * 0.14,
        );
      });

      // Brief breathing hold so users can admire and read the settled floating grid before release
      tl.to({}, { duration: 0.35 });

      return () => {
        tl.kill();
      };
    });

    // Mobile & reduced-motion: clean static readable layout, zero pinning or hidden cards
    mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
      const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
      gsap.set(cards, { y: 0, opacity: 1, scale: 1 });
      gsap.set(cardsHeader, { opacity: 1, y: 0 });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative bg-[#07151B] text-white py-16 sm:py-20 lg:py-0 lg:h-screen flex items-center justify-center overflow-hidden border-t border-white/10"
    >
      {/* Full-Screen Animated Dark Industrial Backdrop */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {WORKFLOW_VIDEO_URL ? (
          <video
            src={WORKFLOW_VIDEO_URL}
            poster="/assets/cat-machinery.jpg"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover opacity-28"
          />
        ) : (
          <img
            src="/assets/cat-machinery.jpg"
            alt=""
            className="w-full h-full object-cover opacity-22 sp-kenburns"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07151B]/90 via-[#0A2029]/78 to-[#07151B]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(20,125,114,0.16)_0%,transparent_65%)]" />
      </div>
      <BlueprintGrid dark />

      {/* Top thin scroll-progress bar inside pinned stage */}
      <div className="hidden lg:block absolute top-0 left-0 right-0 h-[2px] bg-white/8 z-20" aria-hidden="true">
        <div ref={progressBarRef} className="h-full w-full bg-gradient-to-r from-[#147D72] via-[#35B7A1] to-[#D9B77E]" />
      </div>

      {/* Desktop Phase 1 Overlay: Giant Centered Two-Line Heading That Sweeps Left & Exits */}
      <div
        ref={heroTitleRef}
        className="hidden lg:flex flex-col items-center justify-center text-center absolute inset-0 z-20 px-8 pointer-events-none will-change-transform"
      >
        <div className="mb-5">
          <SectionEyebrow dark>How Sphere Parts Works</SectionEyebrow>
        </div>
        <h2 className="font-display text-[clamp(3.2rem,6.8vw,6.2rem)] font-bold tracking-[-0.04em] leading-[1.02] text-white max-w-6xl">
          <span className="block">From Verified Suppliers</span>
          <span className="block text-[#35B7A1] mt-1">To Trusted Fulfilment</span>
        </h2>
        <p className="mt-5 text-sm font-mono uppercase tracking-[0.2em] text-[#D9B77E]">
          Scroll to reveal the live workflow ↓
        </p>
      </div>

      {/* Phase 2 Layer: Compact Header + 3x2 Floating Workflow Cards */}
      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 w-full">
        <div ref={cardsHeaderRef} className="text-center max-w-2xl mx-auto mb-8 lg:mb-10">
          <div className="lg:hidden mb-3 flex justify-center">
            <SectionEyebrow dark>How Sphere Parts Works</SectionEyebrow>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-[-0.025em] leading-[1.1] text-white">
            From Verified Suppliers{' '}
            <span className="text-[#35B7A1]">To Trusted Fulfilment</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#CBD8D2] mt-2">
            Six connected modules powering every real order inside Sphere Parts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
          {WORKFLOW_CARDS.map((card, i) => {
            const Icon = card.Icon;
            return (
              <div
                key={card.num}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="will-change-transform"
              >
                <article
                  className={`${card.floatClass} group h-full rounded-2xl border border-white/14 bg-[#0C2029]/82 backdrop-blur-md p-5 lg:p-6 transition-all duration-300 hover:border-[#35B7A1]/70 hover:bg-[#102A35]/95 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-18px_rgba(53,183,161,0.45)]`}
                  style={{ animationDelay: card.delay }}
                >
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="h-10 w-10 rounded-xl bg-[#147D72]/22 border border-[#35B7A1]/40 text-[#35B7A1] flex items-center justify-center transition-colors group-hover:bg-[#35B7A1] group-hover:text-[#07151B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#D9B77E]">
                      {card.num} • {card.phase}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#CBD8D2] leading-relaxed mt-2">
                    {card.text}
                  </p>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
