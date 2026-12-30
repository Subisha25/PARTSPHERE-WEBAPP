import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, FileDown, RefreshCw, Search, ShoppingCart, Truck } from 'lucide-react';
import { api } from '../lib/api';
import { cn, extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, Card, CardContent, DataTable, EmptyState, StatusBadge } from '../components/ui';

type OrderTab = 'all' | 'confirmed' | 'shipped' | 'delivered' | 'completed';

interface OrderCounts {
  all: number;
  confirmed: number;
  shipped: number;
  delivered: number;
  completed: number;
}

interface OrderRow {
  id: number;
  order_number: string;
  grand_total: string;
  status: string;
  payment_status?: string;
  created_at: string;
  items: Array<{ id: number; part_name: string; part_number: string | null; quantity: number; line_total: string }>;
  invoices: Array<{ id: number; invoice_number: string; invoice_type: string; payment_status: string }>;
  shipment?: { courier_company?: string | null; tracking_number?: string | null; dispatch_date?: string | null; status?: string | null } | null;
}

const VALID_TABS: OrderTab[] = ['all', 'confirmed', 'shipped', 'delivered', 'completed'];

export function TechnicianOrdersPage({ title = 'My Orders' }: { title?: string }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = (searchParams.get('tab') || 'all') as OrderTab;
  const tab: OrderTab = VALID_TABS.includes(rawTab) ? rawTab : 'all';

  const [rows, setRows] = useState<OrderRow[]>([]);
  const [counts, setCounts] = useState<OrderCounts>({ all: 0, confirmed: 0, shipped: 0, delivered: 0, completed: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<OrderRow[]> & { meta?: { counts?: OrderCounts } }>('/technician/orders', {
        params: { tab },
      });
      setRows(res.data.data ?? []);
      if (res.data.meta?.counts) setCounts(res.data.meta.counts);
    } catch (err) {
      if (!opts?.silent) setError(extractApiError(err));
    } finally {
      if (!opts?.silent) setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void load({ silent: true });
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [load]);

  const setTab = (next: OrderTab) => {
    const p = new URLSearchParams(searchParams);
    p.set('tab', next);
    setSearchParams(p, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (o) =>
        o.order_number.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q) ||
        o.items.some((it) => it.part_name.toLowerCase().includes(q) || (it.part_number ?? '').toLowerCase().includes(q)),
    );
  }, [rows, search]);

  const downloadPdf = async (id: number, name: string) => {
    try {
      const res = await api.get<Blob>(`/invoices/${id}/pdf?download=1`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const getPrimaryInvoice = (invs: OrderRow['invoices']) =>
    invs.find((i) => i.invoice_type === 'ORDER') ?? invs[invs.length - 1] ?? null;

  const tabs: Array<{ key: OrderTab; label: string; count: number }> = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'confirmed', label: 'Confirmed', count: counts.confirmed },
    { key: 'shipped', label: 'Shipped', count: counts.shipped },
    { key: 'delivered', label: 'Delivered', count: counts.delivered },
    { key: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <AppLayout>
      <div className="space-y-4 sm:space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#102A35] flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#147D72]" />
              {title}
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              View your orders, download invoices, and open Order Details for videos and delivery confirmation.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        </div>

        {/* Mutually Exclusive Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors shrink-0 cursor-pointer',
                  active
                    ? 'bg-[#102A35] text-white border-[#102A35]'
                    : 'bg-white text-[#5A6B7C] border-[#E2EAE6] hover:border-[#147D72]/50',
                )}
              >
                <span>{t.label}</span>
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded-full text-[10px] leading-none tabular-nums',
                    active ? 'bg-[#147D72] text-white' : 'bg-[#F4F7F5] text-[#5A6B7C]',
                  )}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or part name..."
            className="w-full h-9 rounded-lg border border-[#CBD8D2] bg-white pl-8.5 pr-3 text-xs text-[#243447] placeholder:text-[#8292A1] focus:outline-none focus:border-[#147D72]"
          />
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* MOBILE RESPONSIVE ORDER CARDS (< 768px) — zero horizontal overflow */}
        <div className="md:hidden space-y-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-36 rounded-xl bg-[#E2EAE6]/60 animate-pulse" />
            ))
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="p-8">
                <EmptyState
                  title="No matching orders"
                  description="Try switching the status tab or accept a quotation to place an order."
                />
              </CardContent>
            </Card>
          ) : (
            filtered.map((o) => {
              const inv = getPrimaryInvoice(o.invoices);
              const totalQty = o.items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
              const paid = o.payment_status === 'SUCCESS';
              return (
                <Card key={o.id} className="border-[#E2EAE6] shadow-xs overflow-hidden">
                  <CardContent className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/technician/orders/${o.id}`}
                          className="font-mono text-xs font-bold text-[#102A35] hover:text-[#147D72] hover:underline"
                        >
                          {o.order_number}
                        </Link>
                        <p className="text-[10.5px] font-mono text-[#8292A1] mt-0.5">{formatDateTime(o.created_at)}</p>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>

                    <div className="text-xs text-[#243447] space-y-0.5">
                      <p className="font-semibold text-[#102A35] line-clamp-2">
                        {o.items.map((it) => `${it.part_name} ×${it.quantity}`).join(', ') || '—'}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5A6B7C]">
                        <span>Qty: <strong className="text-[#102A35]">{totalQty}</strong></span>
                        <span>Total: <strong className="font-mono text-[#102A35]">{formatCurrency(Number(o.grand_total))}</strong></span>
                        <Badge variant={paid ? 'emerald' : 'champagne'}>{paid ? 'Paid' : 'Payment Pending'}</Badge>
                      </div>
                    </div>

                    {o.shipment?.tracking_number && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[#5A6B7C] bg-[#F4F7F5] rounded-lg px-2.5 py-1.5">
                        <Truck className="h-3.5 w-3.5 text-[#147D72] shrink-0" />
                        <span className="truncate">
                          {o.shipment.courier_company || 'Courier'} • <span className="font-mono text-[#102A35]">{o.shipment.tracking_number}</span>
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E2EAE6]/80">
                      <Link to={`/technician/orders/${o.id}`} className="flex-1 min-w-[120px]">
                        <Button variant="primary" size="sm" className="w-full" leftIcon={<Eye className="h-3.5 w-3.5" />}>
                          Order Details
                        </Button>
                      </Link>
                      {inv && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 min-w-[120px]"
                          onClick={() => void downloadPdf(inv.id, o.order_number)}
                          leftIcon={<FileDown className="h-3.5 w-3.5" />}
                        >
                          Invoice PDF
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* TABLET & DESKTOP TABLE (>= 768px) — preserved unchanged */}
        <div className="hidden md:block">
          <DataTable
            data={filtered}
            rowKey={(o) => o.id}
            loading={loading}
            emptyTitle="No matching orders"
            emptyDescription="Try switching tabs or accept a quotation under My Quotations to place an order."
            columns={[
              {
                key: 'num',
                header: 'Order Number',
                render: (o) => (
                  <Link
                    to={`/technician/orders/${o.id}`}
                    className="font-mono text-xs font-semibold text-[#102A35] hover:text-[#147D72] hover:underline"
                  >
                    {o.order_number}
                  </Link>
                ),
              },
              {
                key: 'parts',
                header: 'Part Details',
                render: (o) => (
                  <div className="text-xs space-y-0.5 max-w-[260px]">
                    <p className="font-medium text-[#102A35] truncate">
                      {o.items.map((it) => `${it.part_name} ×${it.quantity}`).join(', ') || '—'}
                    </p>
                    <p className="text-[11px] text-[#8292A1]">{o.items.length} item(s)</p>
                  </div>
                ),
              },
              {
                key: 'amt',
                header: 'Total Amount',
                render: (o) => <span className="font-mono text-xs font-semibold text-[#102A35]">{formatCurrency(Number(o.grand_total))}</span>,
              },
              {
                key: 'pay',
                header: 'Payment Status',
                render: (o) => {
                  const paid = o.payment_status === 'SUCCESS';
                  return <Badge variant={paid ? 'emerald' : 'champagne'}>{paid ? 'Paid' : 'Payment Pending'}</Badge>;
                },
              },
              {
                key: 'status',
                header: 'Order Status',
                render: (o) => <StatusBadge status={o.status} />,
              },
              {
                key: 'dt',
                header: 'Created Date',
                render: (o) => <span className="font-mono text-xs">{formatDateTime(o.created_at)}</span>,
              },
              {
                key: 'act',
                header: 'Actions',
                className: 'text-right',
                render: (o) => {
                  const inv = getPrimaryInvoice(o.invoices);
                  return (
                    <div className="flex justify-end gap-1.5 whitespace-nowrap">
                      <Link to={`/technician/orders/${o.id}`}>
                        <Button variant="ghost" size="sm" leftIcon={<Eye className="h-3.5 w-3.5" />}>
                          Details
                        </Button>
                      </Link>
                      {inv && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void downloadPdf(inv.id, o.order_number)}
                          leftIcon={<FileDown className="h-3.5 w-3.5" />}
                        >
                          Invoice PDF
                        </Button>
                      )}
                    </div>
                  );
                },
              },
            ]}
          />
        </div>
      </div>
    </AppLayout>
  );
}
