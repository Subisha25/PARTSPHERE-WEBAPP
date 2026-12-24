import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Boxes, ClipboardList, Layers, ShieldCheck } from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { SectionEyebrow } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

const STORY_LINES = [
  'AC, fridge, or washing machine repairs stop when one critical part is missing.',
  'Sphere Parts replaces scattered phone calls and unverified appliance spare shops.',
  'Every compressor, PCB, motor, coil, and sensor lives inside one searchable system.',
  'Verified technicians submit structured requests with model specs and clear photos.',
  'Super Admin verifies suppliers, isolates stock ledgers, and tracks every delivery.',
];

const PILLARS = [
  { icon: Layers, title: '3 Appliance Trees', desc: 'AC, Refrigerator & Washing Machine organized cleanly.' },
  { icon: Boxes, title: 'Dual Stock Ledgers', desc: 'Our Stock & Supplier Stock strictly separated.' },
  { icon: ClipboardList, title: 'Multi-Item Requests', desc: 'Pick catalogue SKUs or enter model-specific parts with photos.' },
  { icon: ShieldCheck, title: 'Verified Control', desc: 'Technician KYC approvals & physical supplier checks.' },
];

/**
 * Sticky scroll-storytelling About section:
 * - Pinned desktop split-screen.
 * - Left narrative reveals progressively LINE BY LINE scrubbed directly to scroll.
 * - Right side ALWAYS displays rich, parallax-moving HD industrial imagery (zero empty area!).
 */
export function BrandIntroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const primaryImgRef = useRef<HTMLImageElement>(null);
  const insetCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const lines = lineRefs.current.filter(Boolean) as HTMLParagraphElement[];
        if (lines.length === 0) return undefined;

        // Start line 0 crisp & ready, subsequent lines softly veiled (never invisible empty blank!)
        gsap.set(lines, { opacity: (i: number) => (i === 0 ? 1 : 0.16), y: (i: number) => (i === 0 ? 0 : 18) });
        if (primaryImgRef.current) gsap.set(primaryImgRef.current, { yPercent: -6, scale: 1.12 });
        if (insetCardRef.current) gsap.set(insetCardRef.current, { y: 36 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=1450',
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Slow progressive line-by-line reveal with gentle natural transition of prior lines
        lines.forEach((line, i) => {
          if (i === 0) return;
          const startAt = (i - 1) * 0.55 + 0.18;
          tl.to(lines[i - 1], { opacity: 0.58, y: -2, duration: 0.45, ease: 'power1.out' }, startAt);
          tl.to(line, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, startAt);
        });

        // Separate parallax motion on primary warehouse image & floating inspection card
        if (primaryImgRef.current) {
          tl.to(primaryImgRef.current, { yPercent: 6, scale: 1.15, ease: 'none', duration: lines.length * 0.55 }, 0);
        }
        if (insetCardRef.current) {
          tl.to(insetCardRef.current, { y: -32, ease: 'none', duration: lines.length * 0.55 }, 0);
        }

        return () => {
          tl.kill();
        };
      });

      mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
        const lines = lineRefs.current.filter(Boolean) as HTMLParagraphElement[];
        gsap.set(lines, { opacity: 1, y: 0 });
      });

      return () => mm.revert();
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="intro"
      ref={sectionRef}
      className="relative bg-[#F4F7F5] text-[#243447] pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-12 lg:pb-16 lg:min-h-screen flex items-center overflow-hidden border-t border-[#E2EAE6]"
    >
      <BlueprintGrid dark={false} />

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 w-full">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT: Editorial Heading + Scrubbed Line-by-Line Story Reveal */}
          <div className="lg:col-span-6 space-y-6">
            <SectionEyebrow>About Sphere Parts</SectionEyebrow>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold text-[#102A35] leading-[1.06] tracking-[-0.03em]">
              More Than Spare Parts.
              <span className="block text-[#147D72] mt-1">A Smarter Supply System.</span>
            </h2>

            {/* Progressive Line-by-Line Narrative */}
            <div className="space-y-3 border-l-2 border-[#147D72]/35 pl-5 py-1">
              {STORY_LINES.map((line, i) => (
                <p
                  key={line}
                  ref={(el) => {
                    lineRefs.current[i] = el;
                  }}
                  className="text-[15px] sm:text-[17px] font-medium text-[#102A35] leading-snug will-change-transform"
                >
                  {line}
                </p>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3.5 pt-2">
              {PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl bg-white/80 border border-[#DCE5E0] p-3.5 shadow-[0_2px_10px_-6px_rgba(16,42,53,0.12)]"
                  >
                    <div className="flex items-center gap-2 text-[#147D72] mb-1">
                      <Icon className="h-4 w-4 shrink-0" />
                      <h3 className="text-xs sm:text-[13px] font-bold text-[#102A35]">{item.title}</h3>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#5A6B7C] leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Always-Visible HD Warehouse + Layered Inspection Inset (Parallax) */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden border border-[#CBD8D2] bg-[#102A35] shadow-[0_24px_54px_-22px_rgba(16,42,53,0.38)] aspect-[4/3]">
              <img
                ref={primaryImgRef}
                src="/assets/warehouse-parts.jpg"
                alt="Organized AC, refrigerator, and washing machine spare-parts warehouse shelves"
                className="w-full h-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#08161C]/80 via-[#08161C]/15 to-transparent pointer-events-none"
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#08161C]/80 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.14em] text-[#D9B77E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#35B7A1]" />
                AC • Fridge • Washing Machine Operations
              </div>
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-sm sm:text-base font-semibold">
                  Compressors • PCBs • Fan Motors • Drums • Sensors
                </p>
              </div>
            </div>

            {/* Layered Secondary Inspection Visual with Independent Parallax */}
            <div
              ref={insetCardRef}
              className="hidden sm:flex items-center gap-3 absolute -bottom-7 -left-6 max-w-[300px] rounded-xl overflow-hidden border border-[#CBD8D2] bg-white p-2.5 shadow-xl will-change-transform"
            >
              <img
                src="/assets/workshop-inspection.jpg"
                alt="Spare part quality inspection"
                className="h-16 w-20 rounded-lg object-cover shrink-0"
              />
              <div className="pr-1">
                <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#147D72] font-semibold">
                  Admin-Controlled
                </p>
                <p className="text-xs font-bold text-[#102A35] leading-snug mt-0.5">
                  Verified Technicians &amp; Physical Supplier Checks
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
