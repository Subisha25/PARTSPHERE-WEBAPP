import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollProgressBar } from '../components/landing/MotionPrimitives';
import { CustomCursor } from '../components/landing/CustomCursor';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroSection } from '../components/landing/HeroSection';
import { BrandIntroSection } from '../components/landing/BrandIntroSection';
import { CategoriesShowcaseSection } from '../components/landing/CategoriesShowcaseSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { CapabilityMediaPanels } from '../components/landing/CapabilityMediaPanels';
import { SupplierEcosystemSection } from '../components/landing/SupplierEcosystemSection';
import { SourcingExperienceSection } from '../components/landing/SourcingExperienceSection';
import { OrderJourneySection } from '../components/landing/OrderJourneySection';
import { PlatformReliabilitySection } from '../components/landing/PlatformReliabilitySection';
import { FinalCtaFooter } from '../components/landing/FinalCtaFooter';

gsap.registerPlugin(ScrollTrigger);

export function LandingPage() {
  useEffect(() => {
    // Recompute pinned ScrollTrigger spacer offsets once fonts and images finish laying out.
    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 500);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad, { once: true });

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('load', onLoad);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--color-primary-active)] text-[var(--color-text-secondary)] overflow-x-clip">
        <CustomCursor />
        <ScrollProgressBar />
        <LandingNavbar />
      <main className="relative">
          {/* Pinned Hero -> Layered About Transition (Brikken-style cover scroll) */}
          <div className="relative z-10 motion-safe:lg:sticky motion-safe:lg:top-0">
            <HeroSection />
          </div>
          <div className="relative z-20 bg-[var(--color-page-bg)] shadow-[0_-24px_60px_-20px_rgba(6,17,22,0.55)]">
            <BrandIntroSection />
            <CategoriesShowcaseSection />
            <HowItWorksSection />
            <CapabilityMediaPanels />
            <SupplierEcosystemSection />
            <SourcingExperienceSection />
            <OrderJourneySection />
            <PlatformReliabilitySection />
            <FinalCtaFooter />
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
