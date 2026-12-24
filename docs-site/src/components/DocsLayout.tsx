import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from 'lucide-react';
import { SIDEBAR_GROUPS } from '../data/siteData';
import { useTheme } from '../context/ThemeContext';
import { BrandMark } from './BrandMark';
import { NavIcon } from './IconMap';
import { GlobalSearchModal } from './GlobalSearchModal';

export function DocsLayout() {
  const { mode, toggle } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const SidebarBody = (isMobile = false) => (
    <div className="flex h-full flex-col">
      <div className={`flex h-16 items-center border-b border-[var(--border)] px-4 ${collapsed && !isMobile ? 'justify-center' : 'justify-between'}`}>
        <Link to="/">
          <BrandMark compact={collapsed && !isMobile} />
        </Link>
        {isMobile ? (
          <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]" aria-label="Close sidebar">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Documentation Navigation">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <div className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition ${
                      isActive
                        ? 'bg-gradient-to-r from-[#147D72] to-[#0F665D] text-white shadow-sm'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
                    } ${collapsed && !isMobile ? 'justify-center' : ''}`
                  }
                >
                  <NavIcon iconKey={item.iconKey} className="h-4 w-4 shrink-0" />
                  {(!collapsed || isMobile) && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-semibold group-[.bg-gradient-to-r]:bg-white/20 group-[.bg-gradient-to-r]:text-white dark:bg-white/10">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {(!collapsed || isMobile) && (
        <div className="border-t border-[var(--border)] p-3">
          <div className="rounded-xl border border-[#D9B77E]/35 bg-[#D9B77E]/10 p-3 text-[11px] leading-relaxed">
            <div className="font-semibold text-[#8A611C] dark:text-[#D9B77E]">Source Verified • 2026-12-24</div>
            <div className="mt-0.5 text-[var(--text-muted)]">SQLite: 18/20 migrations applied (M19 &amp; M20 pending).</div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Scroll progress indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#147D72] via-[#35B7A1] to-[#D9B77E]"
      />

      {/* Desktop Sidebar */}
      <aside
        className={`glass-bar fixed bottom-0 left-0 top-0 z-30 hidden border-r transition-all duration-300 lg:block ${
          collapsed ? 'w-[74px]' : 'w-[268px]'
        }`}
      >
        {SidebarBody(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="fixed inset-0 bg-[#07141a]/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="surface-card relative z-10 h-full w-[272px] border-r"
            >
              {SidebarBody(true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Shell */}
      <div className={`transition-all duration-300 ${collapsed ? 'lg:pl-[74px]' : 'lg:pl-[268px]'}`}>
        {/* Top Navbar */}
        <header className="glass-bar sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className="flex w-44 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-muted)] transition hover:border-[#147D72]/60 sm:w-72 md:w-80"
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-[#147D72] dark:text-[#35B7A1]" />
              <span className="flex-1 truncate text-left">Search documentation...</span>
              <kbd className="hidden rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/architecture" className="hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] md:inline">
              Architecture
            </Link>
            <Link to="/api" className="hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] md:inline">
              API
            </Link>
            <Link to="/database" className="hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] md:inline">
              Database
            </Link>
            <span className="hidden rounded-full border border-[#147D72]/30 bg-[#147D72]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#147D72] sm:inline dark:text-[#35B7A1]">
              Version 1.0
            </span>
            <button
              onClick={toggle}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] transition hover:border-[#147D72]/60"
              aria-label="Toggle color theme"
            >
              {mode === 'dark' ? <Sun className="h-4 w-4 text-[#D9B77E]" /> : <Moon className="h-4 w-4 text-[#102A35]" />}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
