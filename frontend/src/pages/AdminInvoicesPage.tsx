import { useEffect, useState } from 'react';
import { FileDown, FileText, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge } from '../components/ui';

interface InvRow { id: number; invoice_number: string; invoice_type: string; invoice_date: string; grand_total: string; gst_total: string; payment_status: string; is_locked: boolean; order?: { order_number: string }; technician_profile?: { workshop_name: string } }

export function AdminInvoicesPage({ invoiceType }: { invoiceType: 'PROFORMA' | 'FINAL' }) {
  const [rows, setRows] = useState<InvRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<InvRow[]>>('/admin/invoices', { params: { invoice_type: invoiceType } });
      setRows(res.data.data);
    } catch (err) { setError(extractApiError(err)); } finally { setLoading(false); }
  };

  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [invoiceType]);

  const downloadPdf = async (row: InvRow) => {
    try {
      const res = await api.get<Blob>(`/invoices/${row.id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `${row.invoice_number}.pdf`; a.click(); URL.revokeObjectURL(url);
    } catch (err) { setError(extractApiError(err)); }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><FileText className="h-5 w-5 text-[#147D72]" />{invoiceType === 'FINAL' ? 'Final Tax Invoices' : 'Proforma Invoices'}</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">{invoiceType === 'FINAL' ? 'Locked GST invoices generated strictly after payment verification.' : 'Pre-payment order confirmations. Not treated as paid tax invoices.'}</p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} loading={loading} emptyTitle={`No ${invoiceType.toLowerCase()} invoices yet`} columns={[
          { key: 'num', header: 'Invoice #', render: (r) => <div><p className="font-mono text-xs font-semibold text-[#102A35]">{r.invoice_number}</p><p className="text-xs text-[#5A6B7C]">{r.order?.order_number}</p></div> },
          { key: 'buyer', header: 'Workshop', render: (r) => r.technician_profile?.workshop_name || '—' },
          { key: 'dt', header: 'Date', render: (r) => <span className="font-mono text-xs">{formatDate(r.invoice_date)}</span> },
          { key: 'amt', header: 'Total / GST', render: (r) => <div className="text-xs font-mono"><p className="font-semibold">{formatCurrency(Number(r.grand_total))}</p><p className="text-[#8292A1]">GST {formatCurrency(Number(r.gst_total))}</p></div> },
          { key: 'pay', header: 'Status', render: (r) => <div className="flex gap-1"><StatusBadge status={r.payment_status} />{r.is_locked && <Badge variant="petrol">Locked</Badge>}</div> },
          { key: 'act', header: '', className: 'text-right', render: (r) => <Button variant="secondary" size="sm" onClick={() => downloadPdf(r)} leftIcon={<FileDown className="h-3.5 w-3.5" />}>PDF</Button> },
        ]} />
      </div>
    </AppLayout>
  );
}
