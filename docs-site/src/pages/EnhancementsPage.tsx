import { CheckCircle2, Sparkles } from 'lucide-react';
import { ENHANCEMENTS } from '../data/siteData';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

const IMPLEMENTED_BASELINE = [
  'Decoupled Laravel 12 REST API + React 19 / TypeScript / Vite 8 / Tailwind v4 SPA',
  'Sanctum Bearer Auth, RBAC (SUPER_ADMIN, TECHNICIAN, non-login VENDOR), policy-driven OTP & email activation',
  '4-step technician registration with Leaflet map pin picker & camera-only live selfie + 5-doc KYC',
  'Public supplier application, physical visit checklist, private supplier docs & verification modal',
  'Universal 2-level categories, SPHERE PARTS multi-image catalogue, auto stock status & Excel bulk import',
  'Segregated OUR_STOCK / SUPPLIER_STOCK dual inventory & immutable stock_movements ledger',
  'Parts requests → GST quotations & revisions → POs → Orders → Manual offline payment verify → DomPDF invoices',
  'Packing & unboxing video evidence (<= 50 MB), courier dispatch, delivery confirmation & dispute claims',
  '12 CSV-exportable reports, audit logs, 20 email-enabled notification events, profile/session security & theme config',
];

export function EnhancementsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Volume 13"
        title="Future Enhancements & Roadmap"
        description="Strict separation between already-implemented baseline features and recommended fixes, UX gaps, scalability improvements, and proposed future capabilities."
        breadcrumb={['Future Enhancements']}
        badge="Recommendations Only"
      />

      {/* Implemented Baseline */}
      <section className="mb-8 rounded-3xl border border-[#147D72]/40 bg-[#147D72]/10 p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-[var(--text)]">
            <CheckCircle2 className="h-5 w-5 text-[#147D72] dark:text-[#35B7A1]" /> Already Implemented Baseline
          </h2>
          <StatusPill label="Implemented" tone="emerald" />
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {IMPLEMENTED_BASELINE.map((b) => (
            <div key={b} className="surface-card rounded-xl p-3 text-xs text-[var(--text)]">✓ {b}</div>
          ))}
        </div>
      </section>

      {/* Recommendations */}
      <div className="space-y-6">
        {ENHANCEMENTS.map((group, gi) => (
          <section key={group.priority} className="surface-card rounded-3xl p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-[var(--text)]">
                <Sparkles className="h-4 w-4 text-[#D9B77E]" /> {group.priority}
              </h2>
              <StatusPill label={group.badge} tone={gi === 0 ? 'rose' : gi === 3 ? 'sky' : 'amber'} />
            </div>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {group.items.map((item) => (
                <li key={item} className="surface-subtle rounded-xl px-4 py-3 text-xs leading-relaxed text-[var(--text)]">
                  • {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <PrevNextBar />
    </div>
  );
}
