import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Boxes,
  Building2,
  ClipboardList,
  CreditCard,
  Database,
  FileText,
  RefreshCw,
  ShoppingCart,
  Store,
  Truck,
  UserCheck,
  Users,
  Warehouse,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../lib/api';
import { extractApiError, formatDateTime, formatNumber } from '../lib/utils';
import type { AdminDashboardData, ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  StatusBadge,
} from '../components/ui';

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ApiResponse<AdminDashboardData>>('/admin/dashboard');
      setData(response.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const kpis = data?.kpis;

  const kpiCards = [
    { label: 'Total Technicians', value: kpis?.total_technicians ?? 0, icon: Users, accent: 'text-[#102A35]', bg: 'bg-[#102A35]/8' },
    { label: 'Pending Verifications', value: kpis?.pending_verifications ?? 0, icon: UserCheck, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]' },
    { label: 'Verified Technicians', value: kpis?.verified_technicians ?? 0, icon: Users, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]' },
    { label: 'Verified Vendors', value: kpis?.verified_vendors ?? 0, icon: Store, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]' },
    { label: 'Total Parts (SKUs)', value: kpis?.total_parts ?? 0, icon: Boxes, accent: 'text-[#102A35]', bg: 'bg-[#102A35]/8' },
    { label: 'Low-Stock Items', value: kpis?.low_stock_items ?? 0, icon: Warehouse, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]' },
    { label: 'Pending Parts Requests', value: kpis?.pending_parts_requests ?? 0, icon: ClipboardList, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]' },
    { label: 'Active Quotations', value: kpis?.active_quotations ?? 0, icon: FileText, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]' },
    { label: 'Confirmed Orders', value: kpis?.confirmed_orders ?? 0, icon: ShoppingCart, accent: 'text-[#102A35]', bg: 'bg-[#102A35]/8' },
    { label: 'Pending Payments', value: kpis?.pending_payments ?? 0, icon: CreditCard, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]' },
    { label: 'Verified Payments', value: kpis?.verified_payments ?? 0, icon: CreditCard, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]' },
    { label: 'Warehouse Stock (Qty)', value: kpis?.total_warehouse_stock ?? 0, icon: Warehouse, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]' },
    { label: 'Vendor Stock (Qty)', value: kpis?.vendor_stock ?? 0, icon: Boxes, accent: 'text-[#0F665D]', bg: 'bg-[#35B7A1]/15' },
    { label: 'Pending Procurement', value: kpis?.pending_procurement ?? 0, icon: Building2, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]' },
    { label: 'Dispatched Orders', value: kpis?.dispatched_orders ?? 0, icon: Truck, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]' },
    { label: 'Delivered / Completed', value: kpis?.delivered_orders ?? 0, icon: Truck, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]' },
    { label: 'Open Disputes', value: kpis?.open_disputes ?? 0, icon: Activity, accent: 'text-[#B42318]', bg: 'bg-[#FEF3F2]' },
  ];

  const hasInventoryData = (data?.inventory_split ?? []).some((d) => d.quantity > 0);
  const hasPipelineData = (data?.request_pipeline ?? []).some((d) => d.count > 0);

  return (
    <AppLayout
      badges={{
        pending_verifications: kpis?.pending_verifications,
        pending_parts_requests: kpis?.pending_parts_requests,
        pending_payments: kpis?.pending_payments,
      }}
    >
      <div className="space-y-6 animate-fade-in">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35]">Admin Dashboard</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Live B2B operational metrics sourced directly from the database.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {data?.system && (
              <Badge variant="emerald" dot>
                <Database className="h-3 w-3 mr-0.5" />
                {data.system.driver.toUpperCase()} • {data.system.total_tables} tables
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={loadDashboard}
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* 12 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {kpiCards.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="hover:border-[#CBD8D2] transition-colors">
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#5A6B7C] truncate">
                      {item.label}
                    </p>
                    {loading && !data ? (
                      <div className="h-6 w-14 mt-1.5 rounded bg-[#E2EAE6]/70 animate-pulse" />
                    ) : (
                      <p className="text-xl font-bold text-[#102A35] mt-0.5 tabular-nums font-display">
                        {formatNumber(item.value)}
                      </p>
                    )}
                  </div>
                  <div
                    className={`h-9.5 w-9.5 rounded-lg flex items-center justify-center shrink-0 ${item.bg} ${item.accent}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader
              title="Dual Inventory Separation"
              description="Warehouse-owned stock vs. external vendor-available stock (never merged)."
            />
            <CardContent>
              {hasInventoryData ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.inventory_split ?? []} barSize={44}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE6" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#5A6B7C', fontSize: 12 }} axisLine={{ stroke: '#E2EAE6' }} />
                      <YAxis tick={{ fill: '#5A6B7C', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 10,
                          border: '1px solid #E2EAE6',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="quantity" name="Units" fill="#147D72" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  icon={<Warehouse className="h-5 w-5" />}
                  title="No inventory recorded yet"
                  description="Warehouse Stock and Vendor Stock ledgers remain separated and show zero until stock entries are added in Phase 3."
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Parts Request Pipeline"
              description="Live distribution of technician parts requests by workflow status."
            />
            <CardContent>
              {hasPipelineData ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.request_pipeline ?? []} barSize={28}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE6" vertical={false} />
                      <XAxis dataKey="status" tick={{ fill: '#5A6B7C', fontSize: 10 }} axisLine={{ stroke: '#E2EAE6' }} />
                      <YAxis tick={{ fill: '#5A6B7C', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 10,
                          border: '1px solid #E2EAE6',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="count" name="Requests" fill="#102A35" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  icon={<ClipboardList className="h-5 w-5" />}
                  title="No parts requests yet"
                  description="Verified technicians will submit multi-part vehicle requests once Phase 2 & Phase 4 are activated."
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row: Audit Trail + Reference Data */}
        <div className="grid lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2">
            <CardHeader
              title="Recent Audit Activity"
              description="Security-relevant events logged by the backend."
              action={
                <Link
                  to="/admin/audit-logs"
                  className="text-xs font-medium text-[#147D72] hover:underline"
                >
                  View all logs
                </Link>
              }
            />
            <CardContent className="p-0">
              {(data?.recent_audit_logs?.length ?? 0) === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={<Activity className="h-5 w-5" />}
                    title="No audit events logged yet"
                    description="Authentication, verification, inventory, payment, and setting changes appear here automatically."
                  />
                </div>
              ) : (
                <ul className="divide-y divide-[#E2EAE6]/80">
                  {data!.recent_audit_logs.map((entry) => (
                    <li
                      key={entry.id}
                      className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 hover:bg-[#F4F7F5]/60"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#102A35]">
                            {entry.action}
                          </span>
                          <Badge variant="neutral">{entry.module}</Badge>
                          {entry.user_role && <StatusBadge status={entry.user_role} />}
                        </div>
                        <p className="text-xs text-[#5A6B7C] mt-0.5 truncate">
                          {entry.description || `${entry.user_name ?? 'System'} performed ${entry.action}`}
                        </p>
                      </div>
                      <span className="text-[11px] text-[#8292A1] whitespace-nowrap font-mono">
                        {formatDateTime(entry.created_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Foundation Status"
              description="Phase 1 schema & reference seed summary."
            />
            <CardContent className="space-y-3">
              {[
                { label: 'Database Driver', value: data?.system?.driver?.toUpperCase() ?? '—' },
                { label: 'Schema Tables', value: data ? String(data.system.total_tables) : '—' },
                { label: 'Seeded Part Categories', value: data ? String(data.system.part_categories) : '—' },
                { label: 'Seeded Vehicle Brands', value: data ? String(data.system.vehicle_brands) : '—' },
                { label: 'Vendor Login Accounts', value: '0 (Disabled by Design)' },
                { label: 'Payment Gateway', value: 'Offline Only' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 py-1.5 border-b border-[#E2EAE6]/60 last:border-0 text-xs"
                >
                  <span className="text-[#5A6B7C]">{row.label}</span>
                  <span className="font-semibold text-[#102A35] font-mono text-[11px]">
                    {row.value}
                  </span>
                </div>
              ))}
              <div className="pt-2">
                <Alert variant="info">
                  Real operational records remain empty until created through authenticated workflows. No dummy business data is seeded.
                </Alert>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
