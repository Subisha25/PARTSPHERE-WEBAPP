import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  PackageCheck,
  ShoppingCart,
  Store,
  Truck,
  Video,
  Wrench,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, Card, CardContent, CardHeader, StatusBadge, Textarea, useToast } from '../components/ui';
import { VideoTrimCompressUploader, type VideoUploadStage } from '../components/ui/VideoTrimCompressUploader';

interface OrderItemDetail {
  id: number;
  part_id: number | null;
  part_name: string;
  brand: string | null;
  part_number: string | null;
  quantity: number;
  unit_price: string;
  gst_rate: string;
  gst_amount: string;
  line_total: string;
  part?: {
    id: number;
    category_name: string | null;
    subcategory_name: string | null;
    images?: Array<{ id: string; external_url?: string | null; original_name?: string }>;
  } | null;
}

interface EvidenceItem {
  id: number;
  evidence_type: string;
  original_name: string;
  mime_type: string;
  created_at: string;
}

interface TechFullOrder {
  id: number;
  order_number: string;
  status: string;
  payment_status?: string;
  technician_review?: string | null;
  packed_at?: string | null;
  shipped_at?: string | null;
  dispatched_at?: string | null;
  delivered_at?: string | null;
  completed_at?: string | null;
  subtotal: string;
  gst_total: string;
  courier_charges: string;
  discount_amount: string;
  grand_total: string;
  delivery_address: string;
  contact_name: string;
  contact_mobile: string;
  created_at: string;
  technician_profile?: {
    id: number;
    workshop_name: string;
    city: string;
    state: string;
    user?: { name: string; email: string; mobile: string };
  };
  items: OrderItemDetail[];
  invoices: Array<{
    id: number;
    invoice_number: string;
    invoice_type: string;
    payment_status: string;
    grand_total: string;
    invoice_date: string;
  }>;
  packing_evidence: EvidenceItem[];
  delivery_evidence: EvidenceItem[];
  shipment?: {
    courier_company: string;
    tracking_number: string;
    dispatch_date: string | null;
    actual_delivery_date: string | null;
    status: string;
  } | null;
  timeline: Array<{ stage: string; detail: string; at: string; severity: string }>;
}

function AuthorizedMedia({ endpoint, mimeType, label }: { endpoint: string; mimeType: string; label: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    let obj: string | null = null;
    api.get<Blob>(endpoint, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        obj = URL.createObjectURL(res.data);
        setUrl(obj);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      if (obj) URL.revokeObjectURL(obj);
    };
  }, [endpoint]);

  if (!url) return <div className="h-40 rounded-lg bg-[#F4F7F5] border border-[#E2EAE6] flex items-center justify-center text-[11px] text-[#8292A1]">Loading {label}...</div>;
  if (mimeType.startsWith('video/')) {
    return (
      <div className="space-y-1">
        <video
          src={url}
          controls
          playsInline
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          className="w-full max-h-60 rounded-lg border border-[#E2EAE6] bg-black object-contain"
        />
        {duration !== null && (
          <p className="text-[10px] font-mono text-[#5A6B7C]">Duration: {duration.toFixed(1)}s</p>
        )}
      </div>
    );
  }
  return <img src={url} alt={label} className="w-full h-40 rounded-lg border border-[#E2EAE6] object-cover" />;
}

function PartImageCell({ item, orderId }: { item: OrderItemDetail; orderId: number }) {
  const firstImg = item.part?.images?.[0];
  const [src, setSrc] = useState<string | null>(firstImg?.external_url ?? null);

  useEffect(() => {
    if (!item.part?.id || !firstImg?.id || firstImg.external_url) return undefined;
    let active = true;
    let obj: string | null = null;
    api.get<Blob>(`/orders/${orderId}/parts/${item.part.id}/images/${firstImg.id}`, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        obj = URL.createObjectURL(res.data);
        setSrc(obj);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      if (obj) URL.revokeObjectURL(obj);
    };
  }, [orderId, item.part?.id, firstImg?.id, firstImg?.external_url]);

  if (!src) {
    return (
      <div className="h-10 w-10 rounded-lg bg-[#F4F7F5] border border-[#E2EAE6] flex items-center justify-center text-[#8292A1] shrink-0">
        <Wrench className="h-4 w-4" />
      </div>
    );
  }
  return <img src={src} alt={item.part_name} className="h-10 w-10 rounded-lg border border-[#E2EAE6] object-cover shrink-0" />;
}

export function TechnicianOrderDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState<TechFullOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unboxingStage, setUnboxingStage] = useState<VideoUploadStage>('idle');
  const [savedUnboxingId, setSavedUnboxingId] = useState<number | null>(null);

  const loadOrder = () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    api.get<ApiResponse<TechFullOrder>>(`/technician/orders/${id}`)
      .then((res) => setOrder(res.data.data))
      .catch((err) => setError(extractApiError(err, 'Unable to load order details.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDownloadInvoice = async (invId: number, invNo: string) => {
    try {
      const res = await api.get<Blob>(`/invoices/${invId}/pdf?download=1`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invNo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err, 'Failed to download invoice PDF.'));
    }
  };

  const uploadProcessedUnboxingVideo = async (
    compressedFile: File,
    meta: { durationSeconds: number },
    onUploadProgress: (pct: number) => void,
  ) => {
    if (!order) return;
    try {
      const fd = new FormData();
      fd.append('evidence_type', 'UNBOXING_VIDEO');
      fd.append('duration_seconds', String(meta.durationSeconds));
      fd.append('file', compressedFile);
      const res = await api.post<ApiResponse<EvidenceItem>>(`/technician/orders/${order.id}/delivery-evidence`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 0,
        onUploadProgress: (evt) => {
          if (evt.total && evt.total > 0) {
            onUploadProgress(Math.min(99, Math.round((evt.loaded * 100) / evt.total)));
          }
        },
      });
      const saved = res.data?.data;
      if (!saved?.id) {
        throw new Error('Server did not confirm the saved unboxing video record.');
      }
      setSavedUnboxingId(saved.id);
      setOrder((prev) => {
        if (!prev) return prev;
        const rest = prev.delivery_evidence.filter((ev) => ev.evidence_type !== 'UNBOXING_VIDEO');
        return { ...prev, delivery_evidence: [...rest, saved] };
      });
      onUploadProgress(100);
      showToast('success', 'Unboxing Video Uploaded', 'Compressed video saved privately. Enter your review to confirm delivery.');
    } catch (err) {
      throw new Error(extractApiError(err, 'Unboxing video upload failed.'));
    }
  };

  const handleConfirmDelivery = async () => {
    if (!order) return;
    const hasExistingVideo = order.delivery_evidence.some((e) => e.evidence_type === 'UNBOXING_VIDEO');
    if (!hasExistingVideo) {
      setError('Please upload an unboxing video (≤ 15s) before confirming delivery.');
      return;
    }
    if (reviewText.trim().length < 5) {
      setError('Please provide a short delivery review (minimum 5 characters).');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await api.post(`/technician/orders/${order.id}/confirm-delivery`, {
        review: reviewText.trim(),
      });
      showToast('success', 'Delivery Confirmed', 'Order status is now DELIVERED. Payment remains Pending until confirmed by Super Admin.');
      setReviewText('');
      loadOrder();
    } catch (err) {
      setError(extractApiError(err, 'Could not confirm delivery.'));
    } finally {
      setSubmitting(false);
    }
  };

  const primaryInvoice = order
    ? order.invoices.find((i) => i.invoice_type === 'ORDER') ?? order.invoices[order.invoices.length - 1] ?? null
    : null;
  const packingVideos = order ? order.packing_evidence.filter((e) => e.mime_type.startsWith('video/')) : [];
  const unboxingVideos = order ? order.delivery_evidence.filter((e) => e.mime_type.startsWith('video/')) : [];
  const canConfirmDelivery = order ? ['SHIPPED', 'DISPATCHED'].includes(order.status) : false;
  const isPaid = order?.payment_status === 'SUCCESS';
  const unboxingBlocked = ['inspecting', 'needs_trim', 'compressing', 'uploading', 'error'].includes(unboxingStage);
  const hasSavedUnboxing = Boolean(savedUnboxingId) || (unboxingVideos.length > 0 && !unboxingBlocked);
  const confirmDeliveryEnabled = hasSavedUnboxing && !unboxingBlocked && reviewText.trim().length >= 5 && !submitting;

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/technician/orders" className="inline-flex items-center gap-1.5 text-xs text-[#5A6B7C] hover:text-[#102A35] mb-1">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
            </Link>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#147D72]" />
              Order {order?.order_number ?? `#${id}`}
            </h1>
            {order && (
              <p className="text-xs text-[#5A6B7C] mt-0.5">
                Placed on {formatDateTime(order.created_at)}
              </p>
            )}
          </div>
          {order && (
            <div className="flex items-center gap-2">
              <Badge variant={isPaid ? 'emerald' : 'champagne'}>
                {isPaid ? 'Paid' : 'Payment Pending'}
              </Badge>
              <StatusBadge status={order.status} />
            </div>
          )}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading && !order ? (
          <Card><CardContent className="h-44 animate-pulse bg-[#F4F7F5]" /></Card>
        ) : order && (
          <>
            {/* Order Info & Invoice */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardHeader title="Technician Details" />
                <CardContent className="text-xs space-y-1">
                  <p className="font-semibold text-[#102A35] flex items-center gap-1.5">
                    <Store className="h-3.5 w-3.5 text-[#147D72]" />
                    {order.technician_profile?.workshop_name || '—'}
                  </p>
                  <p className="text-[#5A6B7C]">{order.contact_name} • <span className="font-mono">{order.contact_mobile}</span></p>
                  {order.technician_profile?.user?.email && <p className="text-[#5A6B7C]">{order.technician_profile.user.email}</p>}
                  <p className="text-[#5A6B7C] pt-1">{order.delivery_address}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Invoice" />
                <CardContent className="text-xs space-y-1.5">
                  {primaryInvoice ? (
                    <>
                      <p className="font-mono font-semibold text-[#102A35]">{primaryInvoice.invoice_number}</p>
                      <p className="text-[#5A6B7C]">Date: {formatDate(primaryInvoice.invoice_date)}</p>
                      <div>
                        <Badge variant={isPaid ? 'emerald' : 'champagne'}>
                          Payment: {isPaid ? 'Paid' : 'Payment Pending'}
                        </Badge>
                      </div>
                      <div className="pt-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleDownloadInvoice(primaryInvoice.id, primaryInvoice.invoice_number)}
                          leftIcon={<Download className="h-3.5 w-3.5" />}
                        >
                          Download Invoice
                        </Button>
                      </div>
                    </>
                  ) : (
                    <p className="text-[#8292A1]">Invoice not available yet.</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Order Summary" />
                <CardContent className="text-xs space-y-1.5">
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">Subtotal</span><span className="font-mono">{formatCurrency(Number(order.subtotal))}</span></div>
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">GST</span><span className="font-mono">{formatCurrency(Number(order.gst_total))}</span></div>
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">Courier</span><span className="font-mono">{formatCurrency(Number(order.courier_charges))}</span></div>
                  {Number(order.discount_amount) > 0 && (
                    <div className="flex justify-between"><span className="text-[#5A6B7C]">Discount</span><span className="font-mono">- {formatCurrency(Number(order.discount_amount))}</span></div>
                  )}
                  <div className="flex justify-between font-bold text-[#102A35] pt-1 border-t border-[#E2EAE6]">
                    <span>Grand Total</span>
                    <span className="font-mono">{formatCurrency(Number(order.grand_total))}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Requested Parts */}
            <Card>
              <CardHeader title={`Ordered Parts (${order.items.length})`} />
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#F4F7F5] text-[#5A6B7C] border-b border-[#E2EAE6]">
                    <tr>
                      <th className="text-left px-4 py-2.5">Part</th>
                      <th className="text-left px-4 py-2.5">Category / Subcategory</th>
                      <th className="text-left px-4 py-2.5">Part #</th>
                      <th className="text-right px-4 py-2.5">Qty</th>
                      <th className="text-right px-4 py-2.5">Unit Price</th>
                      <th className="text-right px-4 py-2.5">Tax</th>
                      <th className="text-right px-4 py-2.5">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2EAE6]">
                    {order.items.map((it) => (
                      <tr key={it.id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <PartImageCell item={it} orderId={order.id} />
                            <div>
                              <p className="font-semibold text-[#102A35]">{it.part_name}</p>
                              <p className="text-[11px] text-[#8292A1]">{it.brand || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#5A6B7C]">
                          {it.part?.category_name || '—'}
                          {it.part?.subcategory_name ? ` / ${it.part.subcategory_name}` : ''}
                        </td>
                        <td className="px-4 py-3 font-mono">{it.part_number || '—'}</td>
                        <td className="px-4 py-3 text-right font-mono">{it.quantity}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatCurrency(Number(it.unit_price))}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatCurrency(Number(it.gst_amount))}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-[#102A35]">{formatCurrency(Number(it.line_total))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* Packing & Shipment + Delivery Information */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader title="Packing & Shipment" />
                <CardContent className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[#8292A1] text-[11px]">Packing Date</p>
                      <p className="font-medium text-[#102A35]">{order.packed_at ? formatDate(order.packed_at) : 'Pending'}</p>
                    </div>
                    <div>
                      <p className="text-[#8292A1] text-[11px]">Shipped Date</p>
                      <p className="font-medium text-[#102A35]">
                        {order.shipment?.dispatch_date
                          ? formatDate(order.shipment.dispatch_date)
                          : order.shipped_at
                            ? formatDate(order.shipped_at)
                            : 'Pending'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#8292A1] text-[11px]">Courier Company</p>
                      <p className="font-medium text-[#102A35]">{order.shipment?.courier_company || '—'}</p>
                    </div>
                    <div>
                      <p className="text-[#8292A1] text-[11px]">Tracking Number</p>
                      <p className="font-mono font-medium text-[#102A35]">{order.shipment?.tracking_number || '—'}</p>
                    </div>
                  </div>
                  {order.shipment && (
                    <div className="flex items-center gap-2">
                      <Truck className="h-3.5 w-3.5 text-[#147D72]" />
                      <StatusBadge status={order.shipment.status} />
                    </div>
                  )}
                  {packingVideos.length > 0 ? (
                    <div className="space-y-1 pt-1">
                      <p className="font-semibold text-[#102A35] flex items-center gap-1.5">
                        <Video className="h-3.5 w-3.5 text-[#147D72]" /> Packing Video
                      </p>
                      <AuthorizedMedia
                        endpoint={`/packing-evidence/${packingVideos[packingVideos.length - 1].id}/file`}
                        mimeType={packingVideos[packingVideos.length - 1].mime_type}
                        label="packing video"
                      />
                      <p className="text-[10px] text-[#5A6B7C]">
                        Uploaded: {formatDateTime(packingVideos[packingVideos.length - 1].created_at)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[#8292A1]">Packing video will appear here once uploaded by Super Admin.</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Delivery Information" />
                <CardContent className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[#8292A1] text-[11px]">Delivery Date</p>
                      <p className="font-medium text-[#102A35]">{order.delivered_at ? formatDate(order.delivered_at) : 'Pending'}</p>
                    </div>
                    <div>
                      <p className="text-[#8292A1] text-[11px]">Delivery Status</p>
                      <StatusBadge status={order.delivered_at ? 'DELIVERED' : order.status} />
                    </div>
                  </div>

                  {unboxingVideos.length > 0 && (
                    <div className="space-y-1">
                      <p className="font-semibold text-[#102A35] flex items-center gap-1.5">
                        <PackageCheck className="h-3.5 w-3.5 text-[#147D72]" /> Uploaded Unboxing Video
                      </p>
                      <AuthorizedMedia
                        endpoint={`/delivery-evidence/${unboxingVideos[unboxingVideos.length - 1].id}/file`}
                        mimeType={unboxingVideos[unboxingVideos.length - 1].mime_type}
                        label="unboxing video"
                      />
                      <p className="text-[10px] text-[#5A6B7C]">
                        Uploaded: {formatDateTime(unboxingVideos[unboxingVideos.length - 1].created_at)}
                      </p>
                    </div>
                  )}

                  {order.technician_review && (
                    <div className="rounded-lg bg-[#E8F4F2]/60 border border-[#147D72]/20 p-3 text-[#102A35]">
                      <strong>Your Delivery Review:</strong> {order.technician_review}
                    </div>
                  )}

                  {canConfirmDelivery && (
                    <div className="rounded-xl border border-[#147D72]/30 bg-[#F4F7F5]/65 p-3.5 space-y-3">
                      <p className="font-bold text-[#102A35]">Confirm Delivery</p>
                      <VideoTrimCompressUploader
                        label="Unboxing Video"
                        buttonLabel={unboxingVideos.length > 0 ? 'Replace Unboxing Video (≤ 15s)' : 'Select Unboxing Video (≤ 15s)'}
                        hasSavedVideo={unboxingVideos.length > 0}
                        onStateChange={setUnboxingStage}
                        onSelectionInvalidated={() => setSavedUnboxingId(null)}
                        onReadyToUpload={(file, meta, onProg) => uploadProcessedUnboxingVideo(file, meta, onProg)}
                      />
                      <Textarea
                        label="Delivery Review (Mandatory)"
                        required
                        placeholder="Share condition, quantity check, and packaging feedback..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={!confirmDeliveryEnabled}
                        isLoading={submitting}
                        onClick={() => void handleConfirmDelivery()}
                        leftIcon={<CheckCircle2 className="h-4 w-4" />}
                      >
                        Confirm Delivery
                      </Button>
                      {!confirmDeliveryEnabled && !submitting && (
                        <p className="text-[11px] text-[#8A611C]">
                          {unboxingBlocked
                            ? 'Complete video trim/compression and upload before confirming delivery.'
                            : !hasSavedUnboxing
                              ? 'Upload a compressed unboxing video (≤ 15s) to enable Confirm Delivery.'
                              : 'Enter a delivery review (at least 5 characters) to enable Confirm Delivery.'}
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Chronological Order Timeline */}
            <Card>
              <CardHeader title="Order Timeline" />
              <CardContent className="space-y-2.5 text-xs">
                {order.timeline.map((t, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-2 pb-2 border-b border-[#E2EAE6]/70 last:border-b-0">
                    <div>
                      <p className="font-semibold text-[#102A35] flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-[#147D72]" />
                        {t.stage}
                      </p>
                      <p className="text-[#5A6B7C] text-[11px]">{t.detail}</p>
                    </div>
                    <span className="font-mono text-[10px] text-[#8292A1] whitespace-nowrap">{formatDateTime(t.at)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  );
}
