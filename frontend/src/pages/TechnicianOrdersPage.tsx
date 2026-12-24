import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, FileDown, PackageCheck, RefreshCw, ShoppingCart, Truck, Video } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, Card, CardContent, FileUpload, Modal, StatusBadge, Textarea, useToast } from '../components/ui';

interface EvidenceItem {
  id: number;
  evidence_type: string;
  mime_type: string;
  original_name: string;
  created_at: string;
}

interface OrderRow {
  id: number;
  order_number: string;
  grand_total: string;
  status: string;
  payment_status?: string;
  packed_at?: string | null;
  shipped_at?: string | null;
  dispatched_at?: string | null;
  delivered_at?: string | null;
  completed_at?: string | null;
  technician_review?: string | null;
  items: Array<{ id: number; part_name: string; part_number: string | null; quantity: number; line_total: string }>;
  invoices: Array<{ id: number; invoice_number: string; invoice_type: string; payment_status: string }>;
  shipment?: { courier_company: string; tracking_number: string; dispatch_date: string | null; status: string } | null;
  packing_evidence?: EvidenceItem[];
  delivery_evidence?: EvidenceItem[];
}

function AuthorizedVideo({ endpoint, label }: { endpoint: string; label: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    let objUrl: string | null = null;
    api
      .get<Blob>(endpoint, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        objUrl = URL.createObjectURL(res.data);
        setUrl(objUrl);
      })
      .catch(() => {
        if (active) setUrl(null);
      });
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [endpoint]);

  if (!url) return <p className="text-[11px] text-[#8292A1]">Loading {label}...</p>;
  return <video src={url} controls className="w-full max-h-56 rounded-lg border border-[#E2EAE6] bg-black" />;
}

export function TechnicianOrdersPage({ title = 'My Orders' }: { title?: string }) {
  const { showToast } = useToast();
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [delivOrder, setDelivOrder] = useState<OrderRow | null>(null);
  const [unboxingFile, setUnboxingFile] = useState<File | null>(null);
  const [reviewText, setReviewText] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<OrderRow[]>>('/technician/orders');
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

  const downloadPdf = async (id: number, name: string) => {
    try {
      const res = await api.get<Blob>(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleConfirmDelivery = async () => {
    if (!delivOrder) return;
    const hasExistingVideo = (delivOrder.delivery_evidence?.length ?? 0) > 0;
    if (!unboxingFile && !hasExistingVideo) {
      setError('Please upload an unboxing video before confirming delivery.');
      return;
    }
    if (reviewText.trim().length < 5) {
      setError('Please provide a short delivery review (minimum 5 characters).');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (unboxingFile) {
        const fd = new FormData();
        fd.append('evidence_type', 'UNBOXING_VIDEO');
        fd.append('file', unboxingFile);
        await api.post(`/technician/orders/${delivOrder.id}/delivery-evidence`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      await api.post(`/technician/orders/${delivOrder.id}/confirm-delivery`, {
        review: reviewText.trim(),
      });
      showToast('success', 'Delivery Confirmed', 'Order status is now DELIVERED. Awaiting payment confirmation & closure by Super Admin.');
      setDelivOrder(null);
      setUnboxingFile(null);
      setReviewText('');
      await load();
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
              <ShoppingCart className="h-5 w-5 text-[#147D72]" />
              {title}
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Download your invoice, watch packing videos once shipped, upload unboxing video &amp; review to confirm delivery.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-36 rounded-xl bg-[#E2EAE6]/60 animate-pulse" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-[#8292A1]">
              No orders yet. Accept a quotation under My Quotations to place an order.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {rows.map((o) => {
              const singleInvoice = o.invoices[0];
              const isShipped = ['SHIPPED', 'DISPATCHED'].includes(o.status);
              const payStatus = o.payment_status ?? 'PENDING';
              const packingVideos = (o.packing_evidence ?? []).filter((e) => e.mime_type.startsWith('video/'));
              const unboxingVideos = (o.delivery_evidence ?? []).filter((e) => e.mime_type.startsWith('video/'));

              return (
                <Card key={o.id}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2EAE6] pb-3">
                      <div>
                        <p className="font-mono text-sm font-bold text-[#102A35]">{o.order_number}</p>
                        <p className="text-xs text-[#5A6B7C] mt-0.5">
                          Total: <strong className="text-[#102A35]">{formatCurrency(Number(o.grand_total))}</strong>
                          {o.shipment ? ` • ${o.shipment.courier_company} (${o.shipment.tracking_number})` : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={payStatus === 'SUCCESS' ? 'emerald' : 'champagne'}>
                          Payment: {payStatus}
                        </Badge>
                        <StatusBadge status={o.status} />
                        <Link to={`/technician/orders/${o.id}`}>
                          <Button variant="ghost" size="sm" leftIcon={<Eye className="h-3.5 w-3.5" />}>
                            Details
                          </Button>
                        </Link>
                        {singleInvoice && (
                          <Button variant="outline" size="sm" onClick={() => void downloadPdf(singleInvoice.id, singleInvoice.invoice_number)} leftIcon={<FileDown className="h-3.5 w-3.5" />}>
                            Invoice PDF
                          </Button>
                        )}
                        {isShipped && (
                          <Button variant="secondary" size="sm" onClick={() => { setDelivOrder(o); setError(null); }} leftIcon={<PackageCheck className="h-3.5 w-3.5" />}>
                            Confirm Delivery
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Items summary */}
                    <div className="flex flex-wrap gap-2 text-xs">
                      {o.items.map((it) => (
                        <span key={it.id} className="rounded-lg bg-[#F4F7F5] border border-[#E2EAE6] px-2.5 py-1 text-[#243447]">
                          <strong>{it.part_name}</strong> ×{it.quantity} ({formatCurrency(Number(it.line_total))})
                        </span>
                      ))}
                    </div>

                    {/* Packing & Unboxing Videos */}
                    <div className="grid md:grid-cols-2 gap-4">
                      {packingVideos.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-[#102A35] flex items-center gap-1.5">
                            <Truck className="h-3.5 w-3.5 text-[#147D72]" />
                            Packing Video {o.shipped_at ? `(Shipped ${formatDate(o.shipped_at)})` : ''}
                          </p>
                          <AuthorizedVideo endpoint={`/packing-evidence/${packingVideos[0].id}/file`} label="packing video" />
                        </div>
                      )}
                      {unboxingVideos.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-[#102A35] flex items-center gap-1.5">
                            <Video className="h-3.5 w-3.5 text-[#147D72]" />
                            Your Unboxing Video {o.delivered_at ? `(Delivered ${formatDate(o.delivered_at)})` : ''}
                          </p>
                          <AuthorizedVideo endpoint={`/delivery-evidence/${unboxingVideos[0].id}/file`} label="unboxing video" />
                        </div>
                      )}
                    </div>

                    {o.technician_review && (
                      <div className="rounded-lg bg-[#E8F4F2]/60 border border-[#147D72]/20 p-3 text-xs text-[#102A35]">
                        <strong>Your Delivery Review:</strong> {o.technician_review}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(delivOrder)}
        onClose={() => setDelivOrder(null)}
        title={`Confirm Delivery: ${delivOrder?.order_number ?? ''}`}
        description="Upload your unboxing video and enter a short review to mark this order DELIVERED."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setDelivOrder(null)}>Cancel</Button>
            <Button variant="secondary" isLoading={saving} onClick={() => void handleConfirmDelivery()} leftIcon={<CheckCircle2 className="h-4 w-4" />}>
              Confirm Delivery
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FileUpload
            label="Unboxing Video (Mandatory)"
            accept="video/mp4,video/webm,video/quicktime"
            maxSizeMB={1024}
            value={unboxingFile}
            onChange={setUnboxingFile}
          />
          <Textarea
            label="Delivery Review (Mandatory)"
            required
            placeholder="Share condition, quantity check, and packaging feedback..."
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
          />
        </div>
      </Modal>
    </AppLayout>
  );
}
