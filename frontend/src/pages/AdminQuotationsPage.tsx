import { useEffect, useState } from 'react';
import { FileText, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge } from '../components/ui';

interface QtRow { id: number; quotation_number: string; revision_number: number; grand_total: string; gst_total: string; courier_charges: string; discount_amount: string; valid_until: string | null; status: string; parts_request?: { request_number: string; vehicle_brand_name: string; vehicle_model_name: string }; technician_profile?: { workshop_name: string }; order?: { order_number: string; status: string } | null }

export function AdminQuotationsPage() {
  const [rows, setRows] = useState<QtRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<QtRow[]>>('/admin/quotations');
      setRows(res.data.data);
    } catch (err) { setError(extractApiError(err)); } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><FileText className="h-5 w-5 text-[#147D72]" />Quotation Management</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">All quotation versions, revisions, GST breakdown, and order conversion status.</p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} loading={loading} emptyTitle="No quotations created" columns={[
          { key: 'num', header: 'Quotation', render: (r) => <div><p className="font-mono text-xs font-semibold text-[#102A35]">{r.quotation_number}</p><Badge variant="neutral">Rev {r.revision_number}</Badge></div> },
          { key: 'req', header: 'Request / Workshop', render: (r) => <div className="text-xs"><p className="font-medium">{r.technician_profile?.workshop_name}</p><p className="text-[#5A6B7C]">{r.parts_request?.request_number} • {r.parts_request?.vehicle_brand_name} {r.parts_request?.vehicle_model_name}</p></div> },
          { key: 'amt', header: 'Grand Total', render: (r) => <div className="text-xs font-mono"><p className="font-semibold text-[#102A35]">{formatCurrency(Number(r.grand_total))}</p><p className="text-[#8292A1]">GST {formatCurrency(Number(r.gst_total))}</p></div> },
          { key: 'valid', header: 'Valid Until', render: (r) => <span className="font-mono text-xs">{formatDate(r.valid_until)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'ord', header: 'Order', render: (r) => r.order ? <span className="font-mono text-xs text-[#147D72]">{r.order.order_number}</span> : '—' },
        ]} />
      </div>
    </AppLayout>
  );
}
