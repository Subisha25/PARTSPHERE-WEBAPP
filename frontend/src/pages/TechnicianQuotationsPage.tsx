import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, RefreshCw, ShieldX } from 'lucide-react';
import { api } from '../lib/api';
import { cn, extractApiError, formatCurrency, formatDate } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, StatusBadge, useToast } from '../components/ui';

interface QtRow {
  id: number;
  quotation_number: string;
  revision_number: number;
  grand_total: string;
  gst_total: string;
  courier_charges: string;
  valid_until: string | null;
  status: string;
  parts_request?: { request_number: string; vehicle_brand_name: string | null; vehicle_model_name: string | null; category_name?: string | null };
  order?: { order_number: string } | null;
}

type QuoteTab = 'all' | 'active';

export function TechnicianQuotationsPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = (searchParams.get('tab') || 'all') as QuoteTab;
  const tab: QuoteTab = rawTab === 'active' ? 'active' : 'all';

  const [rows, setRows] = useState<QtRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<QtRow[]>>('/technician/quotations');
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

  const activeRows = useMemo(
    () => rows.filter((r) => ['SENT', 'REVISED', 'REVISION_REQUESTED'].includes(r.status)),
    [rows],
  );
  const visibleRows = tab === 'active' ? activeRows : rows;

  const setTab = (next: QuoteTab) => {
    const p = new URLSearchParams(searchParams);
    p.set('tab', next);
    setSearchParams(p, { replace: true });
  };

  const respond = async (id: number, action: 'ACCEPT' | 'DECLINE' | 'REQUEST_REVISION') => {
    setBusyId(id);
    setError(null);
    try {
      const res = await api.post<ApiResponse<unknown>>(`/technician/quotations/${id}/respond`, { action });
      showToast('success', 'Response Recorded', res.data.message);
      await load();
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-4 sm:space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#102A35] flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#147D72]" />
              My Quotations
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Accept a quotation to confirm your order and generate a single consolidated invoice PDF.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        </div>

        <div className="inline-flex rounded-xl border border-[#E2EAE6] bg-white p-1 gap-1">
          {[
            { key: 'all' as QuoteTab, label: `All (${rows.length})` },
            { key: 'active' as QuoteTab, label: `Active / Awaiting (${activeRows.length})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                tab === t.key ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          data={visibleRows}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle={tab === 'active' ? 'No active quotations awaiting response' : 'No quotations received yet'}
          columns={[
            {
              key: 'num',
              header: 'Quotation',
              render: (r) => (
                <div>
                  <p className="font-mono text-xs font-semibold">{r.quotation_number}</p>
                  <Badge variant="neutral">Rev {r.revision_number}</Badge>
                </div>
              ),
            },
            {
              key: 'veh',
              header: 'Request / Category',
              render: (r) => (
                <span className="text-xs">
                  {r.parts_request?.request_number}
                  {r.parts_request?.category_name ? ` • ${r.parts_request.category_name}` : ''}
                </span>
              ),
            },
            {
              key: 'amt',
              header: 'Total (incl. GST & Courier)',
              render: (r) => <span className="font-mono text-xs font-semibold text-[#102A35]">{formatCurrency(Number(r.grand_total))}</span>,
            },
            { key: 'valid', header: 'Valid Until', render: (r) => <span className="font-mono text-xs">{formatDate(r.valid_until)}</span> },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'act',
              header: '',
              className: 'text-right',
              render: (r) =>
                ['SENT', 'REVISED'].includes(r.status) ? (
                  <div className="flex justify-end gap-1.5 flex-wrap">
                    <Button variant="secondary" size="sm" isLoading={busyId === r.id} onClick={() => respond(r.id, 'ACCEPT')} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                      Accept
                    </Button>
                    <Button variant="danger" size="sm" disabled={busyId === r.id} onClick={() => respond(r.id, 'DECLINE')} leftIcon={<ShieldX className="h-3.5 w-3.5" />}>
                      Reject
                    </Button>
                  </div>
                ) : r.order ? (
                  <span className="font-mono text-xs text-[#147D72]">{r.order.order_number}</span>
                ) : null,
            },
          ]}
        />
      </div>
    </AppLayout>
  );
}
