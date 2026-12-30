import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Button, Card, CardContent, DataTable, Input, Select } from '../components/ui';

const REPORT_OPTIONS = [
  { value: 'invoices', label: 'Invoices Report (GST / Non-GST)' },
  { value: 'orders', label: 'Orders Report' },
  { value: 'parts-requests', label: 'Parts Requests Report' },
  { value: 'quotations', label: 'Quotations Report' },
  { value: 'inventory', label: 'Warehouse Stock Report' },
  { value: 'stock-movements', label: 'Stock Movements Report' },
  { value: 'technicians', label: 'Technicians Report' },
  { value: 'vendors', label: 'Suppliers Report' },
];

interface InvoiceSummary {
  invoice_count: number;
  gst_count: number;
  non_gst_count: number;
  total_subtotal: number;
  total_gst: number;
  total_courier: number;
  total_discount: number;
  total_grand_total: number;
}

export function AdminReportsPage() {
  const [type, setType] = useState('invoices');
  const [gstFilter, setGstFilter] = useState<'all' | 'gst' | 'non_gst'>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [summary, setSummary] = useState<InvoiceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (overrideGst?: 'all' | 'gst' | 'non_gst') => {
    setLoading(true);
    setError(null);
    const activeGst = overrideGst ?? gstFilter;
    try {
      const res = await api.get<
        ApiResponse<Array<Record<string, unknown>>> & { meta?: { summary?: InvoiceSummary } }
      >(`/admin/reports/${type}`, {
        params: {
          from: from || undefined,
          to: to || undefined,
          status: status || undefined,
          payment_status: paymentStatus || undefined,
          search: search.trim() || undefined,
          gst_filter: type === 'invoices' ? activeGst : undefined,
        },
      });
      setRows(res.data.data);
      setSummary(type === 'invoices' ? (res.data.meta?.summary ?? null) : null);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, gstFilter]);

  const exportFile = async (format: 'xlsx' | 'csv' | 'pdf') => {
    try {
      const res = await api.get<Blob>(`/admin/reports/${type}`, {
        params: {
          from: from || undefined,
          to: to || undefined,
          status: status || undefined,
          payment_status: paymentStatus || undefined,
          search: search.trim() || undefined,
          gst_filter: type === 'invoices' ? gstFilter : undefined,
          export: format,
        },
        responseType: 'blob',
      });
      const disposition = String(res.headers?.['content-disposition'] ?? '');
      const utfMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
      const plainMatch = disposition.match(/filename="?([^";]+)"?/i);
      const serverName = utfMatch?.[1]
        ? decodeURIComponent(utfMatch[1].replace(/["']/g, '').trim())
        : plainMatch?.[1]?.trim() || null;
      const today = new Date().toISOString().slice(0, 10);
      const fallbackName =
        type === 'invoices'
          ? `VRepair-Invoice-Report-${today}.${format}`
          : `VRepair-${type}-Report-${today}.${format}`;

      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = serverName || fallbackName;
      document.body.appendChild(a);
      a.click();
      a.remove();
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
              VRepair Reports
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Filter by invoice tax type (GST / Non-GST), date, status, or keyword and export to Excel (.xlsx), CSV, or PDF.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {type === 'invoices' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void exportFile('xlsx')}
                leftIcon={<FileSpreadsheet className="h-3.5 w-3.5" />}
              >
                Export Excel (.xlsx)
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => void exportFile('csv')} leftIcon={<Download className="h-3.5 w-3.5" />}>
              Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => void exportFile('pdf')} leftIcon={<Download className="h-3.5 w-3.5" />}>
              Export PDF
            </Button>
          </div>
        </div>

        {/* GST / Non-GST Invoice Filter Tabs */}
        {type === 'invoices' && (
          <div className="inline-flex flex-wrap rounded-xl border border-[#E2EAE6] bg-white p-1 gap-1">
            {[
              { key: 'all' as const, label: 'All Invoices' },
              { key: 'gst' as const, label: 'GST Invoices' },
              { key: 'non_gst' as const, label: 'Non-GST Invoices' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setGstFilter(tab.key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  gstFilter === tab.key
                    ? 'bg-[#102A35] text-white'
                    : 'text-[#5A6B7C] hover:bg-[#F4F7F5]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Live Invoice Totals Summary */}
        {type === 'invoices' && summary && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <Card><CardContent className="p-3"><p className="text-[10.5px] text-[#5A6B7C]">Invoices</p><p className="text-lg font-bold text-[#102A35] font-mono">{summary.invoice_count}</p></CardContent></Card>
            <Card><CardContent className="p-3"><p className="text-[10.5px] text-[#5A6B7C]">Subtotal</p><p className="text-sm font-bold text-[#102A35] font-mono">{formatCurrency(summary.total_subtotal)}</p></CardContent></Card>
            <Card><CardContent className="p-3"><p className="text-[10.5px] text-[#5A6B7C]">GST Total</p><p className="text-sm font-bold text-[#147D72] font-mono">{formatCurrency(summary.total_gst)}</p></CardContent></Card>
            <Card><CardContent className="p-3"><p className="text-[10.5px] text-[#5A6B7C]">Courier</p><p className="text-sm font-bold text-[#102A35] font-mono">{formatCurrency(summary.total_courier)}</p></CardContent></Card>
            <Card><CardContent className="p-3"><p className="text-[10.5px] text-[#5A6B7C]">Discount</p><p className="text-sm font-bold text-[#102A35] font-mono">{formatCurrency(summary.total_discount)}</p></CardContent></Card>
            <Card><CardContent className="p-3"><p className="text-[10.5px] text-[#5A6B7C]">Grand Total</p><p className="text-sm font-bold text-[#102A35] font-mono">{formatCurrency(summary.total_grand_total)}</p></CardContent></Card>
          </div>
        )}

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
              options={
                type === 'invoices'
                  ? [
                      { value: 'PENDING', label: 'PENDING' },
                      { value: 'SUCCESS', label: 'PAID / SUCCESS' },
                      { value: 'FAILED', label: 'FAILED' },
                    ]
                  : [
                      { value: 'CONFIRMED', label: 'CONFIRMED' },
                      { value: 'SHIPPED', label: 'SHIPPED' },
                      { value: 'DELIVERED', label: 'DELIVERED (Unpaid)' },
                      { value: 'COMPLETED', label: 'COMPLETED (Paid)' },
                      { value: 'ACCEPTED', label: 'ACCEPTED' },
                      { value: 'REJECTED', label: 'REJECTED' },
                    ]
              }
            />
            {type === 'orders' && (
              <Select
                label="Payment Status"
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                placeholder="All Payments"
                options={[
                  { value: 'PENDING', label: 'Pending' },
                  { value: 'SUCCESS', label: 'Paid / SUCCESS' },
                  { value: 'FAILED', label: 'Failed' },
                ]}
              />
            )}
            <Input label="Search" placeholder="Invoice, Order, Tech..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <Button variant="primary" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Run Report
            </Button>
          </CardContent>
        </Card>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable<Record<string, unknown>>
          data={rows}
          rowKey={(r) => `${String(r.invoice_number ?? r.id ?? r.order_number ?? r.request_number ?? r.quotation_number ?? r.part_number ?? '')}-${String(r.part_name ?? '')}-${String(r.quantity ?? '')}-${String(r.unit_price ?? '')}`}
          loading={loading}
          emptyTitle="No records for this report"
          columns={keys.map((k) => ({
            key: k,
            header: k.replace(/_/g, ' '),
            render: (r) => <span className="text-xs font-mono">{r[k] === null || r[k] === undefined || r[k] === '' ? '—' : String(r[k])}</span>,
          }))}
        />
      </div>
    </AppLayout>
  );
}
