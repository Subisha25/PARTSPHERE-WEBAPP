import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Store, X } from 'lucide-react';
import { BrandLogo } from '../layout/BrandLogo';

const LEFT_LINKS = [
  { label: 'About', href: '#intro' },
  { label: 'Categories', href: '#categories' },
  { label: 'Workflow', href: '#how-it-works' },
];

const RIGHT_LINKS = [
  { label: 'Suppliers', href: '#suppliers' },
  { label: 'Journey', href: '#order-journey' },
  { label: 'Trust', href: '#trust' },
];

const ALL_NAV_LINKS = [...LEFT_LINKS, ...RIGHT_LINKS];
const LIGHT_SECTION_IDS = new Set(['intro', 'capabilities', 'trust']);

/**
 * Brikken-inspired centered floating pill glass header.
 * - Constant compact width and height (zero unexpected width shifts while scrolling).
 * - Mathematically centered branding with balanced Left & Right link groups.
 * - Adaptive light/dark glass tone matched to the active underlying section.
 */
export function LandingNavbar() {
  const [overLight, setOverLight] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('#intro');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const trackedIds = [
      'home',
      'intro',
      'categories',
      'how-it-works',
      'capabilities',
      'suppliers',
      'sourcing',
      'order-journey',
      'trust',
      'contact',
    ];

    const onScroll = () => {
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
      const matchingLink = ALL_NAV_LINKS.find((l) => l.href === `#${currentId}`);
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

  const pillClasses = overLight
    ? 'bg-white/88 border-[var(--color-border-strong)]/95 text-[var(--color-primary)] shadow-[0_14px_38px_-14px_rgba(16,42,53,0.22)]'
    : 'bg-[#081A22]/82 border-white/16 text-white shadow-[0_14px_38px_-14px_rgba(0,0,0,0.55)]';

  const renderNavLink = (item: { label: string; href: string }) => {
    const isActive = activeHref === item.href;
    return (
      <a
        key={item.href}
        href={item.href}
        onClick={(e) => handleNavClick(e, item.href)}
        className={`relative whitespace-nowrap px-3.5 py-1.5 rounded-full text-[12px] font-medium tracking-[0.015em] transition-colors ${
          isActive
            ? overLight
              ? 'text-white'
              : 'text-[#07151B]'
            : overLight
              ? 'text-[var(--color-text-secondary)] hover:text-[var(--color-secondary)]'
              : 'text-[#E3ECE8] hover:text-[#35B7A1]'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="nav-active-pill"
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`absolute inset-0 rounded-full -z-10 ${
              overLight ? 'bg-[var(--color-primary)]' : 'bg-[#35B7A1]'
            }`}
          />
        )}
        {item.label}
      </a>
    );
  };

  return (
    <>
      <header className="fixed top-3.5 left-0 right-0 z-40 flex justify-center px-3 sm:px-5 pointer-events-none">
        <div
          className={`pointer-events-auto w-full max-w-[780px] h-[58px] rounded-full border backdrop-blur-xl px-3 sm:px-4 flex items-center justify-center transition-colors duration-300 ${pillClasses}`}
        >
          {/* Desktop 3-column symmetric pill — constant width, mathematically centered brand */}
          <div className="hidden md:grid grid-cols-[1fr_auto_1fr] items-center w-full gap-2">
            <nav
              aria-label="Primary navigation left"
              className="flex items-center justify-start gap-0.5"
            >
              {LEFT_LINKS.map(renderNavLink)}
            </nav>

            <a
              href="#home"
              onClick={(e) => handleNavClick(e, '#home')}
              className="shrink-0 flex items-center justify-center px-3"
              aria-label="PARTSPHERE Home"
            >
              <BrandLogo inverted={!overLight} />
            </a>

            <nav
              aria-label="Primary navigation right"
              className="flex items-center justify-end gap-0.5"
            >
              {RIGHT_LINKS.map(renderNavLink)}
            </nav>
          </div>

          {/* Mobile compact pill */}
          <div className="flex md:hidden items-center justify-between w-full px-1">
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, '#home')}
              className="shrink-0"
              aria-label="PARTSPHERE Home"
            >
              <BrandLogo inverted={!overLight} />
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                overLight
                  ? 'text-[var(--color-primary)] hover:bg-[#102A35]/8'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 md:hidden bg-[#07141A]/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-[300px] max-w-[86vw] bg-[var(--color-primary-active)] border-l border-white/12 p-6 flex flex-col justify-between"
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
                  {ALL_NAV_LINKS.map((item) => (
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
                  className="block w-full text-center rounded-full bg-[var(--color-secondary)] text-white text-sm font-semibold py-2.5 hover:bg-[#35B7A1] hover:text-[#08161C] transition-colors"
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
