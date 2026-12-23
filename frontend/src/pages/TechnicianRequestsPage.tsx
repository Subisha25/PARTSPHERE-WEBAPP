import { useEffect, useState } from 'react';
import { ClipboardList, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, Select, StatusBadge, Textarea, useToast } from '../components/ui';

interface ReqRow { id: number; request_number: string; vehicle_brand_name: string; vehicle_model_name: string; manufacturing_year: number | null; urgency: string; status: string; created_at: string; items: Array<{ id: number; part_name: string; required_quantity: number }> }

export function TechnicianRequestsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<ReqRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [brands, setBrands] = useState<Array<{ id: number; name: string }>>([]);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);

  const [form, setForm] = useState({
    vehicle_brand_name: '', vehicle_model_name: '', manufacturing_year: '2022', variant_name: '', engine_number: '', chassis_number: '', urgency: 'NORMAL', delivery_address: '', contact_name: '', contact_mobile: '',
  });
  const [items, setItems] = useState([{ part_category_id: '', part_name: '', brand: '', part_number: '', required_quantity: '1', condition_preference: 'OEM_NEW', description: '' }]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [refR, listR] = await Promise.all([
        api.get<ApiResponse<{ brands: Array<{ id: number; name: string }>; categories: Array<{ id: number; name: string }> }>>('/technician/reference-data'),
        api.get<ApiResponse<ReqRow[]>>('/technician/parts-requests'),
      ]);
      setBrands(refR.data.data.brands);
      setCategories(refR.data.data.categories);
      setRows(listR.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Only VERIFIED technicians can access parts requests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const handleSubmit = async () => {
    setSaving(true);
    setError(null);
    try {
      await api.post('/technician/parts-requests', {
        ...form,
        manufacturing_year: form.manufacturing_year ? Number(form.manufacturing_year) : null,
        items: items.map((it) => ({
          ...it,
          part_category_id: it.part_category_id ? Number(it.part_category_id) : null,
          required_quantity: Number(it.required_quantity),
        })),
      });
      showToast('success', 'Request Submitted', 'Super Admin will review and inspect parts.');
      setOpen(false);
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
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><ClipboardList className="h-5 w-5 text-[#147D72]" />My Parts Requests</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Submit multi-part automotive spare parts requests (VERIFIED accounts only).</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
            <Button variant="secondary" size="sm" onClick={() => setOpen(true)} leftIcon={<Plus className="h-3.5 w-3.5" />}>New Request</Button>
          </div>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} loading={loading} emptyTitle="No parts requests yet" columns={[
          { key: 'num', header: 'Request #', render: (r) => <span className="font-mono text-xs font-semibold text-[#102A35]">{r.request_number}</span> },
          { key: 'veh', header: 'Vehicle', render: (r) => `${r.vehicle_brand_name} ${r.vehicle_model_name} ${r.manufacturing_year || ''}` },
          { key: 'items', header: 'Items', render: (r) => <Badge variant="neutral">{r.items.length} part(s)</Badge> },
          { key: 'urg', header: 'Urgency', render: (r) => <Badge variant="champagne">{r.urgency}</Badge> },
          { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'dt', header: 'Submitted', render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span> },
        ]} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Parts Request" size="xl" footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleSubmit}>Submit Request</Button></>}>
        <div className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <Select label="Vehicle Brand" required placeholder="Select brand" value={form.vehicle_brand_name} onChange={(e) => setForm({ ...form, vehicle_brand_name: e.target.value })} options={brands.map((b) => ({ value: b.name, label: b.name }))} />
            <Input label="Vehicle Model" required value={form.vehicle_model_name} onChange={(e) => setForm({ ...form, vehicle_model_name: e.target.value })} />
            <Input label="Year" type="number" value={form.manufacturing_year} onChange={(e) => setForm({ ...form, manufacturing_year: e.target.value })} />
            <Input label="Variant" value={form.variant_name} onChange={(e) => setForm({ ...form, variant_name: e.target.value })} />
            <Input label="Engine No. (Optional)" value={form.engine_number} onChange={(e) => setForm({ ...form, engine_number: e.target.value })} />
            <Select label="Urgency" value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })} options={[{ value: 'LOW', label: 'Low' }, { value: 'NORMAL', label: 'Normal' }, { value: 'HIGH', label: 'High' }, { value: 'URGENT', label: 'Urgent' }]} />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#102A35]">Required Parts</p>
              <Button variant="outline" size="sm" onClick={() => setItems([...items, { part_category_id: '', part_name: '', brand: '', part_number: '', required_quantity: '1', condition_preference: 'OEM_NEW', description: '' }])} leftIcon={<Plus className="h-3 w-3" />}>Add Part Row</Button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="grid sm:grid-cols-5 gap-2 p-3 rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/45 items-end">
                <Select label="Category" placeholder="Any" value={it.part_category_id} onChange={(e) => setItems((prev) => prev.map((x, i) => i === idx ? { ...x, part_category_id: e.target.value } : x))} options={categories.map((c) => ({ value: String(c.id), label: c.name }))} />
                <Input label="Part Name" required value={it.part_name} onChange={(e) => setItems((prev) => prev.map((x, i) => i === idx ? { ...x, part_name: e.target.value } : x))} />
                <Input label="Part No." value={it.part_number} onChange={(e) => setItems((prev) => prev.map((x, i) => i === idx ? { ...x, part_number: e.target.value } : x))} />
                <Input label="Qty" type="number" required value={it.required_quantity} onChange={(e) => setItems((prev) => prev.map((x, i) => i === idx ? { ...x, required_quantity: e.target.value } : x))} />
                <Button variant="ghost" size="sm" disabled={items.length === 1} onClick={() => setItems(items.filter((_, i) => i !== idx))} leftIcon={<Trash2 className="h-3.5 w-3.5 text-[#B42318]" />}>Remove</Button>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="Contact Name" required value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} />
            <Input label="Contact Mobile" required value={form.contact_mobile} onChange={(e) => setForm({ ...form, contact_mobile: e.target.value })} />
          </div>
          <Textarea label="Delivery Address" required value={form.delivery_address} onChange={(e) => setForm({ ...form, delivery_address: e.target.value })} />
        </div>
      </Modal>
    </AppLayout>
  );
}
