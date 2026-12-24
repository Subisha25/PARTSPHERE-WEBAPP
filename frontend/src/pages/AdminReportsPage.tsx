import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Button, Card, CardContent, DataTable, Input, Select } from '../components/ui';

const REPORT_OPTIONS = [
  { value: 'orders', label: 'Orders Report' },
  { value: 'parts-requests', label: 'Parts Requests Report' },
  { value: 'quotations', label: 'Quotations Report' },
  { value: 'inventory', label: 'Warehouse Stock Report' },
  { value: 'stock-movements', label: 'Stock Movements Report' },
  { value: 'technicians', label: 'Technicians Report' },
  { value: 'vendors', label: 'Suppliers Report' },
];

export function AdminReportsPage() {
  const [type, setType] = useState('orders');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<Array<Record<string, unknown>>>>(`/admin/reports/${type}`, {
        params: {
          from: from || undefined,
          to: to || undefined,
          status: status || undefined,
          search: search.trim() || undefined,
        },
      });
      setRows(res.data.data);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const exportFile = async (format: 'csv' | 'pdf') => {
    try {
      const res = await api.get<Blob>(`/admin/reports/${type}`, {
        params: {
          from: from || undefined,
          to: to || undefined,
          status: status || undefined,
          search: search.trim() || undefined,
          export: format,
        },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `partsphere-${type}-report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const keys = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[#147D72]" />
              Reports
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Filter by date, status, or keyword and export to CSV or PDF.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => void exportFile('csv')} leftIcon={<Download className="h-3.5 w-3.5" />}>
              Export CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={() => void exportFile('pdf')} leftIcon={<Download className="h-3.5 w-3.5" />}>
              Export PDF
            </Button>
          </div>
        </div>

        <Card>
          <CardContent className="p-4 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <Select label="Report Type" value={type} onChange={(e) => setType(e.target.value)} options={REPORT_OPTIONS} />
            <Input type="date" label="From Date" value={from} onChange={(e) => setFrom(e.target.value)} />
            <Input type="date" label="To Date" value={to} onChange={(e) => setTo(e.target.value)} />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="All"
              options={[
                { value: 'CONFIRMED', label: 'CONFIRMED' },
                { value: 'SHIPPED', label: 'SHIPPED' },
                { value: 'DELIVERED', label: 'DELIVERED' },
                { value: 'COMPLETED', label: 'COMPLETED' },
                { value: 'ACCEPTED', label: 'ACCEPTED' },
                { value: 'REJECTED', label: 'REJECTED' },
              ]}
            />
            <Input label="Search" placeholder="Technician, SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <Button variant="primary" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Run Report
            </Button>
          </CardContent>
        </Card>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable<Record<string, unknown>>
          data={rows}
          rowKey={(r) => String(r.id ?? r.order_number ?? r.request_number ?? r.quotation_number ?? r.part_number ?? JSON.stringify(r))}
          loading={loading}
          emptyTitle="No records for this report"
          columns={keys.map((k) => ({
            key: k,
            header: k.replace(/_/g, ' '),
            render: (r) => <span className="text-xs font-mono">{r[k] === null || r[k] === undefined ? '—' : String(r[k])}</span>,
          }))}
        />
      </div>
    </AppLayout>
  );
}
