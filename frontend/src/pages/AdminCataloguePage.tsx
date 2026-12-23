import { useEffect, useState } from 'react';
import { Plus, Trash2, Wrench } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, Card, CardContent, DataTable, Input, Modal, Select, Textarea, useToast } from '../components/ui';

type CatTab = 'parts' | 'brands' | 'models' | 'variants' | 'compatibilities';

interface Category { id: number; name: string; default_gst_rate: string }
interface Brand { id: number; name: string; country: string | null; models_count: number }
interface ModelRow { id: number; vehicle_brand_id: number; name: string; body_type: string | null; brand?: { name: string }; variants_count: number }
interface VariantRow { id: number; vehicle_model_id: number; variant_name: string; year_from: number; year_to: number | null; fuel_type: string | null; engine_code: string | null; model?: { name: string; brand?: { name: string } } }
interface PartRow { id: number; part_category_id: number; name: string; brand: string; part_number: string; oem_number: string | null; gst_rate: string; condition_type: string; is_active: boolean; category?: { name: string }; compatibilities_count: number; warehouse_stock?: { quantity_on_hand: number; available_quantity: number } | null }
interface CompatRow { id: number; part?: { name: string; brand: string; part_number: string }; brand?: { name: string }; model?: { name: string } | null; variant?: { variant_name: string } | null; year_from: number | null; year_to: number | null; engine_compatibility: string | null; chassis_compatibility: string | null; is_verified: boolean }

export function AdminCataloguePage({ defaultTab = 'parts' }: { defaultTab?: CatTab }) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<CatTab>(defaultTab);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [models, setModels] = useState<ModelRow[]>([]);
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [parts, setParts] = useState<PartRow[]>([]);
  const [compats, setCompats] = useState<CompatRow[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [partForm, setPartForm] = useState({ part_category_id: '', name: '', brand: '', part_number: '', oem_number: '', hsn_code: '', gst_rate: '18', condition_type: 'OEM_NEW', description: '' });
  const [brandForm, setBrandForm] = useState({ name: '', country: '' });
  const [modelForm, setModelForm] = useState({ vehicle_brand_id: '', name: '', body_type: '' });
  const [variantForm, setVariantForm] = useState({ vehicle_model_id: '', variant_name: '', year_from: '2020', year_to: '', fuel_type: 'Petrol', transmission: 'Manual', engine_code: '' });
  const [compatForm, setCompatForm] = useState({ part_id: '', vehicle_brand_id: '', vehicle_model_id: '', vehicle_variant_id: '', year_from: '', year_to: '', engine_compatibility: '', chassis_compatibility: '', is_verified: true });

  useEffect(() => { setTab(defaultTab); }, [defaultTab]);

  const loadAll = async () => {
    setError(null);
    try {
      const [cRes, bRes, mRes, vRes, pRes, cmRes] = await Promise.all([
        api.get<ApiResponse<Category[]>>('/admin/categories'),
        api.get<ApiResponse<Brand[]>>('/admin/vehicle-brands'),
        api.get<ApiResponse<ModelRow[]>>('/admin/vehicle-models'),
        api.get<ApiResponse<VariantRow[]>>('/admin/vehicle-variants'),
        api.get<ApiResponse<PartRow[]>>('/admin/parts', { params: { per_page: 100, search: search.trim() || undefined } }),
        api.get<ApiResponse<CompatRow[]>>('/admin/compatibilities'),
      ]);
      setCategories(cRes.data.data);
      setBrands(bRes.data.data);
      setModels(mRes.data.data);
      setVariants(vRes.data.data);
      setParts(pRes.data.data);
      setCompats(cmRes.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load catalogue data.'));
    }
  };

  useEffect(() => { void loadAll(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [search]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      if (tab === 'parts') await api.post('/admin/parts', partForm);
      if (tab === 'brands') await api.post('/admin/vehicle-brands', brandForm);
      if (tab === 'models') await api.post('/admin/vehicle-models', modelForm);
      if (tab === 'variants') await api.post('/admin/vehicle-variants', { ...variantForm, year_to: variantForm.year_to || null });
      if (tab === 'compatibilities') await api.post('/admin/compatibilities', { ...compatForm, vehicle_model_id: compatForm.vehicle_model_id || null, vehicle_variant_id: compatForm.vehicle_variant_id || null, year_from: compatForm.year_from || null, year_to: compatForm.year_to || null });
      showToast('success', 'Saved', 'Catalogue updated.');
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, 'Save failed.'));
    } finally {
      setSaving(false);
    }
  };

  const togglePartActive = async (part: PartRow) => {
    try {
      await api.put(`/admin/parts/${part.id}`, { is_active: !part.is_active });
      await loadAll();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><Wrench className="h-5 w-5 text-[#147D72]" />Parts Catalogue &amp; Compatibility</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Master automotive spare parts, vehicle hierarchy, and verified fitment matrix.</p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus className="h-3.5 w-3.5" />}>Add {tab.slice(0, -1) === 'compatibilitie' ? 'Compatibility' : tab.slice(0, -1)}</Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            ['parts', 'Parts Catalogue'],
            ['brands', 'Vehicle Brands'],
            ['models', 'Vehicle Models'],
            ['variants', 'Years / Variants'],
            ['compatibilities', 'Compatibility'],
          ] as Array<[CatTab, string]>).map(([k, label]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${tab === k ? 'bg-[#102A35] text-white border-[#102A35]' : 'bg-white text-[#243447] border-[#E2EAE6]'}`}>
              {label}
            </button>
          ))}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {tab === 'parts' && (
          <DataTable
            data={parts}
            rowKey={(p) => p.id}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search part name, brand, part number..."
            columns={[
              { key: 'name', header: 'Part', render: (p) => <div><p className="font-semibold text-[#102A35]">{p.name}</p><p className="text-xs font-mono text-[#5A6B7C]">{p.brand} • {p.part_number}</p></div> },
              { key: 'cat', header: 'Category', render: (p) => <Badge variant="neutral">{p.category?.name || '—'}</Badge> },
              { key: 'gst', header: 'GST / Condition', render: (p) => <div className="text-xs"><p>{p.gst_rate}% GST</p><p className="text-[#8292A1]">{p.condition_type}</p></div> },
              { key: 'wh', header: 'Warehouse Avail.', render: (p) => <Badge variant="emerald">{p.warehouse_stock?.available_quantity ?? 0} qty</Badge> },
              { key: 'status', header: 'Status', render: (p) => <Badge variant={p.is_active ? 'emerald' : 'neutral'}>{p.is_active ? 'Active' : 'Inactive'}</Badge> },
              { key: 'act', header: '', className: 'text-right', render: (p) => <Button variant="outline" size="sm" onClick={() => togglePartActive(p)}>{p.is_active ? 'Deactivate' : 'Activate'}</Button> },
            ]}
          />
        )}

        {tab === 'brands' && (
          <Card><CardContent className="p-0">
            <DataTable data={brands} rowKey={(b) => b.id} columns={[
              { key: 'name', header: 'Brand', render: (b) => <span className="font-semibold text-[#102A35]">{b.name}</span> },
              { key: 'country', header: 'Origin', render: (b) => b.country || '—' },
              { key: 'models', header: 'Models', render: (b) => <Badge variant="neutral">{b.models_count}</Badge> },
            ]} />
          </CardContent></Card>
        )}

        {tab === 'models' && (
          <DataTable data={models} rowKey={(m) => m.id} columns={[
            { key: 'brand', header: 'Brand', render: (m) => m.brand?.name || '—' },
            { key: 'name', header: 'Model', render: (m) => <span className="font-semibold text-[#102A35]">{m.name}</span> },
            { key: 'body', header: 'Body Type', render: (m) => m.body_type || '—' },
            { key: 'v', header: 'Variants', render: (m) => <Badge variant="neutral">{m.variants_count}</Badge> },
          ]} />
        )}

        {tab === 'variants' && (
          <DataTable data={variants} rowKey={(v) => v.id} columns={[
            { key: 'vehicle', header: 'Vehicle', render: (v) => `${v.model?.brand?.name ?? ''} ${v.model?.name ?? ''}` },
            { key: 'variant', header: 'Variant', render: (v) => <span className="font-semibold text-[#102A35]">{v.variant_name}</span> },
            { key: 'years', header: 'Years', render: (v) => <span className="font-mono text-xs">{v.year_from}–{v.year_to ?? 'Present'}</span> },
            { key: 'engine', header: 'Fuel / Engine', render: (v) => <span className="text-xs">{v.fuel_type || '—'} {v.engine_code ? `(${v.engine_code})` : ''}</span> },
          ]} />
        )}

        {tab === 'compatibilities' && (
          <DataTable data={compats} rowKey={(c) => c.id} columns={[
            { key: 'part', header: 'Part', render: (c) => <div className="text-xs"><p className="font-semibold text-[#102A35]">{c.part?.name}</p><p className="font-mono text-[#5A6B7C]">{c.part?.part_number}</p></div> },
            { key: 'veh', header: 'Vehicle Fitment', render: (c) => <span className="text-xs">{c.brand?.name} {c.model?.name || ''} {c.variant?.variant_name || ''} {c.year_from ? `(${c.year_from}-${c.year_to ?? ''})` : ''}</span> },
            { key: 'eng', header: 'Engine / Chassis', render: (c) => <span className="text-xs font-mono">{c.engine_compatibility || '—'} / {c.chassis_compatibility || '—'}</span> },
            { key: 'del', header: '', className: 'text-right', render: (c) => <Button variant="ghost" size="sm" onClick={async () => { await api.delete(`/admin/compatibilities/${c.id}`); await loadAll(); }} leftIcon={<Trash2 className="h-3.5 w-3.5 text-[#B42318]" />}>Remove</Button> },
          ]} />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`Add ${tab}`} size="lg"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleSave}>Save</Button></>}>
        {tab === 'parts' && (
          <div className="grid sm:grid-cols-2 gap-3.5">
            <Select label="Category" required value={partForm.part_category_id} onChange={(e) => setPartForm({ ...partForm, part_category_id: e.target.value })} placeholder="Select category" options={categories.map((c) => ({ value: String(c.id), label: c.name }))} />
            <Input label="Part Name" required value={partForm.name} onChange={(e) => setPartForm({ ...partForm, name: e.target.value })} />
            <Input label="Brand" required value={partForm.brand} onChange={(e) => setPartForm({ ...partForm, brand: e.target.value })} />
            <Input label="Part Number" required value={partForm.part_number} onChange={(e) => setPartForm({ ...partForm, part_number: e.target.value })} />
            <Input label="OEM / Manufacturer No." value={partForm.oem_number} onChange={(e) => setPartForm({ ...partForm, oem_number: e.target.value })} />
            <Input label="HSN Code" value={partForm.hsn_code} onChange={(e) => setPartForm({ ...partForm, hsn_code: e.target.value })} />
            <Input label="GST Rate (%)" type="number" required value={partForm.gst_rate} onChange={(e) => setPartForm({ ...partForm, gst_rate: e.target.value })} />
            <Select label="Condition" value={partForm.condition_type} onChange={(e) => setPartForm({ ...partForm, condition_type: e.target.value })} options={[{ value: 'OEM_NEW', label: 'OEM New' }, { value: 'AFTERMARKET_NEW', label: 'Aftermarket New' }, { value: 'REFURBISHED', label: 'Refurbished' }]} />
            <div className="sm:col-span-2"><Textarea label="Description" value={partForm.description} onChange={(e) => setPartForm({ ...partForm, description: e.target.value })} /></div>
          </div>
        )}
        {tab === 'brands' && <div className="space-y-3"><Input label="Brand Name" required value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} /><Input label="Country" value={brandForm.country} onChange={(e) => setBrandForm({ ...brandForm, country: e.target.value })} /></div>}
        {tab === 'models' && <div className="space-y-3"><Select label="Vehicle Brand" required placeholder="Select brand" value={modelForm.vehicle_brand_id} onChange={(e) => setModelForm({ ...modelForm, vehicle_brand_id: e.target.value })} options={brands.map((b) => ({ value: String(b.id), label: b.name }))} /><Input label="Model Name" required value={modelForm.name} onChange={(e) => setModelForm({ ...modelForm, name: e.target.value })} /><Input label="Body Type" value={modelForm.body_type} onChange={(e) => setModelForm({ ...modelForm, body_type: e.target.value })} /></div>}
        {tab === 'variants' && <div className="grid sm:grid-cols-2 gap-3"><Select label="Vehicle Model" required placeholder="Select model" value={variantForm.vehicle_model_id} onChange={(e) => setVariantForm({ ...variantForm, vehicle_model_id: e.target.value })} options={models.map((m) => ({ value: String(m.id), label: `${m.brand?.name ?? ''} ${m.name}` }))} /><Input label="Variant Name" required value={variantForm.variant_name} onChange={(e) => setVariantForm({ ...variantForm, variant_name: e.target.value })} /><Input label="Year From" type="number" required value={variantForm.year_from} onChange={(e) => setVariantForm({ ...variantForm, year_from: e.target.value })} /><Input label="Year To" type="number" value={variantForm.year_to} onChange={(e) => setVariantForm({ ...variantForm, year_to: e.target.value })} /><Input label="Fuel Type" value={variantForm.fuel_type} onChange={(e) => setVariantForm({ ...variantForm, fuel_type: e.target.value })} /><Input label="Engine Code" value={variantForm.engine_code} onChange={(e) => setVariantForm({ ...variantForm, engine_code: e.target.value })} /></div>}
        {tab === 'compatibilities' && <div className="grid sm:grid-cols-2 gap-3"><Select label="Part" required placeholder="Select part" value={compatForm.part_id} onChange={(e) => setCompatForm({ ...compatForm, part_id: e.target.value })} options={parts.map((p) => ({ value: String(p.id), label: `${p.brand} ${p.part_number} — ${p.name}` }))} /><Select label="Vehicle Brand" required placeholder="Select brand" value={compatForm.vehicle_brand_id} onChange={(e) => setCompatForm({ ...compatForm, vehicle_brand_id: e.target.value })} options={brands.map((b) => ({ value: String(b.id), label: b.name }))} /><Select label="Model (Optional)" placeholder="Any model" value={compatForm.vehicle_model_id} onChange={(e) => setCompatForm({ ...compatForm, vehicle_model_id: e.target.value })} options={models.map((m) => ({ value: String(m.id), label: `${m.brand?.name ?? ''} ${m.name}` }))} /><Input label="Engine Compatibility" value={compatForm.engine_compatibility} onChange={(e) => setCompatForm({ ...compatForm, engine_compatibility: e.target.value })} /><Input label="Chassis Compatibility" value={compatForm.chassis_compatibility} onChange={(e) => setCompatForm({ ...compatForm, chassis_compatibility: e.target.value })} /><Input label="Year From" type="number" value={compatForm.year_from} onChange={(e) => setCompatForm({ ...compatForm, year_from: e.target.value })} /></div>}
      </Modal>
    </AppLayout>
  );
}
