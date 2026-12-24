import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileDown, RefreshCw, Search, ShoppingCart } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge } from '../components/ui';

interface OrderRow {
  id: number;
  order_number: string;
  grand_total: string;
  status: string;
  payment_status?: string;
  created_at: string;
  items: Array<{ id: number; part_name: string; part_number: string | null; quantity: number; line_total: string }>;
  invoices: Array<{ id: number; invoice_number: string; invoice_type: string; payment_status: string }>;
}

export function TechnicianOrdersPage({ title = 'My Orders' }: { title?: string }) {
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<OrderRow[]>>('/technician/orders');
      setRows(res.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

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

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#147D72]" />
              {title}
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              View your orders, download invoices, and open Details to play packing videos or confirm delivery.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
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

        <DataTable
          data={filtered}
          rowKey={(o) => o.id}
          loading={loading}
          emptyTitle="No orders yet"
          emptyDescription="Accept a quotation under My Quotations to place an order."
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
                        onClick={() => void downloadPdf(inv.id, inv.invoice_number)}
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
    </AppLayout>
  );
}
