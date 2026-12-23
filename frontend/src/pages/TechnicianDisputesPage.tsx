import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge } from '../components/ui';

interface DisputeRow { id: number; dispute_number: string; reason_type: string; description: string; status: string; admin_resolution_notes: string | null; created_at: string; order?: { order_number: string } }

export function TechnicianDisputesPage() {
  const [rows, setRows] = useState<DisputeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<DisputeRow[]>>('/technician/disputes');
      setRows(res.data.data);
    } catch (err) { setError(extractApiError(err)); } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-[#B42318]" />My Discrepancy Claims</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Track claims submitted for wrong, damaged, or missing items.</p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} loading={loading} emptyTitle="No claims submitted" columns={[
          { key: 'num', header: 'Claim #', render: (r) => <span className="font-mono text-xs font-semibold">{r.dispute_number}</span> },
          { key: 'ord', header: 'Order #', render: (r) => <span className="font-mono text-xs">{r.order?.order_number}</span> },
          { key: 'rsn', header: 'Reason', render: (r) => <Badge variant="champagne">{r.reason_type}</Badge> },
          { key: 'res', header: 'Resolution Notes', render: (r) => <span className="text-xs text-[#5A6B7C]">{r.admin_resolution_notes || 'Pending review'}</span> },
          { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'dt', header: 'Opened', render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span> },
        ]} />
      </div>
    </AppLayout>
  );
}
