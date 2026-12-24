import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Boxes, Plus, Warehouse } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, Select, StatusBadge, Textarea, useToast } from '../components/ui';

interface WhRow { id: number; part_id: number; rack_location: string | null; quantity_on_hand: number; quantity_reserved: number; quantity_damaged: number; available_quantity: number; reorder_level: number; average_cost_price: string; default_selling_price: string; part?: { name: string; brand: string; part_number: string } }
interface VsRow { id: number; vendor_id: number; part_id: number; available_quantity: number; purchase_price: string; last_verified_date: string | null; stock_status: string; vendor?: { shop_name: string; status: string }; part?: { name: string; brand: string; part_number: string } }
interface MvRow { id: number; inventory_type: string; movement_type: string; quantity_change: number; quantity_before: number; quantity_after: number; notes: string | null; created_at: string; part?: { part_number: string; name: string } }

export function AdminInventoryPage({ mode }: { mode: 'warehouse' | 'vendor' }) {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');
  const [tab, setTab] = useState<'warehouse' | 'vendor' | 'movements'>(urlTab === 'movements' ? 'movements' : mode);
  const [warehouse, setWarehouse] = useState<WhRow[]>([]);
  const [vendorStock, setVendorStock] = useState<VsRow[]>([]);
  const [movements, setMovements] = useState<MvRow[]>([]);
  const [parts, setParts] = useState<Array<{ id: number; name: string; brand: string; part_number: string }>>([]);
  const [vendors, setVendors] = useState<Array<{ id: number; shop_name: string; status: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [vsOpen, setVsOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [rcv, setRcv] = useState({ part_id: '', quantity: '1', unit_cost: '0', default_selling_price: '0', reorder_level: '2', rack_location: '', notes: '' });
  const [adj, setAdj] = useState({ part_id: '', adjustment_type: 'ADJUSTMENT_OUT', quantity: '1', reason: '' });
  const [vsForm, setVsForm] = useState({ vendor_id: '', part_id: '', available_quantity: '1', purchase_price: '0', compatible_vehicle: '', stock_status: 'AVAILABLE', notes: '' });

  useEffect(() => {
    setTab(urlTab === 'movements' ? 'movements' : mode);
  }, [mode, urlTab]);

  const load = async () => {
    setError(null);
    try {
      const [w, v, m, p, vnd] = await Promise.all([
        api.get<ApiResponse<WhRow[]>>('/admin/inventory/warehouse'),
        api.get<ApiResponse<VsRow[]>>('/admin/inventory/vendor'),
        api.get<ApiResponse<MvRow[]>>('/admin/inventory/movements'),
        api.get<ApiResponse<Array<{ id: number; name: string; brand: string; part_number: string }>>>('/admin/parts', { params: { per_page: 100 } }),
        api.get<ApiResponse<Array<{ id: number; shop_name: string; status: string }>>>('/admin/vendors', { params: { per_page: 100 } }),
      ]);
      setWarehouse(w.data.data);
      setVendorStock(v.data.data);
      setMovements(m.data.data);
      setParts(p.data.data);
      setVendors(vnd.data.data);
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  useEffect(() => { void load(); }, []);

  const submitReceive = async () => {
    setSaving(true);
    try {
      await api.post('/admin/inventory/warehouse/receive', rcv);
      showToast('success', 'Warehouse Updated', 'Stock received into SUPER_ADMIN_WAREHOUSE_STOCK.');
      setReceiveOpen(false);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  const submitAdjust = async () => {
    setSaving(true);
    try {
      await api.post('/admin/inventory/warehouse/adjust', adj);
      showToast('success', 'Adjustment Logged', 'Warehouse ledger updated.');
      setAdjustOpen(false);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  const submitVendorStock = async () => {
    setSaving(true);
    try {
      await api.post('/admin/inventory/vendor', vsForm);
      showToast('success', 'Supplier Stock Updated', 'Recorded strictly under SUPPLIER STOCK.');
      setVsOpen(false);
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              {tab === 'vendor' ? <Boxes className="h-5 w-5 text-[#147D72]" /> : <Warehouse className="h-5 w-5 text-[#147D72]" />}
              Dual Inventory Management
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Our Stock and Supplier Stock are strictly separated. Supplier stock enters Our Stock only after PO receipt &amp; inspection.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setAdjustOpen(true)}>Adjust / Damaged</Button>
            <Button variant="secondary" size="sm" onClick={() => setVsOpen(true)} leftIcon={<Plus className="h-3.5 w-3.5" />}>Map Supplier Stock</Button>
            <Button variant="primary" size="sm" onClick={() => setReceiveOpen(true)} leftIcon={<Plus className="h-3.5 w-3.5" />}>Receive Warehouse</Button>
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => setTab('warehouse')} className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${tab === 'warehouse' ? 'bg-[#102A35] text-white border-[#102A35]' : 'bg-white border-[#E2EAE6]'}`}>SUPER_ADMIN_WAREHOUSE_STOCK</button>
          <button type="button" onClick={() => setTab('vendor')} className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${tab === 'vendor' ? 'bg-[#102A35] text-white border-[#102A35]' : 'bg-white border-[#E2EAE6]'}`}>VENDOR_AVAILABLE_STOCK</button>
          <button type="button" onClick={() => setTab('movements')} className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${tab === 'movements' ? 'bg-[#102A35] text-white border-[#102A35]' : 'bg-white border-[#E2EAE6]'}`}>Stock Movement Ledger</button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {tab === 'warehouse' && (
          <DataTable data={warehouse} rowKey={(r) => r.id} emptyTitle="No warehouse stock yet" columns={[
            { key: 'part', header: 'Part', render: (r) => <div><p className="font-semibold text-[#102A35]">{r.part?.name}</p><p className="text-xs font-mono text-[#5A6B7C]">{r.part?.brand} • {r.part?.part_number}</p></div> },
            { key: 'qty', header: 'On Hand / Reserved / Damaged', render: (r) => <span className="font-mono text-xs">{r.quantity_on_hand} / {r.quantity_reserved} / {r.quantity_damaged}</span> },
            { key: 'avail', header: 'Available', render: (r) => <Badge variant={r.available_quantity <= r.reorder_level ? 'champagne' : 'emerald'} dot>{r.available_quantity} {r.available_quantity <= r.reorder_level ? '(Low)' : ''}</Badge> },
            { key: 'cost', header: 'Avg Cost', render: (r) => <span className="font-mono text-xs">{formatCurrency(Number(r.average_cost_price))}</span> },
            { key: 'rack', header: 'Rack', render: (r) => r.rack_location || '—' },
          ]} />
        )}

        {tab === 'vendor' && (
          <DataTable data={vendorStock} rowKey={(r) => r.id} emptyTitle="No vendor stock listed" columns={[
            { key: 'vendor', header: 'Supplier', render: (r) => <div><p className="font-semibold text-[#102A35]">{r.vendor?.shop_name}</p><StatusBadge status={r.vendor?.status || 'IDENTIFIED'} /></div> },
            { key: 'part', header: 'Part', render: (r) => <div className="text-xs"><p className="font-semibold">{r.part?.name}</p><p className="font-mono text-[#5A6B7C]">{r.part?.part_number}</p></div> },
            { key: 'qty', header: 'Supplier Qty', render: (r) => <Badge variant="champagne">{r.available_quantity}</Badge> },
            { key: 'price', header: 'Supplier Cost', render: (r) => <span className="font-mono text-xs">{formatCurrency(Number(r.purchase_price))}</span> },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.stock_status} /> },
          ]} />
        )}

        {tab === 'movements' && (
          <DataTable data={movements} rowKey={(m) => m.id} emptyTitle="No movements logged" columns={[
            { key: 'time', header: 'Time', render: (m) => <span className="font-mono text-xs">{formatDateTime(m.created_at)}</span> },
            { key: 'type', header: 'Inventory / Movement', render: (m) => <div className="text-xs"><Badge variant={m.inventory_type.includes('WAREHOUSE') ? 'emerald' : 'champagne'}>{m.movement_type}</Badge></div> },
            { key: 'part', header: 'Part', render: (m) => <span className="font-mono text-xs">{m.part?.part_number}</span> },
            { key: 'delta', header: 'Change', render: (m) => <span className="font-mono text-xs font-semibold">{m.quantity_before} → {m.quantity_after} ({m.quantity_change >= 0 ? `+${m.quantity_change}` : m.quantity_change})</span> },
            { key: 'notes', header: 'Notes', render: (m) => <span className="text-xs text-[#5A6B7C]">{m.notes || '—'}</span> },
          ]} />
        )}
      </div>

      <Modal open={receiveOpen} onClose={() => setReceiveOpen(false)} title="Receive Warehouse Stock" size="md" footer={<><Button variant="outline" onClick={() => setReceiveOpen(false)}>Cancel</Button><Button variant="primary" isLoading={saving} onClick={submitReceive}>Receive</Button></>}>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><Select label="Part" required placeholder="Select part" value={rcv.part_id} onChange={(e) => setRcv({ ...rcv, part_id: e.target.value })} options={parts.map((p) => ({ value: String(p.id), label: `${p.brand} ${p.part_number} — ${p.name}` }))} /></div>
          <Input label="Quantity" type="number" required value={rcv.quantity} onChange={(e) => setRcv({ ...rcv, quantity: e.target.value })} />
          <Input label="Actual Unit Cost (₹)" type="number" required value={rcv.unit_cost} onChange={(e) => setRcv({ ...rcv, unit_cost: e.target.value })} />
          <Input label="Default Selling Price (₹)" type="number" value={rcv.default_selling_price} onChange={(e) => setRcv({ ...rcv, default_selling_price: e.target.value })} />
          <Input label="Reorder Level" type="number" value={rcv.reorder_level} onChange={(e) => setRcv({ ...rcv, reorder_level: e.target.value })} />
          <Input label="Rack Location" value={rcv.rack_location} onChange={(e) => setRcv({ ...rcv, rack_location: e.target.value })} />
          <div className="sm:col-span-2"><Textarea label="Notes" value={rcv.notes} onChange={(e) => setRcv({ ...rcv, notes: e.target.value })} /></div>
        </div>
      </Modal>

      <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title="Warehouse Stock Adjustment" size="sm" footer={<><Button variant="outline" onClick={() => setAdjustOpen(false)}>Cancel</Button><Button variant="danger" isLoading={saving} onClick={submitAdjust}>Apply Adjustment</Button></>}>
        <div className="space-y-3">
          <Select label="Part" required placeholder="Select part" value={adj.part_id} onChange={(e) => setAdj({ ...adj, part_id: e.target.value })} options={parts.map((p) => ({ value: String(p.id), label: `${p.part_number} — ${p.name}` }))} />
          <Select label="Adjustment Type" value={adj.adjustment_type} onChange={(e) => setAdj({ ...adj, adjustment_type: e.target.value })} options={[{ value: 'ADJUSTMENT_IN', label: 'Adjustment In (+)' }, { value: 'ADJUSTMENT_OUT', label: 'Adjustment Out (-)' }, { value: 'DAMAGED_MARK', label: 'Mark as Damaged' }]} />
          <Input label="Quantity" type="number" required value={adj.quantity} onChange={(e) => setAdj({ ...adj, quantity: e.target.value })} />
          <Textarea label="Mandatory Reason" required value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value })} />
        </div>
      </Modal>

      <Modal open={vsOpen} onClose={() => setVsOpen(false)} title="List Supplier Available Stock" description="Kept strictly separate from Our Stock." size="md" footer={<><Button variant="outline" onClick={() => setVsOpen(false)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={submitVendorStock}>Save Supplier Stock</Button></>}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Select label="Supplier" required placeholder="Select supplier" value={vsForm.vendor_id} onChange={(e) => setVsForm({ ...vsForm, vendor_id: e.target.value })} options={vendors.map((v) => ({ value: String(v.id), label: `${v.shop_name} (${v.status})` }))} />
          <Select label="Part" required placeholder="Select part" value={vsForm.part_id} onChange={(e) => setVsForm({ ...vsForm, part_id: e.target.value })} options={parts.map((p) => ({ value: String(p.id), label: `${p.part_number ? `${p.part_number} — ` : ''}${p.name}` }))} />
          <Input label="Available Quantity" type="number" required value={vsForm.available_quantity} onChange={(e) => setVsForm({ ...vsForm, available_quantity: e.target.value })} />
          <Input label="Supplier Purchase Price (₹)" type="number" required value={vsForm.purchase_price} onChange={(e) => setVsForm({ ...vsForm, purchase_price: e.target.value })} />
          <Select label="Status" value={vsForm.stock_status} onChange={(e) => setVsForm({ ...vsForm, stock_status: e.target.value })} options={[{ value: 'AVAILABLE', label: 'Available' }, { value: 'LOW', label: 'Low' }, { value: 'OUT_OF_STOCK', label: 'Out of Stock' }, { value: 'UNVERIFIED', label: 'Unverified' }]} />
          <Input label="Compatible Equipment" value={vsForm.compatible_vehicle} onChange={(e) => setVsForm({ ...vsForm, compatible_vehicle: e.target.value })} />
        </div>
      </Modal>
    </AppLayout>
  );
}
