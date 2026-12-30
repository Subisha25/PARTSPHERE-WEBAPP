import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Boxes,
  Building2,
  ClipboardList,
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
import { extractApiError, formatNumber } from '../lib/utils';
import type { AdminDashboardData, ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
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
    { label: 'Total Technicians', value: kpis?.total_technicians ?? 0, icon: Users, accent: 'text-[#102A35]', bg: 'bg-[#102A35]/8', to: '/admin/technicians' },
    { label: 'Pending Technicians', value: kpis?.pending_verifications ?? 0, icon: UserCheck, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]', to: '/admin/technician-verifications' },
    { label: 'Pending Suppliers', value: kpis?.pending_vendors ?? 0, icon: Store, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]', to: '/admin/supplier-verifications' },
    { label: 'Verified Suppliers', value: kpis?.verified_vendors ?? 0, icon: Store, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]', to: '/admin/suppliers' },
    { label: 'Total Parts', value: kpis?.total_parts ?? 0, icon: Boxes, accent: 'text-[#102A35]', bg: 'bg-[#102A35]/8', to: '/admin/sphere-parts?tab=ALL' },
    { label: 'Warehouse Stock (Qty)', value: kpis?.total_warehouse_stock ?? 0, icon: Warehouse, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]', to: '/admin/stock?tab=warehouse' },
    { label: 'Supplier Stock (Qty)', value: kpis?.vendor_stock ?? 0, icon: Boxes, accent: 'text-[#0F665D]', bg: 'bg-[#35B7A1]/15', to: '/admin/stock?tab=supplier' },
    { label: 'Out of Stock', value: kpis?.out_of_stock_parts ?? 0, icon: Warehouse, accent: 'text-[#B42318]', bg: 'bg-[#FEF3F2]', to: '/admin/stock?tab=alerts' },
    { label: 'Pending Requests', value: kpis?.pending_parts_requests ?? 0, icon: ClipboardList, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]', to: '/admin/parts-requests?queue=pending' },
    { label: 'Quotations Awaiting', value: kpis?.active_quotations ?? 0, icon: Activity, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]', to: '/admin/parts-requests?queue=sent' },
    { label: 'Confirmed Orders', value: kpis?.confirmed_orders ?? 0, icon: ShoppingCart, accent: 'text-[#102A35]', bg: 'bg-[#102A35]/8', to: '/admin/orders?tab=confirmed' },
    { label: 'Shipped Orders', value: kpis?.shipped_orders ?? kpis?.dispatched_orders ?? 0, icon: Truck, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]', to: '/admin/orders?tab=shipped' },
    { label: 'Delivered Orders', value: kpis?.delivered_orders ?? 0, icon: Truck, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]', to: '/admin/orders?tab=delivered' },
    { label: 'Awaiting Payment', value: kpis?.awaiting_payment_orders ?? 0, icon: Building2, accent: 'text-[#8A611C]', bg: 'bg-[#FBF6EC]', to: '/admin/orders?tab=payment_pending' },
    { label: 'Completed Orders', value: kpis?.completed_orders ?? 0, icon: ShoppingCart, accent: 'text-[#147D72]', bg: 'bg-[#E8F4F2]', to: '/admin/orders?tab=completed' },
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
      {/* Mobile App-Style Compact KPI Home (< 768px) */}
      <div className="md:hidden space-y-3.5 animate-fade-in">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-[#102A35]">Overview</h1>
            <p className="text-[11px] text-[#5A6B7C]">Live VRepair operations</p>
          </div>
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

        {error && <Alert variant="danger">{error}</Alert>}

        <div className="grid grid-cols-2 gap-2.5">
          {kpiCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className="block active:scale-[0.98] transition-transform">
                <Card className="h-full border-[#E2EAE6] shadow-xs">
                  <CardContent className="p-3 flex flex-col justify-between gap-2 h-full">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${item.bg} ${item.accent}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      {loading && !data ? (
                        <div className="h-5 w-10 rounded bg-[#E2EAE6]/70 animate-pulse" />
                      ) : (
                        <p className="text-lg font-bold text-[#102A35] tabular-nums font-display">
                          {formatNumber(item.value)}
                        </p>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-[#5A6B7C] leading-tight line-clamp-2">
                      {item.label}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop Admin Dashboard (>= 768px) — preserved unchanged */}
      <div className="hidden md:block space-y-6 animate-fade-in">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35]">Admin Dashboard</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Live B2B operational metrics for technicians, suppliers, stock, and orders.
            </p>
          </div>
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

        {error && <Alert variant="danger">{error}</Alert>}

        {/* Clickable Business KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {kpiCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className="block group cursor-pointer focus:outline-none">
                <Card className="h-full transition-all duration-150 group-hover:border-[#147D72]/60 group-hover:shadow-md group-hover:-translate-y-0.5">
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#5A6B7C] group-hover:text-[#147D72] transition-colors truncate">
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
                      className={`h-9.5 w-9.5 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${item.bg} ${item.accent}`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader
              title="Stock Ownership Split"
              description="Our Stock (Warehouse) vs. Supplier Stock (kept strictly separate)."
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
                      <Bar dataKey="quantity" name="Units" fill="var(--ps-accent, #147D72)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  icon={<Warehouse className="h-5 w-5" />}
                  title="No inventory recorded yet"
                  description="Our Stock and Supplier Stock ledgers remain strictly separated until stock entries are added."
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
                      <Bar dataKey="count" name="Requests" fill="var(--ps-primary, #102A35)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  icon={<ClipboardList className="h-5 w-5" />}
                  title="No parts requests yet"
                  description="Verified technicians will submit spare parts requests here."
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
