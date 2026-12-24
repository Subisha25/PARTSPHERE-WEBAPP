import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Boxes, Search } from 'lucide-react';
import modulesRaw from '../data/modulesRaw.json';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

export function ModulesPage() {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return modulesRaw;
    return modulesRaw.filter((m) =>
      `${m.number} ${m.name} ${Object.values(m.fields).join(' ')}`.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div>
      <PageHeader
        eyebrow="Volume 05"
        title="Module Explorer"
        description="Browse all 19 implemented modules in PARTSPHERE. Click any module card to open its dedicated specification with APIs, database tables, roles, inputs/outputs, workflow, and known limitations."
        breadcrumb={['Modules']}
        badge="19 Implemented"
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search modules, endpoints, tables..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text)] outline-none focus:border-[#147D72]"
          />
        </div>
        <span className="text-xs font-medium text-[var(--text-muted)]">Showing {filtered.length} of 19 modules</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m, i) => (
          <motion.div
            key={m.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.025, 0.25) }}
          >
            <Link
              to={`/modules/${m.slug}`}
              className="surface-card group flex h-full flex-col rounded-2xl p-5 transition hover:-translate-y-1 hover:border-[#147D72]/70"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-gradient-to-r from-[#147D72]/20 to-[#35B7A1]/15 px-2.5 py-1 font-mono text-[11px] font-bold text-[#147D72] dark:text-[#35B7A1]">
                  MODULE {String(m.number).padStart(2, '0')}
                </span>
                <Boxes className="h-4 w-4 text-[var(--text-muted)] transition group-hover:text-[#147D72] dark:group-hover:text-[#35B7A1]" />
              </div>

              <h2 className="font-display mt-3 text-base font-bold leading-snug text-[var(--text)] group-hover:text-[#147D72] dark:group-hover:text-[#35B7A1]">
                {m.name}
              </h2>

              <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {m.fields.purpose || m.fields.features}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                <StatusPill label={(m.fields.roles || 'Platform').split(',')[0].slice(0, 26)} tone="petrol" />
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#147D72] dark:text-[#35B7A1]">
                  Details <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <PrevNextBar />
    </div>
  );
}
