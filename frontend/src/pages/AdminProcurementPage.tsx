import { useEffect, useState } from 'react';
import { Building2, CheckSquare, CreditCard, Plus, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, Select, StatusBadge, Textarea, useToast } from '../components/ui';

interface PoItem { id: number; part_id: number; ordered_quantity: number; received_quantity: number; accepted_quantity: number; negotiated_unit_price: string; part?: { name: string; part_number: string } }
interface PoRow { id: number; po_number: string; total_amount: string; status: string; ordered_date: string | null; received_date: string | null; vendor?: { shop_name: string; status: string }; items: PoItem[]; vendor_payments: Array<{ id: number; amount: string; payment_method: string }> }

export function AdminProcurementPage({ title = 'Supplier Procurement' }: { title?: string }) {
  const { showToast } = useToast();
  const [rows, setRows] = useState<PoRow[]>([]);
  const [vendors, setVendors] = useState<Array<{ id: number; shop_name: string; status: string }>>([]);
  const [parts, setParts] = useState<Array<{ id: number; name: string; part_number: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ vendor_id: '', part_id: '', ordered_quantity: '1', negotiated_unit_price: '0', gst_rate: '18', notes: '' });

  const [payPo, setPayPo] = useState<PoRow | null>(null);
  const [payForm, setPayForm] = useState({ payment_method: 'UPI', transaction_reference: '', payment_date: new Date().toISOString().slice(0, 10), amount: '0', notes: '' });

  const [inspectPo, setInspectPo] = useState<PoRow | null>(null);
  const [inspectItems, setInspectItems] = useState<Array<{ purchase_order_item_id: number; received_quantity: string; accepted_quantity: string; part_label: string }>>([]);
  const [inspectNotes, setInspectNotes] = useState('');

  const load = async () => {
    try {
      const [poR, vR, pR] = await Promise.all([
        api.get<ApiResponse<PoRow[]>>('/admin/procurement'),
        api.get<ApiResponse<Array<{ id: number; shop_name: string; status: string }>>>('/admin/vendors', { params: { per_page: 100 } }),
        api.get<ApiResponse<Array<{ id: number; name: string; part_number: string }>>>('/admin/parts', { params: { per_page: 100 } }),
      ]);
      setRows(poR.data.data);
      setVendors(vR.data.data.filter((v) => v.status === 'VERIFIED'));
      setParts(pR.data.data);
    } catch (err) { setError(extractApiError(err)); }
  };

  useEffect(() => { void load(); }, []);

  const handleCreate = async () => {
    setSaving(true);
    setError(null);
    try {
      await api.post('/admin/procurement', {
        vendor_id: Number(form.vendor_id),
        notes: form.notes || null,
        items: [{ part_id: Number(form.part_id), ordered_quantity: Number(form.ordered_quantity), negotiated_unit_price: Number(form.negotiated_unit_price), gst_rate: Number(form.gst_rate) }],
      });
      showToast('success', 'Purchase Order Created', 'Procurement order saved.');
      setCreateOpen(false);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  const handleRecordPay = async () => {
    if (!payPo) return;
    setSaving(true);
    try {
      await api.post(`/admin/procurement/${payPo.id}/payments`, payForm);
      showToast('success', 'Supplier Payment Recorded', 'PO marked PURCHASED.');
      setPayPo(null);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  const handleInspect = async () => {
    if (!inspectPo) return;
    setSaving(true);
    try {
      await api.post(`/admin/procurement/${inspectPo.id}/inspect`, {
        inspection_notes: inspectNotes || null,
        items: inspectItems.map((it) => ({
          purchase_order_item_id: it.purchase_order_item_id,
          received_quantity: Number(it.received_quantity),
          accepted_quantity: Number(it.accepted_quantity),
        })),
      });
      showToast('success', 'Goods Inspected', 'Accepted units added to SUPER_ADMIN_WAREHOUSE_STOCK.');
      setInspectPo(null);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><Building2 className="h-5 w-5 text-[#147D72]" />{title}</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Procure strictly from verified suppliers. Warehouse stock updates only after physical receipt &amp; inspection.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
            <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-3.5 w-3.5" />}>New PO</Button>
          </div>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} emptyTitle="No purchase orders yet" columns={[
          { key: 'po', header: 'PO Number', render: (r) => <div><p className="font-mono text-xs font-semibold text-[#102A35]">{r.po_number}</p><p className="text-xs text-[#5A6B7C]">{r.vendor?.shop_name}</p></div> },
          { key: 'items', header: 'Items', render: (r) => <span className="text-xs">{r.items.map((i) => `${i.part?.part_number} (ord ${i.ordered_quantity}, acc ${i.accepted_quantity})`).join(', ')}</span> },
          { key: 'amt', header: 'Total', render: (r) => <div className="text-xs font-mono"><p className="font-semibold">{formatCurrency(Number(r.total_amount))}</p><Badge variant="neutral">{r.vendor_payments.length} payment(s)</Badge></div> },
          { key: 'dt', header: 'Ordered', render: (r) => <span className="font-mono text-xs">{formatDate(r.ordered_date)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'act', header: '', className: 'text-right', render: (r) => (
            <div className="flex justify-end gap-1.5">
              {r.status !== 'INSPECTED' && (
                <>
                  <Button variant="outline" size="sm" onClick={() => { setPayPo(r); setPayForm({ ...payForm, amount: String(r.total_amount) }); }} leftIcon={<CreditCard className="h-3.5 w-3.5" />}>Pay</Button>
                  <Button variant="secondary" size="sm" onClick={() => { setInspectPo(r); setInspectItems(r.items.map((i) => ({ purchase_order_item_id: i.id, received_quantity: String(i.ordered_quantity), accepted_quantity: String(i.ordered_quantity), part_label: `${i.part?.part_number} — ${i.part?.name}` }))); }} leftIcon={<CheckSquare className="h-3.5 w-3.5" />}>Inspect</Button>
                </>
              )}
            </div>
          )},
        ]} />
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Supplier Purchase Order" description="Only VERIFIED suppliers appear in this selector." size="md" footer={<><Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleCreate}>Create PO</Button></>}>
        <div className="space-y-3">
          <Select label="Verified Supplier" required placeholder="Select verified supplier" value={form.vendor_id} onChange={(e) => setForm({ ...form, vendor_id: e.target.value })} options={vendors.map((v) => ({ value: String(v.id), label: v.shop_name }))} />
          <Select label="Part" required placeholder="Select part" value={form.part_id} onChange={(e) => setForm({ ...form, part_id: e.target.value })} options={parts.map((p) => ({ value: String(p.id), label: `${p.part_number} — ${p.name}` }))} />
          <div className="grid grid-cols-3 gap-2.5">
            <Input label="Qty" type="number" required value={form.ordered_quantity} onChange={(e) => setForm({ ...form, ordered_quantity: e.target.value })} />
            <Input label="Unit Price (₹)" type="number" required value={form.negotiated_unit_price} onChange={(e) => setForm({ ...form, negotiated_unit_price: e.target.value })} />
            <Input label="GST (%)" type="number" required value={form.gst_rate} onChange={(e) => setForm({ ...form, gst_rate: e.target.value })} />
          </div>
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>
      </Modal>

      <Modal open={Boolean(payPo)} onClose={() => setPayPo(null)} title={`Record Supplier Payment: ${payPo?.po_number ?? ''}`} size="sm" footer={<><Button variant="outline" onClick={() => setPayPo(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleRecordPay}>Save Payment</Button></>}>
        <div className="space-y-3">
          <Select label="Method" value={payForm.payment_method} onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })} options={[{ value: 'UPI', label: 'UPI' }, { value: 'BANK_TRANSFER', label: 'Bank Transfer' }, { value: 'CASH', label: 'Cash' }]} />
          <Input label="Transaction Reference" value={payForm.transaction_reference} onChange={(e) => setPayForm({ ...payForm, transaction_reference: e.target.value })} />
          <Input label="Payment Date" type="date" value={payForm.payment_date} onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })} />
          <Input label="Amount (₹)" type="number" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
        </div>
      </Modal>

      <Modal open={Boolean(inspectPo)} onClose={() => setInspectPo(null)} title={`Receive & Inspect: ${inspectPo?.po_number ?? ''}`} description="Only ACCEPTED units enter SUPER_ADMIN_WAREHOUSE_STOCK." size="md" footer={<><Button variant="outline" onClick={() => setInspectPo(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleInspect}>Confirm Inspection</Button></>}>
        <div className="space-y-3">
          {inspectItems.map((it, idx) => (
            <div key={it.purchase_order_item_id} className="rounded-lg border border-[#E2EAE6] p-3 space-y-2">
              <p className="text-xs font-semibold text-[#102A35]">{it.part_label}</p>
              <div className="grid grid-cols-2 gap-2.5">
                <Input label="Received Qty" type="number" value={it.received_quantity} onChange={(e) => setInspectItems((prev) => prev.map((x, i) => i === idx ? { ...x, received_quantity: e.target.value } : x))} />
                <Input label="Accepted Qty" type="number" value={it.accepted_quantity} onChange={(e) => setInspectItems((prev) => prev.map((x, i) => i === idx ? { ...x, accepted_quantity: e.target.value } : x))} />
              </div>
            </div>
          ))}
          <Textarea label="Inspection Notes" value={inspectNotes} onChange={(e) => setInspectNotes(e.target.value)} />
        </div>
      </Modal>
    </AppLayout>
  );
}
