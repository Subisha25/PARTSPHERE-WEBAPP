import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Mic,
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
import { TamilVoiceAssistant } from '../components/technician/TamilVoiceAssistant';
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
  const navigate = useNavigate();
  const [data, setData] = useState<TechnicianDashboardData | null>(null);
  const [categories, setCategories] = useState<string[]>(['Air Conditioners', 'Washing Machines', 'Refrigerators']);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [response, treeRes] = await Promise.all([
        api.get<ApiResponse<TechnicianDashboardData>>('/technician/dashboard'),
        api.get<ApiResponse<Array<{ name: string }>>>('/categories/tree'),
      ]);
      setData(response.data.data);
      const catNames = (treeRes.data.data ?? []).map((c) => c.name);
      if (catNames.length > 0) setCategories(catNames);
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

  const stats = [
    { label: 'Pending Requests', value: data?.counts.parts_requests ?? 0, icon: ClipboardList, to: '/technician/parts-requests' },
    { label: 'Active Quotations', value: data?.counts.active_quotations ?? 0, icon: FileText, to: '/technician/quotations' },
    { label: 'Confirmed Orders', value: data?.counts.active_orders ?? 0, icon: ShoppingCart, to: '/technician/orders' },
    { label: 'Shipped Orders', value: data?.counts.dispatched_orders ?? 0, icon: Truck, to: '/technician/orders' },
    { label: 'Delivered Orders', value: data?.counts.delivered_orders ?? 0, icon: CheckCircle2, to: '/technician/orders' },
    { label: 'Awaiting Payment', value: data?.counts.pending_payments ?? 0, icon: CreditCard, to: '/technician/orders' },
    { label: 'Completed Orders', value: data?.counts.completed_orders ?? 0, icon: ShieldCheck, to: '/technician/orders' },
  ];

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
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
          /* Prominent Tamil-First Dual Request Options */
          <Card className="border-[var(--color-secondary)]/35 overflow-hidden">
            <div className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] px-5 py-4 text-white">
              <h2 className="text-lg font-bold">எப்படி Spare Part வேண்டும்?</h2>
              <p className="text-xs text-white/85 mt-0.5">
                உங்களுக்கு எளிதான முறையைத் தேர்ந்தெடுக்கவும் — தமிழில் பேசி அல்லது எளிய படிவத்தில் ஆர்டர் செய்யலாம்.
              </p>
            </div>
            <CardContent className="p-5 grid sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                className="group flex items-center gap-4 rounded-2xl border-2 border-[var(--color-secondary)]/45 bg-[var(--color-accent-soft)]/60 hover:bg-[var(--color-accent-soft)] p-5 text-left transition-all cursor-pointer"
              >
                <div className="h-14 w-14 rounded-2xl bg-[var(--color-secondary)] text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                  <Mic className="h-7 w-7" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-secondary)]">
                    Tamil Voice Request
                  </span>
                  <div className="text-base font-bold text-[var(--color-heading)] mt-0.5">
                    பேசி Spare Part ஆர்டர் செய்யுங்கள்
                  </div>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">
                    மைக் அழுத்தி தமிழில் பேசி, படங்கள் சேர்த்து ஒரே கிளிக்கில் Request அனுப்பலாம்.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/technician/parts-requests')}
                className="group flex items-center gap-4 rounded-2xl border-2 border-[var(--color-border-strong)] bg-white hover:border-[var(--color-primary)]/50 p-5 text-left transition-all cursor-pointer"
              >
                <div className="h-14 w-14 rounded-2xl bg-[var(--color-primary)] text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                  <ClipboardList className="h-7 w-7" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Simple Form
                  </span>
                  <div className="text-base font-bold text-[var(--color-heading)] mt-0.5">
                    படிவம் மூலம் ஆர்டர் செய்யுங்கள்
                  </div>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">
                    Part Name, Brand, Quantity &amp; படம் மட்டும் போட்டு உடனே Request செய்யலாம்.
                  </p>
                </div>
              </button>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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

      <TamilVoiceAssistant
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        categories={categories}
        onSubmitted={() => {
          void loadData();
        }}
      />
    </AppLayout>
  );
}
