import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, Eye, FilePlus2, ImagePlus, Mic, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, StatusBadge, useToast } from '../components/ui';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { AuthMediaPreview } from '../components/media/AuthMediaPreview';

interface CategoryNode {
  id: number;
  name: string;
  subcategories: Array<{ id: number; name: string }>;
}

interface CataloguePart {
  id: number;
  name: string;
  category_name?: string | null;
  subcategory_name?: string | null;
  brand: string | null;
  part_number: string | null;
  part_source?: string | null;
  available_stock?: number;
  stock_status?: string | null;
  selling_price: string | number | null;
  gst_rate: string | number | null;
}

interface MatchedPartMini {
  id: number;
  name: string;
  brand: string | null;
  part_number: string | null;
  selling_price: string | number | null;
  gst_rate: string | number | null;
}

interface ReqPhoto { id: string; original_name: string; mime_type: string; photo_type?: string }
interface VoiceRec { id: string; original_name: string; mime_type: string; transcript?: string | null; duration_seconds?: number | null; image_id?: string | null }
interface ReqItem {
  id: number;
  part_name: string;
  brand: string | null;
  part_number: string | null;
  required_quantity: number;
  matched_part_id: number | null;
  matched_part?: MatchedPartMini | null;
  description?: string | null;
  photos?: ReqPhoto[] | null;
  ai_suggested_fields?: Record<string, unknown> | null;
}
interface QuoteMini { id: number; quotation_number: string; revision_number: number; grand_total: string; status: string }
interface ReqRow {
  id: number;
  request_number: string;
  submission_mode?: string;
  request_language?: string;
  voice_transcript?: string | null;
  voice_recordings?: VoiceRec[] | null;
  ai_extraction?: Record<string, unknown> | null;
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
  technician_profile?: {
    workshop_name: string;
    city: string;
    gstin?: string | null;
    user?: { id: number; name: string; email: string; mobile: string };
  };
  items: ReqItem[];
  quotations?: QuoteMini[];
  quotations_count: number;
}

type ReqQueue = 'all' | 'form' | 'voice' | 'pending' | 'sent' | 'closed';

export function AdminRequestsPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQueue = (searchParams.get('queue') || 'all') as ReqQueue;
  const [queue, setQueue] = useState<ReqQueue>(
    ['all', 'form', 'voice', 'pending', 'sent', 'closed'].includes(initialQueue) ? initialQueue : 'all',
  );
  const [counts, setCounts] = useState<{ all: number; form: number; voice: number; pending: number; sent: number; closed: number }>({
    all: 0,
    form: 0,
    voice: 0,
    pending: 0,
    sent: 0,
    closed: 0,
  });
  const [rows, setRows] = useState<ReqRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryTree, setCategoryTree] = useState<CategoryNode[]>([]);
  const [parts, setParts] = useState<CataloguePart[]>([]);

  const [quoteReq, setQuoteReq] = useState<ReqRow | null>(null);
  const [reviewReq, setReviewReq] = useState<ReqRow | null>(null);
  const [editItemId, setEditItemId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState({ part_name: '', brand: '', required_quantity: '1' });
  const [savingEdit, setSavingEdit] = useState(false);
  const [gstApplicable, setGstApplicable] = useState(false);
  const [courier, setCourier] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [qItems, setQItems] = useState<Array<{
    parts_request_item_id: number | null;
    part_id: string;
    category_filter: string;
    subcategory_filter: string;
    part_name: string;
    brand: string;
    part_number: string;
    original_quantity: number | null;
    quantity: string;
    unit_price: string;
    gst_rate: string;
    source_type: string;
    imageFile?: File | null;
    imagePreview?: string | null;
  }>>([]);
  const [qError, setQError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async (targetQueue: ReqQueue = queue) => {
    setLoading(true);
    setError(null);
    try {
      const [rRes, pRes, tRes] = await Promise.all([
        api.get<ApiResponse<{ data: ReqRow[]; counts?: { all: number; form?: number; voice?: number; pending: number; sent: number; closed: number } }>>('/admin/parts-requests', { params: { queue: targetQueue } }),
        api.get<ApiResponse<CataloguePart[]>>('/admin/sphere-parts', { params: { per_page: 200 } }),
        api.get<ApiResponse<CategoryNode[]>>('/admin/category-tree'),
      ]);
      setRows(rRes.data.data.data ?? []);
      if (rRes.data.data.counts) {
        setCounts({
          all: rRes.data.data.counts.all ?? 0,
          form: rRes.data.data.counts.form ?? 0,
          voice: rRes.data.data.counts.voice ?? 0,
          pending: rRes.data.data.counts.pending ?? 0,
          sent: rRes.data.data.counts.sent ?? 0,
          closed: rRes.data.data.counts.closed ?? 0,
        });
      }
      setParts(pRes.data.data ?? []);
      setCategoryTree(tRes.data.data ?? []);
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

  // Support deep link from Super Admin chatbot "Prepare Quote" button (?prepareQuote=ID)
  useEffect(() => {
    const pqId = Number(searchParams.get('prepareQuote') || 0);
    if (!pqId || Number.isNaN(pqId)) return;
    api
      .get<ApiResponse<{ request: ReqRow }>>(`/admin/parts-requests/${pqId}`)
      .then((res) => {
        const req = res.data.data?.request;
        if (req) {
          openQuoteModal(req);
        }
        const next = new URLSearchParams(searchParams);
        next.delete('prepareQuote');
        setSearchParams(next, { replace: true });
      })
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const toPriceString = (val: string | number | null | undefined): string => {
    if (val === null || val === undefined || val === '') return '';
    const num = Number(val);
    return Number.isFinite(num) && num >= 0 ? String(num) : '';
  };

  const openQuoteModal = (req: ReqRow) => {
    setQuoteReq(req);
    setGstApplicable(false); // Default: No – Non-GST Invoice
    setCourier('0');
    setDiscount('0');
    setQError(null);
    setQItems(
      req.items.map((it) => {
        const cataloguePart = it.matched_part_id ? parts.find((p) => p.id === it.matched_part_id) : null;
        const fallbackPart = cataloguePart ?? it.matched_part;
        const priceStr = toPriceString(fallbackPart?.selling_price);
        const gstStr = toPriceString(fallbackPart?.gst_rate);
        return {
          parts_request_item_id: it.id,
          part_id: it.matched_part_id ? String(it.matched_part_id) : '',
          category_filter: cataloguePart?.category_name ?? req.category_name ?? '',
          subcategory_filter: cataloguePart?.subcategory_name ?? req.subcategory_name ?? '',
          part_name: it.part_name,
          brand: it.brand || fallbackPart?.brand || '',
          part_number: it.part_number || fallbackPart?.part_number || '',
          original_quantity: it.required_quantity,
          quantity: String(it.required_quantity),
          unit_price: priceStr,
          gst_rate: gstStr !== '' ? gstStr : '18',
          source_type: cataloguePart?.part_source === 'SUPPLIER_STOCK' ? 'VENDOR_PROCUREMENT' : 'WAREHOUSE',
          imageFile: null,
          imagePreview: null,
        };
      }),
    );
  };

  // Exact integer-paise calculation to prevent floating-point rounding errors
  const computeLinePaise = (qtyStr: string, priceStr: string, gstStr: string) => {
    const qty = Math.max(0, Math.floor(Number(qtyStr) || 0));
    const unitValid = priceStr.trim() !== '' && Number.isFinite(Number(priceStr)) && Number(priceStr) >= 0;
    const unitPaise = unitValid ? Math.round(Number(priceStr) * 100) : 0;
    const gstRate = gstApplicable ? Math.max(0, Number(gstStr) || 0) : 0;
    const amountPaise = unitPaise * qty;
    const gstPaise = gstApplicable ? Math.round(amountPaise * (gstRate / 100)) : 0;
    return { qty, unitValid, unitPaise, amountPaise, gstPaise, lineTotalPaise: amountPaise + gstPaise };
  };

  const summaryPaise = qItems.reduce(
    (acc, it) => {
      const c = computeLinePaise(it.quantity, it.unit_price, it.gst_rate);
      return { subtotal: acc.subtotal + c.amountPaise, gst: acc.gst + c.gstPaise };
    },
    { subtotal: 0, gst: 0 },
  );
  const courierPaise = Math.max(0, Math.round((Number(courier) || 0) * 100));
  const discountPaise = Math.max(0, Math.round((Number(discount) || 0) * 100));
  const grandTotalPaise = Math.max(0, summaryPaise.subtotal + summaryPaise.gst + courierPaise - discountPaise);

  const createQuotation = async () => {
    if (!quoteReq) return;
    setQError(null);
    for (let i = 0; i < qItems.length; i += 1) {
      const it = qItems[i];
      const qtyNum = Number(it.quantity);
      if (!Number.isInteger(qtyNum) || qtyNum < 1) {
        setQError(`Enter a valid positive whole number quantity for "${it.part_name}".`);
        return;
      }
      if (it.unit_price.trim() === '' || Number.isNaN(Number(it.unit_price)) || Number(it.unit_price) < 0) {
        setQError(`Enter a valid part price for "${it.part_name}".`);
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      const qRes = await api.post<ApiResponse<{ id: number; items: Array<{ id: number }> }>>('/admin/quotations', {
        parts_request_id: quoteReq.id,
        gst_applicable: gstApplicable,
        courier_charges: Number(courier || 0),
        discount_amount: Number(discount || 0),
        send_immediately: true,
        items: qItems.map((it) => ({
          parts_request_item_id: it.parts_request_item_id,
          part_id: it.part_id ? Number(it.part_id) : null,
          part_name: it.part_name,
          brand: it.brand || null,
          part_number: it.part_number || null,
          quantity: parseInt(it.quantity, 10),
          unit_price: Number(it.unit_price),
          gst_rate: gstApplicable ? Number(it.gst_rate || 0) : 0,
          source_type: it.source_type,
        })),
      });

      // Upload optional per-line-item part images
      const createdQuote = qRes.data.data;
      if (createdQuote?.id && Array.isArray(createdQuote.items)) {
        for (let i = 0; i < qItems.length; i += 1) {
          const imgFile = qItems[i].imageFile;
          const qItemId = createdQuote.items[i]?.id;
          if (imgFile && qItemId) {
            const fd = new FormData();
            fd.append('file', imgFile);
            await api.post(`/admin/quotations/${createdQuote.id}/items/${qItemId}/photo`, fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
          }
        }
      }
      showToast('success', 'Quotation Sent', `Request ${quoteReq.request_number} moved to Quotation Sent.`);
      setQuoteReq(null);
      await load(queue);
    } catch (err) {
      setQError(extractApiError(err));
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

        {/* Primary Request Method Tabs (All | Form Requests | Voice Requests) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap rounded-xl border border-[#E2EAE6] bg-white p-1 gap-1">
            {[
              { key: 'all' as ReqQueue, label: `All (${counts.all})` },
              { key: 'form' as ReqQueue, label: `Form Requests (${counts.form})` },
              { key: 'voice' as ReqQueue, label: `Voice Requests (${counts.voice})` },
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

          {/* Secondary Workflow Status Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'pending' as ReqQueue, label: `Pending (${counts.pending})` },
              { key: 'sent' as ReqQueue, label: `Quoted (${counts.sent})` },
              { key: 'closed' as ReqQueue, label: `Closed (${counts.closed})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setQueue(t.key)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${
                  queue === t.key
                    ? 'bg-[#147D72] text-white border-[#147D72]'
                    : 'bg-white text-[#5A6B7C] border-[#E2EAE6] hover:border-[#147D72]/50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle={
            queue === 'all'
              ? 'No parts requests yet'
              : queue === 'pending'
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
                  <div className="flex items-center gap-1.5">
                    <p className="font-mono text-xs font-semibold text-[#102A35]">{r.request_number}</p>
                    {r.submission_mode === 'VOICE_AI' && (
                      <Badge variant="mint"><Mic className="h-2.5 w-2.5 inline mr-0.5" />Voice</Badge>
                    )}
                  </div>
                  <p className="text-xs text-[#5A6B7C]">{r.technician_profile?.workshop_name} ({r.technician_profile?.city})</p>
                </div>
              ),
            },
            {
              key: 'veh',
              header: 'Part & Category',
              render: (r) => {
                const imgCount = r.items.reduce((sum, it) => sum + (it.photos?.length ?? 0), 0);
                return (
                  <div className="text-xs space-y-0.5">
                    <p className="font-semibold text-[#102A35]">
                      {r.items.map((it) => it.part_name).join(', ') || r.equipment_name || '—'}
                    </p>
                    <p className="text-[11px] text-[#8292A1]">
                      {r.category_name || '—'}
                    </p>
                    <div className="flex flex-wrap items-center gap-1 pt-0.5">
                      <Badge variant={r.submission_mode === 'VOICE_AI' ? 'mint' : 'neutral'}>
                        {r.submission_mode === 'VOICE_AI' ? 'Voice Request' : 'Form Request'}
                      </Badge>
                      {imgCount > 0 && <Badge variant="neutral">{imgCount} photo{imgCount > 1 ? 's' : ''}</Badge>}
                    </div>
                  </div>
                );
              },
            },
            {
              key: 'brand',
              header: 'Brand',
              render: (r) => (
                <span className="text-xs text-[#243447] font-medium">
                  {r.items[0]?.brand || r.brand || '—'}
                </span>
              ),
            },
            {
              key: 'items',
              header: 'Quantity',
              render: (r) => (
                <Badge variant="neutral">
                  {r.items.reduce((sum, it) => sum + it.required_quantity, 0)}
                </Badge>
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
                const latestQ = r.quotations?.[0];
                const canPrepare = !latestQ && ['SUBMITTED', 'PENDING_QUOTATION', 'UNDER_REVIEW', 'NEED_MORE_INFO', 'SOURCING'].includes(r.status);
                if (canPrepare || queue === 'pending') {
                  return (
                    <div className="flex items-center justify-end gap-1.5">
                      <Button variant="outline" size="sm" onClick={() => setReviewReq(r)} leftIcon={<Eye className="h-3.5 w-3.5" />}>
                        Review
                      </Button>
                      {canPrepare && (
                        <Button variant="secondary" size="sm" onClick={() => openQuoteModal(r)} leftIcon={<FilePlus2 className="h-3.5 w-3.5" />}>
                          Prepare Quote
                        </Button>
                      )}
                    </div>
                  );
                }
                return (
                  <div className="flex items-center justify-end gap-2 text-xs">
                    <Button variant="outline" size="sm" onClick={() => setReviewReq(r)} leftIcon={<Eye className="h-3.5 w-3.5" />}>
                      Review
                    </Button>
                    {latestQ && (
                      <div className="text-right">
                        <p className="font-mono font-semibold text-[#102A35]">{latestQ.quotation_number}</p>
                        <p className="text-[#147D72] font-mono">{formatCurrency(Number(latestQ.grand_total))}</p>
                      </div>
                    )}
                  </div>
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
          {qError && <Alert variant="danger">{qError}</Alert>}

          {/* Original Request Reference (preserves Voice, Transcript & Images during quotation creation!) */}
          {quoteReq && (
            <div className="rounded-xl border border-[#147D72]/35 bg-[#F4F7F5]/75 p-3.5 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-[#102A35]">Original Request: {quoteReq.request_number}</span>
                  {quoteReq.technician_profile && (
                    <span className="text-[#5A6B7C] ml-2">
                      {quoteReq.technician_profile.user?.name || quoteReq.technician_profile.workshop_name}
                      {quoteReq.technician_profile.user?.mobile ? ` • ${quoteReq.technician_profile.user.mobile}` : ''}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {quoteReq.technician_profile?.gstin && (
                    <Badge variant="neutral">
                      Tech GSTIN: <span className="font-mono">{quoteReq.technician_profile.gstin}</span>
                    </Badge>
                  )}
                  <Badge variant={quoteReq.submission_mode === 'VOICE_AI' ? 'emerald' : 'neutral'}>
                    {quoteReq.submission_mode === 'VOICE_AI' ? 'Voice Request' : 'Simple Form'}
                  </Badge>
                </div>
              </div>

              {quoteReq.voice_transcript && (
                <div className="rounded-lg bg-white border border-[#E2EAE6] p-2.5 space-y-1">
                  <p className="font-semibold text-[#102A35]">Transcript</p>
                  <p className="text-[#243447] whitespace-pre-wrap">{quoteReq.voice_transcript}</p>
                </div>
              )}

              {(quoteReq.voice_recordings?.length ?? 0) > 0 && (
                <div className="space-y-1">
                  <p className="font-semibold text-[#102A35]">Original Voice Recording</p>
                  {quoteReq.voice_recordings!.map((vr, i) => (
                    <AuthMediaPreview
                      key={vr.id}
                      endpoint={`/parts-requests/${quoteReq.id}/voice/${vr.id}`}
                      mimeType={vr.mime_type}
                      label={`Voice #${i + 1}`}
                    />
                  ))}
                </div>
              )}

              {quoteReq.items.some((it) => (it.photos?.length ?? 0) > 0) && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {quoteReq.items.flatMap((it) =>
                    (it.photos ?? []).map((ph) => (
                      <AuthMediaPreview
                        key={ph.id}
                        endpoint={`/parts-requests/${quoteReq.id}/items/${it.id}/photos/${ph.id}`}
                        mimeType={ph.mime_type}
                        label={ph.original_name}
                      />
                    )),
                  )}
                </div>
              )}
            </div>
          )}

          {/* Simple GST Applicable? Yes / No Checkboxes (default: No) */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)]/50 p-3.5 space-y-2">
            <label className="text-xs font-semibold text-[var(--color-heading)] block">GST Applicable?</label>
            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-heading)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={gstApplicable}
                  onChange={() => setGstApplicable(true)}
                  className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-secondary)] cursor-pointer"
                />
                Yes
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-heading)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={!gstApplicable}
                  onChange={() => setGstApplicable(false)}
                  className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-primary)] cursor-pointer"
                />
                No
              </label>
            </div>
          </div>

          {qItems.map((it, idx) => {
            const calc = computeLinePaise(it.quantity, it.unit_price, it.gst_rate);
            const priceDisplay = calc.unitValid ? formatCurrency(calc.unitPaise / 100) : '—';
            const amountDisplay = calc.unitValid ? formatCurrency(calc.amountPaise / 100) : '—';
            const filteredParts = parts.filter((p) => {
              if (it.category_filter && p.category_name !== it.category_filter) return false;
              return true;
            });
            const selectedPart = it.part_id ? parts.find((p) => String(p.id) === it.part_id) : null;

            return (
              <div key={idx} className="space-y-2.5 p-3 rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/45">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-[#102A35]">Line #{idx + 1}</span>
                    {selectedPart ? (
                      <Badge variant={selectedPart.part_source === 'SUPPLIER_STOCK' ? 'champagne' : 'emerald'}>
                        {selectedPart.part_source === 'SUPPLIER_STOCK' ? 'Supplier Stock' : 'Our Stock'}: {selectedPart.available_stock ?? 0} avail
                      </Badge>
                    ) : (
                      <Badge variant="neutral">Custom part (no stock linked)</Badge>
                    )}
                  </div>
                  {qItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[11px] text-[#B42318] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" /> Remove
                    </button>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-2">
                  <SearchableSelect
                    label="Category Filter"
                    placeholder="All categories"
                    value={it.category_filter}
                    options={categoryTree.map((c) => ({ value: c.name, label: c.name }))}
                    onChange={(val) =>
                      setQItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, category_filter: val, subcategory_filter: '' } : x)),
                      )
                    }
                  />
                  <SearchableSelect
                    label="Part Name"
                    required
                    placeholder="Search catalogue or enter custom..."
                    value={it.part_name}
                    options={filteredParts.map((p) => ({
                      value: p.name,
                      label: p.name,
                      sublabel: [
                        p.brand,
                        p.part_number ? `#${p.part_number}` : null,
                        p.part_source === 'SUPPLIER_STOCK' ? 'Supplier Stock' : 'Our Stock',
                        `Avail: ${p.available_stock ?? 0}`,
                      ]
                        .filter(Boolean)
                        .join(' • '),
                    }))}
                    allowCustom
                    customActionLabel="Use custom part"
                    onChange={(val) => {
                      const found = filteredParts.find((p) => p.name === val);
                      setQItems((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? {
                                ...x,
                                part_name: val,
                                part_id: found ? String(found.id) : '',
                                brand: found ? (found.brand || x.brand) : x.brand,
                                part_number: found ? (found.part_number || '') : '',
                                unit_price: found ? toPriceString(found.selling_price) || x.unit_price : x.unit_price,
                                gst_rate: found ? toPriceString(found.gst_rate) || x.gst_rate : x.gst_rate,
                                source_type: found?.part_source === 'SUPPLIER_STOCK' ? 'VENDOR_PROCUREMENT' : 'WAREHOUSE',
                              }
                            : x,
                        ),
                      );
                    }}
                  />
                </div>

                <div className={`grid gap-2.5 ${gstApplicable ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                  <Input
                    label={it.original_quantity !== null ? `Quantity (Req: ${it.original_quantity})` : 'Quantity'}
                    type="number"
                    min={1}
                    step={1}
                    value={it.quantity}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9]/g, '');
                      setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, quantity: raw } : x)));
                    }}
                  />
                  <Input
                    label="Part Price (₹)"
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Enter price"
                    value={it.unit_price}
                    onChange={(e) => setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, unit_price: e.target.value } : x)))}
                  />
                  {gstApplicable && (
                    <Input
                      label="GST (%)"
                      type="number"
                      min={0}
                      max={28}
                      step="0.01"
                      value={it.gst_rate}
                      onChange={(e) => setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, gst_rate: e.target.value } : x)))}
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <p className="text-[11px] font-medium text-[#147D72] pl-0.5">
                    Requested quantity: <span className="font-mono">{calc.qty}</span> × Part price:{' '}
                    <span className="font-mono">{priceDisplay}</span> = Part amount:{' '}
                    <span className="font-mono font-semibold">{amountDisplay}</span>
                    {gstApplicable && calc.gstPaise > 0 && (
                      <span className="text-[#5A6B7C] ml-2">
                        (GST: {formatCurrency(calc.gstPaise / 100)} • Line total: {formatCurrency(calc.lineTotalPaise / 100)})
                      </span>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    {it.imagePreview && (
                      <div className="relative inline-flex items-center gap-1">
                        <img src={it.imagePreview} alt="" className="h-9 w-9 rounded object-cover border" />
                        <button
                          type="button"
                          onClick={() => setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, imageFile: null, imagePreview: null } : x)))}
                          className="p-0.5 text-[#B42318] hover:bg-red-50 rounded cursor-pointer"
                          aria-label="Remove item image"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--color-input-border)] bg-white text-[11px] font-medium cursor-pointer hover:bg-[var(--color-page-bg)]">
                      <ImagePlus className="h-3.5 w-3.5 text-[var(--color-secondary)]" />
                      {it.imagePreview ? 'Replace Image' : 'Add Part Image'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const preview = URL.createObjectURL(file);
                          setQItems((prev) => prev.map((x, i) => (i === idx ? { ...x, imageFile: file, imagePreview: preview } : x)));
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="flex justify-start">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() =>
                setQItems((prev) => [
                  ...prev,
                  {
                    parts_request_item_id: null,
                    part_id: '',
                    category_filter: '',
                    subcategory_filter: '',
                    part_name: '',
                    brand: '',
                    part_number: '',
                    original_quantity: null,
                    quantity: '1',
                    unit_price: '',
                    gst_rate: '18',
                    source_type: 'WAREHOUSE',
                    imageFile: null,
                    imagePreview: null,
                  },
                ])
              }
            >
              Add Part Line
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="Courier Charges (₹)" type="number" min={0} step="0.01" value={courier} onChange={(e) => setCourier(e.target.value)} />
            <Input label="Discount (₹)" type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          </div>
          <div className="rounded-lg border border-[#E2EAE6] bg-white p-3 text-xs space-y-1">
            <div className="flex justify-between"><span className="text-[#5A6B7C]">Items Subtotal</span><span className="font-mono">{formatCurrency(summaryPaise.subtotal / 100)}</span></div>
            {gstApplicable && (
              <div className="flex justify-between"><span className="text-[#5A6B7C]">GST Total</span><span className="font-mono">{formatCurrency(summaryPaise.gst / 100)}</span></div>
            )}
            <div className="flex justify-between"><span className="text-[#5A6B7C]">Courier Charges</span><span className="font-mono">{formatCurrency(courierPaise / 100)}</span></div>
            {discountPaise > 0 && (
              <div className="flex justify-between"><span className="text-[#5A6B7C]">Discount</span><span className="font-mono">- {formatCurrency(discountPaise / 100)}</span></div>
            )}
            <div className="flex justify-between pt-1.5 border-t border-[#E2EAE6] font-bold text-[#102A35]">
              <span>Grand Total</span>
              <span className="font-mono">{formatCurrency(grandTotalPaise / 100)}</span>
            </div>
          </div>
        </div>
      </Modal>

      {/* AI / Voice / Image Request Review Modal */}
      <Modal
        open={Boolean(reviewReq)}
        onClose={() => setReviewReq(null)}
        title={`Request Review — ${reviewReq?.request_number ?? ''}`}
        size="lg"
      >
        {reviewReq && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant={reviewReq.submission_mode === 'VOICE_AI' ? 'mint' : 'neutral'}>
                  {reviewReq.submission_mode === 'VOICE_AI' ? 'Voice / AI Request' : 'Simple Form Request'}
                </Badge>
                <StatusBadge status={reviewReq.status} />
              </div>
              <span className="text-[11px] text-[#5A6B7C] font-mono">{formatDateTime(reviewReq.created_at)}</span>
            </div>

            {reviewReq.technician_profile && (
              <div className="rounded-xl border border-[#E2EAE6] bg-white px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                <div>
                  <strong className="text-[#102A35]">
                    {reviewReq.technician_profile.user?.name || reviewReq.technician_profile.workshop_name}
                  </strong>
                  <span className="text-[#5A6B7C] ml-1.5">
                    ({reviewReq.technician_profile.workshop_name} • {reviewReq.technician_profile.city})
                  </span>
                </div>
                <div className="text-[#5A6B7C] font-mono">
                  {reviewReq.technician_profile.user?.mobile || ''}
                  {reviewReq.technician_profile.user?.email ? ` • ${reviewReq.technician_profile.user.email}` : ''}
                </div>
              </div>
            )}

            {reviewReq.voice_transcript && (
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)]/60 p-3 space-y-1">
                <p className="font-semibold text-[var(--color-heading)]">Transcript</p>
                <p className="whitespace-pre-wrap text-[var(--color-text-secondary)]">{reviewReq.voice_transcript}</p>
              </div>
            )}
            {reviewReq.ai_extraction && (
              <div className="rounded-xl border border-[#CBD8D2] bg-white p-3 space-y-1">
                <p className="font-semibold text-[#102A35]">Extracted Details</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div><span className="text-[#8292A1] block">Category</span><strong>{String((reviewReq.ai_extraction as Record<string, unknown>).category_name || reviewReq.category_name || '—')}</strong></div>
                  <div><span className="text-[#8292A1] block">Part Name</span><strong>{String((reviewReq.ai_extraction as Record<string, unknown>).part_name || reviewReq.items[0]?.part_name || '—')}</strong></div>
                  <div><span className="text-[#8292A1] block">Brand</span><strong>{String((reviewReq.ai_extraction as Record<string, unknown>).brand || reviewReq.brand || '—')}</strong></div>
                  <div><span className="text-[#8292A1] block">Confidence</span><Badge variant={(reviewReq.ai_extraction as Record<string, unknown>).confidence === 'high' ? 'emerald' : 'champagne'}>{String((reviewReq.ai_extraction as Record<string, unknown>).confidence || 'low')}</Badge></div>
                </div>
              </div>
            )}

            {(reviewReq.voice_recordings?.length ?? 0) > 0 && (
              <div className="space-y-2">
                <p className="font-semibold text-[var(--color-heading)]">Original Tamil Voice Recording</p>
                {reviewReq.voice_recordings!.map((vr, i) => (
                  <div key={vr.id} className="rounded-lg border border-[var(--color-border)] p-2.5 space-y-1">
                    <div className="flex justify-between text-[11px] text-[var(--color-text-muted)]">
                      <span>Recording #{i + 1} {vr.duration_seconds ? `(${vr.duration_seconds}s)` : ''}</span>
                    </div>
                    <AuthMediaPreview endpoint={`/parts-requests/${reviewReq.id}/voice/${vr.id}`} mimeType={vr.mime_type} label={`Voice #${i + 1}`} />
                  </div>
                ))}
              </div>
            )}

            {reviewReq.items.map((it) => (
              <div key={it.id} className="rounded-xl border border-[var(--color-border)] p-3 space-y-2">
                {editItemId === it.id ? (
                  <div className="space-y-2.5">
                    <div className="grid sm:grid-cols-3 gap-2">
                      <Input
                        label="Part Name (English)"
                        value={editDraft.part_name}
                        onChange={(e) => setEditDraft((p) => ({ ...p, part_name: e.target.value }))}
                      />
                      <Input
                        label="Brand"
                        value={editDraft.brand}
                        onChange={(e) => setEditDraft((p) => ({ ...p, brand: e.target.value }))}
                      />
                      <Input
                        label="Quantity"
                        type="number"
                        min={1}
                        value={editDraft.required_quantity}
                        onChange={(e) => setEditDraft((p) => ({ ...p, required_quantity: e.target.value }))}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setEditItemId(null)}>Cancel</Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        isLoading={savingEdit}
                        onClick={async () => {
                          setSavingEdit(true);
                          try {
                            await api.post(`/admin/parts-requests/${reviewReq.id}/items/${it.id}/correct-details`, {
                              part_name: editDraft.part_name.trim(),
                              brand: editDraft.brand.trim() || null,
                              required_quantity: Math.max(1, parseInt(editDraft.required_quantity || '1', 10) || 1),
                            });
                            showToast('success', 'Updated', 'Extracted fields corrected.');
                            setEditItemId(null);
                            await load(queue);
                            setReviewReq((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    brand: editDraft.brand.trim() || prev.brand,
                                    items: prev.items.map((x) =>
                                      x.id === it.id
                                        ? {
                                            ...x,
                                            part_name: editDraft.part_name.trim(),
                                            brand: editDraft.brand.trim() || null,
                                            required_quantity: Math.max(1, parseInt(editDraft.required_quantity || '1', 10) || 1),
                                          }
                                        : x,
                                    ),
                                  }
                                : null,
                            );
                          } catch (err) {
                            showToast('error', 'Error', extractApiError(err, 'Could not update item.'));
                          } finally {
                            setSavingEdit(false);
                          }
                        }}
                      >
                        Save Correction
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong className="text-[var(--color-heading)] text-sm">{it.part_name}</strong>
                      <span className="text-[#5A6B7C] ml-2">({it.brand || reviewReq.brand || '—'})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="emerald">Qty: {it.required_quantity}</Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditItemId(it.id);
                          setEditDraft({
                            part_name: it.part_name,
                            brand: it.brand || reviewReq.brand || '',
                            required_quantity: String(it.required_quantity),
                          });
                        }}
                      >
                        Edit Fields
                      </Button>
                    </div>
                  </div>
                )}
                {(it.photos?.length ?? 0) > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                    {it.photos!.map((ph) => (
                      <AuthMediaPreview
                        key={ph.id}
                        endpoint={`/parts-requests/${reviewReq.id}/items/${it.id}/photos/${ph.id}`}
                        mimeType={ph.mime_type}
                        label={ph.original_name}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
