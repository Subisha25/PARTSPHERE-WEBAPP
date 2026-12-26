import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ImagePlus, Plus, RefreshCw, Store, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDateTime, formatStatusLabel } from '../lib/utils';
import { focusFirstInvalid } from '../lib/validation';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  Input,
  Modal,
  Select,
  StatusBadge,
  Textarea,
  useToast,
} from '../components/ui';
import { SearchableSelect } from '../components/ui/SearchableSelect';

interface CategoryNode {
  id: number;
  name: string;
  subcategories: Array<{ id: number; name: string }>;
}

interface ActivePartOption {
  id: number;
  name: string;
  category_name: string;
  subcategory_name: string | null;
  brand: string | null;
  part_number: string | null;
  compatible_equipment: string | null;
}

interface ReqRow {
  id: number;
  request_number: string;
  equipment_name: string | null;
  category_name: string | null;
  subcategory_name: string | null;
  expected_budget: string | number | null;
  urgency: string;
  status: string;
  created_at: string;
  items: Array<{ id: number; part_name: string; required_quantity: number }>;
}

interface DraftImage {
  id: string;
  file: File;
  preview: string;
}

interface DraftItem {
  category_name: string;
  subcategory_name: string;
  matched_part_id: number | null;
  is_manual_part: boolean;
  part_name: string;
  part_number: string;
  brand: string;
  model_type: string;
  required_quantity: string;
  condition_preference: string;
  description: string;
  expected_budget: string;
  referenceImage: DraftImage | null;
  additionalImages: DraftImage[];
}

interface ProfileSnapshot {
  name: string | null;
  contact_name: string | null;
  mobile: string | null;
  email: string | null;
  workshop_name: string | null;
  workshop_address: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  pincode: string | null;
  gstin: string | null;
  formatted_address: string;
  missing_fields: string[];
  is_complete: boolean;
}

const makeItem = (): DraftItem => ({
  category_name: '',
  subcategory_name: '',
  matched_part_id: null,
  is_manual_part: false,
  part_name: '',
  part_number: '',
  brand: '',
  model_type: '',
  required_quantity: '1',
  condition_preference: 'ANY',
  description: '',
  expected_budget: '',
  referenceImage: null,
  additionalImages: [],
});

export function TechnicianRequestsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<ReqRow[]>([]);
  const [categoryTree, setCategoryTree] = useState<CategoryNode[]>([]);
  const [catalogueParts, setCatalogueParts] = useState<ActivePartOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [profileSnap, setProfileSnap] = useState<ProfileSnapshot | null>(null);

  const [form, setForm] = useState({
    urgency: 'NORMAL',
    remarks: '',
  });
  const [items, setItems] = useState<DraftItem[]>([makeItem()]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [treeR, catR, listR, profR] = await Promise.all([
        api.get<ApiResponse<CategoryNode[]>>('/categories/tree'),
        api.get<ApiResponse<ActivePartOption[]>>('/technician/catalogue/active'),
        api.get<ApiResponse<ReqRow[]>>('/technician/parts-requests'),
        api.get<ApiResponse<ProfileSnapshot>>('/technician/profile-snapshot'),
      ]);
      setCategoryTree(treeR.data.data);
      setCatalogueParts(catR.data.data);
      setRows(listR.data.data);
      setProfileSnap(profR.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Only verified technicians can submit parts requests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetModal = () => {
    items.forEach((it) => {
      if (it.referenceImage) URL.revokeObjectURL(it.referenceImage.preview);
      it.additionalImages.forEach((img) => URL.revokeObjectURL(img.preview));
    });
    setForm({ urgency: 'NORMAL', remarks: '' });
    setItems([makeItem()]);
    setFormErrors({});
  };

  const updateItem = (idx: number, patch: Partial<DraftItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const handleSubmit = async () => {
    if (!profileSnap || !profileSnap.is_complete) {
      setError('Your saved profile is incomplete. Please update My Profile before submitting a parts request.');
      return;
    }

    const errs: Record<string, string> = {};

    items.forEach((it, idx) => {
      if (!it.category_name.trim()) errs[`items.${idx}.category_name`] = 'Category is required.';
      if (!it.subcategory_name.trim()) errs[`items.${idx}.subcategory_name`] = 'Subcategory is required.';
      if (it.part_name.trim().length < 2) errs[`items.${idx}.part_name`] = 'Part name is required.';
      if (!Number.isInteger(Number(it.required_quantity)) || Number(it.required_quantity) < 1) {
        errs[`items.${idx}.required_quantity`] = 'Quantity must be at least 1.';
      }
      if (!it.referenceImage) errs[`items.${idx}.reference_image`] = 'Reference image is mandatory.';
    });

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      showToast('error', 'Validation Error', focusFirstInvalid(errs) ?? 'Please fix the highlighted fields.');
      return;
    }

    setSaving(true);
    setFormErrors({});
    setError(null);
    try {
      const first = items[0];
      const res = await api.post<ApiResponse<ReqRow>>('/technician/parts-requests', {
        equipment_name: first.model_type.trim() || first.part_name.trim(),
        category_name: first.category_name.trim(),
        subcategory_name: first.subcategory_name.trim(),
        brand: first.brand.trim() || null,
        model_type: first.model_type.trim() || null,
        urgency: form.urgency,
        expected_budget: first.expected_budget ? Number(first.expected_budget) : null,
        remarks: form.remarks.trim() || null,
        items: items.map((it) => ({
          equipment_name: it.model_type.trim() || it.part_name.trim(),
          category_name: it.category_name.trim(),
          subcategory_name: it.subcategory_name.trim(),
          matched_part_id: it.matched_part_id,
          is_manual_part: it.is_manual_part || !it.matched_part_id,
          part_name: it.part_name.trim(),
          brand: it.brand.trim() || null,
          part_number: it.part_number.trim() || null,
          model_type: it.model_type.trim() || null,
          required_quantity: Number(it.required_quantity),
          expected_budget: it.expected_budget ? Number(it.expected_budget) : null,
          condition_preference: it.condition_preference || 'ANY',
          description: it.description.trim() || null,
        })),
      });

      const created = res.data.data;
      for (let i = 0; i < items.length; i += 1) {
        const draft = items[i];
        const savedItem = created.items[i];
        if (!savedItem) continue;
        if (draft.referenceImage) {
          const fd = new FormData();
          fd.append('photo_type', 'reference_image');
          fd.append('file', draft.referenceImage.file);
          await api.post(`/technician/parts-requests/${created.id}/items/${savedItem.id}/photo`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
        for (const extra of draft.additionalImages) {
          const fd = new FormData();
          fd.append('photo_type', 'damaged_part');
          fd.append('file', extra.file);
          await api.post(`/technician/parts-requests/${created.id}/items/${savedItem.id}/photo`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
      }

      showToast('success', 'Request Submitted', `Request ${created.request_number} sent to Super Admin.`);
      resetModal();
      setOpen(false);
      await load();
    } catch (err) {
      setError(extractApiError(err, 'Could not submit parts request.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><ClipboardList className="h-5 w-5 text-[#147D72]" />Parts Requests</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Select from Category → Subcategory → Part, or type a new part manually as a requested item.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
            <Button variant="secondary" size="sm" onClick={() => { resetModal(); setOpen(true); }} leftIcon={<Plus className="h-3.5 w-3.5" />}>New Request</Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No parts requests yet"
          columns={[
            { key: 'num', header: 'Request #', render: (r) => <span className="font-mono text-xs font-semibold text-[#102A35]">{r.request_number}</span> },
            { key: 'cat', header: 'Category / Subcategory', render: (r) => <div className="text-xs"><p className="font-medium text-[#102A35]">{r.category_name || '—'}</p><p className="text-[#8292A1]">{r.subcategory_name || r.equipment_name || ''}</p></div> },
            { key: 'items', header: 'Items', render: (r) => <Badge variant="neutral">{r.items.length} part(s)</Badge> },
            { key: 'budget', header: 'Budget', render: (r) => <span className="font-mono text-xs">{r.expected_budget ? formatCurrency(Number(r.expected_budget)) : '—'}</span> },
            { key: 'urg', header: 'Urgency', render: (r) => <Badge variant={r.urgency === 'URGENT' ? 'danger' : 'champagne'}>{formatStatusLabel(r.urgency)}</Badge> },
            { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'dt', header: 'Submitted', render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span> },
          ]}
        />
      </div>

      <Modal open={open} onClose={() => { resetModal(); setOpen(false); }} title="New Parts Request" description="Select existing items or type manually. Manually typed items are reviewed as requested items and not auto-added to the catalogue." size="xl"
        footer={<><Button variant="outline" onClick={() => { resetModal(); setOpen(false); }}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleSubmit}>Submit Request</Button></>}>
        <div className="space-y-4">
          {items.map((it, idx) => {
            const catNode = categoryTree.find((c) => c.name.toLowerCase() === it.category_name.trim().toLowerCase());
            const subOptions = (catNode?.subcategories ?? []).map((s) => ({ value: s.name, label: s.name }));
            const matchingParts = catalogueParts.filter((p) => {
              if (it.category_name && p.category_name.toLowerCase() !== it.category_name.toLowerCase()) return false;
              if (it.subcategory_name && (p.subcategory_name ?? '').toLowerCase() !== it.subcategory_name.toLowerCase()) return false;
              return true;
            });

            return (
              <div key={idx} className="rounded-xl border border-[#CBD8D2] bg-[#F4F7F5]/55 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#102A35]">Part Item #{idx + 1}</span>
                  <Button variant="ghost" size="sm" disabled={items.length === 1} onClick={() => setItems((p) => p.filter((_, i) => i !== idx))} leftIcon={<Trash2 className="h-3.5 w-3.5 text-[#B42318]" />}>Remove</Button>
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5">
                  <SearchableSelect
                    label="Category"
                    required
                    placeholder="Select or type category..."
                    value={it.category_name}
                    error={formErrors[`items.${idx}.category_name`]}
                    options={categoryTree.map((c) => ({ value: c.name, label: c.name }))}
                    allowCustom
                    customActionLabel="Use custom category"
                    onChange={(val) => updateItem(idx, { category_name: val, subcategory_name: '', part_name: '', matched_part_id: null, is_manual_part: true })}
                  />
                  <SearchableSelect
                    label="Subcategory"
                    required
                    placeholder="Select or type subcategory..."
                    value={it.subcategory_name}
                    error={formErrors[`items.${idx}.subcategory_name`]}
                    options={subOptions}
                    allowCustom
                    customActionLabel="Use custom subcategory"
                    onChange={(val) => updateItem(idx, { subcategory_name: val, part_name: '', matched_part_id: null })}
                  />
                  <SearchableSelect
                    label="Part Name"
                    required
                    placeholder="Select or type part name..."
                    value={it.part_name}
                    error={formErrors[`items.${idx}.part_name`]}
                    options={matchingParts.map((p) => ({
                      value: p.name,
                      label: p.name,
                      sublabel: `${(p as { stock_status?: string }).stock_status === 'OUT_OF_STOCK' ? 'OUT OF STOCK (requestable)' : `In Stock: ${(p as { available_stock?: number }).available_stock ?? 0}`}${p.part_number ? ` • ${p.part_number}` : ''}`,
                    }))}
                    allowCustom
                    customActionLabel="Request custom part"
                    onChange={(val) => {
                      const found = matchingParts.find((p) => p.name === val);
                      updateItem(idx, {
                        part_name: val,
                        matched_part_id: found?.id ?? null,
                        is_manual_part: !found,
                        brand: found?.brand ?? it.brand,
                        part_number: found?.part_number ?? it.part_number,
                        model_type: found?.compatible_equipment ?? it.model_type,
                      });
                    }}
                  />
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <Input label="Part Number (Optional)" value={it.part_number} onChange={(e) => updateItem(idx, { part_number: e.target.value })} />
                  <Input label="Brand (Optional)" value={it.brand} onChange={(e) => updateItem(idx, { brand: e.target.value })} />
                  <Input label="Equipment / Model (Optional)" value={it.model_type} onChange={(e) => updateItem(idx, { model_type: e.target.value })} />
                  <Input label="Quantity" type="number" min={1} required value={it.required_quantity} error={formErrors[`items.${idx}.required_quantity`]} onChange={(e) => updateItem(idx, { required_quantity: e.target.value })} />
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  <Select label="Preferred Condition" value={it.condition_preference} onChange={(e) => updateItem(idx, { condition_preference: e.target.value })} options={[
                    { value: 'ANY', label: 'Any Suitable' }, { value: 'NEW', label: 'New' }, { value: 'OEM_NEW', label: 'OEM New' }, { value: 'AFTERMARKET_NEW', label: 'Aftermarket New' }, { value: 'REFURBISHED', label: 'Refurbished' }, { value: 'USED_TESTED', label: 'Used (Tested)' },
                  ]} />
                  <Input label="Expected Budget (₹, Optional)" type="number" min={0} value={it.expected_budget} onChange={(e) => updateItem(idx, { expected_budget: e.target.value })} />
                </div>

                <Textarea label="Problem Description (Optional)" rows={2} value={it.description} error={formErrors[`items.${idx}.description`]} onChange={(e) => updateItem(idx, { description: e.target.value })} />

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#243447]">Reference Image <span className="text-[#B42318]">*</span></label>
                    <div className="flex items-center gap-2.5">
                      {it.referenceImage && <img src={it.referenceImage.preview} alt="Ref" className="h-12 w-12 rounded-lg object-cover border border-[#CBD8D2]" />}
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD8D2] bg-white text-xs cursor-pointer hover:bg-[#F4F7F5]">
                        <ImagePlus className="h-3.5 w-3.5 text-[#147D72]" /> {it.referenceImage ? 'Replace' : 'Upload Reference'}
                        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          updateItem(idx, { referenceImage: { id: `${Date.now()}`, file, preview: URL.createObjectURL(file) } });
                          setFormErrors((p) => ({ ...p, [`items.${idx}.reference_image`]: '' }));
                          e.target.value = '';
                        }} />
                      </label>
                    </div>
                    {formErrors[`items.${idx}.reference_image`] && <p className="text-xs text-[#B42318]">{formErrors[`items.${idx}.reference_image`]}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#243447]">Additional Images (Optional)</label>
                    <div className="flex flex-wrap items-center gap-2">
                      {it.additionalImages.map((img) => (
                        <div key={img.id} className="relative">
                          <img src={img.preview} alt="Extra" className="h-11 w-11 rounded object-cover border border-[#CBD8D2]" />
                          <button type="button" onClick={() => updateItem(idx, { additionalImages: it.additionalImages.filter((x) => x.id !== img.id) })} className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#B42318] text-white flex items-center justify-center"><X className="h-2.5 w-2.5" /></button>
                        </div>
                      ))}
                      <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-dashed border-[#CBD8D2] bg-white text-xs cursor-pointer"><Plus className="h-3 w-3" /> Add
                        <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => {
                          if (!e.target.files) return;
                          const extra = Array.from(e.target.files).map((file) => ({ id: `${Date.now()}-${Math.random()}`, file, preview: URL.createObjectURL(file) }));
                          updateItem(idx, { additionalImages: [...it.additionalImages, ...extra].slice(0, 5) });
                          e.target.value = '';
                        }} />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <Button variant="outline" size="sm" onClick={() => setItems((p) => [...p, makeItem()])} leftIcon={<Plus className="h-3.5 w-3.5" />}>Add Another Part</Button>

          <div className="pt-2 border-t border-[#E2EAE6] space-y-3">
            {profileSnap && !profileSnap.is_complete ? (
              <Alert variant="warning" title="Profile Details Incomplete">
                Missing: <strong>{profileSnap.missing_fields.join(', ')}</strong>.{' '}
                <Link to="/technician/profile" className="underline font-semibold text-[#102A35]">
                  Update My Profile
                </Link>{' '}
                before submitting this request.
              </Alert>
            ) : profileSnap ? (
              <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/65 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#102A35] flex items-center gap-1.5">
                    <Store className="h-3.5 w-3.5 text-[#147D72]" />
                    Auto-filled Contact &amp; Delivery Snapshot
                  </p>
                  <Link to="/technician/profile" className="text-[11px] font-medium text-[#147D72] hover:underline">
                    Edit in My Profile
                  </Link>
                </div>
                <p className="text-[#243447]">
                  <strong>{profileSnap.workshop_name || '—'}</strong> • {profileSnap.name} •{' '}
                  <span className="font-mono">{profileSnap.mobile}</span>
                </p>
                <p className="text-[#5A6B7C]">{profileSnap.formatted_address}</p>
                {profileSnap.gstin && <p className="font-mono text-[11px] text-[#5A6B7C]">GSTIN: {profileSnap.gstin}</p>}
              </div>
            ) : null}

            <div className="grid sm:grid-cols-2 gap-3">
              <Select label="Urgency" value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })} options={[{ value: 'LOW', label: 'Low' }, { value: 'NORMAL', label: 'Normal' }, { value: 'HIGH', label: 'High' }, { value: 'URGENT', label: 'Urgent' }]} />
              <Textarea label="Remarks (Optional)" rows={2} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
            </div>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
