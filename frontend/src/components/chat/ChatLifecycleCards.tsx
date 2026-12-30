import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileDown,
  FileText,
  Loader2,
  Package,
  Video,
  XCircle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { extractApiError, formatCurrency } from '../../lib/utils';
import type { ApiResponse } from '../../types';
import { Badge, StatusBadge } from '../ui';
import { AuthMediaPreview } from '../media/AuthMediaPreview';
import { VideoTrimCompressUploader } from '../ui/VideoTrimCompressUploader';

interface LivePartsRequest {
  id: number;
  request_number: string;
  brand?: string | null;
  status: string;
  voice_transcript?: string | null;
  voice_recordings?: Array<{ id: string; original_name: string; mime_type: string; duration_seconds?: number | null }> | null;
  ai_extraction?: Record<string, unknown> | null;
  technician_profile?: { workshop_name?: string; user?: { name?: string; mobile?: string } };
  items: Array<{
    id: number;
    part_name: string;
    brand?: string | null;
    required_quantity: number;
    photos?: Array<{ id: string; original_name: string; mime_type: string }> | null;
  }>;
}

interface LiveQuotation {
  id: number;
  quotation_number: string;
  status: string;
  subtotal: string | number;
  gst_applicable?: boolean;
  gst_total: string | number;
  courier_charges: string | number;
  discount_amount: string | number;
  grand_total: string | number;
  items: Array<{
    id: number;
    part_name: string;
    brand?: string | null;
    quantity: number;
    unit_price: string | number;
    line_total: string | number;
  }>;
  order?: { id: number; order_number: string; status: string } | null;
}

interface LiveOrder {
  id: number;
  order_number: string;
  status: string;
  payment_status: string;
  grand_total: string | number;
  technician_profile?: { workshop_name?: string; user?: { name?: string } };
  items?: Array<{ id: number; part_name: string; brand?: string | null; quantity: number }>;
  shipment?: {
    courier_company?: string | null;
    tracking_number?: string | null;
    dispatch_date?: string | null;
    status?: string | null;
  } | null;
  delivery_evidence?: Array<{ id: number; evidence_type: string; original_name: string }>;
  invoices?: Array<{ id: number; invoice_number: string; gst_applicable?: boolean; payment_status?: string; grand_total?: string | number }>;
}

function parseFilenameFromHeader(disposition: unknown): string | null {
  if (typeof disposition !== 'string') return null;
  const utfMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1].replace(/["']/g, '').trim());
    } catch {
      // fall through
    }
  }
  const plainMatch = disposition.match(/filename="?([^";]+)"?/i);
  return plainMatch?.[1]?.trim() || null;
}

async function downloadInvoicePdf(invoiceId: number, fallbackOrderNumber = 'VRepair-Invoice') {
  const res = await api.get<Blob>(`/invoices/${invoiceId}/pdf?download=1`, { responseType: 'blob' });
  const headerName = parseFilenameFromHeader(res.headers?.['content-disposition']);
  const safeFallback = fallbackOrderNumber.replace(/[^A-Za-z0-9._-]+/g, '-') || 'VRepair-Invoice';
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = headerName || `${safeFallback}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ChatPartsRequestCard({
  id,
  isAdmin,
  refreshTick,
}: {
  id: number;
  isAdmin: boolean;
  refreshTick: number;
}) {
  const [req, setReq] = useState<LivePartsRequest | null>(null);

  useEffect(() => {
    const endpoint = isAdmin ? `/admin/parts-requests/${id}` : `/technician/parts-requests/${id}`;
    api
      .get<ApiResponse<LivePartsRequest | { request: LivePartsRequest }>>(endpoint)
      .then((res) => {
        const d = res.data.data;
        setReq('request' in d ? d.request : d);
      })
      .catch(() => undefined);
  }, [id, isAdmin, refreshTick]);

  if (!req) return null;

  const allPhotos = req.items.flatMap((it) => (it.photos ?? []).map((ph) => ({ ...ph, itemId: it.id })));
  const voices = req.voice_recordings ?? [];

  return (
    <div className="mt-1.5 rounded-xl border border-[#147D72]/35 bg-[#F4F7F5] p-2.5 text-[#102A35] space-y-2 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold">
          <ClipboardList className="h-3.5 w-3.5 text-[#147D72]" />
          New Parts Request – {req.request_number}
        </span>
        <StatusBadge status={req.status} />
      </div>

      {isAdmin && req.technician_profile && (
        <p className="text-[10.5px] text-[#5A6B7C]">
          Technician: <strong>{req.technician_profile.user?.name || req.technician_profile.workshop_name || '—'}</strong>
        </p>
      )}

      <div className="rounded-lg bg-white border border-[#E2EAE6] p-2 text-[11px] space-y-1">
        {req.items.map((it) => (
          <div key={it.id} className="grid grid-cols-3 gap-1.5">
            <div><span className="text-[9.5px] text-[#8292A1] block">Part</span><strong>{it.part_name}</strong></div>
            <div><span className="text-[9.5px] text-[#8292A1] block">Brand</span><strong>{it.brand || req.brand || '—'}</strong></div>
            <div><span className="text-[9.5px] text-[#8292A1] block">Quantity</span><strong className="font-mono text-[#147D72]">{it.required_quantity}</strong></div>
          </div>
        ))}
      </div>

      {req.voice_transcript && (
        <div className="rounded-lg bg-white border border-[#E2EAE6] px-2 py-1.5 text-[10.5px]">
          <p className="text-[#243447] whitespace-pre-wrap">{req.voice_transcript}</p>
        </div>
      )}

      {voices.length > 0 && (
        <div className="space-y-1">
          {voices.map((vr, i) => (
            <AuthMediaPreview
              key={vr.id}
              endpoint={`/parts-requests/${req.id}/voice/${vr.id}`}
              mimeType={vr.mime_type}
              label={`Voice Recording #${i + 1}`}
            />
          ))}
        </div>
      )}

      {allPhotos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {allPhotos.map((ph) => (
            <AuthMediaPreview
              key={ph.id}
              endpoint={`/parts-requests/${req.id}/items/${ph.itemId}/photos/${ph.id}`}
              mimeType={ph.mime_type}
              label={ph.original_name}
            />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <Link
          to={isAdmin ? '/admin/parts-requests' : '/technician/parts-requests'}
          className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#147D72] hover:underline"
        >
          Request Details <ExternalLink className="h-3 w-3" />
        </Link>
        {isAdmin && ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_QUOTATION', 'NEED_MORE_INFO', 'SOURCING'].includes(req.status) && (
          <Link
            to={`/admin/parts-requests?prepareQuote=${req.id}`}
            className="inline-flex items-center gap-1 rounded-md bg-[#147D72] hover:bg-[#0F665D] text-white px-2.5 py-1 text-[10.5px] font-bold"
          >
            Prepare Quote
          </Link>
        )}
      </div>
    </div>
  );
}

export function ChatQuotationCard({
  id,
  isAdmin,
  refreshTick,
  onChanged,
}: {
  id: number;
  isAdmin: boolean;
  refreshTick: number;
  onChanged?: () => void;
}) {
  const [quote, setQuote] = useState<LiveQuotation | null>(null);
  const [busy, setBusy] = useState<'ACCEPT' | 'DECLINE' | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(() => {
    const endpoint = isAdmin ? '/admin/quotations' : '/technician/quotations';
    api
      .get<ApiResponse<LiveQuotation[]>>(endpoint)
      .then((res) => {
        const match = (res.data.data ?? []).find((q) => q.id === id) ?? null;
        setQuote(match);
      })
      .catch(() => undefined);
  }, [id, isAdmin]);

  useEffect(() => {
    load();
  }, [load, refreshTick]);

  const respond = async (action: 'ACCEPT' | 'DECLINE') => {
    if (!quote || busy) return;
    setBusy(action);
    setErr(null);
    try {
      await api.post(`/technician/quotations/${quote.id}/respond`, { action });
      load();
      onChanged?.();
    } catch (e) {
      setErr(extractApiError(e, 'Could not respond to quotation.'));
    } finally {
      setBusy(null);
    }
  };

  if (!quote) return null;

  const canRespond = !isAdmin && ['SENT', 'REVISED'].includes(quote.status);

  return (
    <div className="mt-1.5 rounded-xl border border-[#147D72]/40 bg-white p-2.5 text-[#102A35] space-y-2 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold">
          <FileText className="h-3.5 w-3.5 text-[#147D72]" />
          {quote.quotation_number}
        </span>
        <StatusBadge status={quote.status} />
      </div>

      <div className="divide-y divide-[#E2EAE6] text-[11px]">
        {quote.items.map((it) => (
          <div key={it.id} className="py-1 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold truncate">{it.part_name}</p>
              <p className="text-[10px] text-[#5A6B7C]">
                {it.brand ? `${it.brand} • ` : ''}Qty: {it.quantity} × {formatCurrency(Number(it.unit_price))}
              </p>
            </div>
            <span className="font-mono font-semibold shrink-0">{formatCurrency(Number(it.line_total))}</span>
          </div>
        ))}
      </div>

      <div className="rounded-lg bg-[#F4F7F5] px-2 py-1.5 text-[10.5px] space-y-0.5">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="font-mono">{formatCurrency(Number(quote.subtotal))}</span>
        </div>
        <div className="flex justify-between">
          <span>{quote.gst_applicable === false ? 'Non-GST' : 'GST'}</span>
          <span className="font-mono">{formatCurrency(Number(quote.gst_total))}</span>
        </div>
        {Number(quote.courier_charges) > 0 && (
          <div className="flex justify-between">
            <span>Courier</span>
            <span className="font-mono">{formatCurrency(Number(quote.courier_charges))}</span>
          </div>
        )}
        {Number(quote.discount_amount) > 0 && (
          <div className="flex justify-between">
            <span>Discount</span>
            <span className="font-mono">- {formatCurrency(Number(quote.discount_amount))}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-[#102A35] pt-0.5 border-t border-[#CBD8D2]">
          <span>Grand Total</span>
          <span className="font-mono text-[#147D72]">{formatCurrency(Number(quote.grand_total))}</span>
        </div>
      </div>

      {err && <p className="text-[10.5px] text-[#B42318] font-medium">{err}</p>}

      {canRespond && (
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void respond('ACCEPT')}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#147D72] hover:bg-[#0F665D] text-white px-2 py-1.5 text-[10.5px] font-bold cursor-pointer disabled:opacity-50"
          >
            {busy === 'ACCEPT' ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
            Accept Quotation
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void respond('DECLINE')}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] hover:bg-red-100 text-[#B42318] px-2 py-1.5 text-[10.5px] font-bold cursor-pointer disabled:opacity-50"
          >
            {busy === 'DECLINE' ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />}
            Reject Quotation
          </button>
        </div>
      )}

      <Link
        to={isAdmin ? '/admin/parts-requests?tab=sent' : '/technician/quotations'}
        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#102A35] hover:text-[#147D72] hover:underline"
      >
        View Quotation <ExternalLink className="h-3 w-3" />
      </Link>

      {quote.order && (
        <Link
          to={isAdmin ? `/admin/orders/${quote.order.id}` : `/technician/orders/${quote.order.id}`}
          className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#147D72] hover:underline"
        >
          View Order {quote.order.order_number} <ExternalLink className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

export function ChatOrderCard({
  id,
  isAdmin,
  refreshTick,
  onChanged,
}: {
  id: number;
  isAdmin: boolean;
  refreshTick: number;
  onChanged?: () => void;
}) {
  const [order, setOrder] = useState<LiveOrder | null>(null);
  const [review, setReview] = useState('Received in good condition');
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(() => {
    const endpoint = isAdmin ? `/admin/orders/${id}` : `/technician/orders/${id}`;
    api
      .get<ApiResponse<LiveOrder>>(endpoint)
      .then((res) => setOrder(res.data.data))
      .catch(() => undefined);
  }, [id, isAdmin]);

  useEffect(() => {
    load();
  }, [load, refreshTick]);

  const handleReadyUnboxing = async (
    file: File,
    meta: { durationSeconds: number },
    onUploadProgress: (pct: number) => void,
  ) => {
    if (!order) return;
    setErr(null);
    setMsg(null);
    const fd = new FormData();
    fd.append('evidence_type', 'UNBOXING_VIDEO');
    fd.append('duration_seconds', String(meta.durationSeconds));
    fd.append('file', file);
    await api.post(`/technician/orders/${order.id}/delivery-evidence`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (ev) => {
        if (ev.total) onUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      },
    });
    await api.post(`/technician/orders/${order.id}/confirm-delivery`, {
      review: review.trim().length >= 5 ? review.trim() : 'Received in good condition',
    });
    setMsg('Unboxing video uploaded & delivery confirmed.');
    load();
    onChanged?.();
  };

  if (!order) return null;

  const hasUnboxing = (order.delivery_evidence ?? []).some((e) => e.evidence_type === 'UNBOXING_VIDEO');
  const inv = order.invoices?.[0];
  const canUploadPacking = isAdmin && ['CONFIRMED', 'PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH'].includes(order.status);
  const canUploadUnboxing = !isAdmin && ['SHIPPED', 'DISPATCHED'].includes(order.status) && !hasUnboxing;
  const totalQty = (order.items ?? []).reduce((s, x) => s + x.quantity, 0);
  const partsSummary = (order.items ?? []).map((x) => x.part_name).join(', ');

  return (
    <div className="mt-1.5 rounded-xl border border-[#CBD8D2] bg-white p-2.5 text-[#102A35] space-y-2 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold">
          <Package className="h-3.5 w-3.5 text-[#147D72]" />
          {order.order_number}
        </span>
        <div className="flex items-center gap-1">
          <StatusBadge status={order.status} />
          <Badge variant={order.payment_status === 'SUCCESS' ? 'emerald' : 'champagne'}>
            {order.payment_status === 'SUCCESS' ? 'Paid' : 'Pending'}
          </Badge>
        </div>
      </div>

      <div className="rounded-lg bg-[#F4F7F5] px-2 py-1.5 text-[10.5px] space-y-0.5">
        {isAdmin && order.technician_profile && (
          <p>Technician: <strong>{order.technician_profile.user?.name || order.technician_profile.workshop_name || '—'}</strong></p>
        )}
        {partsSummary && <p>Part: <strong>{partsSummary}</strong> {totalQty > 0 ? `(Qty: ${totalQty})` : ''}</p>}
        <p>Amount: <strong className="font-mono">{formatCurrency(Number(order.grand_total))}</strong></p>
      </div>

      {order.shipment && (
        <div className="text-[10.5px] text-[#5A6B7C] bg-[#F4F7F5] rounded-lg px-2 py-1 space-y-0.5">
          {order.shipment.courier_company && <p>Courier: <strong>{order.shipment.courier_company}</strong></p>}
          {order.shipment.tracking_number && <p>Tracking: <strong className="font-mono">{order.shipment.tracking_number}</strong></p>}
          {order.shipment.dispatch_date && <p>Dispatched: <span className="font-mono">{order.shipment.dispatch_date}</span></p>}
        </div>
      )}

      {/* Super Admin-only action linking directly to packing section of exact order */}
      {canUploadPacking && (
        <Link
          to={`/admin/orders/${order.id}?focus=packing`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#147D72] hover:bg-[#0F665D] text-white px-2.5 py-1.5 text-[10.5px] font-bold"
        >
          <Video className="h-3.5 w-3.5" />
          Upload Packing Video
        </Link>
      )}

      {canUploadUnboxing && (
        <div className="rounded-lg border border-dashed border-[#147D72] bg-[#E8F4F2]/55 p-2 space-y-2">
          <input
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Delivery review..."
            className="w-full rounded border border-[#CBD8D2] bg-white px-2 py-1 text-[10.5px]"
          />
          <VideoTrimCompressUploader
            label="Unboxing Video"
            buttonLabel="Select Unboxing Video"
            hasSavedVideo={hasUnboxing}
            onReadyToUpload={handleReadyUnboxing}
          />
        </div>
      )}

      {hasUnboxing && <Badge variant="emerald">Unboxing Video Uploaded</Badge>}
      {msg && <p className="text-[10.5px] text-[#147D72] font-medium">{msg}</p>}
      {err && <p className="text-[10.5px] text-[#B42318] font-medium">{err}</p>}

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <Link
          to={isAdmin ? `/admin/orders/${order.id}` : `/technician/orders/${order.id}`}
          className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#147D72] hover:underline"
        >
          Order Details <ExternalLink className="h-3 w-3" />
        </Link>
        {inv && (
          <button
            type="button"
            onClick={() => void downloadInvoicePdf(inv.id, order.order_number)}
            className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#102A35] hover:text-[#147D72] cursor-pointer"
          >
            <FileDown className="h-3 w-3" /> Invoice PDF
          </button>
        )}
      </div>
    </div>
  );
}

export function ChatInvoiceCard({ id, orderNumber }: { id: number; orderNumber?: string | null }) {
  const [busy, setBusy] = useState(false);

  const handleDownload = async () => {
    setBusy(true);
    try {
      await downloadInvoicePdf(id, orderNumber || 'VRepair-Invoice');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-1.5 rounded-xl border border-[#147D72]/40 bg-[#E8F4F2]/70 p-2.5 text-[#102A35] flex flex-wrap items-center justify-between gap-2">
      <div className="text-[11px] min-w-0">
        <p className="font-bold">Invoice for Your Order</p>
        {orderNumber && (
          <p className="font-mono text-[10.5px] font-semibold text-[#147D72] truncate">{orderNumber}</p>
        )}
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => void handleDownload()}
        className="inline-flex items-center gap-1 rounded-lg bg-[#102A35] hover:bg-[#147D72] text-white px-2.5 py-1.5 text-[10.5px] font-semibold cursor-pointer shrink-0 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
        Download Invoice PDF
      </button>
    </div>
  );
}
