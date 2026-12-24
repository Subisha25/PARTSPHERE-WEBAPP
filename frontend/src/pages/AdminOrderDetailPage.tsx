import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Download,
  PackageCheck,
  ShoppingCart,
  Store,
  Truck,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, Card, CardContent, CardHeader, StatusBadge } from '../components/ui';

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
  payments: Array<{ id: number; payment_method: string; transaction_reference: string; amount: string; status: string; payment_date: string }>;
  invoices: Array<{ id: number; invoice_number: string; invoice_type: string; payment_status: string; grand_total: string; invoice_date: string }>;
  packing_evidence: EvidenceItem[];
  delivery_evidence: EvidenceItem[];
  shipment?: { courier_company: string; tracking_number: string; dispatch_date: string; estimated_delivery_date: string | null; status: string; notes: string | null } | null;
  disputes: Array<{ id: number; dispute_number: string; reason_type: string; description: string; status: string; admin_resolution_notes: string | null }>;
  timeline: Array<{ stage: string; detail: string; at: string; severity: string }>;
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

  if (!url) return <div className="h-32 rounded-lg bg-[#F4F7F5] border border-[#E2EAE6] flex items-center justify-center text-[11px] text-[#8292A1]">Loading preview...</div>;
  if (mimeType.startsWith('video/')) {
    return <video src={url} controls className="w-full h-40 rounded-lg border border-[#E2EAE6] bg-black object-contain" />;
  }
  return <img src={url} alt={label} className="w-full h-32 rounded-lg border border-[#E2EAE6] object-cover" />;
}

function PartImageCell({ item }: { item: OrderItemDetail }) {
  const firstImg = item.part?.images?.[0];
  const [src, setSrc] = useState<string | null>(firstImg?.external_url ?? null);

  useEffect(() => {
    if (!item.part?.id || !firstImg?.id || firstImg.external_url) return undefined;
    let active = true;
    let obj: string | null = null;
    api.get<Blob>(`/admin/sphere-parts/${item.part.id}/images/${firstImg.id}`, { responseType: 'blob' })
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
  }, [item.part?.id, firstImg?.id, firstImg?.external_url]);

  if (!src) {
    return <div className="h-10 w-10 rounded-lg bg-[#F4F7F5] border border-[#E2EAE6] flex items-center justify-center text-[#8292A1] shrink-0"><Wrench className="h-4 w-4" /></div>;
  }
  return <img src={src} alt={item.part_name} className="h-10 w-10 rounded-lg border border-[#E2EAE6] object-cover shrink-0" />;
}

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<FullOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get<ApiResponse<FullOrder>>(`/admin/orders/${id}`)
      .then((res) => setOrder(res.data.data))
      .catch((err) => setError(extractApiError(err, 'Failed to load order details.')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadInvoice = async (invId: number, invNo: string) => {
    const res = await api.get<Blob>(`/invoices/${invId}/pdf?download=1`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${invNo}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
          {order && <StatusBadge status={order.status} />}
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
                  <p className="font-semibold text-[#102A35] flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-[#147D72]" />{order.technician_profile?.workshop_name}</p>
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
                <CardHeader title="Totals & Invoices" />
                <CardContent className="text-xs space-y-1.5">
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">Subtotal</span><span className="font-mono">{formatCurrency(Number(order.subtotal))}</span></div>
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">GST</span><span className="font-mono">{formatCurrency(Number(order.gst_total))}</span></div>
                  <div className="flex justify-between"><span className="text-[#5A6B7C]">Courier</span><span className="font-mono">{formatCurrency(Number(order.courier_charges))}</span></div>
                  <div className="flex justify-between font-bold text-[#102A35] pt-1 border-t border-[#E2EAE6]"><span>Grand Total</span><span className="font-mono">{formatCurrency(Number(order.grand_total))}</span></div>
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {order.invoices.map((inv) => (
                      <Button key={inv.id} variant="outline" size="sm" onClick={() => void handleDownloadInvoice(inv.id, inv.invoice_number)} leftIcon={<Download className="h-3 w-3" />}>
                        {inv.invoice_type}: {inv.invoice_number}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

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
                      <th className="text-right px-4 py-2.5">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2EAE6]">
                    {order.items.map((it) => (
                      <tr key={it.id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <PartImageCell item={it} />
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
                        <td className="px-4 py-3 text-right font-mono font-semibold text-[#102A35]">{formatCurrency(Number(it.line_total))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* Payments & Shipment */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader title="Payment Status" />
                <CardContent className="text-xs space-y-2">
                  {order.payments.length === 0 ? (
                    <p className="text-[#8292A1]">No payments recorded yet.</p>
                  ) : (
                    order.payments.map((p) => (
                      <div key={p.id} className="rounded-lg border border-[#E2EAE6] p-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-[#102A35]">{p.payment_method} • <span className="font-mono">{p.transaction_reference}</span></p>
                          <p className="text-[11px] text-[#5A6B7C]">{formatDate(p.payment_date)} • {formatCurrency(Number(p.amount))}</p>
                        </div>
                        <StatusBadge status={p.status} />
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Courier & Shipment" />
                <CardContent className="text-xs space-y-1.5">
                  {!order.shipment ? (
                    <p className="text-[#8292A1]">Not dispatched yet.</p>
                  ) : (
                    <>
                      <p className="font-semibold text-[#102A35] flex items-center gap-1.5"><Truck className="h-3.5 w-3.5 text-[#147D72]" />{order.shipment.courier_company}</p>
                      <p className="font-mono text-[#243447]">Tracking: {order.shipment.tracking_number}</p>
                      <p className="text-[#5A6B7C]">Dispatch Date: {formatDate(order.shipment.dispatch_date)}</p>
                      <StatusBadge status={order.shipment.status} />
                      {order.shipment.notes && <p className="text-[#5A6B7C] pt-1">{order.shipment.notes}</p>}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Packing & Delivery Evidence */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader title="Packing Evidence" />
                <CardContent className="grid sm:grid-cols-2 gap-3">
                  {order.packing_evidence.length === 0 ? (
                    <p className="text-xs text-[#8292A1] sm:col-span-2">No packing photos or videos uploaded.</p>
                  ) : (
                    order.packing_evidence.map((ev) => (
                      <div key={ev.id} className="space-y-1">
                        <AuthMediaPreview endpoint={`/packing-evidence/${ev.id}/file`} mimeType={ev.mime_type} label={ev.evidence_type} />
                        <p className="text-[11px] font-medium text-[#102A35] flex items-center gap-1">
                          <Video className="h-3 w-3 text-[#147D72]" /> {ev.evidence_type.replace(/_/g, ' ')}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Delivery & Unboxing Evidence" />
                <CardContent className="grid sm:grid-cols-2 gap-3">
                  {order.delivery_evidence.length === 0 ? (
                    <p className="text-xs text-[#8292A1] sm:col-span-2">No delivery or unboxing evidence uploaded yet.</p>
                  ) : (
                    order.delivery_evidence.map((ev) => (
                      <div key={ev.id} className="space-y-1">
                        <AuthMediaPreview endpoint={`/delivery-evidence/${ev.id}/file`} mimeType={ev.mime_type} label={ev.evidence_type} />
                        <p className="text-[11px] font-medium text-[#102A35] flex items-center gap-1">
                          <PackageCheck className="h-3 w-3 text-[#147D72]" /> {ev.evidence_type.replace(/_/g, ' ')}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Disputes & Timeline */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader title="Disputes & Claims" />
                <CardContent className="space-y-2 text-xs">
                  {order.disputes.length === 0 ? (
                    <p className="text-[#8292A1]">No disputes raised for this order.</p>
                  ) : (
                    order.disputes.map((d) => (
                      <div key={d.id} className="rounded-lg border border-[#E2EAE6] p-3 space-y-1">
                        <div className="flex justify-between">
                          <span className="font-mono font-semibold text-[#102A35] flex items-center gap-1"><AlertTriangle className="h-3.5 w-3.5 text-[#B42318]" />{d.dispute_number}</span>
                          <StatusBadge status={d.status} />
                        </div>
                        <p className="text-[#243447]">{d.description}</p>
                        {d.admin_resolution_notes && <p className="text-[#147D72]">Resolution: {d.admin_resolution_notes}</p>}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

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
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
