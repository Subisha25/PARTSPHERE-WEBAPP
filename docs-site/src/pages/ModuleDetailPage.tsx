import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AlertTriangle, Code2, Database, GitBranch, Layers, Shield, Sparkles } from 'lucide-react';
import modulesRaw from '../data/modulesRaw.json';
import { PageHeader, StatusPill } from '../components/PageChrome';

export function ModuleDetailPage() {
  const { slug } = useParams();
  const idx = modulesRaw.findIndex((m) => m.slug === slug);
  const mod = modulesRaw[idx];

  if (!mod) {
    return (
      <div className="surface-card rounded-3xl p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--text)]">Module not found</h1>
        <Link to="/modules" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#147D72] dark:text-[#35B7A1]">
          <ArrowLeft className="h-4 w-4" /> Back to Module Explorer
        </Link>
      </div>
    );
  }

  const prev = idx > 0 ? modulesRaw[idx - 1] : null;
  const next = idx < modulesRaw.length - 1 ? modulesRaw[idx + 1] : null;
  const f: Record<string, string | undefined> = mod.fields;

  const sections: { label: string; key: string; icon: typeof Layers; tone?: 'mono' | 'warn' | 'normal' }[] = [
    { label: 'Module Purpose', key: 'purpose', icon: Sparkles },
    { label: 'Available Features', key: 'available features', icon: Layers },
    { label: 'Features', key: 'features', icon: Layers },
    { label: 'Sub-Features', key: 'sub-features', icon: Layers },
    { label: 'How It Works & Business Rules', key: 'how it works', icon: Shield },
    { label: 'Calculation Formula', key: 'calculation formula', icon: Code2, tone: 'mono' },
    { label: 'Stock Ownership Rule', key: 'stock ownership rule', icon: Shield, tone: 'mono' },
    { label: 'User Interactions', key: 'user interactions', icon: GitBranch },
    { label: 'Inputs / Outputs', key: 'inputs / outputs', icon: Code2 },
    { label: 'Step-by-Step Workflow', key: 'workflow', icon: GitBranch },
    { label: 'Bulk Import Workflow', key: 'workflow (bulk import)', icon: GitBranch },
    { label: 'Accessible Roles', key: 'roles', icon: Shield },
    { label: 'Accessible Roles (Extended)', key: 'accessible roles', icon: Shield },
    { label: 'Known Note / Limitation', key: 'note', icon: AlertTriangle, tone: 'warn' },
  ];

  const tablesList = (f.tables || f['database tables'] || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s.toLowerCase() !== 'none.');

  const endpointsList = (f.endpoints || f['api endpoints'] || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && !s.toLowerCase().startsWith('none'));

  return (
    <div>
      <div className="mb-4">
        <Link to="/modules" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147D72] hover:underline dark:text-[#35B7A1]">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to all 19 modules
        </Link>
      </div>

      <PageHeader
        eyebrow={`Module ${String(mod.number).padStart(2, '0')} of 19`}
        title={mod.name}
        description={f.purpose || 'Implemented platform module verified directly against PARTSPHERE source code.'}
        breadcrumb={['Modules', `M${String(mod.number).padStart(2, '0')}`]}
        badge="Implemented"
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {sections
            .filter((s) => f[s.key])
            .map((s) => (
              <section
                key={s.key}
                className={`rounded-2xl p-5 ${
                  s.tone === 'warn'
                    ? 'border border-[#D9B77E]/45 bg-[#D9B77E]/12'
                    : 'surface-card'
                }`}
              >
                <div className="flex items-center gap-2">
                  <s.icon className={`h-4 w-4 ${s.tone === 'warn' ? 'text-[#8A611C] dark:text-[#D9B77E]' : 'text-[#147D72] dark:text-[#35B7A1]'}`} />
                  <h2 className="font-display text-sm font-bold text-[var(--text)]">{s.label}</h2>
                </div>
                <p
                  className={`mt-2 text-xs leading-relaxed sm:text-[13px] ${
                    s.tone === 'mono'
                      ? 'rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3 font-mono text-[11px] text-[var(--text)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {f[s.key]}
                </p>
              </section>
            ))}
        </div>

        {/* Sidebar Metadata */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2">
              <Database className="h-4 w-4 text-[#147D72] dark:text-[#35B7A1]" />
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text)]">Related DB Tables</h3>
            </div>
            {tablesList.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No direct database tables (client-side module).</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {tablesList.map((t) => {
                  const clean = t.replace(/\.$/, '').split(' ')[0];
                  return (
                    <Link
                      key={t}
                      to={`/database?table=${encodeURIComponent(clean)}`}
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-1 font-mono text-[11px] font-medium text-[var(--text)] transition hover:border-[#147D72] hover:text-[#147D72] dark:hover:text-[#35B7A1]"
                    >
                      {t.replace(/\.$/, '')}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2">
              <Code2 className="h-4 w-4 text-[#147D72] dark:text-[#35B7A1]" />
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text)]">Related API Endpoints</h3>
            </div>
            {endpointsList.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No dedicated backend API endpoints.</p>
            ) : (
              <ul className="space-y-1.5">
                {endpointsList.map((ep) => (
                  <li key={ep}>
                    <Link
                      to={`/api?q=${encodeURIComponent(ep.split(' ').pop()?.replace(/\.$/, '') || '')}`}
                      className="block rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1.5 font-mono text-[10.5px] text-[var(--text)] transition hover:border-[#147D72]"
                    >
                      {ep.replace(/\.$/, '')}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="surface-card rounded-2xl p-5">
            <h3 className="font-display mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text)]">Access Scope</h3>
            <StatusPill label={f.roles || f['accessible roles'] || 'See Doc 08'} tone="emerald" />
          </div>
        </aside>
      </div>

      {/* Module Prev / Next */}
      <div className="mt-10 grid gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-2">
        {prev ? (
          <Link to={`/modules/${prev.slug}`} className="surface-card group flex items-center gap-3 rounded-xl p-4 hover:border-[#147D72]/60">
            <ArrowLeft className="h-4 w-4 text-[#147D72] dark:text-[#35B7A1]" />
            <div>
              <div className="text-[10px] font-semibold uppercase text-[var(--text-muted)]">Previous Module</div>
              <div className="text-xs font-bold text-[var(--text)]">M{String(prev.number).padStart(2, '0')}: {prev.name}</div>
            </div>
          </Link>
        ) : <div />}
        {next && (
          <Link to={`/modules/${next.slug}`} className="surface-card group flex items-center justify-end gap-3 rounded-xl p-4 text-right hover:border-[#147D72]/60">
            <div>
              <div className="text-[10px] font-semibold uppercase text-[var(--text-muted)]">Next Module</div>
              <div className="text-xs font-bold text-[var(--text)]">M{String(next.number).padStart(2, '0')}: {next.name}</div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#147D72] dark:text-[#35B7A1]" />
          </Link>
        )}
      </div>
    </div>
  );
}
