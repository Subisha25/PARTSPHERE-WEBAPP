import { useEffect, useState } from 'react';
import { ClipboardList, FilePlus2, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, SearchableSelect, StatusBadge, Textarea, useToast } from '../components/ui';

interface ReqItem { id: number; part_name: string; brand: string | null; part_number: string | null; required_quantity: number; matched_part_id: number | null; description?: string | null }
interface QuoteMini { id: number; quotation_number: string; revision_number: number; grand_total: string; status: string }
interface ReqRow {
  id: number;
  request_number: string;
  equipment_name?: string | null;
  category_name?: string | null;
  subcategory_name?: string | null;
  brand?: string | null;
  model_type?: string | null;
  vehicle_brand_name: string | null;
  vehicle_model_name: string | null;
  manufacturing_year: number | null;
  urgency: string;
  status: string;
  created_at: string;
  technician_profile?: { workshop_name: string; city: string };
  items: ReqItem[];
  quotations?: QuoteMini[];
  quotations_count: number;
}

type ReqQueue = 'pending' | 'sent' | 'closed';

export function AdminRequestsPage() {
  const { showToast } = useToast();
  const [queue, setQueue] = useState<ReqQueue>('pending');
  const [rows, setRows] = useState<ReqRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [parts, setParts] = useState<Array<{ id: number; name: string; brand: string; part_number: string; gst_rate: string }>>([]);

  const [quoteReq, setQuoteReq] = useState<ReqRow | null>(null);
  const [courier, setCourier] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [qNotes, setQNotes] = useState('');
  const [qItems, setQItems] = useState<Array<{ parts_request_item_id: number; part_id: string; part_name: string; brand: string; part_number: string; quantity: string; unit_price: string; gst_rate: string; source_type: string }>>([]);
  const [saving, setSaving] = useState(false);

  const load = async (targetQueue: ReqQueue = queue) => {
    setLoading(true);
    setError(null);
    try {
      const [rRes, pRes] = await Promise.all([
        api.get<ApiResponse<{ data: ReqRow[] }>>('/admin/parts-requests', { params: { queue: targetQueue } }),
        api.get<ApiResponse<Array<{ id: number; name: string; brand: string; part_number: string; gst_rate: string }>>>('/admin/parts', { params: { per_page: 100 } }),
      ]);
      setRows(rRes.data.data.data ?? []);
      setParts(pRes.data.data ?? []);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(queue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue]);

  const openQuoteModal = (req: ReqRow) => {
    setQuoteReq(req);
    setCourier('0');
    setDiscount('0');
    setQNotes('');
    setQItems(
      req.items.map((it) => ({
        parts_request_item_id: it.id,
        part_id: it.matched_part_id ? String(it.matched_part_id) : '',
        part_name: it.part_name,
        brand: it.brand || '',
        part_number: it.part_number || '',
        quantity: String(it.required_quantity),
        unit_price: '0',
        gst_rate: '0',
        source_type: 'WAREHOUSE',
      })),
    );
  };

  const createQuotation = async () => {
    if (!quoteReq) return;
    setSaving(true);
    setError(null);
    try {
      await api.post('/admin/quotations', {
        parts_request_id: quoteReq.id,
        courier_charges: Number(courier || 0),
        discount_amount: Number(discount || 0),
        admin_notes: qNotes || null,
        send_immediately: true,
        items: qItems.map((it) => ({
          ...it,
          part_id: it.part_id ? Number(it.part_id) : null,
          quantity: Number(it.quantity),
          unit_price: Number(it.unit_price),
          gst_rate: Number(it.gst_rate),
        })),
      });
      showToast('success', 'Quotation Sent', `Request ${quoteReq.request_number} moved to Quotation Sent.`);
      setQuoteReq(null);
      await load(queue);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-[#147D72]" />
              Parts Requests
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Prepare quotations for pending requests. Once sent, requests move automatically to Quotation Sent.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load(queue)} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        </div>

        {/* Queue Tabs */}
        <div className="inline-flex flex-wrap rounded-xl border border-[#E2EAE6] bg-white p-1 gap-1">
          {[
            { key: 'pending' as ReqQueue, label: 'Pending Quotation' },
            { key: 'sent' as ReqQueue, label: 'Quotation Sent / Waiting' },
            { key: 'closed' as ReqQueue, label: 'Accepted / Rejected' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setQueue(t.key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                queue === t.key ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle={
            queue === 'pending'
              ? 'No requests pending quotation'
              : queue === 'sent'
                ? 'No quotations awaiting Technician response'
                : 'No accepted or rejected requests yet'
          }
          columns={[
            {
              key: 'num',
              header: 'Request',
              render: (r) => (
                <div>
                  <p className="font-mono text-xs font-semibold text-[#102A35]">{r.request_number}</p>
                  <p className="text-xs text-[#5A6B7C]">{r.technician_profile?.workshop_name} ({r.technician_profile?.city})</p>
                </div>
              ),
            },
            {
              key: 'veh',
              header: 'Equipment / Product',
              render: (r) => (
                <div className="text-xs">
                  <p className="font-medium text-[#102A35]">{r.equipment_name || `${r.vehicle_brand_name ?? ''} ${r.vehicle_model_name ?? ''}`.trim() || '—'}</p>
                  <p className="text-[#8292A1]">{r.category_name || r.model_type || ''}{r.subcategory_name ? ` / ${r.subcategory_name}` : ''}</p>
                </div>
              ),
            },
            {
              key: 'items',
              header: 'Parts / Qty',
              render: (r) => (
                <div className="text-xs space-y-0.5">
                  <Badge variant="neutral">{r.items.length} item(s)</Badge>
                  <p className="text-[11px] text-[#5A6B7C] truncate max-w-[200px]">
                    {r.items.map((it) => `${it.part_name} ×${it.required_quantity}`).join(', ')}
                  </p>
                </div>
              ),
            },
            { key: 'urg', header: 'Urgency', render: (r) => <Badge variant={r.urgency === 'URGENT' ? 'danger' : 'champagne'}>{r.urgency}</Badge> },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'dt', header: 'Submitted', render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span> },
            {
              key: 'act',
              header: queue === 'pending' ? 'Action' : 'Quotation',
              className: 'text-right',
              render: (r) => {
                if (queue === 'pending') {
                  return (
                    <Button variant="secondary" size="sm" onClick={() => openQuoteModal(r)} leftIcon={<FilePlus2 className="h-3.5 w-3.5" />}>
                      Prepare Quote
                    </Button>
                  );
                }
                const latestQ = r.quotations?.[0];
                return latestQ ? (
                  <div className="text-right text-xs">
                    <p className="font-mono font-semibold text-[#102A35]">{latestQ.quotation_number}</p>
                    <p className="text-[#147D72] font-mono">{formatCurrency(Number(latestQ.grand_total))}</p>
                  </div>
                ) : (
                  <span className="text-xs text-[#8292A1]">—</span>
                );
              },
            },
          ]}
        />
      </div>

      <Modal
        open={Boolean(quoteReq)}
        onClose={() => setQuoteReq(null)}
        title={`Prepare Quotation for ${quoteReq?.request_number ?? ''}`}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setQuoteReq(null)}>Cancel</Button>
            <Button variant="secondary" isLoading={saving} onClick={createQuotation}>Send Quotation</Button>
          </>
        }
      >
        <div className="space-y-4">
          {qItems.map((it, idx) => (
            <div key={idx} className="grid sm:grid-cols-3 lg:grid-cols-6 gap-2.5 p-3 rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/45">
              <div className="sm:col-span-2">
                <SearchableSelect
                  label="Matched Part"
                  value={it.part_id}
                  onChange={(val) => setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, part_id: val } : x)))}
                  placeholder="Type to search part..."
                  options={parts.map((p) => ({
                    value: String(p.id),
                    label: `${p.part_number ? `${p.part_number} — ` : ''}${p.name}`,
                    sublabel: p.brand || undefined,
                  }))}
                />
              </div>
              <Input label="Part Name" value={it.part_name} onChange={(e) => setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, part_name: e.target.value } : x)))} />
              <Input label="Qty" type="number" value={it.quantity} onChange={(e) => setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, quantity: e.target.value } : x)))} />
              <Input label="Unit Price (₹)" type="number" value={it.unit_price} onChange={(e) => setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, unit_price: e.target.value } : x)))} />
              <Input label="GST (%)" type="number" value={it.gst_rate} onChange={(e) => setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, gst_rate: e.target.value } : x)))} />
            </div>
          ))}
          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="Courier Charges (₹)" type="number" value={courier} onChange={(e) => setCourier(e.target.value)} />
            <Input label="Discount (₹)" type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          </div>
          <Textarea label="Notes / Estimated Delivery Info" value={qNotes} onChange={(e) => setQNotes(e.target.value)} />
        </div>
      </Modal>
    </AppLayout>
  );
}
