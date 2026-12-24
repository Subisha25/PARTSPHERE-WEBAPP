import { motion } from 'framer-motion';
import { AlertTriangle, Building2, CheckCircle2, ShieldCheck, Target, Users } from 'lucide-react';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Strict Identity Verification (KYC)',
    desc: 'Technicians self-register with optional policy-driven OTP and must submit 5 mandatory KYC documents including a camera-only live selfie before unlocking parts requests.',
  },
  {
    icon: Building2,
    title: 'Admin-Only Supplier Control',
    desc: 'Suppliers can apply publicly or be added by Super Admin, but intentionally have ZERO login access (UserRole::VENDOR->canLogin() === false).',
  },
  {
    icon: Target,
    title: 'Separated Dual Inventory',
    desc: 'OUR_STOCK (warehouse_stock) is strictly segregated from SUPPLIER_STOCK (vendor_stock). Supplier stock is never counted as warehouse stock until purchased, received, and inspected.',
  },
  {
    icon: CheckCircle2,
    title: 'Evidence-Backed Fulfilment',
    desc: 'Offline payments are manually verified against bank statements before issuing locked FINAL TAX INVOICE PDFs. Packing and unboxing videos (<= 50 MB) protect both sides.',
  },
];

const FACTSHEET = [
  ['Platform Name', 'PARTSPHERE / SPHERE PARTS'],
  ['Brand Tagline', 'Verified Parts. Trusted Supply. — The Right Part. The Right Fit.'],
  ['Architecture', 'Decoupled React 19 SPA + Laravel 12 REST API (/api/v1/*)'],
  ['Database Schema', '45 Tables • 643 Columns • 37 Eloquent Models • 20 Migrations'],
  ['Local SQLite Status', '18/20 applied — M19 & M20 pending at analysis time'],
  ['Backend Surface', '27 API V1 Controllers • 7 Services • 8 FormRequests • 4 Policies • 3 Middleware'],
  ['Frontend Surface', '37 Page Files (34 Routed, 3 Orphaned) • 14 Active + 4 Unused Landing Sections'],
  ['Document Prefixes', 'PR- • QT- • ORD- • PO- • DSP- • SUP- • PS-PI- • PS-INV-'],
  ['Email Notification Events', '20 events (NotificationService::EMAIL_EVENTS)'],
  ['Report Types (CSV)', '12 reports with 500-row cap & CSV download'],
  ['Automated Tests', '34 PHPUnit tests (33 Feature + 1 Unit); 0 frontend tests'],
];

export function ProjectOverviewPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Volume 01 & 02"
        title="Project Overview"
        description="Business problem, platform purpose, universal multi-industry evolution, stakeholders, scope, and verified project factsheet."
        breadcrumb={['Project Overview']}
        badge="Implemented Baseline"
      />

      {/* Migration Alert */}
      <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#D9B77E]/45 bg-[#D9B77E]/12 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#8A611C] dark:text-[#D9B77E]" />
        <div className="text-sm leading-relaxed text-[var(--text)]">
          <strong>Source-Code &amp; Environment Accuracy Notice:</strong> Legacy root markdown files describe earlier automotive-only phases.
          This portal reflects the actual evolved codebase — including universal <strong>SPHERE PARTS</strong> upgrades.
          At analysis time, local <code className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-xs">database.sqlite</code> had{' '}
          <strong>18/20 migrations applied</strong>; migrations <strong>#19</strong> (<code>160001_upgrade_to_universal_sphere_parts</code>) and{' '}
          <strong>#20</strong> (<code>180001_workflow_simplification_and_enhancements</code>) were pending.
        </div>
      </div>

      {/* Business Problem & Purpose */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text)]">Business Problem</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
            Independent workshops and service technicians frequently face unverified suppliers, opaque pricing, counterfeit or mismatched parts,
            zero delivery evidence, and informal payment/invoice records. Managing automotive, appliance, electronics, and industrial spare parts
            across disconnected chats and spreadsheets causes high dispute risk and stock errors.
          </p>
        </section>
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text)]">Platform Purpose &amp; Scope</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
            PARTSPHERE centralizes the entire B2B spare-parts supply chain under a <strong>Super Admin-moderated trust model</strong>.
            Originally built for automotive spare parts (Phases 1–7), M19 and M20 evolved it into a multi-industry platform covering
            <strong> Vehicles, Home Appliances, Electronics, Industrial Equipment, Electrical Items, Plumbing, and Power Tools &amp; Machinery</strong>.
          </p>
        </section>
      </div>

      {/* Pillars */}
      <section className="mt-8">
        <h2 className="font-display mb-4 text-xl font-extrabold text-[var(--text)]">Core Implemented Capabilities</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="surface-card rounded-2xl p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#147D72]/15 text-[#147D72] dark:text-[#35B7A1]">
                <p.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-base font-bold text-[var(--text)]">{p.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stakeholders */}
      <section className="mt-8 surface-card rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#147D72] dark:text-[#35B7A1]" />
          <h2 className="font-display text-xl font-bold text-[var(--text)]">Core Stakeholders</h2>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <th className="py-2.5 pr-4 font-semibold">Stakeholder</th>
                <th className="py-2.5 pr-4 font-semibold">Login Access</th>
                <th className="py-2.5 font-semibold">Primary Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              <tr>
                <td className="py-3 pr-4 font-mono font-bold text-[var(--text)]">SUPER_ADMIN</td>
                <td className="py-3 pr-4"><StatusPill label="Yes (admin:*)" tone="emerald" /></td>
                <td className="py-3 text-[var(--text-muted)]">Full governance: KYC, suppliers, SPHERE PARTS &amp; Excel import, dual stock, quotes, POs, payment verify, invoices, dispatch, disputes, reports &amp; audit logs.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono font-bold text-[var(--text)]">TECHNICIAN</td>
                <td className="py-3 pr-4"><StatusPill label="Yes (technician:*)" tone="sky" /></td>
                <td className="py-3 text-[var(--text-muted)]">Onboarding, 5-doc KYC + camera selfie, multi-item parts requests, quotation response, offline payment submission, unboxing evidence, delivery confirmation &amp; disputes.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono font-bold text-[var(--text)]">VENDOR</td>
                <td className="py-3 pr-4"><StatusPill label="NO — Strictly Blocked" tone="rose" /></td>
                <td className="py-3 text-[var(--text-muted)]">Business records in <code>vendors</code> table only. Self-application creates zero <code>users</code> rows; managed exclusively by Super Admin.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[var(--text)]">Public Visitor</td>
                <td className="py-3 pr-4"><StatusPill label="Unauthenticated" tone="petrol" /></td>
                <td className="py-3 text-[var(--text-muted)]">Landing portal, technician registration, supplier application, email activation link, sign in, public category tree, theme &amp; health check.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Factsheet */}
      <section className="mt-8 surface-card rounded-2xl p-6">
        <h2 className="font-display mb-4 text-xl font-bold text-[var(--text)]">Verified Project Factsheet</h2>
        <div className="divide-y divide-[var(--border)]">
          {FACTSHEET.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-2.5 text-xs sm:grid-cols-3 sm:gap-4">
              <div className="font-semibold text-[var(--text)]">{k}</div>
              <div className="text-[var(--text-muted)] sm:col-span-2">{v}</div>
            </div>
          ))}
        </div>
      </section>

      <PrevNextBar />
    </div>
  );
}
