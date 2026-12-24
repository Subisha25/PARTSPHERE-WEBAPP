import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Layout, Search } from 'lucide-react';
import uiScreens from '../data/uiScreens.json';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

const SHARED_COMPONENTS = [
  { group: 'UI Primitives (14)', items: 'Button, Card, Input, Textarea, Select, FieldWrapper, SearchableSelect, Badge/StatusBadge, Modal, ConfirmDialog, DataTable, FileUpload, Alert, EmptyState, ToastProvider' },
  { group: 'Layout & Routing', items: 'AppLayout (collapsible sidebar, session scroll, notification bell, avatar blob, temp password banner), BrandLogo, ProtectedRoute' },
  { group: 'Media & Geo', items: 'LiveCameraCapture (getUserMedia, mirror mode, secure context check), LocationPicker (Leaflet + OSM + Nominatim), DocumentPreviewModal (auth blob preview & download)' },
  { group: 'Active Landing Sections (14)', items: 'LandingNavbar, HeroSection, BrandIntroSection, CategoriesShowcaseSection, HowItWorksSection, CapabilityMediaPanels, SupplierEcosystemSection, SourcingExperienceSection, OrderJourneySection, PlatformReliabilitySection, FinalCtaFooter, MotionPrimitives, SplitCharLine, IndustrialBackdrop' },
  { group: 'Unused Landing Sections (4)', items: 'CapabilitiesSection, PlatformTrustSection, VerifiedNetworkSection, WhyPartsphereSection (not imported in LandingPage.tsx)' },
];

export function UiScreensPage() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const [group, setGroup] = useState('ALL');

  const groups = ['ALL', 'Public', 'Technician', 'Super Admin', 'Shared', 'Unrouted'];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return uiScreens.filter((s) => {
      if (group !== 'ALL' && s.group !== group) return false;
      if (!q) return true;
      return `${s.fileAndRoute} ${s.group} ${s.purpose} ${s.actions} ${s.apis} ${s.notes}`.toLowerCase().includes(q);
    });
  }, [search, group]);

  return (
    <div>
      <PageHeader
        eyebrow="Volume 10"
        title="UI Screen Documentation"
        description="Complete inventory of all 37 frontend page files (34 routed + 3 unrouted/orphaned), reusable UI primitives, camera capture, Leaflet map picker, and landing sections."
        breadcrumb={['UI Screens']}
        badge="34 Routed • 3 Orphaned"
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {groups.map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                group === g ? 'bg-[#147D72] text-white shadow' : 'surface-card text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter pages or routes..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] py-1.5 pl-9 pr-3 text-xs text-[var(--text)] outline-none focus:border-[#147D72]"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((s) => (
          <div key={s.num} className={`surface-card flex flex-col rounded-2xl p-5 ${s.group === 'Unrouted' ? 'border-[#D9B77E]/60' : ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold text-[var(--text-muted)]">#{String(s.num).padStart(2, '0')}</span>
                <StatusPill
                  label={s.group}
                  tone={s.group === 'Super Admin' ? 'emerald' : s.group === 'Technician' ? 'sky' : s.group === 'Unrouted' ? 'amber' : 'petrol'}
                />
              </div>
              <Layout className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
            <h2 className="mt-2.5 font-mono text-xs font-bold text-[var(--text)]">{s.fileAndRoute}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">{s.purpose}</p>
            <div className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-3 text-[11px]">
              <div><strong className="text-[var(--text)]">Forms / Actions:</strong> <span className="text-[var(--text-muted)]">{s.actions}</span></div>
              <div><strong className="text-[var(--text)]">APIs:</strong> <code className="font-mono text-[10.5px] text-[#147D72] dark:text-[#35B7A1]">{s.apis}</code></div>
              {s.notes && (
                <div className="flex items-start gap-1.5 rounded-lg bg-[#D9B77E]/10 px-2.5 py-1.5 text-[10.5px] text-[#8A611C] dark:text-[#D9B77E]">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{s.notes}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Reusable Components */}
      <section className="mt-8 surface-card rounded-3xl p-6">
        <h2 className="font-display mb-4 text-xl font-bold text-[var(--text)]">Reusable Shared Components</h2>
        <div className="divide-y divide-[var(--border)]">
          {SHARED_COMPONENTS.map((c) => (
            <div key={c.group} className="grid gap-1 py-3 text-xs sm:grid-cols-3 sm:gap-4">
              <div className="font-bold text-[#147D72] dark:text-[#35B7A1]">{c.group}</div>
              <div className="text-[var(--text-muted)] sm:col-span-2">{c.items}</div>
            </div>
          ))}
        </div>
      </section>

      <PrevNextBar />
    </div>
  );
}
