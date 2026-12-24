import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileDown, Package, RefreshCw, ShoppingCart, Truck } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Button, DataTable, FileUpload, Input, Modal, Select, StatusBadge, Textarea, useToast } from '../components/ui';

interface OrderRow {
  id: number; order_number: string; grand_total: string; status: string; created_at: string;
  technician_profile?: { workshop_name: string; city: string };
  invoices: Array<{ id: number; invoice_number: string; invoice_type: string; payment_status: string }>;
  shipment?: { courier_company: string; tracking_number: string; status: string } | null;
}

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [packOrder, setPackOrder] = useState<OrderRow | null>(null);
  const [packType, setPackType] = useState('ACTUAL_PART_PHOTO');
  const [packFile, setPackFile] = useState<File | null>(null);
  const [packNotes, setPackNotes] = useState('');

  const [dispOrder, setDispOrder] = useState<OrderRow | null>(null);
  const [dispForm, setDispForm] = useState({ courier_company: '', tracking_number: '', dispatch_date: new Date().toISOString().slice(0, 10), estimated_delivery_date: '', notes: '' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<OrderRow[]>>('/admin/orders');
      setRows(res.data.data);
    } catch (err) { setError(extractApiError(err)); } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  const downloadPdf = async (invoiceId: number, filename: string) => {
    try {
      const res = await api.get<Blob>(`/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `${filename}.pdf`; a.click(); URL.revokeObjectURL(url);
    } catch (err) { setError(extractApiError(err)); }
  };

  const uploadPacking = async () => {
    if (!packOrder || !packFile) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('evidence_type', packType);
      fd.append('part_verified', '1');
      fd.append('part_number_verified', '1');
      fd.append('quantity_verified', '1');
      fd.append('condition_verified', '1');
      fd.append('notes', packNotes);
      fd.append('file', packFile);
      await api.post(`/admin/orders/${packOrder.id}/packing-evidence`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast('success', 'Packing Evidence Saved', 'Stored privately.');
      setPackOrder(null); setPackFile(null); setPackNotes('');
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  const handleDispatch = async () => {
    if (!dispOrder) return;
    setSaving(true);
    try {
      await api.post(`/admin/orders/${dispOrder.id}/dispatch`, { ...dispForm, estimated_delivery_date: dispForm.estimated_delivery_date || null });
      showToast('success', 'Order Dispatched', 'Reserved warehouse stock deducted.');
      setDispOrder(null);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><ShoppingCart className="h-5 w-5 text-[#147D72]" />Order Management</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Confirmed orders, invoice PDFs, packing evidence, and courier dispatch.</p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} loading={loading} emptyTitle="No orders yet" columns={[
          { key: 'num', header: 'Order', render: (r) => <div><Link to={`/admin/orders/${r.id}`} className="font-mono text-xs font-semibold text-[#102A35] hover:text-[#147D72] hover:underline">{r.order_number}</Link><p className="text-xs text-[#5A6B7C]">{r.technician_profile?.workshop_name}</p></div> },
          { key: 'amt', header: 'Total', render: (r) => <span className="font-mono text-xs font-semibold">{formatCurrency(Number(r.grand_total))}</span> },
          { key: 'inv', header: 'Invoices', render: (r) => (
            <div className="flex flex-wrap gap-1">
              {r.invoices.map((inv) => (
                <Button key={inv.id} variant="outline" size="sm" onClick={() => downloadPdf(inv.id, inv.invoice_number)} leftIcon={<FileDown className="h-3 w-3" />}>{inv.invoice_type}</Button>
              ))}
            </div>
          )},
          { key: 'ship', header: 'Shipment', render: (r) => r.shipment ? <div className="text-xs"><p className="font-medium">{r.shipment.courier_company}</p><p className="font-mono text-[#5A6B7C]">{r.shipment.tracking_number}</p></div> : '—' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'dt', header: 'Created', render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span> },
          { key: 'act', header: 'Actions', className: 'text-right', render: (r) => (
            <div className="flex justify-end gap-1.5">
              <Link to={`/admin/orders/${r.id}`}>
                <Button variant="ghost" size="sm" leftIcon={<Eye className="h-3.5 w-3.5" />}>Details</Button>
              </Link>
              {['PAYMENT_VERIFIED', 'PACKING', 'READY_FOR_DISPATCH'].includes(r.status) && (
                <>
                  <Button variant="outline" size="sm" onClick={() => setPackOrder(r)} leftIcon={<Package className="h-3.5 w-3.5" />}>Pack</Button>
                  <Button variant="secondary" size="sm" onClick={() => setDispOrder(r)} leftIcon={<Truck className="h-3.5 w-3.5" />}>Dispatch</Button>
                </>
              )}
            </div>
          )},
        ]} />
      </div>

      <Modal open={Boolean(packOrder)} onClose={() => setPackOrder(null)} title={`Upload Packing Evidence: ${packOrder?.order_number ?? ''}`} size="md" footer={<><Button variant="outline" onClick={() => setPackOrder(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} disabled={!packFile} onClick={uploadPacking}>Upload</Button></>}>
        <div className="space-y-3">
          <Select label="Evidence Type" value={packType} onChange={(e) => setPackType(e.target.value)} options={[{ value: 'ACTUAL_PART_PHOTO', label: 'Actual Part Photo' }, { value: 'PACKAGE_PHOTO', label: 'Package Photo' }, { value: 'PACKING_VIDEO', label: 'Packing Video (MP4/WEBM/MOV)' }]} />
          <FileUpload label="Select File" accept={packType === 'PACKING_VIDEO' ? 'video/mp4,video/webm,video/quicktime' : 'image/jpeg,image/png,image/webp'} maxSizeMB={50} value={packFile} onChange={setPackFile} />
          <Textarea label="Verification Notes" value={packNotes} onChange={(e) => setPackNotes(e.target.value)} />
        </div>
      </Modal>

      <Modal open={Boolean(dispOrder)} onClose={() => setDispOrder(null)} title={`Dispatch Order: ${dispOrder?.order_number ?? ''}`} size="md" footer={<><Button variant="outline" onClick={() => setDispOrder(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleDispatch}>Confirm Dispatch</Button></>}>
        <div className="space-y-3">
          <Input label="Courier Company" required value={dispForm.courier_company} onChange={(e) => setDispForm({ ...dispForm, courier_company: e.target.value })} />
          <Input label="Tracking Number" required value={dispForm.tracking_number} onChange={(e) => setDispForm({ ...dispForm, tracking_number: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input type="date" label="Dispatch Date" required value={dispForm.dispatch_date} onChange={(e) => setDispForm({ ...dispForm, dispatch_date: e.target.value })} />
            <Input type="date" label="Est. Delivery Date" value={dispForm.estimated_delivery_date} onChange={(e) => setDispForm({ ...dispForm, estimated_delivery_date: e.target.value })} />
          </div>
          <Textarea label="Dispatch Notes" value={dispForm.notes} onChange={(e) => setDispForm({ ...dispForm, notes: e.target.value })} />
        </div>
      </Modal>
    </AppLayout>
  );
}
