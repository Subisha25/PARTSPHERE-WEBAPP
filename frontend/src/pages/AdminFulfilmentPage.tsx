import { useEffect, useState } from 'react';
import { PackageCheck, RefreshCw, Truck, Video } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDate, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge } from '../components/ui';

export function AdminFulfilmentPage({ mode }: { mode: 'packing' | 'shipments' | 'delivery' }) {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const ep = mode === 'packing' ? '/admin/packing-evidence' : mode === 'shipments' ? '/admin/shipments' : '/admin/delivery-evidence';
      const res = await api.get<ApiResponse<Array<Record<string, unknown>>>>(ep);
      setRows(res.data.data);
    } catch (err) { setError(extractApiError(err)); } finally { setLoading(false); }
  };

  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [mode]);

  const title = mode === 'packing' ? 'Packing Evidence' : mode === 'shipments' ? 'Courier & Shipments' : 'Delivery Evidence';
  const Icon = mode === 'packing' ? Video : mode === 'shipments' ? Truck : PackageCheck;

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><Icon className="h-5 w-5 text-[#147D72]" />{title}</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Live fulfilment records stored securely in MySQL and private storage.</p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        {mode === 'shipments' ? (
          <DataTable data={rows} rowKey={(r) => String(r.id)} loading={loading} emptyTitle="No shipments dispatched yet" columns={[
            { key: 'ord', header: 'Order', render: (r) => <span className="font-mono text-xs font-semibold">{String((r.order as { order_number?: string } | null)?.order_number ?? '—')}</span> },
            { key: 'co', header: 'Courier', render: (r) => String(r.courier_company ?? '—') },
            { key: 'trk', header: 'Tracking #', render: (r) => <span className="font-mono text-xs">{String(r.tracking_number ?? '—')}</span> },
            { key: 'dt', header: 'Dispatched', render: (r) => <span className="font-mono text-xs">{formatDate(String(r.dispatch_date ?? ''))}</span> },
            { key: 'st', header: 'Status', render: (r) => <StatusBadge status={String(r.status ?? 'PREPARING')} /> },
          ]} />
        ) : (
          <DataTable data={rows} rowKey={(r) => String(r.id)} loading={loading} emptyTitle="No evidence uploaded yet" columns={[
            { key: 'ord', header: 'Order', render: (r) => <span className="font-mono text-xs font-semibold">{String((r.order as { order_number?: string } | null)?.order_number ?? '—')}</span> },
            { key: 'type', header: 'Evidence Type', render: (r) => <Badge variant="neutral">{String(r.evidence_type ?? '')}</Badge> },
            { key: 'name', header: 'Original File', render: (r) => <span className="font-mono text-xs">{String(r.original_name ?? '')}</span> },
            { key: 'dt', header: 'Uploaded', render: (r) => <span className="font-mono text-xs">{formatDateTime(String(r.created_at ?? ''))}</span> },
          ]} />
        )}
      </div>
    </AppLayout>
  );
}
