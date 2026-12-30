import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye, FileDown, RefreshCw, Search, ShoppingCart } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge } from '../components/ui';

type OrderTab = 'all' | 'confirmed' | 'shipped' | 'delivered' | 'payment_pending' | 'paid' | 'completed';

interface OrderCounts {
  all: number;
  confirmed: number;
  shipped: number;
  delivered: number;
  payment_pending: number;
  paid: number;
  completed: number;
}

interface OrderRow {
  id: number;
  order_number: string;
  grand_total: string;
  status: string;
  payment_status?: string;
  created_at: string;
  technician_profile?: { workshop_name: string; city: string; user?: { name: string } };
  invoices: Array<{ id: number; invoice_number: string; invoice_type: string; payment_status: string }>;
  shipment?: { courier_company: string; tracking_number: string; dispatch_date: string | null; status: string } | null;
}

interface OrdersMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
  counts?: OrderCounts;
}

const VALID_TABS: OrderTab[] = ['all', 'confirmed', 'shipped', 'delivered', 'payment_pending', 'paid', 'completed'];

export function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = (searchParams.get('tab') || 'all') as OrderTab;
  const tab: OrderTab = VALID_TABS.includes(rawTab) ? rawTab : 'all';
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1);
  const urlSearch = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [meta, setMeta] = useState<OrdersMeta>({ current_page: 1, last_page: 1, per_page: 15, total: 0, from: null, to: null });
  const [counts, setCounts] = useState<OrderCounts>({
    all: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    payment_pending: 0,
    paid: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<OrderRow[]> & { meta?: OrdersMeta }>('/admin/orders', {
        params: {
          tab,
          search: urlSearch || undefined,
          page,
          per_page: 15,
        },
      });
      setRows(res.data.data ?? []);
      if (res.data.meta) {
        setMeta(res.data.meta);
        if (res.data.meta.counts) setCounts(res.data.meta.counts);
      }
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [tab, urlSearch, page]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void load();
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [load]);

  const updateParams = (patch: { tab?: OrderTab; search?: string; page?: number }) => {
    const next = new URLSearchParams(searchParams);
    if (patch.tab !== undefined) next.set('tab', patch.tab);
    if (patch.search !== undefined) {
      if (patch.search.trim()) next.set('search', patch.search.trim());
      else next.delete('search');
    }
    if (patch.page !== undefined) next.set('page', String(patch.page));
    setSearchParams(next, { replace: true });
  };

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput, page: 1 });
  };

  const downloadPdf = async (invoiceId: number, filename: string) => {
    try {
      const res = await api.get<Blob>(`/invoices/${invoiceId}/pdf?download=1`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const tabs: Array<{ key: OrderTab; label: string; count: number }> = [
    { key: 'all', label: 'All Orders', count: counts.all },
    { key: 'confirmed', label: 'Confirmed', count: counts.confirmed },
    { key: 'shipped', label: 'Shipped', count: counts.shipped },
    { key: 'delivered', label: 'Delivered', count: counts.delivered },
    { key: 'payment_pending', label: 'Payment Pending', count: counts.payment_pending },
    { key: 'paid', label: 'Paid', count: counts.paid },
    { key: 'completed', label: 'Completed', count: counts.completed },
  ];

  const getPrimaryInvoice = (invs: OrderRow['invoices']) =>
    invs.find((i) => i.invoice_type === 'ORDER') ?? invs[invs.length - 1] ?? null;

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#147D72]" />
              Order Management
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Track confirmed orders, single consolidated invoices, packing video, shipment, and payment status.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        </div>

        {/* Status & Payment Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#E2EAE6] pb-2.5">
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => updateParams({ tab: t.key, page: 1 })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#102A35] text-white'
                    : 'bg-white border border-[#E2EAE6] text-[#243447] hover:bg-[#F4F7F5]'
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${
                    active ? 'bg-[#147D72] text-white' : 'bg-[#F4F7F5] text-[#5A6B7C]'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <form onSubmit={applySearch} className="flex flex-wrap items-center gap-2 max-w-md">
          <div className="relative flex-1 min-w-[160px] w-full sm:w-auto">
            <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search order #, technician, workshop..."
              className="w-full h-9 rounded-lg border border-[#CBD8D2] bg-white pl-8.5 pr-3 text-xs text-[#243447] placeholder:text-[#8292A1] focus:outline-none focus:ring-2 focus:ring-[#35B7A1]/25 focus:border-[#147D72]"
            />
          </div>
          <Button type="submit" variant="outline" size="sm">Search</Button>
          {urlSearch && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchInput('');
                updateParams({ search: '', page: 1 });
              }}
            >
              Clear
            </Button>
          )}
        </form>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No matching orders"
          emptyDescription="Try switching the status tab or clearing your search filter."
          columns={[
            {
              key: 'num',
              header: 'Order Number',
              render: (r) => (
                <Link
                  to={`/admin/orders/${r.id}`}
                  className="font-mono text-xs font-semibold text-[#102A35] hover:text-[#147D72] hover:underline"
                >
                  {r.order_number}
                </Link>
              ),
            },
            {
              key: 'tech',
              header: 'Technician',
              render: (r) => (
                <div className="text-xs">
                  <p className="font-medium text-[#102A35]">{r.technician_profile?.workshop_name || '—'}</p>
                  <p className="text-[#5A6B7C] text-[11px]">{r.technician_profile?.user?.name || r.technician_profile?.city || ''}</p>
                </div>
              ),
            },
            {
              key: 'amt',
              header: 'Total',
              render: (r) => <span className="font-mono text-xs font-semibold">{formatCurrency(Number(r.grand_total))}</span>,
            },
            {
              key: 'inv',
              header: 'Invoice',
              render: (r) => {
                const inv = getPrimaryInvoice(r.invoices);
                if (!inv) return <span className="text-xs text-[#8292A1]">—</span>;
                return (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void downloadPdf(inv.id, r.order_number)}
                    leftIcon={<FileDown className="h-3.5 w-3.5" />}
                  >
                    Download Invoice
                  </Button>
                );
              },
            },
            {
              key: 'ship',
              header: 'Shipment',
              render: (r) =>
                r.shipment ? (
                  <div className="text-xs">
                    <p className="font-medium text-[#102A35]">{r.shipment.courier_company}</p>
                    <p className="font-mono text-[11px] text-[#5A6B7C]">{r.shipment.tracking_number}</p>
                  </div>
                ) : (
                  <span className="text-xs text-[#8292A1]">—</span>
                ),
            },
            {
              key: 'status',
              header: 'Order Status',
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              key: 'pay',
              header: 'Payment Status',
              render: (r) => {
                const paid = r.payment_status === 'SUCCESS';
                return <Badge variant={paid ? 'emerald' : 'champagne'}>{paid ? 'Paid' : 'Payment Pending'}</Badge>;
              },
            },
            {
              key: 'dt',
              header: 'Created Date',
              render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span>,
            },
            {
              key: 'act',
              header: 'Actions',
              className: 'text-right',
              render: (r) => (
                <div className="flex justify-end">
                  <Link to={`/admin/orders/${r.id}`}>
                    <Button variant="ghost" size="sm" leftIcon={<Eye className="h-3.5 w-3.5" />}>
                      Details
                    </Button>
                  </Link>
                </div>
              ),
            },
          ]}
        />

        {/* Pagination */}
        {meta.last_page > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B7C]">
            <span>
              Showing {meta.from ?? 0}–{meta.to ?? 0} of {meta.total} orders
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={meta.current_page <= 1}
                onClick={() => updateParams({ page: meta.current_page - 1 })}
                leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
              >
                Prev
              </Button>
              <span className="px-2 font-mono text-[11px]">
                Page {meta.current_page} / {meta.last_page}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => updateParams({ page: meta.current_page + 1 })}
                rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
