import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  ClipboardPlus,
  FileText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDateTime, formatNumber } from '../lib/utils';
import type { ApiResponse, TechnicianDashboardData } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { PartRequestWizard } from '../components/technician/PartRequestWizard';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  StatusBadge,
} from '../components/ui';

export function TechnicianDashboardPage() {
  const [data, setData] = useState<TechnicianDashboardData | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ApiResponse<TechnicianDashboardData>>('/technician/dashboard');
      setData(response.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load technician dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const verificationStatus = data?.verification_status ?? 'PENDING';
  const isVerified = data?.can_request_parts === true;

  // 6 mutually exclusive, accurately filtered KPI cards (separate Payment Pending/Paid removed from Technician dashboard per spec)
  const stats = [
    { label: 'Pending Requests', value: data?.counts.parts_requests ?? 0, icon: ClipboardList, to: '/technician/parts-requests?tab=pending' },
    { label: 'Active Quotations', value: data?.counts.active_quotations ?? 0, icon: FileText, to: '/technician/quotations?tab=active' },
    { label: 'Confirmed Orders', value: data?.counts.active_orders ?? 0, icon: ShoppingCart, to: '/technician/orders?tab=confirmed' },
    { label: 'Shipped Orders', value: data?.counts.dispatched_orders ?? 0, icon: Truck, to: '/technician/orders?tab=shipped' },
    { label: 'Delivered Orders', value: data?.counts.delivered_orders ?? 0, icon: CheckCircle2, to: '/technician/orders?tab=delivered' },
    { label: 'Completed Orders', value: data?.counts.completed_orders ?? 0, icon: ShieldCheck, to: '/technician/orders?tab=completed' },
  ];

  return (
    <AppLayout>
      {/* MOBILE HOME (< 768px): Simplified 2-column KPI grid + Part Request button */}
      <div className="md:hidden space-y-3 animate-fade-in">
        {error && <Alert variant="danger">{error}</Alert>}
        {!isVerified && (
          <Alert variant="warning" title="Verification Pending">
            Status: <strong>{verificationStatus.replace(/_/g, ' ')}</strong>
          </Alert>
        )}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className="block focus:outline-none">
                <Card className="h-full active:scale-[0.98] transition-transform">
                  <CardContent className="p-3.5 flex flex-col justify-between gap-2.5 h-full">
                    <div className="flex items-center justify-between gap-2">
                      <div className="h-9 w-9 rounded-xl bg-[#E8F4F2] text-[#147D72] flex items-center justify-center shrink-0">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <span className="text-2xl font-bold text-[#102A35] font-display tabular-nums">
                        {formatNumber(item.value)}
                      </span>
                    </div>
                    <p className="text-[11.5px] font-semibold text-[#243447] leading-tight">
                      {item.label}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {isVerified && (
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => setWizardOpen(true)}
            leftIcon={<ClipboardPlus className="h-4 w-4" />}
          >
            New Part Request
          </Button>
        )}
      </div>

      {/* DESKTOP & TABLET (>= 768px) */}
      <div className="hidden md:block space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--color-heading)]">Technician Workspace</h1>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              {data?.profile?.workshop_name
                ? `${data.profile.workshop_name} • ${data.profile.city}, ${data.profile.state}`
                : 'Track verification status, spare parts requests, quotations, and deliveries.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={verificationStatus} />
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {!isVerified ? (
          <Alert variant="warning" title="Verification Required Before Ordering">
            <div className="flex items-start gap-2 mt-1">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Your account status is currently <strong>{verificationStatus.replace(/_/g, ' ')}</strong>. Per VRepair policy, technicians cannot submit parts requests until Super Admin reviews mandatory documents and live camera captures and marks the account as <strong>VERIFIED</strong>.
              </span>
            </div>
          </Alert>
        ) : (
          <Card className="border-[var(--color-secondary)]/35 overflow-hidden">
            <div className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] px-5 py-4 text-white flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Need a Spare Part?</h2>
                <p className="text-xs text-white/85 mt-0.5">
                  Start the guided Part Request workflow: pick a category, select a catalogue or custom part, then submit by Form or Voice.
                </p>
              </div>
              <Button
                variant="outline"
                className="bg-white text-[#102A35] border-white hover:bg-[#E8F4F2]"
                onClick={() => setWizardOpen(true)}
                leftIcon={<ClipboardPlus className="h-4 w-4 text-[#147D72]" />}
              >
                Part Request
              </Button>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className="block group focus:outline-none">
                <Card className="h-full transition-all duration-150 group-hover:border-[#147D72]/60 group-hover:shadow-md group-hover:-translate-y-0.5">
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#5A6B7C] group-hover:text-[#147D72] transition-colors">
                        {item.label}
                      </p>
                      <p className="text-xl font-bold text-[#102A35] mt-0.5 font-display tabular-nums">
                        {formatNumber(item.value)}
                      </p>
                    </div>
                    <div className="h-9 w-9 rounded-lg bg-[#E8F4F2] text-[#147D72] flex items-center justify-center">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <Card>
          <CardHeader title="Recent Notifications" description="Latest updates on your account and orders." />
          <CardContent className="p-0">
            {(data?.recent_notifications.length ?? 0) === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No notifications yet"
                  description="Verification updates, quotation alerts, payment confirmations, and dispatch notices will appear here."
                />
              </div>
            ) : (
              <ul className="divide-y divide-[#E2EAE6]/80">
                {data!.recent_notifications.map((note) => (
                  <li key={note.id} className="px-5 py-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#102A35]">{note.title}</p>
                      <p className="text-xs text-[#5A6B7C] mt-0.5">{note.message}</p>
                    </div>
                    <span className="text-[11px] text-[#8292A1] whitespace-nowrap font-mono">
                      {formatDateTime(note.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <PartRequestWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onSubmitted={() => {
          void loadData();
        }}
      />
    </AppLayout>
  );
}
