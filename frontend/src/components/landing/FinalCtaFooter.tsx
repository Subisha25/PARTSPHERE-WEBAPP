import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '../layout/BrandLogo';
import { MagneticButton, Reveal } from './MotionPrimitives';

export function FinalCtaFooter() {
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  return (
    <>
      <section
        id="contact"
        className="relative bg-[#102A35] text-white py-24 sm:py-28 overflow-hidden border-t border-white/10"
      >
        <div
          aria-hidden="true"
          className="absolute -bottom-40 left-1/2 -translate-x-1/2 h-[420px] w-[820px] rounded-full bg-[#147D72]/20 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77E] mb-4">
              Verified Parts. Trusted Supply.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold text-white leading-[1.1] tracking-[-0.025em]">
              Find the Right Part.
              <span className="block text-[#35B7A1] mt-1">
                Move Forward With Confidence.
              </span>
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="text-sm sm:text-base text-[#CBD8D2] mt-5 leading-relaxed max-w-xl mx-auto">
              Join the PARTSPHERE platform and experience a more organized approach to automotive spare-parts sourcing.
            </p>
          </Reveal>
          <Reveal delay={0.22}>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <MagneticButton
                onClick={() => navigate('/register')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#147D72] hover:bg-[#35B7A1] hover:text-[#0B1E26] text-white font-semibold text-sm px-6 py-3.5 transition-colors border border-[#35B7A1]/35 cursor-pointer"
              >
                Technician Registration
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 hover:bg-white/10 text-white font-medium text-sm px-6 py-3.5 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="bg-[#0B1E26] text-[#9FB3AA] border-t border-white/10 py-12">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="max-w-sm space-y-3">
            <BrandLogo inverted />
            <p className="text-xs leading-relaxed text-[#9FB3AA]">
              A centralized B2B automotive spare-parts sourcing, verification, procurement, and fulfilment platform for verified workshops.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <Link to="/login" className="text-[#DCE6EA] hover:text-[#35B7A1] transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="text-[#DCE6EA] hover:text-[#35B7A1] transition-colors">
              Technician Registration
            </Link>
            <a href="#how-it-works" className="hover:text-[#35B7A1] transition-colors">
              How It Works
            </a>
            <a href="#solutions" className="hover:text-[#35B7A1] transition-colors">
              Solutions
            </a>
          </div>
        </div>

        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-[#7D9299]">
          <span>© {year} PARTSPHERE. All rights reserved.</span>
          <span>Verified Parts. Trusted Supply.</span>
        </div>
      </footer>
    </>
  );
}
