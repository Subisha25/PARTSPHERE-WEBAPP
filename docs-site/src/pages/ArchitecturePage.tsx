import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, HardDrive, Lock, Shield, Server } from 'lucide-react';
import { ARCHITECTURE_NODES, STORAGE_DIRS, type ArchNode } from '../data/siteData';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

export function ArchitecturePage() {
  const [selected, setSelected] = useState<ArchNode>(ARCHITECTURE_NODES[0]);

  return (
    <div>
      <PageHeader
        eyebrow="Volume 04"
        title="System Architecture"
        description="Interactive end-to-end architecture diagram covering React 19 SPA, Vite proxy, Laravel 12 REST API, Sanctum middleware pipeline, 7 domain services, 45 DB tables, private file storage, DomPDF, SMTP, OTP, and OpenStreetMap."
        breadcrumb={['Project Architecture']}
      />

      {/* Interactive Architecture Canvas */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card blueprint-grid relative rounded-3xl p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Click any node to inspect implementation details</div>
            <StatusPill label="Interactive" tone="emerald" />
          </div>

          <div className="space-y-3">
            {/* Layer 1 */}
            <div className="grid gap-3 sm:grid-cols-2">
              {ARCHITECTURE_NODES.slice(0, 2).map((node) => (
                <NodeCard key={node.id} node={node} active={selected.id === node.id} onSelect={setSelected} />
              ))}
            </div>
            <Connector label="HTTPS / JSON + Bearer Token (Authorization header)" />
            {/* Layer 2 */}
            <NodeCard node={ARCHITECTURE_NODES[2]} active={selected.id === ARCHITECTURE_NODES[2].id} onSelect={setSelected} />
            <Connector label="Validated & Authorized Request" />
            {/* Layer 3 */}
            <div className="grid gap-3 sm:grid-cols-2">
              {ARCHITECTURE_NODES.slice(3, 5).map((node) => (
                <NodeCard key={node.id} node={node} active={selected.id === node.id} onSelect={setSelected} />
              ))}
            </div>
            <Connector label="DB Transactions • Private Streams • Mail • PDF • SMS" />
            {/* Layer 4 */}
            <div className="grid gap-3 sm:grid-cols-3">
              {ARCHITECTURE_NODES.slice(5, 8).map((node) => (
                <NodeCard key={node.id} node={node} active={selected.id === node.id} onSelect={setSelected} />
              ))}
            </div>
          </div>
        </div>

        {/* Detail Inspector */}
        <div className="lg:col-span-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="surface-card sticky top-24 rounded-3xl p-6"
            >
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: selected.color }} />
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">{selected.tier} layer</span>
              </div>
              <h2 className="font-display mt-2 text-xl font-extrabold text-[var(--text)]">{selected.title}</h2>
              <div className="mt-1 font-mono text-[11px] font-semibold text-[#147D72] dark:text-[#35B7A1]">{selected.tech}</div>
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">{selected.summary}</p>
              <div className="mt-4 border-t border-[var(--border)] pt-4">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Key Implementation Facts</div>
                <ul className="space-y-2">
                  {selected.details.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-xs text-[var(--text)]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#147D72] dark:text-[#35B7A1]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Auth & Security Highlight Cards */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="surface-card rounded-2xl p-5">
          <Lock className="h-5 w-5 text-[#147D72] dark:text-[#35B7A1]" />
          <h3 className="mt-3 font-display text-sm font-bold text-[var(--text)]">Sanctum Token Auth</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
            Issues hashed Bearer tokens with role abilities (<code>admin:*</code> / <code>technician:*</code>). Stored in <code>localStorage['partsphere_auth_token']</code>; 401 response interceptor clears session cleanly.
          </p>
        </div>
        <div className="surface-card rounded-2xl p-5">
          <Shield className="h-5 w-5 text-[#D9B77E]" />
          <h3 className="mt-3 font-display text-sm font-bold text-[var(--text)]">4-Layer API Security</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
            <code>auth:sanctum</code> → <code>active</code> (revokes inactive/VENDOR) → <code>role:*</code> (RBAC) → <code>verified.technician</code> (KYC gate), plus env-aware throttling.
          </p>
        </div>
        <div className="surface-card rounded-2xl p-5">
          <Server className="h-5 w-5 text-[#35B7A1]" />
          <h3 className="mt-3 font-display text-sm font-bold text-[var(--text)]">Unified Error Envelope</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
            <code>bootstrap/app.php</code> renders structured JSON <code>{'{ success: false, message, errors? }'}</code> for 401, 403, 404, 422, and 429 on all <code>api/*</code> routes.
          </p>
        </div>
      </div>

      {/* Private File Storage Map */}
      <section className="mt-8 surface-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-[#147D72] dark:text-[#35B7A1]" />
            <h2 className="font-display text-xl font-bold text-[var(--text)]">Private File Storage Layout</h2>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">storage/app/private/documents/ (serve: false)</span>
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          24 dangerous extensions are strictly blocked (<code>php, phtml, phar, exe, bat, sh, js, html, svg, xml, py, rb, pl</code>, etc.). All files stream with{' '}
          <code>X-Content-Type-Options: nosniff</code> and <code>Cache-Control: private, no-store, max-age=0</code>.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <th className="py-2 pr-3 font-semibold">Directory</th>
                <th className="py-2 pr-3 font-semibold">Service</th>
                <th className="py-2 pr-3 font-semibold">Allowed Types</th>
                <th className="py-2 pr-3 font-semibold">Max Size</th>
                <th className="py-2 font-semibold">Streaming Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {STORAGE_DIRS.map((d) => (
                <tr key={d.path}>
                  <td className="py-2.5 pr-3 font-mono text-[11px] font-semibold text-[var(--text)]">{d.path}</td>
                  <td className="py-2.5 pr-3 text-[var(--text-muted)]">{d.service}</td>
                  <td className="py-2.5 pr-3 text-[var(--text-muted)]">{d.types}</td>
                  <td className="py-2.5 pr-3 font-mono text-[var(--text)]">{d.max}</td>
                  <td className="py-2.5">
                    <StatusPill label={d.status} tone={d.status.includes('Gap') ? 'rose' : 'emerald'} />
                  </td>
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

function NodeCard({ node, active, onSelect }: { node: ArchNode; active: boolean; onSelect: (n: ArchNode) => void }) {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onSelect(node)}
      className={`w-full rounded-2xl border p-4 text-left transition ${
        active
          ? 'border-[#147D72] bg-gradient-to-br from-[#147D72]/20 to-[#102A35]/15 shadow-lg ring-2 ring-[#35B7A1]/35'
          : 'border-[var(--border)] bg-[var(--bg-elevated)]/90 hover:border-[#147D72]/50'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: node.color }} />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{node.tier}</span>
      </div>
      <div className="mt-2 font-display text-sm font-bold text-[var(--text)]">{node.title}</div>
      <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{node.subtitle}</div>
    </motion.button>
  );
}

function Connector({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-0.5">
      <svg width="100%" height="22" className="max-w-xs" aria-hidden="true">
        <line x1="50%" y1="0" x2="50%" y2="22" stroke="#35B7A1" strokeWidth="2" className="flow-line-animated" />
      </svg>
      <span className="rounded-full border border-[#35B7A1]/30 bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
        {label}
      </span>
    </div>
  );
}
