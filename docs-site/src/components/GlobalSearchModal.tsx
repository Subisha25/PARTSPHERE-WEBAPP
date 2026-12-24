import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Boxes, Code2, Database, GitBranch, Monitor, Search, ShieldAlert, X } from 'lucide-react';
import modulesRaw from '../data/modulesRaw.json';
import dbTables from '../data/dbTables.json';
import apiEndpoints from '../data/apiEndpoints.json';
import uiScreens from '../data/uiScreens.json';
import volumes from '../data/volumes.json';
import defects from '../data/defects.json';
import { WORKFLOWS } from '../data/siteData';

interface SearchEntry {
  kind: 'Module' | 'Table' | 'API' | 'Screen' | 'Workflow' | 'Volume' | 'Defect';
  title: string;
  subtitle: string;
  path: string;
  keywords: string;
}

const KIND_ICON = {
  Module: Boxes,
  Table: Database,
  API: Code2,
  Screen: Monitor,
  Workflow: GitBranch,
  Volume: BookOpen,
  Defect: ShieldAlert,
};

const KIND_COLOR: Record<SearchEntry['kind'], string> = {
  Module: 'bg-[#147D72]/15 text-[#147D72] dark:text-[#35B7A1]',
  Table: 'bg-[#102A35]/15 text-[#102A35] dark:bg-[#35B7A1]/15 dark:text-[#35B7A1]',
  API: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
  Screen: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
  Workflow: 'bg-amber-500/15 text-amber-700 dark:text-[#D9B77E]',
  Volume: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  Defect: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
};

export function GlobalSearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const index = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [];
    for (const m of modulesRaw) {
      entries.push({
        kind: 'Module',
        title: `Module ${m.number}: ${m.name}`,
        subtitle: m.fields.purpose || '',
        path: `/modules/${m.slug}`,
        keywords: `${m.name} ${Object.values(m.fields).join(' ')}`.toLowerCase(),
      });
    }
    for (const t of dbTables) {
      entries.push({
        kind: 'Table',
        title: t.name,
        subtitle: `${t.domain} • ${t.columns.length} cols — ${t.description}`,
        path: `/database?table=${encodeURIComponent(t.name)}`,
        keywords: `${t.name} ${t.domain} ${t.model || ''} ${t.description} ${t.columns.map((c) => c.name).join(' ')}`.toLowerCase(),
      });
    }
    for (const a of apiEndpoints) {
      entries.push({
        kind: 'API',
        title: `${a.method} ${a.path}`,
        subtitle: `${a.group} — ${a.purpose}`,
        path: `/api?q=${encodeURIComponent(a.path)}`,
        keywords: `${a.method} ${a.path} ${a.group} ${a.purpose} ${a.params || ''} ${a.screen || ''}`.toLowerCase(),
      });
    }
    for (const s of uiScreens) {
      entries.push({
        kind: 'Screen',
        title: s.fileAndRoute,
        subtitle: `${s.group} — ${s.purpose}`,
        path: `/ui-screens?q=${encodeURIComponent(s.fileAndRoute.split(' ')[0])}`,
        keywords: `${s.fileAndRoute} ${s.group} ${s.purpose} ${s.apis} ${s.notes}`.toLowerCase(),
      });
    }
    for (const w of WORKFLOWS) {
      entries.push({
        kind: 'Workflow',
        title: w.title,
        subtitle: `${w.category} • ${w.steps.length} steps`,
        path: `/workflows?flow=${w.id}`,
        keywords: `${w.title} ${w.category} ${w.description} ${w.steps.map((s) => `${s.title} ${s.summary}`).join(' ')}`.toLowerCase(),
      });
    }
    for (const v of volumes) {
      entries.push({
        kind: 'Volume',
        title: `Vol ${v.number}: ${v.title}`,
        subtitle: `${v.audience} — ${v.description}`,
        path: `/library?vol=${v.number}`,
        keywords: `${v.title} ${v.description} ${v.searchText}`.toLowerCase(),
      });
    }
    for (const d of defects) {
      entries.push({
        kind: 'Defect',
        title: `${d.id}: ${d.area}`,
        subtitle: `${d.severity} — ${d.issue}`,
        path: `/testing?tab=defects`,
        keywords: `${d.id} ${d.area} ${d.severity} ${d.issue} ${d.location}`.toLowerCase(),
      });
    }
    return entries;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...index.filter((e) => e.kind === 'Module').slice(0, 3),
        ...index.filter((e) => e.kind === 'Workflow').slice(0, 2),
        ...index.filter((e) => e.kind === 'Table' && ['users', 'parts', 'orders'].includes(e.title)),
      ];
    }
    const terms = q.split(/\s+/).filter(Boolean);
    return index
      .filter((e) => terms.every((t) => e.keywords.includes(t)))
      .slice(0, 24);
  }, [index, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(results.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[activeIdx]) {
        navigate(results[activeIdx].path);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, activeIdx, navigate, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#07141a]/70 p-4 pt-[10vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="surface-card w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
              <Search className="h-5 w-5 text-[#147D72] dark:text-[#35B7A1]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 19 modules, 45 DB tables, 127 API routes, 37 screens, 14 volumes, 17 defects..."
                className="w-full bg-transparent text-sm text-[var(--text)] placeholder-[var(--text-muted)] outline-none"
              />
              <button onClick={onClose} className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]" aria-label="Close search">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[58vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-[var(--text-muted)]">
                  No matches for &ldquo;{query}&rdquo;. Try <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">OUR_STOCK</code>, <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">invoices</code>, or <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">DEF-02</code>.
                </div>
              ) : (
                results.map((r, i) => {
                  const Icon = KIND_ICON[r.kind];
                  const active = i === activeIdx;
                  return (
                    <button
                      key={`${r.kind}-${r.title}-${i}`}
                      onMouseEnter={() => setActiveIdx(i)}
                      onClick={() => {
                        navigate(r.path);
                        onClose();
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        active ? 'bg-[#147D72]/12 dark:bg-[#35B7A1]/14' : 'hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${KIND_COLOR[r.kind]}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-mono text-xs font-semibold text-[var(--text)]">{r.title}</span>
                          <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${KIND_COLOR[r.kind]}`}>{r.kind}</span>
                        </div>
                        <div className="truncate text-xs text-[var(--text-muted)]">{r.subtitle}</div>
                      </div>
                      <ArrowRight className={`h-4 w-4 shrink-0 ${active ? 'text-[#147D72] dark:text-[#35B7A1]' : 'text-[var(--text-muted)]/40'}`} />
                    </button>
                  );
                })
              )}
            </div>
            <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
              <span>↑↓ Navigate • Enter Open • Esc Close</span>
              <span>{index.length} indexed records</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
