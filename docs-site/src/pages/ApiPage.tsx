import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Copy, Check, Search } from 'lucide-react';
import apiEndpoints from '../data/apiEndpoints.json';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

const METHOD_STYLE: Record<string, string> = {
  GET: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  POST: 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  PUT: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-[#D9B77E]',
  DELETE: 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300',
};

export function ApiPage() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const groups = useMemo(() => ['ALL', ...Array.from(new Set(apiEndpoints.map((a) => a.group)))], []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apiEndpoints.filter((a) => {
      if (methodFilter !== 'ALL' && !a.method.includes(methodFilter)) return false;
      if (groupFilter !== 'ALL' && a.group !== groupFilter) return false;
      if (!q) return true;
      return `${a.method} ${a.path} ${a.group} ${a.purpose} ${a.params} ${a.screen}`.toLowerCase().includes(q);
    });
  }, [search, methodFilter, groupFilter]);

  const copyPath = (path: string, key: string) => {
    navigator.clipboard?.writeText(`/api/v1${path.startsWith('/') ? path : `/${path}`}`);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Volume 07 • 27 Controllers"
        title="API Reference"
        description="Complete searchable REST endpoint catalog under /api/v1. Authenticated via Laravel Sanctum Bearer tokens with env-aware rate limiting."
        breadcrumb={['API Reference']}
        badge={`${apiEndpoints.length} Documented Entries`}
      />

      {/* Envelope Summary */}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="surface-card rounded-2xl p-4">
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#147D72] dark:text-[#35B7A1]">Standard Success Envelope</div>
          <pre className="overflow-x-auto rounded-xl bg-[#08181f] p-3 font-mono text-[10.5px] text-[#35B7A1]">
{`{ "success": true, "message": "...", "data": {}, "meta": { "current_page": 1, "total": 0 } }`}
          </pre>
        </div>
        <div className="surface-card rounded-2xl p-4">
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-500">Standard Error Envelope (401 / 403 / 404 / 422 / 429)</div>
          <pre className="overflow-x-auto rounded-xl bg-[#08181f] p-3 font-mono text-[10.5px] text-[#D9B77E]">
{`{ "success": false, "message": "Validation failed.", "errors": { "field": ["..."] } }`}
          </pre>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search path, method, screen, or purpose..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text)] outline-none focus:border-[#147D72]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 sm:col-span-4">
          {['ALL', 'GET', 'POST', 'PUT', 'DELETE'].map((m) => (
            <button
              key={m}
              onClick={() => setMethodFilter(m)}
              className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-bold transition ${
                methodFilter === m
                  ? 'bg-[#147D72] text-white'
                  : 'surface-card text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text)] sm:col-span-3"
        >
          {groups.map((g) => <option key={g} value={g}>{g === 'ALL' ? 'All API Groups' : g}</option>)}
        </select>
      </div>

      <div className="mb-3 text-xs text-[var(--text-muted)]">Showing {filtered.length} of {apiEndpoints.length} documented entries</div>

      {/* Expandable Endpoint Accordion */}
      <div className="space-y-2">
        {filtered.map((ep, i) => {
          const key = `${ep.method}-${ep.path}-${i}`;
          const isOpen = expanded === key;
          const primaryMethod = ep.method.split('/')[0].trim();
          return (
            <div key={key} className="surface-card overflow-hidden rounded-2xl">
              <button
                onClick={() => setExpanded(isOpen ? null : key)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[var(--bg-subtle)]/50"
              >
                <span className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-extrabold ${METHOD_STYLE[primaryMethod] || 'bg-slate-500/15 text-slate-500'}`}>
                  {ep.method}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-xs font-semibold text-[var(--text)]">{ep.path}</span>
                <span className="hidden max-w-[260px] truncate text-xs text-[var(--text-muted)] md:inline">{ep.purpose}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden border-t border-[var(--border)] bg-[var(--bg-subtle)]/50"
                  >
                    <div className="grid gap-4 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Group &amp; Auth</div>
                        <div className="mt-1 font-medium text-[var(--text)]">{ep.group}</div>
                        <div className="mt-1"><StatusPill label={ep.auth} tone={ep.auth.includes('ADMIN') ? 'emerald' : ep.auth.includes('TECH') ? 'sky' : 'amber'} /></div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Purpose</div>
                        <div className="mt-1 text-[var(--text)]">{ep.purpose}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Params / Body</div>
                        <div className="mt-1 font-mono text-[11px] text-[var(--text)]">{ep.params}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Response &amp; Screen</div>
                        <div className="mt-1 text-[var(--text)]">{ep.response}</div>
                        <div className="mt-1 font-mono text-[10.5px] text-[#147D72] dark:text-[#35B7A1]">{ep.screen}</div>
                      </div>
                    </div>
                    <div className="flex justify-end border-t border-[var(--border)] px-4 py-2">
                      <button
                        onClick={() => copyPath(ep.path, key)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] hover:border-[#147D72]"
                      >
                        {copiedKey === key ? <><Check className="h-3 w-3 text-[#35B7A1]" /> Copied</> : <><Copy className="h-3 w-3" /> Copy /api/v1 Path</>}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <PrevNextBar />
    </div>
  );
}
