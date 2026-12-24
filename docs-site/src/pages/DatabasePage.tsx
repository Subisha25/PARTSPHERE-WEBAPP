import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Database, KeyRound, Link2, Search } from 'lucide-react';
import dbTables from '../data/dbTables.json';
import migrations from '../data/migrations.json';
import { ENUMS_DATA } from '../data/siteData';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

type Tab = 'tables' | 'er' | 'migrations' | 'enums';

export function DatabasePage() {
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>('tables');
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('ALL');
  const initialTable = params.get('table') || 'parts';
  const [selectedName, setSelectedName] = useState(initialTable);

  useEffect(() => {
    const t = params.get('table');
    if (t && dbTables.some((x) => x.name === t)) {
      setSelectedName(t);
      setTab('tables');
    }
  }, [params]);

  const domains = useMemo(() => ['ALL', ...Array.from(new Set(dbTables.map((t) => t.domain)))], []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dbTables.filter((t) => {
      if (domainFilter !== 'ALL' && t.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.model || '').toLowerCase().includes(q) ||
        t.columns.some((c) => c.name.toLowerCase().includes(q))
      );
    });
  }, [search, domainFilter]);

  const selected = dbTables.find((t) => t.name === selectedName) ?? filtered[0] ?? dbTables[0];

  const referencedBy = useMemo(
    () => dbTables.filter((t) => t.fks.includes(selected.name) && t.name !== selected.name),
    [selected]
  );

  const pickTable = (name: string) => {
    setSelectedName(name);
    setParams({ table: name });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Volume 06"
        title="Database Explorer"
        description="Complete schema across all 45 documented tables (643 columns), 37 Eloquent models, 20 migrations, 4 PHP Enums, and interactive foreign-key relationship explorer."
        breadcrumb={['Database']}
        badge="18/20 Applied in SQLite"
      />

      {/* Migration Drift Warning */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#D9B77E]/45 bg-[#D9B77E]/12 p-4 text-xs leading-relaxed text-[var(--text)]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A611C] dark:text-[#D9B77E]" />
        <div>
          <strong>Migration Status (Read-Only Verified on <code>database.sqlite</code>):</strong> 18 of 20 migrations are applied (batch 1).
          Pending: <strong>M19</strong> (<code>2026_12_23_160001_upgrade_to_universal_sphere_parts</code>) &amp;{' '}
          <strong>M20</strong> (<code>2026_12_23_180001_workflow_simplification_and_enhancements</code>). Affected columns are tagged below.
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {([
          ['tables', 'Tables & Columns (45)'],
          ['er', 'ER Relationship Map'],
          ['migrations', 'Migrations Tracker (20)'],
          ['enums', 'Enums & Seeders'],
        ] as [Tab, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === key
                ? 'bg-gradient-to-r from-[#147D72] to-[#0F665D] text-white shadow-md'
                : 'surface-card text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'tables' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Table List */}
          <div className="space-y-3 lg:col-span-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search table or column name..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text)] outline-none focus:border-[#147D72]"
              />
            </div>
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[#147D72]"
            >
              {domains.map((d) => (
                <option key={d} value={d}>{d === 'ALL' ? 'All Domains (45 tables)' : d}</option>
              ))}
            </select>

            <div className="surface-card max-h-[68vh] overflow-y-auto rounded-2xl p-2">
              {filtered.map((t) => {
                const act = t.name === selected.name;
                return (
                  <button
                    key={t.name}
                    onClick={() => pickTable(t.name)}
                    className={`mb-1 flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition ${
                      act ? 'bg-[#147D72] text-white' : 'hover:bg-[var(--bg-subtle)] text-[var(--text)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-bold">{t.name}</div>
                      <div className={`truncate text-[10px] ${act ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>
                        {t.domain} • {t.columns.length} cols
                      </div>
                    </div>
                    {t.pendingTags.length > 0 && (
                      <span className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${act ? 'bg-white/25 text-white' : 'bg-[#D9B77E]/25 text-[#8A611C] dark:text-[#D9B77E]'}`}>
                        {t.pendingTags.join('/')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Table Detail */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="surface-card rounded-3xl p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-[#147D72] dark:text-[#35B7A1]" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#147D72] dark:text-[#35B7A1]">{selected.domain}</span>
                    </div>
                    <h2 className="mt-1 font-mono text-2xl font-extrabold text-[var(--text)]">{selected.name}</h2>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">{selected.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.model && <StatusPill label={`Model: ${selected.model}`} tone="petrol" />}
                    {selected.hasSoftDeletes && <StatusPill label="SoftDeletes" tone="sky" />}
                    {selected.pendingTags.map((tg) => (
                      <StatusPill key={tg} label={`Altered by ${tg} (Pending)`} tone="amber" />
                    ))}
                  </div>
                </div>

                {/* FK Connections */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="surface-subtle rounded-xl p-3">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">References (Outgoing FKs)</div>
                    {selected.fks.length === 0 ? (
                      <span className="text-xs text-[var(--text-muted)]">None</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {selected.fks.map((fk) => (
                          <button
                            key={fk}
                            onClick={() => pickTable(fk)}
                            className="rounded-md border border-[#147D72]/35 bg-[#147D72]/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#147D72] hover:bg-[#147D72]/20 dark:text-[#35B7A1]"
                          >
                            → {fk}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="surface-subtle rounded-xl p-3">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Referenced By (Incoming FKs)</div>
                    {referencedBy.length === 0 ? (
                      <span className="text-xs text-[var(--text-muted)]">None</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {referencedBy.map((rb) => (
                          <button
                            key={rb.name}
                            onClick={() => pickTable(rb.name)}
                            className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--text)] hover:border-[#147D72]"
                          >
                            ← {rb.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Columns Table */}
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[#102A35] text-white">
                        <th className="rounded-tl-lg px-3 py-2 font-semibold">Column</th>
                        <th className="px-3 py-2 font-semibold">Type</th>
                        <th className="px-3 py-2 text-center font-semibold">Nullable</th>
                        <th className="rounded-tr-lg px-3 py-2 font-semibold">Keys / Tags</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {selected.columns.map((c) => (
                        <tr key={c.name} className="hover:bg-[var(--bg-subtle)]/50">
                          <td className="px-3 py-2 font-mono text-[11.5px] font-semibold text-[var(--text)]">{c.name}</td>
                          <td className="px-3 py-2 font-mono text-[11px] text-[var(--text-muted)]">{c.type}</td>
                          <td className="px-3 py-2 text-center text-[11px]">{c.nullable ? 'YES' : 'NO'}</td>
                          <td className="px-3 py-2">
                            <div className="flex flex-wrap gap-1">
                              {c.pk && <StatusPill label="PK" tone="amber" />}
                              {c.fk && (
                                <button onClick={() => pickTable(c.fk!)} className="rounded-full border border-sky-500/35 bg-sky-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-600 dark:text-sky-300">
                                  FK → {c.fk}
                                </button>
                              )}
                              {c.unique && <StatusPill label="UNIQUE" tone="emerald" />}
                              {c.index && <StatusPill label="INDEX" tone="petrol" />}
                              {c.tag && <StatusPill label={c.tag} tone="rose" />}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}

      {tab === 'er' && (
        <div className="surface-card blueprint-grid rounded-3xl p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text)]">Interactive Entity Relationship Explorer</h2>
              <p className="text-xs text-[var(--text-muted)]">Select a domain table to visualize its direct foreign-key parents and children.</p>
            </div>
            <select
              value={selected.name}
              onChange={(e) => pickTable(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-xs text-[var(--text)]"
            >
              {dbTables.map((t) => <option key={t.name} value={t.name}>{t.name}</option>)}
            </select>
          </div>

          <div className="grid items-center gap-6 py-6 md:grid-cols-3">
            {/* Parents */}
            <div className="space-y-2.5">
              <div className="text-center text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Parent Tables (FK Targets)</div>
              {selected.fks.length === 0 ? (
                <div className="surface-subtle rounded-xl p-4 text-center text-xs text-[var(--text-muted)]">Root entity (no outgoing FKs)</div>
              ) : (
                selected.fks.map((fk) => (
                  <button
                    key={fk}
                    onClick={() => pickTable(fk)}
                    className="surface-card flex w-full items-center justify-between rounded-xl px-4 py-3 text-left font-mono text-xs font-bold text-[var(--text)] hover:border-[#147D72]"
                  >
                    <span className="flex items-center gap-2"><KeyRound className="h-3.5 w-3.5 text-[#D9B77E]" /> {fk}</span>
                    <span className="text-[#35B7A1]">1 → N</span>
                  </button>
                ))
              )}
            </div>

            {/* Focus Table */}
            <motion.div
              key={selected.name}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-2xl border-2 border-[#35B7A1] bg-gradient-to-br from-[#102A35] to-[#0F4F4B] p-6 text-center text-white shadow-xl"
            >
              <Database className="mx-auto h-6 w-6 text-[#35B7A1]" />
              <div className="mt-2 font-mono text-lg font-extrabold">{selected.name}</div>
              <div className="mt-1 text-xs text-[#CBD8D2]">{selected.domain}</div>
              <div className="mt-3 flex justify-center gap-2 text-[10px]">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5">{selected.columns.length} columns</span>
                <span className="rounded-full bg-[#D9B77E]/25 px-2.5 py-0.5 text-[#D9B77E]">{selected.fks.length} out • {referencedBy.length} in</span>
              </div>
              <button onClick={() => setTab('tables')} className="mt-4 rounded-lg bg-[#35B7A1]/20 px-3 py-1.5 text-[11px] font-semibold text-[#35B7A1] hover:bg-[#35B7A1]/30">
                Inspect Columns
              </button>
            </motion.div>

            {/* Children */}
            <div className="space-y-2.5">
              <div className="text-center text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Child Tables (Referencing)</div>
              {referencedBy.length === 0 ? (
                <div className="surface-subtle rounded-xl p-4 text-center text-xs text-[var(--text-muted)]">Leaf entity (no child FKs)</div>
              ) : (
                referencedBy.map((rb) => (
                  <button
                    key={rb.name}
                    onClick={() => pickTable(rb.name)}
                    className="surface-card flex w-full items-center justify-between rounded-xl px-4 py-3 text-left font-mono text-xs font-bold text-[var(--text)] hover:border-[#147D72]"
                  >
                    <span className="flex items-center gap-2"><Link2 className="h-3.5 w-3.5 text-[#35B7A1]" /> {rb.name}</span>
                    <span className="text-[var(--text-muted)]">{rb.columns.length}c</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'migrations' && (
        <div className="surface-card overflow-x-auto rounded-3xl p-6">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[#102A35] text-white">
                <th className="rounded-tl-lg px-3 py-2.5 font-semibold">#</th>
                <th className="px-3 py-2.5 font-semibold">Migration File</th>
                <th className="px-3 py-2.5 font-semibold">SQLite Status</th>
                <th className="rounded-tr-lg px-3 py-2.5 font-semibold">Tables Created / Altered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {migrations.map((m) => (
                <tr key={m.num} className={!m.applied ? 'bg-[#D9B77E]/10' : ''}>
                  <td className="px-3 py-2.5 font-mono font-bold text-[var(--text)]">{m.num}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text)]">{m.file}</td>
                  <td className="px-3 py-2.5">
                    {m.applied ? (
                      <StatusPill label="Applied" tone="emerald" />
                    ) : (
                      <StatusPill label="PENDING" tone="amber" />
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--text-muted)]">{m.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'enums' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {ENUMS_DATA.map((e) => (
              <div key={e.name} className="surface-card rounded-2xl p-5">
                <h3 className="font-mono text-base font-extrabold text-[#147D72] dark:text-[#35B7A1]">{e.name}</h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {e.values.map((v) => <StatusPill key={v} label={v} tone="petrol" />)}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">{e.notes}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#147D72]" /><h3 className="font-display text-sm font-bold text-[var(--text)]">DatabaseSeeder.php</h3></div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                Idempotent. Creates initial <code>SUPER_ADMIN</code> only if none exists (sets <code>must_change_password = true</code>), seeds <strong>11 settings</strong>, <strong>8 automotive categories</strong>, and <strong>10 vehicle brands</strong>. Intentionally seeds zero vendor logins or dummy orders.
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-[#D9B77E]" /><h3 className="font-display text-sm font-bold text-[var(--text)]">CategorySubcategorySeeder.php</h3></div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                <strong>Not called by DatabaseSeeder!</strong> Run explicitly via <code>php artisan db:seed --class=CategorySubcategorySeeder</code> to seed <strong>7 universal industries</strong> (Vehicles, Home Appliances, Electronics, Industrial Equipment, Electrical Items, Plumbing, Power Tools &amp; Machinery) and <strong>46 subcategories</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      <PrevNextBar />
    </div>
  );
}
