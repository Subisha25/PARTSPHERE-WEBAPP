import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, FileDown, PackageCheck, RefreshCw, ShoppingCart } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Button, DataTable, FileUpload, Input, Modal, Select, StatusBadge, Textarea, useToast } from '../components/ui';

interface OrderRow {
  id: number; order_number: string; grand_total: string; status: string;
  invoices: Array<{ id: number; invoice_number: string; invoice_type: string }>;
  shipment?: { courier_company: string; tracking_number: string; status: string } | null;
}

export function TechnicianOrdersPage({ title = 'My Orders' }: { title?: string }) {
  const { showToast } = useToast();
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [payOrder, setPayOrder] = useState<OrderRow | null>(null);
  const [payForm, setPayForm] = useState({ payment_method: 'UPI', transaction_reference: '', payment_date: new Date().toISOString().slice(0, 10), amount: '', technician_notes: '' });
  const [payShot, setPayShot] = useState<File | null>(null);

  const [delivOrder, setDelivOrder] = useState<OrderRow | null>(null);
  const [delivFile, setDelivFile] = useState<File | null>(null);
  const [delivType, setDelivType] = useState('UNBOXING_VIDEO');
  const [qtyOk, setQtyOk] = useState(true);
  const [condOk, setCondOk] = useState(true);

  const [disputeOrder, setDisputeOrder] = useState<OrderRow | null>(null);
  const [disputeReason, setDisputeReason] = useState('DAMAGED_PART');
  const [disputeDesc, setDisputeDesc] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<OrderRow[]>>('/technician/orders');
      setRows(res.data.data);
    } catch (err) { setError(extractApiError(err)); } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  const downloadPdf = async (id: number, name: string) => {
    try {
      const res = await api.get<Blob>(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a'); a.href = url; a.download = `${name}.pdf`; a.click(); URL.revokeObjectURL(url);
    } catch (err) { setError(extractApiError(err)); }
  };

  const submitPayment = async () => {
    if (!payOrder) return;
    setSaving(true);
    setError(null);
    try {
      const fd = new FormData();
      Object.entries(payForm).forEach(([k, v]) => fd.append(k, v));
      if (payShot) fd.append('screenshot', payShot);
      await api.post(`/technician/orders/${payOrder.id}/payments`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast('success', 'Payment Submitted', 'Awaiting independent Super Admin verification.');
      setPayOrder(null); setPayShot(null);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  const confirmDelivery = async () => {
    if (!delivOrder) return;
    setSaving(true);
    setError(null);
    try {
      if (delivFile) {
        const fd = new FormData();
        fd.append('evidence_type', delivType);
        fd.append('file', delivFile);
        await api.post(`/technician/orders/${delivOrder.id}/delivery-evidence`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      await api.post(`/technician/orders/${delivOrder.id}/confirm-delivery`, { quantity_ok: qtyOk, condition_ok: condOk });
      showToast('success', 'Delivery Confirmed', 'Order marked COMPLETED.');
      setDelivOrder(null); setDelivFile(null);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  const submitDispute = async () => {
    if (!disputeOrder) return;
    setSaving(true);
    setError(null);
    try {
      await api.post(`/technician/orders/${disputeOrder.id}/disputes`, { reason_type: disputeReason, description: disputeDesc });
      showToast('success', 'Claim Opened', 'Discrepancy claim submitted for review.');
      setDisputeOrder(null); setDisputeDesc('');
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><ShoppingCart className="h-5 w-5 text-[#147D72]" />{title}</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Download invoices, submit offline payments, track shipments, upload unboxing evidence, or open discrepancy claims.</p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} loading={loading} emptyTitle="No orders yet" columns={[
          { key: 'num', header: 'Order #', render: (r) => <span className="font-mono text-xs font-semibold text-[#102A35]">{r.order_number}</span> },
          { key: 'amt', header: 'Total', render: (r) => <span className="font-mono text-xs font-semibold">{formatCurrency(Number(r.grand_total))}</span> },
          { key: 'inv', header: 'Invoices', render: (r) => <div className="flex flex-wrap gap-1">{r.invoices.map((inv) => <Button key={inv.id} variant="outline" size="sm" onClick={() => downloadPdf(inv.id, inv.invoice_number)} leftIcon={<FileDown className="h-3 w-3" />}>{inv.invoice_type}</Button>)}</div> },
          { key: 'ship', header: 'Tracking', render: (r) => r.shipment ? <span className="font-mono text-xs">{r.shipment.courier_company}: {r.shipment.tracking_number}</span> : '—' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'act', header: '', className: 'text-right', render: (r) => (
            <div className="flex justify-end gap-1.5 flex-wrap">
              {['CONFIRMED', 'PAYMENT_PENDING'].includes(r.status) && (
                <Button variant="secondary" size="sm" onClick={() => { setPayOrder(r); setPayForm({ ...payForm, amount: String(r.grand_total) }); }} leftIcon={<CreditCard className="h-3.5 w-3.5" />}>Submit Payment</Button>
              )}
              {['DISPATCHED', 'DELIVERED'].includes(r.status) && (
                <>
                  <Button variant="secondary" size="sm" onClick={() => setDelivOrder(r)} leftIcon={<PackageCheck className="h-3.5 w-3.5" />}>Confirm Delivery</Button>
                  <Button variant="danger" size="sm" onClick={() => setDisputeOrder(r)} leftIcon={<AlertTriangle className="h-3.5 w-3.5" />}>Claim</Button>
                </>
              )}
            </div>
          )},
        ]} />
      </div>

      <Modal open={Boolean(payOrder)} onClose={() => setPayOrder(null)} title={`Submit Offline Payment: ${payOrder?.order_number ?? ''}`} description="Screenshots alone never mark payment verified." size="md" footer={<><Button variant="outline" onClick={() => setPayOrder(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={submitPayment}>Submit Details</Button></>}>
        <div className="space-y-3">
          <Select label="Payment Method" value={payForm.payment_method} onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })} options={[{ value: 'UPI', label: 'UPI' }, { value: 'BANK_TRANSFER', label: 'Bank Transfer (NEFT/RTGS/IMPS)' }, { value: 'CASH', label: 'Cash (if enabled)' }]} />
          <Input label="Transaction Reference / UTR" required value={payForm.transaction_reference} onChange={(e) => setPayForm({ ...payForm, transaction_reference: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input type="date" label="Payment Date" required value={payForm.payment_date} onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })} />
            <Input type="number" label="Amount (₹)" required value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
          </div>
          <FileUpload label="Optional Screenshot / Receipt" value={payShot} onChange={setPayShot} />
        </div>
      </Modal>

      <Modal open={Boolean(delivOrder)} onClose={() => setDelivOrder(null)} title={`Confirm Delivery: ${delivOrder?.order_number ?? ''}`} size="md" footer={<><Button variant="outline" onClick={() => setDelivOrder(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={confirmDelivery} leftIcon={<CheckCircle2 className="h-4 w-4" />}>Confirm Receipt</Button></>}>
        <div className="space-y-3">
          <Select label="Evidence Type" value={delivType} onChange={(e) => setDelivType(e.target.value)} options={[{ value: 'UNBOXING_VIDEO', label: 'Unboxing Video' }, { value: 'RECEIVED_PART_PHOTO', label: 'Received Part Photo' }, { value: 'PACKAGE_CONDITION_PHOTO', label: 'Package Condition Photo' }]} />
          <FileUpload label="Upload Unboxing Video / Photo" accept={delivType === 'UNBOXING_VIDEO' ? 'video/mp4,video/webm,video/quicktime' : 'image/jpeg,image/png,image/webp'} maxSizeMB={50} value={delivFile} onChange={setDelivFile} />
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={qtyOk} onChange={(e) => setQtyOk(e.target.checked)} /> Received quantity matches order</label>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={condOk} onChange={(e) => setCondOk(e.target.checked)} /> Received items are in satisfactory condition</label>
        </div>
      </Modal>

      <Modal open={Boolean(disputeOrder)} onClose={() => setDisputeOrder(null)} title={`Open Discrepancy Claim: ${disputeOrder?.order_number ?? ''}`} size="md" footer={<><Button variant="outline" onClick={() => setDisputeOrder(null)}>Cancel</Button><Button variant="danger" isLoading={saving} onClick={submitDispute}>Submit Claim</Button></>}>
        <div className="space-y-3">
          <Select label="Reason" value={disputeReason} onChange={(e) => setDisputeReason(e.target.value)} options={[{ value: 'WRONG_PART', label: 'Wrong Part Received' }, { value: 'DAMAGED_PART', label: 'Damaged Part' }, { value: 'MISSING_QUANTITY', label: 'Missing Item / Qty' }, { value: 'DISPATCH_MISTAKE', label: 'Dispatch Mistake' }, { value: 'OTHER', label: 'Other' }]} />
          <Textarea label="Describe Issue (min 10 chars)" required value={disputeDesc} onChange={(e) => setDisputeDesc(e.target.value)} />
        </div>
      </Modal>
    </AppLayout>
  );
}
