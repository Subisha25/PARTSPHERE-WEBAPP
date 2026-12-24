import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Code2,
  Database,
  GitBranch,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { HERO_STATS, TECH_STACK, SIDEBAR_GROUPS } from '../data/siteData';
import modulesRaw from '../data/modulesRaw.json';
import volumes from '../data/volumes.json';
import { ParticleBackground } from '../components/ParticleBackground';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { StatusPill } from '../components/PageChrome';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !scopeRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.gsap-hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
      });
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, scopeRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={scopeRef} className="space-y-12 pb-8">
      {/* HERO */}
      <section className="hero-gradient blueprint-grid relative overflow-hidden rounded-3xl border border-[#35B7A1]/20 p-7 text-white shadow-2xl sm:p-10 lg:p-14">
        <ParticleBackground />
        <div className="relative z-10 max-w-3xl">
          <div className="gsap-hero-stagger inline-flex items-center gap-2 rounded-full border border-[#35B7A1]/35 bg-[#35B7A1]/15 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#35B7A1] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            PARTSPHERE • VERIFIED PARTS. TRUSTED SUPPLY.
          </div>
          <h1 className="gsap-hero-stagger font-display mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Interactive Project
            <span className="block bg-gradient-to-r from-[#35B7A1] via-[#E8F4F2] to-[#D9B77E] bg-clip-text text-transparent">
              Documentation Portal
            </span>
          </h1>
          <p className="gsap-hero-stagger mt-4 max-w-2xl text-sm leading-relaxed text-[#CBD8D2] sm:text-base">
            Complete source-code-verified specification for <strong className="text-white">SPHERE PARTS — The Right Part. The Right Fit.</strong>{' '}
            Explore all 14 documentation volumes, 19 implemented modules, 12 interactive business workflows, 45 database tables,
            27 API controllers, 37 frontend pages, and known technical defects.
          </p>
          <div className="gsap-hero-stagger mt-7 flex flex-wrap gap-3">
            <Link
              to="/modules"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#147D72] to-[#35B7A1] px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
            >
              Explore 19 Modules <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/workflows"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <GitBranch className="h-4 w-4 text-[#D9B77E]" /> Interactive Workflows
            </Link>
            <Link
              to="/library"
              className="inline-flex items-center gap-2 rounded-xl border border-[#D9B77E]/40 bg-[#D9B77E]/15 px-5 py-2.5 text-sm font-semibold text-[#D9B77E] transition hover:bg-[#D9B77E]/25"
            >
              <BookOpen className="h-4 w-4" /> 14 Doc Volumes
            </Link>
          </div>
          <div className="gsap-hero-stagger mt-6 inline-flex flex-wrap items-center gap-2 rounded-xl border border-[#D9B77E]/30 bg-[#08181f]/60 px-3.5 py-2 text-xs text-[#CBD8D2]">
            <ShieldAlert className="h-4 w-4 text-[#D9B77E]" />
            <span>
              <strong className="text-[#D9B77E]">Environment Note:</strong> Local <code className="font-mono text-white">database.sqlite</code> has{' '}
              <strong className="text-white">18/20 migrations applied</strong> (M19 &amp; M20 pending at analysis time).
            </span>
          </div>
        </div>
      </section>

      {/* ANIMATED COUNTERS */}
      <section className="gsap-reveal grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {HERO_STATS.map((s) => (
          <motion.div
            key={s.label}
            whileHover={{ y: -4 }}
            className="surface-card rounded-2xl p-4 text-center transition"
          >
            <div className="font-display text-3xl font-extrabold text-[#147D72] dark:text-[#35B7A1]">
              <AnimatedCounter value={s.value} suffix={s.suffix} />
            </div>
            <div className="mt-1 text-xs font-bold text-[var(--text)]">{s.label}</div>
            <div className="mt-0.5 text-[10px] leading-snug text-[var(--text-muted)]">{s.detail}</div>
          </motion.div>
        ))}
      </section>

      {/* ARCHITECTURE PREVIEW */}
      <section className="gsap-reveal surface-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#147D72] dark:text-[#35B7A1]">System Architecture Preview</div>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[var(--text)]">Decoupled Enterprise SaaS Stack</h2>
          </div>
          <Link to="/architecture" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147D72] hover:underline dark:text-[#35B7A1]">
            Open Interactive Diagram <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid items-center gap-3 md:grid-cols-5">
          {[
            { icon: Sparkles, label: 'React 19 SPA', sub: 'Port 5173 • Tailwind v4', color: 'from-[#147D72] to-[#35B7A1]' },
            { icon: Layers, label: 'Vite /api Proxy', sub: 'Bearer Token (Sanctum)', color: 'from-[#0F665D] to-[#147D72]' },
            { icon: ShieldCheck, label: 'Middleware Gate', sub: 'active • role • KYC', color: 'from-[#102A35] to-[#183B4A]' },
            { icon: Code2, label: '27 Controllers', sub: '+ 7 Domain Services', color: 'from-[#147D72] to-[#0F665D]' },
            { icon: Database, label: '45 DB Tables', sub: '+ Private Disk & DomPDF', color: 'from-[#8A611C] to-[#D9B77E]' },
          ].map((node, i) => (
            <div key={node.label} className="relative flex flex-col items-center">
              <div className={`flex w-full flex-col items-center rounded-2xl bg-gradient-to-br ${node.color} p-4 text-center text-white shadow-md`}>
                <node.icon className="h-5 w-5 opacity-90" />
                <div className="mt-2 font-display text-xs font-bold">{node.label}</div>
                <div className="mt-0.5 text-[10px] text-white/80">{node.sub}</div>
              </div>
              {i < 4 && (
                <div className="mt-2 text-[#147D72] md:hidden dark:text-[#35B7A1]">↓</div>
              )}
            </div>
          ))}
        </div>

        {/* TECH STACK */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Backend Technology Stack</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {TECH_STACK.backend.map((t) => (
                <div key={t.name} className="surface-subtle rounded-xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text)]">{t.name}</span>
                    <span className="rounded bg-[#147D72]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#147D72] dark:text-[#35B7A1]">{t.version}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">{t.role}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Frontend Technology Stack</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {TECH_STACK.frontend.map((t) => (
                <div key={t.name} className="surface-subtle rounded-xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text)]">{t.name}</span>
                    <span className="rounded bg-[#D9B77E]/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#8A611C] dark:text-[#D9B77E]">{t.version}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">{t.role}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 19 MODULES PREVIEW */}
      <section className="gsap-reveal">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#147D72] dark:text-[#35B7A1]">Implemented Capabilities</div>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[var(--text)]">All 19 Platform Modules</h2>
          </div>
          <Link to="/modules" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147D72] hover:underline dark:text-[#35B7A1]">
            View Full Module Explorer <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modulesRaw.map((m) => (
            <Link
              key={m.slug}
              to={`/modules/${m.slug}`}
              className="surface-card group flex flex-col rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-[#147D72]/60"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-[#147D72]/15 px-2 py-0.5 font-mono text-[11px] font-bold text-[#147D72] dark:text-[#35B7A1]">
                  M{String(m.number).padStart(2, '0')}
                </span>
                <Boxes className="h-4 w-4 text-[var(--text-muted)] transition group-hover:text-[#147D72] dark:group-hover:text-[#35B7A1]" />
              </div>
              <h3 className="mt-2.5 font-display text-sm font-bold text-[var(--text)] group-hover:text-[#147D72] dark:group-hover:text-[#35B7A1]">
                {m.name}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">{m.fields.purpose}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 14 DOC VOLUMES */}
      <section className="gsap-reveal surface-card rounded-3xl p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#147D72] dark:text-[#35B7A1]">Documentation Library</div>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[var(--text)]">14 Documentation Volumes</h2>
          </div>
          <Link to="/library" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147D72] hover:underline dark:text-[#35B7A1]">
            Open Full Library <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {volumes.map((v) => (
            <Link
              key={v.id}
              to={`/library?vol=${v.number}`}
              className="surface-subtle flex items-start gap-3 rounded-xl p-3.5 transition hover:border-[#147D72]/60"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#102A35] font-mono text-xs font-bold text-[#D9B77E]">
                {v.number}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-[var(--text)]">{v.title}</div>
                <div className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">{v.description}</div>
                <div className="mt-1.5 flex items-center gap-2">
                  <StatusPill label={v.audience} tone="petrol" />
                  <span className="text-[10px] text-[var(--text-muted)]">{v.tableCount} tables</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* QUICK NAVIGATION */}
      <section className="gsap-reveal grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SIDEBAR_GROUPS.slice(1).flatMap((g) => g.items).slice(0, 8).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="surface-card flex items-center justify-between rounded-2xl p-4 transition hover:border-[#147D72]/60"
          >
            <div>
              <div className="text-xs font-bold text-[var(--text)]">{item.label}</div>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{item.shortDesc}</div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#147D72] dark:text-[#35B7A1]" />
          </Link>
        ))}
      </section>
    </div>
  );
}
