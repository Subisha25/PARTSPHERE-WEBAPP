import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { FLAT_ROUTES } from '../data/siteData';

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumb,
  badge,
}: {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumb: string[];
  badge?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mb-8 border-b border-[var(--border)] pb-6"
    >
      <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-[#147D72] dark:hover:text-[#35B7A1]">
          PARTSPHERE Docs
        </Link>
        {breadcrumb.map((b, i) => (
          <span key={`${b}-${i}`} className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 opacity-60" />
            <span className={i === breadcrumb.length - 1 ? 'font-medium text-[var(--text)]' : ''}>{b}</span>
          </span>
        ))}
      </nav>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#147D72] dark:text-[#35B7A1]">{eyebrow}</span>
        {badge && (
          <span className="rounded-full border border-[#D9B77E]/45 bg-[#D9B77E]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#8A611C] dark:text-[#D9B77E]">
            {badge}
          </span>
        )}
      </div>
      <h1 className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">{title}</h1>
      <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">{description}</p>
    </motion.div>
  );
}

export function PrevNextBar() {
  const { pathname } = useLocation();
  const basePath = pathname.startsWith('/modules/') ? '/modules' : pathname;
  const idx = FLAT_ROUTES.findIndex((r) => r.path === basePath);
  if (idx === -1) return null;
  const prev = idx > 0 ? FLAT_ROUTES[idx - 1] : null;
  const next = idx < FLAT_ROUTES.length - 1 ? FLAT_ROUTES[idx + 1] : null;

  return (
    <div className="no-print mt-12 grid gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-2">
      {prev ? (
        <Link
          to={prev.path}
          className="surface-card group flex items-center gap-3 rounded-xl p-4 transition hover:border-[#147D72]/60"
        >
          <ArrowLeft className="h-4 w-4 text-[#147D72] transition group-hover:-translate-x-1 dark:text-[#35B7A1]" />
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Previous</div>
            <div className="font-display text-sm font-bold text-[var(--text)]">{prev.label}</div>
          </div>
        </Link>
      ) : (
        <div />
      )}
      {next && (
        <Link
          to={next.path}
          className="surface-card group flex items-center justify-end gap-3 rounded-xl p-4 text-right transition hover:border-[#147D72]/60"
        >
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Next</div>
            <div className="font-display text-sm font-bold text-[var(--text)]">{next.label}</div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#147D72] transition group-hover:translate-x-1 dark:text-[#35B7A1]" />
        </Link>
      )}
    </div>
  );
}

export function StatusPill({ label, tone = 'emerald' }: { label: string; tone?: 'emerald' | 'amber' | 'rose' | 'petrol' | 'sky' }) {
  const styles = {
    emerald: 'border-[#147D72]/30 bg-[#147D72]/12 text-[#0F665D] dark:text-[#35B7A1]',
    amber: 'border-[#D9B77E]/45 bg-[#D9B77E]/15 text-[#8A611C] dark:text-[#D9B77E]',
    rose: 'border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-300',
    petrol: 'border-[#102A35]/25 bg-[#102A35]/10 text-[#102A35] dark:border-[#35B7A1]/25 dark:bg-[#35B7A1]/10 dark:text-[#cbe7e1]',
    sky: 'border-sky-500/30 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  };
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${styles[tone]}`}>{label}</span>;
}
