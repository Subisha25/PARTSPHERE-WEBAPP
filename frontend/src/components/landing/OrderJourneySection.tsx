import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ClipboardList,
  FileCheck2,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BlueprintGrid } from './IndustrialBackdrop';
import { SectionEyebrow } from './MotionPrimitives';

const JourneyStageScene3D = lazy(() => import('./JourneyStageScene3D'));

interface WorkflowStep {
  step: string;
  title: string;
  sceneLabel: string;
  icon: typeof ShieldCheck;
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    title: 'Technician Registration & Verification',
    sceneLabel: '3D Identity Shield & Verification Documents',
    icon: ShieldCheck,
  },
  {
    step: '02',
    title: 'Parts Request Submission',
    sceneLabel: 'Multi-Appliance Spare-Parts Selection',
    icon: ClipboardList,
  },
  {
    step: '03',
    title: 'Quotation Acceptance & Order Creation',
    sceneLabel: 'Approved Quotation & Confirmed Order',
    icon: FileCheck2,
  },
  {
    step: '04',
    title: 'Packing & Dispatch',
    sceneLabel: 'Spare-Part Packaging & Delivery Vehicle',
    icon: Truck,
  },
  {
    step: '05',
    title: 'Delivery Confirmation & Order Completion',
    sceneLabel: 'Verified Package & Completion Shield',
    icon: PackageCheck,
  },
];

/**
 * Minimal Premium 5-Step Pinned Workflow Storytelling Section:
 * - Left: 5 spacious, description-free dark-glass step headings (zero connecting line).
 * - Right: 5 distinct, cinematic Three.js spare-part scenes sized cleanly inside viewport.
 * - Zero clipping at 1366x768, 1440x900, and 1536x864; natural stacked layout on mobile/tablet.
 */
export function OrderJourneySection() {
  const trackRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;

    const computeProgress = () => {
      raf = 0;
      const el = trackRef.current;
      if (!el || window.innerWidth < 1024) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      setProgress(raw);
      const idx = Math.min(WORKFLOW_STEPS.length - 1, Math.floor(raw * WORKFLOW_STEPS.length));
      setActiveIndex((prev) => (prev === idx ? prev : idx));
    };

    const onScroll = () => {
      if (raf === 0) raf = window.requestAnimationFrame(computeProgress);
    };

    computeProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf !== 0) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleSelectStep = (idx: number) => {
    setActiveIndex(idx);
    const el = trackRef.current;
    if (!el || window.innerWidth < 1024) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = el.offsetTop + ((idx + 0.35) / WORKFLOW_STEPS.length) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const active = WORKFLOW_STEPS[activeIndex];
  const ActiveIcon = active.icon;
  const pct = Math.round((progress || (activeIndex + 1) / WORKFLOW_STEPS.length) * 100);

  return (
    <section
      id="order-journey"
      ref={trackRef}
      className="relative scroll-mt-24 bg-[#07151B] text-white border-t border-white/10 lg:min-h-[290vh]"
    >
      {/* Desktop Sticky Pinned Stage — guaranteed clearance below 72px floating pill header */}
      <div className="relative lg:sticky lg:top-0 lg:h-[100dvh] lg:min-h-[640px] flex items-center pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-[96px] lg:pb-6 overflow-x-clip lg:overflow-hidden">
        <BlueprintGrid dark />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_48%,rgba(53,183,161,0.15)_0%,transparent_54%),radial-gradient(ellipse_at_16%_24%,rgba(217,183,126,0.09)_0%,transparent_48%)]"
        />

        <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col lg:h-full lg:max-h-[calc(100dvh-120px)]">
          {/* Clean Heading Row + Right Progress Indicator */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5 lg:mb-6 shrink-0">
            <div className="space-y-1.5">
              <SectionEyebrow dark>Pinned Workflow Storytelling</SectionEyebrow>
              <h2 className="font-display text-[clamp(1.45rem,2.6vw,2.15rem)] font-bold text-white leading-[1.12] tracking-[-0.025em] pt-0.5">
                From Part Need to Confirmed Order.
              </h2>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0 pb-0.5">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold">
                <span className="text-[#D9B77E] tabular-nums">{active.step} / 05</span>
                <span className="text-white/25">•</span>
                <span className="text-[#35B7A1] tabular-nums">{pct}%</span>
              </div>
              <div className="flex items-center gap-1.5" aria-label="Workflow progress">
                {WORKFLOW_STEPS.map((st, idx) => (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => handleSelectStep(idx)}
                    aria-label={`Jump to step ${st.step}: ${st.title}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeIndex
                        ? 'w-8 bg-[#35B7A1]'
                        : idx < activeIndex
                          ? 'w-4 bg-[#147D72]'
                          : 'w-4 bg-white/18 hover:bg-white/35'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 2-COLUMN BALANCED LAYOUT */}
          <div className="grid lg:grid-cols-12 gap-5 lg:gap-7 items-stretch min-h-0 flex-1">
            {/* LEFT: 5 Spacious, Description-Free Cards (NO connecting vertical line) */}
            <div className="lg:col-span-5 flex flex-col justify-center gap-3 lg:gap-3.5 min-h-0">
              {WORKFLOW_STEPS.map((st, idx) => {
                const isActive = idx === activeIndex;
                const Icon = st.icon;
                return (
                  <motion.button
                    key={st.step}
                    type="button"
                    onClick={() => handleSelectStep(idx)}
                    whileHover={{ x: 3 }}
                    className={`group relative w-full flex items-center gap-4 rounded-2xl border px-5 py-4 lg:py-4 text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                      isActive
                        ? 'bg-gradient-to-r from-[#0F313D]/95 via-[#0B232D]/95 to-[#081920]/95 border-[#35B7A1] shadow-[0_0_28px_-10px_rgba(53,183,161,0.72)]'
                        : 'bg-white/[0.035] border-white/10 hover:border-white/25 hover:bg-white/[0.065]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="wf5-active-bar"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#35B7A1] via-[#D9B77E] to-transparent"
                      />
                    )}

                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                        isActive
                          ? 'bg-[#35B7A1]/22 border-[#35B7A1]/70 text-[#35B7A1]'
                          : 'bg-[#08161C]/90 border-white/14 text-[#9FB3AA] group-hover:text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1 flex items-center gap-2.5">
                      <span
                        className={`font-mono text-xs font-bold shrink-0 ${
                          isActive ? 'text-[#D9B77E]' : 'text-[#8499A0]'
                        }`}
                      >
                        {st.step}.
                      </span>
                      <h3
                        className={`font-display text-[13.5px] sm:text-[14.5px] font-semibold leading-snug ${
                          isActive ? 'text-white' : 'text-[#D6E3DF]'
                        }`}
                      >
                        {st.title}
                      </h3>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* RIGHT: Full-Height Cinematic Three.js Stage */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl lg:rounded-3xl border border-[#35B7A1]/32 bg-gradient-to-br from-[#0C242E]/96 via-[#081920]/97 to-[#051116]/99 shadow-[0_28px_68px_-28px_rgba(0,0,0,0.9)] overflow-hidden p-4 sm:p-5 min-h-0">
              {/* Top Minimal Label Bar */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10 shrink-0">
                <span className="inline-flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#D9B77E] truncate">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#35B7A1] shrink-0" />
                  {active.sceneLabel}
                </span>
                <span className="font-mono text-[10.5px] font-bold text-[#35B7A1] shrink-0">
                  {active.step} / 05
                </span>
              </div>

              {/* Generous 3D Canvas — auto-sizes cleanly to fit laptop screens with zero clipping */}
              <div className="relative h-[260px] sm:h-[320px] lg:h-auto lg:flex-1 lg:min-h-[260px] my-3 rounded-xl lg:rounded-2xl bg-[radial-gradient(ellipse_at_50%_46%,rgba(53,183,161,0.14)_0%,rgba(6,18,24,0.6)_65%,#050F14_100%)] border border-white/10 overflow-hidden flex items-center justify-center">
                <Suspense
                  fallback={
                    <div className="h-16 w-16 rounded-2xl border border-[#35B7A1]/40 bg-[#147D72]/20 flex items-center justify-center text-[#35B7A1]">
                      <ActiveIcon className="h-8 w-8" />
                    </div>
                  }
                >
                  <JourneyStageScene3D activeIndex={activeIndex} />
                </Suspense>
              </div>

              {/* Clean Single-Line Active Step Footer */}
              <div className="flex items-center justify-between gap-3 pt-1 shrink-0">
                <h3 className="font-display text-[clamp(1rem,1.5vw,1.25rem)] font-bold text-white truncate">
                  {active.step} — {active.title}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
