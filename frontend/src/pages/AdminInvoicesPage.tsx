import { useEffect, useState } from 'react';
import { FileDown, FileText, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge } from '../components/ui';

interface InvRow {
  id: number;
  invoice_number: string;
  invoice_type: string;
  invoice_date: string;
  grand_total: string;
  gst_total: string;
  payment_status: string;
  is_locked: boolean;
  order?: { order_number: string };
  technician_profile?: { workshop_name: string };
}

export function AdminInvoicesPage({ invoiceType }: { invoiceType?: 'PROFORMA' | 'FINAL' | 'ALL' }) {
  const [filter, setFilter] = useState<'ALL' | 'PROFORMA' | 'FINAL'>(invoiceType ?? 'ALL');
  const [rows, setRows] = useState<InvRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (targetFilter = filter) => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<InvRow[]>>('/admin/invoices', {
        params: targetFilter === 'ALL' ? undefined : { invoice_type: targetFilter },
      });
      setRows(res.data.data);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const downloadPdf = async (row: InvRow) => {
    try {
      const res = await api.get<Blob>(`/invoices/${row.id}/pdf`, { responseType: 'blob' });
      const orderNo = (row.order?.order_number || row.invoice_number).replace(/[^A-Za-z0-9._-]+/g, '-');
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${orderNo}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#147D72]" />
              Invoices
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Unified view of all Proforma and Final GST invoices with downloadable PDFs.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load(filter)} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[#E2EAE6] pb-2">
          {([
            { k: 'ALL', l: 'All Invoices' },
            { k: 'PROFORMA', l: 'Proforma Invoices' },
            { k: 'FINAL', l: 'Final Invoices' },
          ] as const).map((tab) => (
            <button
              key={tab.k}
              type="button"
              onClick={() => setFilter(tab.k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                filter === tab.k ? 'bg-[#147D72] text-white' : 'bg-white border border-[#E2EAE6] text-[#243447] hover:bg-[#F4F7F5]'
              }`}
            >
              {tab.l}
            </button>
          ))}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No invoices yet"
          columns={[
            {
              key: 'num',
              header: 'Invoice #',
              render: (r) => (
                <div>
                  <p className="font-mono text-xs font-semibold text-[#102A35]">{r.invoice_number}</p>
                  <p className="text-xs text-[#5A6B7C]">{r.order?.order_number}</p>
                </div>
              ),
            },
            {
              key: 'type',
              header: 'Type',
              render: (r) => (
                <Badge variant={r.invoice_type === 'FINAL' ? 'emerald' : 'champagne'}>
                  {r.invoice_type === 'FINAL' ? 'Final Tax' : 'Proforma'}
                </Badge>
              ),
            },
            { key: 'buyer', header: 'Workshop', render: (r) => r.technician_profile?.workshop_name || '—' },
            { key: 'dt', header: 'Date', render: (r) => <span className="font-mono text-xs">{formatDate(r.invoice_date)}</span> },
            {
              key: 'amt',
              header: 'Total / GST',
              render: (r) => (
                <div className="text-xs font-mono">
                  <p className="font-semibold">{formatCurrency(Number(r.grand_total))}</p>
                  <p className="text-[#8292A1]">GST {formatCurrency(Number(r.gst_total))}</p>
                </div>
              ),
            },
            {
              key: 'pay',
              header: 'Status',
              render: (r) => (
                <div className="flex gap-1">
                  <StatusBadge status={r.payment_status} />
                  {r.is_locked && <Badge variant="petrol">Locked</Badge>}
                </div>
              ),
            },
            {
              key: 'act',
              header: '',
              className: 'text-right',
              render: (r) => (
                <Button variant="secondary" size="sm" onClick={() => void downloadPdf(r)} leftIcon={<FileDown className="h-3.5 w-3.5" />}>
                  PDF
                </Button>
              ),
            },
          ]}
        />
      </div>
    </AppLayout>
  );
}
