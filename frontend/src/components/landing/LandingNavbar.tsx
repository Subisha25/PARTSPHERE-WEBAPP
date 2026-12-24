import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Store, X } from 'lucide-react';
import { BrandLogo } from '../layout/BrandLogo';

const NAV_LINKS = [
  { label: 'About', href: '#intro' },
  { label: 'Categories', href: '#categories' },
  { label: 'Workflow', href: '#how-it-works' },
  { label: 'Suppliers', href: '#suppliers' },
  { label: 'Journey', href: '#order-journey' },
  { label: 'Trust', href: '#trust' },
];

const LIGHT_SECTION_IDS = new Set(['intro', 'capabilities', 'order-journey', 'trust']);

/**
 * Lusion / Brikken+Co inspired floating rounded capsule navigation header.
 * - Starts transparent/integrated over the Hero.
 * - Morphs on scroll into a compact floating glass pill that adapts to light/dark sections.
 * - Public homepage header omits "Sign In" and keeps "Get Started" as the clear primary action.
 */
export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [overLight, setOverLight] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('#intro');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const trackedIds = ['home', 'intro', 'categories', 'how-it-works', 'capabilities', 'suppliers', 'sourcing', 'order-journey', 'trust', 'contact'];

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 52);

      // Probe the section sitting right under the floating header center (~64px from top)
      const probeY = 64;
      let currentId = 'home';
      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          currentId = id;
          break;
        }
      }

      setOverLight(LIGHT_SECTION_IDS.has(currentId));
      const matchingLink = NAV_LINKS.find((l) => l.href === `#${currentId}`);
      if (matchingLink) setActiveHref(matchingLink.href);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveHref(href);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const pillClasses = !scrolled
    ? 'bg-transparent border-transparent text-white py-3.5 px-5 sm:px-8 max-w-[1400px]'
    : overLight
      ? 'bg-white/82 border-[#CBD8D2]/90 text-[#102A35] shadow-[0_12px_36px_-14px_rgba(16,42,53,0.22)] py-2 px-4 sm:px-5 max-w-[980px]'
      : 'bg-[#091A22]/80 border-white/15 text-white shadow-[0_12px_36px_-14px_rgba(0,0,0,0.5)] py-2 px-4 sm:px-5 max-w-[980px]';

  const useDarkLogo = scrolled && overLight;

  return (
    <>
      <header
        className={`fixed left-0 right-0 z-40 flex justify-center pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled ? 'top-3.5 px-3 sm:px-6' : 'top-0 px-0'
        }`}
      >
        <div
          className={`pointer-events-auto w-full flex items-center justify-between gap-4 border backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled ? 'rounded-full' : 'rounded-none'
          } ${pillClasses}`}
        >
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home')}
            className="shrink-0 pl-1"
            aria-label="SPHERE PARTS Home"
          >
            <BrandLogo inverted={!useDarkLogo} />
          </a>

          {/* Editorial Pill Navigation */}
          <nav
            aria-label="Primary navigation"
            className={`hidden lg:flex items-center gap-1 rounded-full p-1 transition-colors ${
              scrolled
                ? overLight
                  ? 'bg-[#F4F7F5]/90 border border-[#E2EAE6]'
                  : 'bg-white/[0.06] border border-white/10'
                : 'bg-[#0B1E26]/40 border border-white/12 backdrop-blur-md'
            }`}
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeHref === item.href && scrolled;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`relative px-3.5 py-1.5 rounded-full text-[12px] font-medium tracking-[0.01em] transition-colors ${
                    isActive
                      ? overLight
                        ? 'text-white'
                        : 'text-[#08161C]'
                      : useDarkLogo
                        ? 'text-[#243447] hover:text-[#147D72]'
                        : 'text-[#DCE6EA]/90 hover:text-[#35B7A1]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className={`absolute inset-0 rounded-full -z-10 ${
                        overLight ? 'bg-[#102A35]' : 'bg-[#35B7A1]'
                      }`}
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Primary Action Only — Sign In intentionally omitted from public homepage header */}
          <div className="hidden lg:flex items-center gap-2 pr-0.5">
            <Link
              to="/our-spare-parts"
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                useDarkLogo
                  ? 'text-[#102A35] hover:text-[#147D72]'
                  : 'text-[#DCE6EA] hover:text-[#35B7A1]'
              }`}
            >
              Our Spare Parts
            </Link>
            <Link
              to="/register"
              className={`group inline-flex items-center gap-1.5 rounded-full text-[12px] font-semibold px-4.5 py-2 transition-all duration-300 ${
                useDarkLogo
                  ? 'bg-[#102A35] text-white hover:bg-[#147D72]'
                  : 'bg-[#D9B77E] text-[#08161C] hover:bg-[#35B7A1]'
              }`}
            >
              Get Started
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className={`lg:hidden p-2 rounded-full transition-colors cursor-pointer ${
              useDarkLogo
                ? 'text-[#102A35] hover:bg-[#102A35]/8'
                : 'text-white hover:bg-white/10'
            }`}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-[#07141A]/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-[300px] max-w-[86vw] bg-[#0B1E26] border-l border-white/12 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-white/10">
                  <BrandLogo inverted />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <ul className="mt-5 space-y-1">
                  <li>
                    <Link
                      to="/our-spare-parts"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#35B7A1] hover:bg-white/8 transition-colors"
                    >
                      Our Spare Parts
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                  {NAV_LINKS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href)}
                        className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#DCE6EA] hover:bg-white/8 hover:text-[#35B7A1] transition-colors"
                      >
                        {item.label}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-40" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-5 border-t border-white/10">
                <Link
                  to="/supplier-register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full rounded-full border border-[#D9B77E]/45 bg-[#D9B77E]/10 text-[#D9B77E] text-sm font-semibold py-2.5 hover:bg-[#D9B77E]/20 transition-colors"
                >
                  <Store className="h-4 w-4" />
                  Register as a Supplier
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center rounded-full bg-[#147D72] text-white text-sm font-semibold py-2.5 hover:bg-[#35B7A1] hover:text-[#08161C] transition-colors"
                >
                  Get Started
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
