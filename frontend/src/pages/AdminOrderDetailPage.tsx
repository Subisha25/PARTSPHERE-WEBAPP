import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  PackageCheck,
  ShoppingCart,
  Store,
  Truck,
  Upload,
  Video,
  Wrench,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, Card, CardContent, CardHeader, Input, StatusBadge, useToast } from '../components/ui';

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
    part_source: string | null;
    images?: Array<{ id: string; external_url?: string | null; original_name?: string }>;
    vendor?: { id: number; vendor_code: string; shop_name: string } | null;
  } | null;
}

interface EvidenceItem {
  id: number;
  evidence_type: string;
  original_name: string;
  mime_type: string;
  notes: string | null;
  created_at: string;
}

interface FullOrder {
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
  suppliers: Array<{ id: number; supplier_code: string; shop_name: string; mobile: string; city: string; state: string }>;
  items: OrderItemDetail[];
  invoices: Array<{ id: number; invoice_number: string; invoice_type: string; payment_status: string; grand_total: string; invoice_date: string; packed_date?: string | null; shipped_date?: string | null; delivered_date?: string | null }>;
  packing_evidence: EvidenceItem[];
  delivery_evidence: EvidenceItem[];
  shipment?: { courier_company: string; tracking_number: string; dispatch_date: string | null; estimated_delivery_date: string | null; status: string } | null;
  timeline: Array<{ stage: string; detail: string; at: string; severity: string }>;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function AuthMediaPreview({ endpoint, mimeType, label }: { endpoint: string; mimeType: string; label: string }) {
  const [url, setUrl] = useState<string | null>(null);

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

  if (!url) return <div className="h-36 rounded-lg bg-[#F4F7F5] border border-[#E2EAE6] flex items-center justify-center text-[11px] text-[#8292A1]">Loading preview...</div>;
  if (mimeType.startsWith('video/')) {
    return <video src={url} controls className="w-full h-44 rounded-lg border border-[#E2EAE6] bg-black object-contain" />;
  }
  return <img src={url} alt={label} className="w-full h-36 rounded-lg border border-[#E2EAE6] object-cover" />;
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
    return <div className="h-10 w-10 rounded-lg bg-[#F4F7F5] border border-[#E2EAE6] flex items-center justify-center text-[#8292A1] shrink-0"><Wrench className="h-4 w-4" /></div>;
  }
  return <img src={src} alt={item.part_name} className="h-10 w-10 rounded-lg border border-[#E2EAE6] object-cover shrink-0" />;
}

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState<FullOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Auto-upload packing video state
  const videoInputRef = useRef<HTMLInputElement>(null);
  const uploadingRef = useRef(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Shipment form state (defaults to today ONLY for unshipped orders!)
  const [shippedDate, setShippedDate] = useState<string>(getTodayDateString());
  const [courier, setCourier] = useState('');
  const [tracking, setTracking] = useState('');
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const loadOrder = () => {
    if (!id) return;
    setLoading(true);
    api.get<ApiResponse<FullOrder>>(`/admin/orders/${id}`)
      .then((res) => {
        const data = res.data.data;
        setOrder(data);
        const savedDate = data.shipment?.dispatch_date
          ? String(data.shipment.dispatch_date).slice(0, 10)
          : data.shipped_at
            ? String(data.shipped_at).slice(0, 10)
            : null;
        if (savedDate) {
          setShippedDate(savedDate);
        } else {
          setShippedDate((prev) => prev || getTodayDateString());
        }
        if (data.shipment?.courier_company) setCourier(data.shipment.courier_company);
        if (data.shipment?.tracking_number) setTracking(data.shipment.tracking_number);
      })
      .catch((err) => setError(extractApiError(err, 'Failed to load order details.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleVideoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !order || uploadingRef.current) return;

    const allowed = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v'];
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const allowedExts = ['mp4', 'webm', 'mov', 'm4v'];
    if (!allowed.includes(file.type) && !allowedExts.includes(ext)) {
      setUploadError('Please select a valid video file (MP4, WebM, or MOV).');
      return;
    }
    if (file.size > 1024 * 1024 * 1024) {
      setUploadError('Video file exceeds the 1024 MB server upload limit.');
      return;
    }

    const hasExistingVideo = order.packing_evidence.some((ev) => ev.evidence_type === 'PACKING_VIDEO');
    uploadingRef.current = true;
    setUploadingVideo(true);
    setUploadProgress(0);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const fd = new FormData();
      fd.append('evidence_type', 'PACKING_VIDEO');
      fd.append('part_verified', '1');
      fd.append('quantity_verified', '1');
      fd.append('condition_verified', '1');
      if (hasExistingVideo) fd.append('replace', '1');
      fd.append('file', file);

      const uploadRes = await api.post<ApiResponse<EvidenceItem>>(`/admin/orders/${order.id}/packing-evidence`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 0, // Allow large video uploads without premature Axios timeout
        onUploadProgress: (evt) => {
          if (evt.total && evt.total > 0) {
            setUploadProgress(Math.min(99, Math.round((evt.loaded * 100) / evt.total)));
          }
        },
      });

      const savedEvidence = uploadRes.data?.data;
      if (savedEvidence?.id) {
        setOrder((prev) => {
          if (!prev) return prev;
          const rest = hasExistingVideo
            ? prev.packing_evidence.filter((ev) => ev.evidence_type !== 'PACKING_VIDEO')
            : prev.packing_evidence;
          return { ...prev, packing_evidence: [...rest, savedEvidence] };
        });
      }

      setUploadProgress(100);
      setUploadSuccess(hasExistingVideo ? 'Packing video replaced successfully.' : 'Packing video uploaded successfully.');
      showToast('success', 'Packing Video Saved', 'Uploaded securely to private storage.');
      loadOrder();
    } catch (err) {
      setUploadError(extractApiError(err, 'Packing video upload failed.'));
    } finally {
      uploadingRef.current = false;
      setUploadingVideo(false);
    }
  };

  const handleMarkShipped = async () => {
    if (!order) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(shippedDate) || Number.isNaN(Date.parse(shippedDate))) {
      setError('Please enter a valid Shipped Date.');
      return;
    }

    setBusyAction('ship');
    setError(null);
    try {
      await api.post(`/admin/orders/${order.id}/dispatch`, {
        dispatch_date: shippedDate,
        courier_company: courier.trim() || undefined,
        tracking_number: tracking.trim() || undefined,
      });
      showToast('success', 'Order Shipped', 'Technician notified with packing video access.');
      loadOrder();
    } catch (err) {
      setError(extractApiError(err, 'Could not mark order SHIPPED.'));
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmPayment = async () => {
    if (!order) return;
    setBusyAction('pay');
    setError(null);
    try {
      await api.post(`/admin/orders/${order.id}/confirm-payment`);
      showToast('success', 'Payment Confirmed', 'Payment status is now PAID (SUCCESS) and invoice updated.');
      loadOrder();
    } catch (err) {
      setError(extractApiError(err, 'Could not confirm payment.'));
    } finally {
      setBusyAction(null);
    }
  };

  const handleCompleteOrder = async () => {
    if (!order) return;
    setBusyAction('complete');
    setError(null);
    try {
      await api.post(`/admin/orders/${order.id}/complete`);
      showToast('success', 'Order Completed', 'Order has been closed successfully.');
      loadOrder();
    } catch (err) {
      setError(extractApiError(err, 'Could not complete order.'));
    } finally {
      setBusyAction(null);
    }
  };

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

  const canPackOrShip = order ? ['CONFIRMED', 'PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH'].includes(order.status) : false;
  const packingVideos = order ? order.packing_evidence.filter((e) => e.evidence_type === 'PACKING_VIDEO') : [];
  const hasPackingVideo = packingVideos.length > 0;
  const primaryInvoice = order
    ? order.invoices.find((i) => i.invoice_type === 'ORDER') ?? order.invoices[order.invoices.length - 1] ?? null
    : null;
  const savedShippedDisplay = order?.shipment?.dispatch_date
    ? formatDate(order.shipment.dispatch_date)
    : order?.shipped_at
      ? formatDate(order.shipped_at)
      : null;

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/admin/orders" className="inline-flex items-center gap-1.5 text-xs text-[#5A6B7C] hover:text-[#102A35] mb-1">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
            </Link>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#147D72]" />
              Order {order?.order_number ?? `#${id}`}
            </h1>
          </div>
          {order && (
            <div className="flex items-center gap-2">
              <Badge variant={order.payment_status === 'SUCCESS' ? 'emerald' : 'champagne'}>
                {order.payment_status === 'SUCCESS' ? 'Paid' : 'Payment Pending'}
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
            {/* Top Summary */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardHeader title="Technician" />
                <CardContent className="text-xs space-y-1">
                  <p className="font-semibold text-[#102A35] flex items-center gap-1.5"><Store className="h-3.5 w-3.5 text-[#147D72]" />{order.technician_profile?.workshop_name}</p>
                  <p className="text-[#5A6B7C]">{order.contact_name} • <span className="font-mono">{order.contact_mobile}</span></p>
                  <p className="text-[#5A6B7C]">{order.technician_profile?.user?.email}</p>
                  <p className="text-[#5A6B7C] pt-1">{order.delivery_address}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Supplier(s)" />
                <CardContent className="text-xs space-y-2">
                  {order.suppliers.length === 0 ? (
                    <Badge variant="emerald">Our Stock (Warehouse)</Badge>
                  ) : (
                    order.suppliers.map((s) => (
                      <Link key={s.id} to={`/admin/suppliers/${s.id}`} className="block rounded-lg border border-[#E2EAE6] p-2 hover:bg-[#F4F7F5]">
                        <p className="font-semibold text-[#102A35] flex items-center gap-1.5"><Store className="h-3.5 w-3.5 text-[#147D72]" />{s.shop_name}</p>
                        <p className="font-mono text-[10px] text-[#5A6B7C]">{s.supplier_code} • {s.city}</p>
                      </Link>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Totals & Invoice" />
                <CardContent className="text-xs space-y-1.5">
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">Subtotal</span><span className="font-mono">{formatCurrency(Number(order.subtotal))}</span></div>
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">GST</span><span className="font-mono">{formatCurrency(Number(order.gst_total))}</span></div>
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">Courier</span><span className="font-mono">{formatCurrency(Number(order.courier_charges))}</span></div>
                  {Number(order.discount_amount) > 0 && (
                    <div className="flex justify-between"><span className="text-[#5A6B7C]">Discount</span><span className="font-mono">- {formatCurrency(Number(order.discount_amount))}</span></div>
                  )}
                  <div className="flex justify-between font-bold text-[#102A35] pt-1 border-t border-[#E2EAE6]"><span>Grand Total</span><span className="font-mono">{formatCurrency(Number(order.grand_total))}</span></div>
                  {primaryInvoice && (
                    <div className="pt-2 space-y-1">
                      <p className="font-mono text-[10px] text-[#5A6B7C]">Invoice: {primaryInvoice.invoice_number}</p>
                      <Button variant="outline" size="sm" onClick={() => void handleDownloadInvoice(primaryInvoice.id, primaryInvoice.invoice_number)} leftIcon={<Download className="h-3.5 w-3.5" />}>
                        Download Invoice
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Workflow Actions Console */}
            <Card>
              <CardHeader
                title="Order Workflow Actions"
                description="Auto-upload packing video → Select shipped date & mark SHIPPED → Technician confirms delivery → Confirm Payment → Complete Order."
              />
              <CardContent className="space-y-4">
                <div className="grid lg:grid-cols-3 gap-4">
                  {/* Packing Video & Shipment */}
                  <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/45 p-3.5 space-y-3">
                    <p className="text-xs font-bold text-[#102A35] flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-[#147D72]" />
                      Packing Video &amp; Shipment
                    </p>

                    {canPackOrShip ? (
                      <>
                        {/* Auto-upload Packing Video */}
                        <div className="space-y-2">
                          <label className="block text-xs font-medium text-[#243447]">
                            Packing Video <span className="text-[#B42318]">*</span>
                          </label>
                          <input
                            ref={videoInputRef}
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            className="sr-only"
                            disabled={uploadingVideo}
                            onChange={(e) => void handleVideoSelected(e)}
                          />
                          <button
                            type="button"
                            disabled={uploadingVideo}
                            onClick={() => videoInputRef.current?.click()}
                            className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#147D72]/50 bg-white px-3 py-2.5 text-xs font-medium text-[#102A35] hover:bg-[#E8F4F2]/50 disabled:opacity-60 cursor-pointer"
                          >
                            <Upload className="h-3.5 w-3.5 text-[#147D72]" />
                            {uploadingVideo
                              ? `Uploading... ${uploadProgress}%`
                              : hasPackingVideo
                                ? 'Replace Packing Video'
                                : 'Select Packing Video (Auto-Upload)'}
                          </button>

                          {uploadingVideo && (
                            <div className="h-1.5 w-full rounded-full bg-[#E2EAE6] overflow-hidden">
                              <div className="h-full bg-[#147D72] transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                            </div>
                          )}

                          {uploadSuccess && <p className="text-[11px] font-medium text-[#147D72]">{uploadSuccess}</p>}
                          {uploadError && <p className="text-[11px] font-medium text-[#B42318]">{uploadError}</p>}

                          {hasPackingVideo && (
                            <div className="space-y-1">
                              <AuthMediaPreview
                                endpoint={`/packing-evidence/${packingVideos[packingVideos.length - 1].id}/file`}
                                mimeType={packingVideos[packingVideos.length - 1].mime_type}
                                label="Packing Video"
                              />
                              <p className="text-[10px] text-[#5A6B7C] truncate">
                                Uploaded: {packingVideos[packingVideos.length - 1].original_name}
                              </p>
                            </div>
                          )}
                        </div>

                        <Input
                          type="date"
                          label="Shipped Date"
                          required
                          value={shippedDate}
                          onChange={(e) => setShippedDate(e.target.value)}
                        />

                        <div className="grid grid-cols-2 gap-2">
                          <Input label="Courier (Optional)" value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="e.g. BlueDart" />
                          <Input label="Tracking Number (Optional)" value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="AWB..." />
                        </div>

                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!hasPackingVideo || uploadingVideo}
                          isLoading={busyAction === 'ship'}
                          onClick={() => void handleMarkShipped()}
                          leftIcon={<Truck className="h-3.5 w-3.5" />}
                        >
                          Mark as SHIPPED
                        </Button>
                        {!hasPackingVideo && !uploadingVideo && (
                          <p className="text-[11px] text-[#8A611C]">
                            Upload a packing video to enable Mark as SHIPPED.
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="text-xs space-y-1.5 text-[#5A6B7C]">
                        <p><strong>Shipped Date:</strong> {savedShippedDisplay ?? '—'}</p>
                        {order.shipment?.courier_company && <p><strong>Courier:</strong> {order.shipment.courier_company}</p>}
                        {order.shipment?.tracking_number && <p><strong>Tracking #:</strong> <span className="font-mono text-[#102A35]">{order.shipment.tracking_number}</span></p>}
                        <StatusBadge status={order.shipment?.status ?? order.status} />
                      </div>
                    )}
                  </div>

                  {/* Payment Confirmation */}
                  <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/45 p-3.5 space-y-2.5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#102A35] flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-[#147D72]" />Payment Confirmation</p>
                      <p className="text-[11px] text-[#5A6B7C] mt-1">
                        Only Super Admin can confirm payment as <strong>Paid (SUCCESS)</strong>. Updates the consolidated invoice automatically.
                      </p>
                    </div>
                    {order.payment_status === 'SUCCESS' ? (
                      <Badge variant="emerald">Paid (SUCCESS)</Badge>
                    ) : (
                      <Button variant="primary" size="sm" isLoading={busyAction === 'pay'} onClick={() => void handleConfirmPayment()} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                        Confirm Payment (Paid)
                      </Button>
                    )}
                  </div>

                  {/* Close Order */}
                  <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/45 p-3.5 space-y-2.5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#102A35] flex items-center gap-1.5"><PackageCheck className="h-4 w-4 text-[#147D72]" />Complete / Close Order</p>
                      <p className="text-[11px] text-[#5A6B7C] mt-1">
                        Requires <strong>DELIVERED</strong> (Technician unboxing video + review) AND payment <strong>Paid</strong>.
                      </p>
                    </div>
                    {order.status === 'COMPLETED' ? (
                      <Badge variant="emerald">Order Closed (COMPLETED)</Badge>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={order.status !== 'DELIVERED' || order.payment_status !== 'SUCCESS'}
                        isLoading={busyAction === 'complete'}
                        onClick={() => void handleCompleteOrder()}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      >
                        Complete / Close Order
                      </Button>
                    )}
                  </div>
                </div>

                {order.technician_review && (
                  <div className="rounded-lg bg-[#E8F4F2]/60 border border-[#147D72]/25 p-3 text-xs text-[#102A35]">
                    <strong>Technician Delivery Review:</strong> {order.technician_review}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Ordered Parts */}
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
                      <th className="text-right px-4 py-2.5">GST</th>
                      <th className="text-right px-4 py-2.5">Total</th>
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
                        <td className="px-4 py-3 text-[#5A6B7C]">{it.part?.category_name || '—'}{it.part?.subcategory_name ? ` / ${it.part.subcategory_name}` : ''}</td>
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

            {/* Packing & Delivery Evidence */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader title="Packing Video & Evidence" />
                <CardContent className="space-y-3">
                  {order.packing_evidence.length === 0 ? (
                    <p className="text-xs text-[#8292A1]">No packing video uploaded yet.</p>
                  ) : (
                    order.packing_evidence.map((ev) => (
                      <div key={ev.id} className="space-y-1">
                        <AuthMediaPreview endpoint={`/packing-evidence/${ev.id}/file`} mimeType={ev.mime_type} label={ev.evidence_type} />
                        <p className="text-[11px] font-medium text-[#102A35] flex items-center gap-1">
                          <Video className="h-3 w-3 text-[#147D72]" />
                          {ev.evidence_type.replace(/_/g, ' ')} • {formatDateTime(ev.created_at)}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Delivery & Unboxing Evidence" />
                <CardContent className="space-y-3">
                  {order.delivery_evidence.length === 0 ? (
                    <p className="text-xs text-[#8292A1]">No delivery or unboxing evidence uploaded yet.</p>
                  ) : (
                    order.delivery_evidence.map((ev) => (
                      <div key={ev.id} className="space-y-1">
                        <AuthMediaPreview endpoint={`/delivery-evidence/${ev.id}/file`} mimeType={ev.mime_type} label={ev.evidence_type} />
                        <p className="text-[11px] font-medium text-[#102A35] flex items-center gap-1">
                          <PackageCheck className="h-3 w-3 text-[#147D72]" />
                          {ev.evidence_type.replace(/_/g, ' ')} • {formatDateTime(ev.created_at)}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Timeline */}
            <Card>
              <CardHeader title="Order Timeline" />
              <CardContent className="space-y-2.5 text-xs">
                {order.timeline.map((t, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-2 pb-2 border-b border-[#E2EAE6]/70 last:border-b-0">
                    <div>
                      <p className="font-semibold text-[#102A35] flex items-center gap-1.5"><Clock className="h-3 w-3 text-[#147D72]" />{t.stage}</p>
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
