import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ChevronDown, ShieldAlert, Terminal } from 'lucide-react';
import defects from '../data/defects.json';
import { TEST_SUITES } from '../data/siteData';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

export function TestingPage() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<'defects' | 'tests'>(params.get('tab') === 'tests' ? 'tests' : 'defects');
  const [sevFilter, setSevFilter] = useState('ALL');
  const [openSuite, setOpenSuite] = useState<string | null>(TEST_SUITES[0].file);

  const filteredDefects = defects.filter((d) => sevFilter === 'ALL' || d.severity === sevFilter);

  return (
    <div>
      <PageHeader
        eyebrow="Volume 11"
        title="Testing & Validation"
        description="Automated PHPUnit 11 test inventory (34 tests across 9 files), coverage gaps, validation commands, and the 17-item source-verified Defect Register."
        breadcrumb={['Testing']}
        badge="34 Tests • 17 Defects"
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setTab('defects')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${tab === 'defects' ? 'bg-gradient-to-r from-[#147D72] to-[#0F665D] text-white shadow' : 'surface-card text-[var(--text-muted)]'}`}
        >
          Defect Register ({defects.length})
        </button>
        <button
          onClick={() => setTab('tests')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${tab === 'tests' ? 'bg-gradient-to-r from-[#147D72] to-[#0F665D] text-white shadow' : 'surface-card text-[var(--text-muted)]'}`}
        >
          Automated Test Suites (34 Tests)
        </button>
      </div>

      {tab === 'defects' ? (
        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            {['ALL', 'High / Security', 'Medium'].map((s) => (
              <button
                key={s}
                onClick={() => setSevFilter(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  sevFilter === s ? 'bg-[#102A35] text-white dark:bg-[#35B7A1]/20 dark:text-[#35B7A1]' : 'surface-card text-[var(--text-muted)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredDefects.map((d) => (
              <div key={d.id} className="surface-card rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className={`h-4 w-4 ${d.severity.includes('High') ? 'text-rose-500' : 'text-[#D9B77E]'}`} />
                    <span className="font-mono text-xs font-extrabold text-[var(--text)]">{d.id}</span>
                    <StatusPill label={d.severity} tone={d.severity.includes('High') ? 'rose' : 'amber'} />
                    <StatusPill label={d.area} tone="petrol" />
                  </div>
                  <span className="font-mono text-[10.5px] text-[var(--text-muted)]">{d.location}</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--text)]">{d.issue}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 surface-card rounded-2xl p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#D9B77E]" />
              <h3 className="font-display text-sm font-bold text-[var(--text)]">Low Priority / Minor Issues</h3>
            </div>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-[var(--text-muted)]">
              <li><code>LoginPage</code> / <code>LoginRequest</code> permit <code>min:6</code> password vs <code>min:8</code> on registration &amp; activation.</li>
              <li><code>AdminCatalogueController::compatibilities</code> drops pagination <code>meta</code>.</li>
              <li><code>AdminTechnicianController::store</code> sets <code>mobile_verification_status='VERIFIED'</code> with <code>mobile_verified_at=null</code>.</li>
              <li><code>ProfileAndSecurityController::update</code> hardcodes <code>mobile_changed =&gt; true</code> even when only email changed.</li>
              <li><code>CategoryController::listSubcategories</code> has an N+1 <code>parts_count</code> query.</li>
              <li>Unbounded <code>-&gt;get()</code> on orders, payments, invoices, quotations, procurement, fulfilment &amp; disputes lists.</li>
              <li>Missing streaming endpoints for <code>VendorPayment::$receipt_file_path</code> and <code>Dispute::$evidence_paths</code>.</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[var(--text)]">
              <Terminal className="h-4 w-4 text-[#147D72] dark:text-[#35B7A1]" /> Validation Commands (Non-Destructive)
            </div>
            <pre className="overflow-x-auto rounded-xl bg-[#08181f] p-3 font-mono text-[11px] text-[#35B7A1]">
{`# Backend PHPUnit suite
cd backend && php artisan test

# Frontend type-check, build & lint (0 automated frontend tests)
cd frontend && npm run build && npm run lint`}
            </pre>
          </div>

          <div className="space-y-2">
            {TEST_SUITES.map((s) => {
              const isOpen = openSuite === s.file;
              return (
                <div key={s.file} className="surface-card overflow-hidden rounded-2xl">
                  <button
                    onClick={() => setOpenSuite(isOpen ? null : s.file)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-[var(--bg-subtle)]/50"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-[#147D72] dark:text-[#35B7A1]" />
                      <span className="font-mono text-xs font-bold text-[var(--text)]">{s.file}</span>
                      <StatusPill label={s.type} tone={s.type === 'Feature' ? 'emerald' : 'petrol'} />
                      <StatusPill label={`${s.count} test${s.count > 1 ? 's' : ''}`} tone="sky" />
                    </div>
                    <ChevronDown className={`h-4 w-4 text-[var(--text-muted)] transition ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-[var(--border)] bg-[var(--bg-subtle)]/40 px-5 py-3"
                      >
                        <ul className="space-y-1.5">
                          {s.methods.map((m) => (
                            <li key={m} className="font-mono text-[11px] text-[var(--text)]">✓ {m}</li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <PrevNextBar />
    </div>
  );
}
