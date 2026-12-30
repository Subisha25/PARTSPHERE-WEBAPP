import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ClipboardCheck,
  Search,
  ShieldAlert,
  Store,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ADMIN_NAVIGATION } from '../config/navigation';
import { api } from '../lib/api';
import type { AdminDashboardData, ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';

interface HubModule {
  id: string;
  label: string;
  description: string;
  path: string;
  icon: LucideIcon;
  badgeKey?: 'pending_verifications' | 'pending_vendors' | 'pending_parts_requests';
}

interface HubSection {
  title: string;
  items: HubModule[];
}

const DESCRIPTIONS: Record<string, string> = {
  '/admin/technicians': 'Directory, status, and account control',
  '/admin/technician-verifications': 'Review pending technician KYC',
  '/admin/suppliers': 'Supplier profiles and activation',
  '/admin/supplier-verifications': 'Approve pending supplier applications',
  '/admin/categories': 'Primary spare parts categories',
  '/admin/sphere-parts': 'Add, edit, bulk import, and images',
  '/admin/stock': 'Warehouse & supplier stock ledgers',
  '/admin/parts-requests': 'Requests and quotation preparation',
  '/admin/orders': 'Packing, dispatch, payment & delivery',
  '/admin/reports': 'GST / Non-GST invoice Excel exports',
  '/admin/chat/direct': 'Private 1-to-1 technician messages',
  '/admin/chat/group': 'All Technicians announcement channel',
  '/admin/settings': 'Platform, theme, and company config',
  '/admin/audit-logs': 'Security and system activity trail',
};

const BADGE_MAP: Record<string, HubModule['badgeKey']> = {
  '/admin/technician-verifications': 'pending_verifications',
  '/admin/supplier-verifications': 'pending_vendors',
  '/admin/parts-requests': 'pending_parts_requests',
};

export function AdminManageHubPage() {
  const [search, setSearch] = useState('');
  const [kpis, setKpis] = useState<AdminDashboardData['kpis'] | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<ApiResponse<AdminDashboardData>>('/admin/dashboard')
      .then((res) => {
        if (active) setKpis(res.data.data.kpis);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const sections = useMemo<HubSection[]>(() => {
    const masterNav = ADMIN_NAVIGATION.find((n) => n.id === 'admin-master');
    const commNav = ADMIN_NAVIGATION.find((n) => n.id === 'admin-communication');

    const mapItem = (label: string, path: string, icon: LucideIcon, id?: string): HubModule => ({
      id: id ?? path,
      label,
      description: DESCRIPTIONS[path] ?? 'Open module',
      path,
      icon,
      badgeKey: BADGE_MAP[path],
    });

    const coreOps: HubModule[] = ADMIN_NAVIGATION.filter((n) =>
      ['admin-stock', 'admin-requests', 'admin-orders', 'admin-reports'].includes(n.id),
    )
      .filter((n) => Boolean(n.path))
      .map((n) => mapItem(n.label, n.path!, n.icon, n.id));

    const masterItems: HubModule[] = [
      mapItem('Technician Management', '/admin/technicians', Users),
      mapItem('Technician Verifications', '/admin/technician-verifications', UserCheck),
      mapItem('Supplier Management', '/admin/suppliers', Store),
      mapItem('Supplier Verifications', '/admin/supplier-verifications', ClipboardCheck),
      ...(masterNav?.children ?? [])
        .filter((c) => !['/admin/technicians', '/admin/suppliers'].includes(c.path))
        .map((c) => mapItem(c.label, c.path, c.icon)),
    ];

    const commItems: HubModule[] = (commNav?.children ?? []).map((c) =>
      mapItem(c.label, c.path, c.icon),
    );

    const systemItems: HubModule[] = [
      ...ADMIN_NAVIGATION.filter((n) => n.id === 'admin-settings' && n.path).map((n) =>
        mapItem(n.label, n.path!, n.icon, n.id),
      ),
      mapItem('Audit Logs', '/admin/audit-logs', ShieldAlert, 'admin-audit-logs'),
    ];

    return [
      { title: 'Operations & Fulfilment', items: coreOps },
      { title: 'Master Management', items: masterItems },
      { title: 'Communication', items: commItems },
      { title: 'System & Administration', items: systemItems },
    ];
  }, []);

  const query = search.trim().toLowerCase();
  const filteredSections = useMemo(() => {
    if (!query) return sections;
    return sections
      .map((section) => ({
        ...section,
        items: section.items.filter(
          (item) =>
            item.label.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query),
        ),
      }))
      .filter((s) => s.items.length > 0);
  }, [sections, query]);

  const getBadgeCount = (key?: HubModule['badgeKey']): number => {
    if (!key || !kpis) return 0;
    if (key === 'pending_verifications') return kpis.pending_verifications ?? 0;
    if (key === 'pending_vendors') return kpis.pending_vendors ?? 0;
    if (key === 'pending_parts_requests') return kpis.pending_parts_requests ?? 0;
    return 0;
  };

  return (
    <AppLayout
      badges={{
        pending_verifications: kpis?.pending_verifications,
        pending_parts_requests: kpis?.pending_parts_requests,
        pending_payments: kpis?.pending_payments,
      }}
    >
      <div className="space-y-4 animate-fade-in">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#102A35]">Manage VRepair</h1>
          <p className="text-xs text-[#5A6B7C] mt-0.5">
            Quick access to all administration modules, verifications, catalogue, and system tools.
          </p>
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-[#8292A1] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search modules (e.g. orders, suppliers, parts, reports)..."
            className="w-full h-10 rounded-xl border border-[#CBD8D2] bg-white pl-9 pr-9 text-sm text-[#102A35] placeholder:text-[#8292A1] focus:outline-none focus:ring-2 focus:ring-[#35B7A1]/25 focus:border-[#147D72]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="p-1 rounded-full text-[#8292A1] hover:text-[#102A35] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {filteredSections.length === 0 ? (
          <div className="rounded-xl border border-[#E2EAE6] bg-white p-8 text-center">
            <p className="text-sm font-semibold text-[#102A35]">No matching modules</p>
            <p className="text-xs text-[#5A6B7C] mt-1">Try another keyword like &ldquo;stock&rdquo; or &ldquo;reports&rdquo;.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSections.map((section) => (
              <section key={section.title} className="space-y-2">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#5A6B7C] px-1">
                  {section.title}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const badge = getBadgeCount(item.badgeKey);
                    return (
                      <Link
                        key={item.id}
                        to={item.path}
                        className="group flex items-center gap-3 rounded-xl border border-[#E2EAE6] bg-white px-3.5 py-3 shadow-xs transition-all hover:border-[#147D72]/50 hover:shadow-sm active:scale-[0.99]"
                      >
                        <div className="h-10 w-10 rounded-xl bg-[#E8F4F2] text-[#147D72] flex items-center justify-center shrink-0 group-hover:bg-[#147D72] group-hover:text-white transition-colors">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-[#102A35] truncate">{item.label}</p>
                            {badge > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[#D9B77E] text-[#102A35] text-[10px] font-bold leading-none shrink-0">
                                {badge > 99 ? '99+' : badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#5A6B7C] truncate mt-0.5">{item.description}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-[#8292A1] shrink-0 group-hover:text-[#147D72]" />
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
