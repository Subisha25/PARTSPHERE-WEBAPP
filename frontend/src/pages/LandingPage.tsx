import { MotionConfig } from 'framer-motion';
import { ScrollProgressBar } from '../components/landing/MotionPrimitives';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroSection } from '../components/landing/HeroSection';
import { BrandIntroSection } from '../components/landing/BrandIntroSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { CapabilitiesSection } from '../components/landing/CapabilitiesSection';
import { VerifiedNetworkSection } from '../components/landing/VerifiedNetworkSection';
import { OrderJourneySection } from '../components/landing/OrderJourneySection';
import { WhyPartsphereSection } from '../components/landing/WhyPartsphereSection';
import { FinalCtaFooter } from '../components/landing/FinalCtaFooter';

export function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0B1E26] text-[#243447] overflow-x-clip">
        <ScrollProgressBar />
        <LandingNavbar />
        <main>
          <HeroSection />
          <BrandIntroSection />
          <HowItWorksSection />
          <CapabilitiesSection />
          <VerifiedNetworkSection />
          <OrderJourneySection />
          <WhyPartsphereSection />
          <FinalCtaFooter />
        </main>
      </div>
    </MotionConfig>
  );
}
