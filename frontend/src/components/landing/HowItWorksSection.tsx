import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Boxes,
  Check,
  ClipboardList,
  FileCheck2,
  PackageCheck,
  RefreshCcw,
  RotateCw,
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
    summary: '3-field public onboarding reviewed and activated by Super Admin — no supplier login.',
    text: 'Suppliers submit name, email, and mobile online. Super Admin completes optional shop details, business proof, and physical verification before marking them active.',
    points: ['Public 3-field application', 'Optional shop & proof review', 'Zero supplier login accounts'],
    floatClass: 'sp-float-a',
    delay: '0s',
    waveOffset: 'lg:mt-0',
  },
  {
    num: '02',
    phase: 'CATALOGUE',
    Icon: Boxes,
    title: 'Product Catalogue & Categories',
    summary: 'Dynamic Category → Subcategory → Part hierarchy with Excel bulk import.',
    text: 'Organize parts across every industry with separate Our Stock and Supplier Stock ownership, multi-image uploads, searchable filters, and validated Excel import.',
    points: ['Expandable DB categories', 'Our Stock vs. Supplier Stock', 'Excel preview & validation'],
    floatClass: 'sp-float-b',
    delay: '0.55s',
    waveOffset: 'lg:mt-7',
  },
  {
    num: '03',
    phase: 'REQUESTS',
    Icon: ClipboardList,
    title: 'Technician Requests',
    summary: 'Verified technicians submit multi-item requests with photos and details.',
    text: 'Pick active catalogue items using searchable dropdowns or type custom manual entries. Each item supports independent quantities, condition preferences, and reference photos.',
    points: ['Catalogue or manual entry', 'Multiple items per request', 'Reference image uploads'],
    floatClass: 'sp-float-c',
    delay: '1.1s',
    waveOffset: 'lg:mt-1',
  },
  {
    num: '04',
    phase: 'QUOTATIONS',
    Icon: FileCheck2,
    title: 'Quotation Processing',
    summary: 'Inspection-backed pricing, optional GST, courier charges, and revision history.',
    text: 'Super Admin reviews availability across stock ledgers, prepares transparent quotations with full revision tracking, and converts accepted quotes cleanly into orders.',
    points: ['Actual part verification', 'Transparent GST & courier', 'Versioned quote history'],
    floatClass: 'sp-float-b',
    delay: '0.35s',
    waveOffset: 'lg:mt-6',
  },
  {
    num: '05',
    phase: 'FULFILMENT',
    Icon: PackageCheck,
    title: 'Order Fulfilment & Evidence',
    summary: 'Unified PDF invoices, packing media, courier tracking, and unboxing proof.',
    text: 'Verified offline payments issue Final Tax Invoices, followed by packing photos/videos, courier dispatch details, delivery confirmation evidence, and dispute tracking.',
    points: ['Proforma & Final PDFs', 'Packing & delivery media', 'Timeline & claims support'],
    floatClass: 'sp-float-c',
    delay: '0.9s',
    waveOffset: 'lg:mt-0',
  },
  {
    num: '06',
    phase: 'INVENTORY',
    Icon: RefreshCcw,
    title: 'Stock Synchronization',
    summary: 'Ledger-isolated deductions, auto zero-stock deactivation, and clean restocking.',
    text: 'Confirmed orders reduce only the owning ledger. Zero stock automatically marks parts Inactive and out of request pickers; restocking reactivates unless manually disabled.',
    points: ['Strict ledger isolation', 'Auto Out-of-Stock rules', 'Full movement audit log'],
    floatClass: 'sp-float-a',
    delay: '1.45s',
    waveOffset: 'lg:mt-7',
  },
];

/**
 * Full-screen sticky cinematic storytelling workflow section.
 * Preserves the exact centered-to-left heading transformation, then reveals
 * 6 floating 3D flip cards in an organic wave formation with continuous subtle
 * floating + gentle alternating 3D rotation and hover/tap flip interaction.
 */
export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const heroTitleRef = useRef<HTMLDivElement>(null);
  const cardsHeaderRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [flippedNum, setFlippedNum] = useState<string | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heroTitle = heroTitleRef.current;
    const cardsHeader = cardsHeaderRef.current;
    if (!section || !heroTitle || !cardsHeader) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
        if (cards.length === 0) return undefined;

        // Initial state: giant centered heading dominates; cards stay hidden well below
        gsap.set(heroTitle, { x: 0, scale: 1, opacity: 1 });
        gsap.set(cardsHeader, { opacity: 0, y: 26 });
        gsap.set(cards, { y: '92vh', opacity: 0, scale: 0.92, rotateX: 16, rotateY: -10 });
        if (progressBarRef.current) gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: 'left center' });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=1950',
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (progressBarRef.current) {
          tl.to(progressBarRef.current, { scaleX: 1, ease: 'none', duration: 2.65 }, 0);
        }

        // Phase 1 (preserved): Centered giant heading glides LEFT, shrinks, and clears completely
        tl.to(
          heroTitle,
          {
            x: '-64vw',
            scale: 0.56,
            opacity: 0,
            duration: 1.0,
            ease: 'power2.inOut',
          },
          0.05,
        );

        // Phase 2: Only AFTER the heading clears center, bring in compact header & staggered 3D cards
        tl.to(cardsHeader, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.98);

        cards.forEach((card, i) => {
          tl.to(
            card,
            {
              y: 0,
              opacity: 1,
              scale: 1,
              rotateX: 0,
              rotateY: 0,
              duration: 0.72,
              ease: 'power3.out',
            },
            1.02 + i * 0.14,
          );
        });

        // Short hold so users can admire & hover-flip cards comfortably before unpinning
        tl.to({}, { duration: 0.42 });

        return () => {
          tl.kill();
        };
      });

      // Mobile & reduced-motion: readable directly, zero pinning or hidden cards
      mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
        const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
        gsap.set(cards, { y: 0, opacity: 1, scale: 1, rotateX: 0, rotateY: 0 });
        gsap.set(cardsHeader, { opacity: 1, y: 0 });
      });

      return () => mm.revert();
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative bg-[#07151B] text-white pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-12 lg:pb-16 lg:min-h-screen flex items-center justify-center overflow-hidden border-t border-white/10"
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
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(20,125,114,0.18)_0%,transparent_65%)]" />
      </div>
      <BlueprintGrid dark />

      {/* Top thin scroll-progress bar inside pinned stage */}
      <div className="hidden lg:block absolute top-0 left-0 right-0 h-[2px] bg-white/8 z-20" aria-hidden="true">
        <div ref={progressBarRef} className="h-full w-full bg-gradient-to-r from-[#147D72] via-[#35B7A1] to-[#D9B77E]" />
      </div>

      {/* Desktop Phase 1 Overlay (PRESERVED): Giant Centered Two-Line Heading That Sweeps Left & Exits */}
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

      {/* Phase 2 Layer: Compact Header + Floating 3D Flip Wave Formation */}
      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 w-full">
        <div ref={cardsHeaderRef} className="text-center max-w-2xl mx-auto mb-9 lg:mb-10">
          <div className="lg:hidden mb-3 flex justify-center">
            <SectionEyebrow dark>How Sphere Parts Works</SectionEyebrow>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-[-0.025em] leading-[1.1] text-white">
            From Verified Suppliers{' '}
            <span className="text-[#35B7A1]">To Trusted Fulfilment</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#CBD8D2] mt-2">
            Hover or tap any floating card to flip and explore the live workflow module.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-6 lg:gap-y-7 items-start">
          {WORKFLOW_CARDS.map((card, i) => {
            const Icon = card.Icon;
            const isFlipped = flippedNum === card.num;
            return (
              <div
                key={card.num}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={`sp-wf-perspective will-change-transform ${card.waveOffset}`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  data-flipped={isFlipped}
                  aria-label={`${card.title} — flip for details`}
                  onClick={() => setFlippedNum((prev) => (prev === card.num ? null : card.num))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFlippedNum((prev) => (prev === card.num ? null : card.num));
                    }
                  }}
                  className="sp-wf-card h-[238px] sm:h-[246px] lg:h-[234px] cursor-pointer outline-none"
                >
                  <div
                    className={`sp-wf-float ${card.floatClass} w-full h-full`}
                    style={{ animationDelay: card.delay }}
                  >
                    <div className="sp-wf-inner">
                      {/* FRONT FACE: Number, Phase, Icon Medallion, Title */}
                      <div className="sp-wf-face rounded-2xl border border-[#35B7A1]/30 bg-gradient-to-br from-[#0F2C38]/92 via-[#0B1E26]/92 to-[#07151B]/95 backdrop-blur-md p-5 sm:p-6 flex flex-col justify-between shadow-[0_20px_44px_-22px_rgba(0,0,0,0.65)]">
                        <div
                          aria-hidden="true"
                          className="absolute inset-2.5 rounded-xl border border-dashed border-[#35B7A1]/18 pointer-events-none"
                        />
                        <div className="relative flex items-center justify-between">
                          <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#D9B77E]">
                            {card.num} • {card.phase}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.12em] text-[#9FB3AA]">
                            <RotateCw className="h-3 w-3 text-[#35B7A1]" />
                            Flip
                          </span>
                        </div>

                        <div className="relative flex items-start gap-3.5 my-auto pt-2">
                          <div className="h-12 w-12 rounded-xl bg-[#147D72]/22 border border-[#35B7A1]/45 text-[#35B7A1] flex items-center justify-center shrink-0 shadow-[0_0_24px_-8px_rgba(53,183,161,0.7)]">
                            <Icon className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="font-display text-lg font-bold text-white leading-snug">
                              {card.title}
                            </h3>
                            <p className="text-xs text-[#B7C9C2] mt-1 leading-relaxed line-clamp-2">
                              {card.summary}
                            </p>
                          </div>
                        </div>

                        <div className="relative h-[2px] w-full bg-gradient-to-r from-[#35B7A1]/50 via-[#D9B77E]/30 to-transparent" />
                      </div>

                      {/* BACK FACE: Full Workflow Explanation & Highlights */}
                      <div className="sp-wf-face sp-wf-back rounded-2xl border border-[#35B7A1]/65 bg-gradient-to-br from-[#102A35] via-[#0B1E26] to-[#08161C] p-5 sm:p-6 flex flex-col justify-between shadow-[0_24px_48px_-18px_rgba(53,183,161,0.35)]">
                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#35B7A1]">
                              {card.num} / {card.phase}
                            </span>
                            <Icon className="h-4 w-4 text-[#D9B77E]" />
                          </div>
                          <h3 className="font-display text-base font-bold text-white leading-snug">
                            {card.title}
                          </h3>
                          <p className="text-[11.5px] sm:text-xs text-[#CBD8D2] leading-relaxed mt-1.5">
                            {card.text}
                          </p>
                          <ul className="mt-2.5 space-y-1 text-[11px] text-[#DCE6EA]">
                            {card.points.map((pt) => (
                              <li key={pt} className="flex items-center gap-1.5">
                                <Check className="h-3 w-3 text-[#35B7A1] shrink-0" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="pt-2 border-t border-white/10 text-[10px] font-mono uppercase tracking-[0.14em] text-[#D9B77E]">
                          Live Workflow Module
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
