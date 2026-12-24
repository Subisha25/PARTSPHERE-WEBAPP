import { useState } from 'react';
import { motion } from 'framer-motion';
import { Ban, CheckCircle2, Globe, ShieldAlert, ShieldCheck, Wrench } from 'lucide-react';
import permissions from '../data/permissions.json';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

const ROLES = [
  {
    id: 'SUPER_ADMIN',
    title: 'Super Admin',
    icon: ShieldCheck,
    badge: 'Login Allowed • admin:*',
    tone: 'emerald' as const,
    dashboard: '/admin/dashboard (22 KPIs, 2 Recharts BarCharts, 8 audit logs, DB summary)',
    menus: [
      'Overview: Admin Dashboard, Reports',
      'Technicians & Suppliers: Management & Verification queues (with live badge counts)',
      'SPHERE PARTS: Parts Catalogue, Categories, Subcategories',
      'Stock Management: Our Stock, Supplier Stock',
      'Requests & Orders: Parts Requests, Orders, Supplier Procurement, Supplier Purchases, Invoices',
      'Fulfilment & Claims: Packing Evidence, Courier & Shipments, Delivery Evidence, Dispute Management',
      'System: Audit Logs, My Profile, Theme Settings',
    ],
    permissions: [
      'Full access to all /api/v1/admin/* endpoints and private media streaming',
      'Approve/reject/suspend technicians and verify/reject suppliers',
      'Create & bulk-import SPHERE PARTS (.xlsx) and manage dual inventory',
      'Issue quotations, POs, verify offline payments & generate locked FINAL TAX INVOICE',
      'Upload packing evidence, dispatch orders, resolve disputes & export CSV reports',
    ],
    restrictions: [
      'Cannot create a duplicate initial Super Admin via php artisan admin:create',
      'Cannot verify a technician with fewer than 5 uploaded document rows',
      'Cannot re-inspect or edit a Purchase Order already marked INSPECTED',
      'Cannot verify a payment below order.grand_total or already VERIFIED',
    ],
  },
  {
    id: 'TECHNICIAN',
    title: 'Technician',
    icon: Wrench,
    badge: 'Login Allowed • technician:*',
    tone: 'sky' as const,
    dashboard: '/technician/dashboard (Verification alert banner, 5 KPI cards, 5 recent notifications)',
    menus: [
      'Workspace: Technician Dashboard, My Profile',
      'Verification & Requests: My Verification, Parts Requests',
      'Orders & Delivery: My Orders, Invoices & Payments, Deliveries & Unboxing, Discrepancy Claims',
      'Additional routed page (not in sidebar): /technician/quotations',
    ],
    permissions: [
      'Pre-verification: view dashboard, upload 5 KYC docs (camera-only selfie), submit for review, browse active catalogue (no cost/vendor)',
      'VERIFIED only: create 1–25 item parts requests (+ photos), respond to non-draft quotes (Accept / Decline / Revise)',
      'Submit offline payments (+ screenshot), download own PROFORMA & FINAL PDFs',
      'Upload unboxing video/photos (<= 50 MB), confirm delivery (COMPLETED) & raise discrepancy claims',
    ],
    restrictions: [
      'Unverified technicians are strictly blocked (403) by verified.technician middleware from requests, quotes, orders, payments & disputes',
      'Cannot modify KYC documents once VERIFIED (403)',
      'Cannot view draft quotations, purchase_price, supplier details, or other users’ records',
      'Cannot verify own payments or alter order prices/quantities',
    ],
  },
  {
    id: 'VENDOR',
    title: 'Vendor / Supplier',
    icon: Ban,
    badge: 'NO LOGIN ACCESS • BLOCKED',
    tone: 'rose' as const,
    dashboard: 'None — Vendors do NOT have accounts, passwords, or dashboards.',
    menus: ['Zero authenticated routes or sidebar menus exist for vendors.'],
    permissions: [
      'Public intake only: anyone can submit a 3-field application via /supplier-register or /vendor-register',
      'Creates a PENDING row in vendors table (SUP-YYYY-XXXXX) with ZERO rows in users table',
    ],
    restrictions: [
      'UserRole::VENDOR->canLogin() strictly returns false',
      'AuthController::login blocks VENDOR with 403 + AUTH_VENDOR_LOGIN_BLOCKED audit log',
      'EnsureUserIsActive deletes any token and returns 403',
      'EnsureUserRole blocks VENDOR from every protected API endpoint',
      'All supplier verification, visits, docs, stock & POs are operated solely by SUPER_ADMIN',
    ],
  },
  {
    id: 'PUBLIC',
    title: 'Public Visitor',
    icon: Globe,
    badge: 'Unauthenticated',
    tone: 'petrol' as const,
    dashboard: '/ (Animated Landing Page with 14 active sections)',
    menus: ['Landing Page (/)', 'Sign In (/login)', 'Technician Registration (/register)', 'Supplier Registration (/supplier-register, /vendor-register)', 'Activate Account (/activate-account?token=...)'],
    permissions: [
      'Browse platform showcase, categories accordion, workflow cards & trust highlights',
      'Check OTP registration policy (/auth/registration-config) & public category tree (/categories/tree)',
      'Submit technician registration, supplier application, or activate account via 72h email token',
      'Read public theme settings (/theme) and API health (/health)',
    ],
    restrictions: [
      'Cannot access any authenticated /api/v1/* endpoints or private file streams (401)',
      'Throttled by guest IP rate limiter (240/min local, 120/min non-local)',
    ],
  },
];

export function RolesPage() {
  const [active, setActive] = useState(ROLES[0].id);
  const [filter, setFilter] = useState('');
  const current = ROLES.find((r) => r.id === active) ?? ROLES[0];

  const filteredMatrix = permissions.filter((row) =>
    row.capability.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div>
      <PageHeader
        eyebrow="Volume 08"
        title="User Roles & Permissions"
        description="Complete RBAC architecture based on App\\Enums\\UserRole and custom middleware (active, role, verified.technician)."
        breadcrumb={['User Roles']}
      />

      {/* Explicit Vendor Restriction Callout */}
      <div className="mb-8 flex items-start gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-300" />
        <div className="text-sm leading-relaxed text-[var(--text)]">
          <strong>Strict Vendor Restriction (By Design):</strong> External suppliers/vendors <strong>do NOT have login access</strong> to PARTSPHERE.
          Any account assigned <code>role = VENDOR</code> is blocked at login (<code>403</code>), active-session middleware, and role middleware.
          Suppliers exist strictly as business entities in the <code>vendors</code> table managed exclusively by Super Admin.
        </div>
      </div>

      {/* Role Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {ROLES.map((r) => {
          const isAct = r.id === active;
          return (
            <button
              key={r.id}
              onClick={() => setActive(r.id)}
              className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                isAct
                  ? 'bg-gradient-to-r from-[#147D72] to-[#0F665D] text-white shadow-md'
                  : 'surface-card text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <r.icon className="h-4 w-4" />
              {r.title}
            </button>
          );
        })}
      </div>

      {/* Active Role Detail */}
      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="surface-card rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#102A35] text-[#35B7A1]">
              <current.icon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[var(--text)]">{current.title}</h2>
              <div className="text-xs text-[var(--text-muted)]">{current.dashboard}</div>
            </div>
          </div>
          <StatusPill label={current.badge} tone={current.tone} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Navigation &amp; Screens</h3>
            <ul className="space-y-2">
              {current.menus.map((m) => (
                <li key={m} className="surface-subtle rounded-lg px-3 py-2 text-xs text-[var(--text)]">{m}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#147D72] dark:text-[#35B7A1]">Allowed Permissions</h3>
            <ul className="space-y-2">
              {current.permissions.map((p) => (
                <li key={p} className="flex items-start gap-2 text-xs text-[var(--text)]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#147D72] dark:text-[#35B7A1]" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">Restrictions &amp; Blocks</h3>
            <ul className="space-y-2">
              {current.restrictions.map((r) => (
                <li key={r} className="flex items-start gap-2 text-xs text-[var(--text)]">
                  <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Permission Matrix */}
      <section className="mt-8 surface-card rounded-3xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[var(--text)]">Complete Permission Matrix</h2>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter capabilities..."
            className="w-60 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text)] outline-none focus:border-[#147D72]"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[#102A35] text-white">
                <th className="rounded-tl-lg px-3 py-2.5 font-semibold">Capability</th>
                <th className="px-3 py-2.5 text-center font-semibold">Public</th>
                <th className="px-3 py-2.5 text-center font-semibold">Unverified Tech</th>
                <th className="px-3 py-2.5 text-center font-semibold">Verified Tech</th>
                <th className="px-3 py-2.5 text-center font-semibold">Vendor</th>
                <th className="rounded-tr-lg px-3 py-2.5 text-center font-semibold">Super Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filteredMatrix.map((row) => (
                <tr key={row.capability} className="hover:bg-[var(--bg-subtle)]/60">
                  <td className="px-3 py-2.5 font-medium text-[var(--text)]">{row.capability}</td>
                  {[row.public, row.unverifiedTech, row.verifiedTech, row.vendor, row.superAdmin].map((v, i) => (
                    <td key={i} className="px-3 py-2.5 text-center">
                      {v.toLowerCase().includes('blocked') ? (
                        <StatusPill label={v} tone="rose" />
                      ) : v === 'Yes' || v === 'Full' || v === 'All' || v.includes('Own') ? (
                        <StatusPill label={v} tone="emerald" />
                      ) : v === 'No' || v === '—' || v === 'N/A' ? (
                        <span className="text-[var(--text-muted)]">{v}</span>
                      ) : (
                        <StatusPill label={v} tone="amber" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <PrevNextBar />
    </div>
  );
}
