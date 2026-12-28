import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  ImagePlus,
  Mic,
  Plus,
  RefreshCw,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDateTime } from '../lib/utils';
import { focusFirstInvalid } from '../lib/validation';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { TamilVoiceAssistant } from '../components/technician/TamilVoiceAssistant';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  Input,
  Modal,
  StatusBadge,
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
  stock_status?: string;
  available_stock?: number;
}

interface ReqRow {
  id: number;
  request_number: string;
  equipment_name: string | null;
  category_name?: string | null;
  brand?: string | null;
  submission_mode?: string | null;
  status: string;
  created_at: string;
  items: Array<{
    id: number;
    part_name: string;
    brand?: string | null;
    required_quantity: number;
    is_manual_part?: boolean;
  }>;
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
  brand: string;
  required_quantity: string;
  referenceImage: DraftImage | null;
  additionalImages: DraftImage[];
}

interface ProfileSnapshot {
  name: string | null;
  mobile: string | null;
  workshop_name: string | null;
  missing_fields: string[];
  is_complete: boolean;
}

const makeItem = (): DraftItem => ({
  category_name: '',
  subcategory_name: '',
  matched_part_id: null,
  is_manual_part: false,
  part_name: '',
  brand: '',
  required_quantity: '1',
  referenceImage: null,
  additionalImages: [],
});

const makeKey = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `vr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export function TechnicianRequestsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<ReqRow[]>([]);
  const [categoryTree, setCategoryTree] = useState<CategoryNode[]>([]);
  const [catalogueParts, setCatalogueParts] = useState<ActivePartOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Shared voice request modal
  const [voiceOpen, setVoiceOpen] = useState(false);

  // DB-driven Catalogue / Manual form modal
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [profileSnap, setProfileSnap] = useState<ProfileSnapshot | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => makeKey());
  const [createdReqNo, setCreatedReqNo] = useState<string | null>(null);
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
      setCategoryTree(treeR.data.data ?? []);
      setCatalogueParts(catR.data.data ?? []);
      setRows(listR.data.data ?? []);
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

  const resetForm = () => {
    items.forEach((it) => {
      if (it.referenceImage) URL.revokeObjectURL(it.referenceImage.preview);
      it.additionalImages.forEach((img) => URL.revokeObjectURL(img.preview));
    });
    setItems([makeItem()]);
    setFormErrors({});
    setCreatedReqNo(null);
    setIdempotencyKey(makeKey());
  };

  const updateItem = (idx: number, patch: Partial<DraftItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const handleSubmitForm = async () => {
    if (!profileSnap || !profileSnap.is_complete) {
      setError('Your saved profile is incomplete. Please update My Profile before submitting a parts request.');
      return;
    }

    const errs: Record<string, string> = {};
    items.forEach((it, idx) => {
      if (it.part_name.trim().length < 2) errs[`items.${idx}.part_name`] = 'Part Name is required.';
      if (!Number.isInteger(Number(it.required_quantity)) || Number(it.required_quantity) < 1) {
        errs[`items.${idx}.required_quantity`] = 'Quantity must be at least 1.';
      }
      if (!it.referenceImage) errs[`items.${idx}.reference_image`] = 'Reference image is required.';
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
        submission_mode: 'FORM',
        request_language: 'en',
        client_request_key: idempotencyKey,
        category_name: first.category_name.trim() || null,
        subcategory_name: first.subcategory_name.trim() || null,
        equipment_name: [first.brand.trim(), first.part_name.trim()].filter(Boolean).join(' '),
        brand: first.brand.trim() || null,
        urgency: 'NORMAL',
        items: items.map((it) => ({
          category_name: it.category_name.trim() || null,
          subcategory_name: it.subcategory_name.trim() || null,
          matched_part_id: it.matched_part_id,
          is_manual_part: it.is_manual_part || !it.matched_part_id,
          equipment_name: [it.brand.trim(), it.part_name.trim()].filter(Boolean).join(' '),
          brand: it.brand.trim() || null,
          part_name: it.part_name.trim(),
          required_quantity: Math.max(1, Number(it.required_quantity || 1)),
          condition_preference: 'ANY',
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

      setCreatedReqNo(created.request_number);
      showToast('success', 'Request Submitted', `${created.request_number} sent to VRepair.`);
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
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-[#147D72]" />
              Parts Requests
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Select Category → Subcategory → Part Name from the catalogue, enter a custom part manually, or submit a voice request.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setVoiceOpen(true)}
              leftIcon={<Mic className="h-4 w-4" />}
            >
              Record Voice
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                resetForm();
                setFormOpen(true);
              }}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              New Request
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No requests yet"
          columns={[
            {
              key: 'num',
              header: 'Request #',
              render: (r) => <span className="font-mono text-xs font-semibold text-[#102A35]">{r.request_number}</span>,
            },
            {
              key: 'part',
              header: 'Part Name',
              render: (r) => (
                <div className="text-xs">
                  <span className="font-semibold text-[#102A35]">
                    {r.items[0]?.part_name || r.equipment_name || 'Spare Part'}
                  </span>
                  {r.items[0]?.is_manual_part && (
                    <Badge variant="champagne" className="ml-1.5">Custom</Badge>
                  )}
                </div>
              ),
            },
            {
              key: 'cat',
              header: 'Category',
              render: (r) => <span className="text-xs text-[#5A6B7C]">{r.category_name || '—'}</span>,
            },
            {
              key: 'brand',
              header: 'Brand',
              render: (r) => <span className="text-xs text-[#5A6B7C]">{r.items[0]?.brand || r.brand || '—'}</span>,
            },
            {
              key: 'qty',
              header: 'Qty',
              render: (r) => <Badge variant="neutral">{r.items.reduce((s, x) => s + x.required_quantity, 0)}</Badge>,
            },
            {
              key: 'mode',
              header: 'Mode',
              render: (r) => (
                <Badge variant={r.submission_mode === 'VOICE_AI' ? 'emerald' : 'neutral'}>
                  {r.submission_mode === 'VOICE_AI' ? 'Voice' : 'Catalogue / Form'}
                </Badge>
              ),
            },
            { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'dt', header: 'Submitted', render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span> },
          ]}
        />
      </div>

      {/* Shared Voice Request Modal */}
      <TamilVoiceAssistant
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        onSubmitted={() => {
          void load();
        }}
      />

      {/* DB-Driven Catalogue Selection / Custom Part Request Modal */}
      <Modal
        open={formOpen}
        onClose={() => {
          if (!saving) {
            resetForm();
            setFormOpen(false);
          }
        }}
        title="New Parts Request"
        description="Select Category → Subcategory → Part Name, or type a custom part name if not listed."
        size="lg"
      >
        {createdReqNo ? (
          <div className="py-6 text-center space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-[var(--color-accent-soft)] text-[var(--color-secondary)] flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-[#102A35]">Request Submitted</h3>
            <p className="font-mono text-sm font-bold text-[#147D72] bg-[#F4F7F5] inline-block px-4 py-1.5 rounded-full border border-[#CBD8D2]">
              {createdReqNo}
            </p>
            <div>
              <Button variant="primary" onClick={() => { resetForm(); setFormOpen(false); }}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((it, idx) => {
              const catNode = categoryTree.find(
                (c) => c.name.toLowerCase() === it.category_name.trim().toLowerCase(),
              );
              const subOptions = (catNode?.subcategories ?? []).map((s) => ({
                value: s.name,
                label: s.name,
              }));
              const matchingParts = catalogueParts.filter((p) => {
                if (it.category_name && p.category_name.toLowerCase() !== it.category_name.toLowerCase()) {
                  return false;
                }
                if (it.subcategory_name && (p.subcategory_name ?? '').toLowerCase() !== it.subcategory_name.toLowerCase()) {
                  return false;
                }
                return true;
              });

              return (
                <div key={idx} className="rounded-xl border border-[#CBD8D2] bg-[#F4F7F5]/55 p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#102A35]">Part Item #{idx + 1}</span>
                      {it.part_name && (
                        <Badge variant={it.matched_part_id ? 'emerald' : 'champagne'}>
                          {it.matched_part_id ? 'Catalogue Part' : 'Custom Part'}
                        </Badge>
                      )}
                    </div>
                    {items.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                        leftIcon={<Trash2 className="h-3.5 w-3.5 text-[#B42318]" />}
                      >
                        Remove
                      </Button>
                    )}
                  </div>

                  {/* DB-driven cascading searchable selection: Category -> Subcategory -> Part Name */}
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    <SearchableSelect
                      label="Category"
                      placeholder="Select category..."
                      value={it.category_name}
                      options={categoryTree.map((c) => ({ value: c.name, label: c.name }))}
                      onChange={(val) =>
                        updateItem(idx, {
                          category_name: val,
                          subcategory_name: '',
                          part_name: '',
                          matched_part_id: null,
                          is_manual_part: false,
                        })
                      }
                    />
                    <SearchableSelect
                      label="Subcategory"
                      placeholder={it.category_name ? 'Select subcategory...' : 'Select category first'}
                      value={it.subcategory_name}
                      options={subOptions}
                      disabled={!it.category_name}
                      onChange={(val) =>
                        updateItem(idx, {
                          subcategory_name: val,
                          part_name: '',
                          matched_part_id: null,
                          is_manual_part: false,
                        })
                      }
                    />
                    <SearchableSelect
                      label="Part Name"
                      required
                      placeholder="Search or enter custom part..."
                      value={it.part_name}
                      error={formErrors[`items.${idx}.part_name`]}
                      options={matchingParts.map((p) => ({
                        value: p.name,
                        label: p.name,
                        sublabel: [
                          p.brand,
                          p.part_number,
                          p.stock_status === 'OUT_OF_STOCK'
                            ? 'Out of Stock (requestable)'
                            : `Avail: ${p.available_stock ?? 0}`,
                        ]
                          .filter(Boolean)
                          .join(' • '),
                      }))}
                      allowCustom
                      customActionLabel="Use custom part"
                      onChange={(val) => {
                        const found = matchingParts.find((p) => p.name === val);
                        updateItem(idx, {
                          part_name: val,
                          matched_part_id: found?.id ?? null,
                          is_manual_part: !found,
                          category_name: found?.category_name ?? it.category_name,
                          subcategory_name: found?.subcategory_name ?? it.subcategory_name,
                          brand: found?.brand ?? it.brand,
                        });
                        setFormErrors((p) => ({ ...p, [`items.${idx}.part_name`]: '' }));
                      }}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <Input
                      label="Brand"
                      placeholder="e.g., LG, Samsung"
                      value={it.brand}
                      onChange={(e) => updateItem(idx, { brand: e.target.value })}
                    />
                    <Input
                      label="Quantity"
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={it.required_quantity}
                      error={formErrors[`items.${idx}.required_quantity`]}
                      onChange={(e) => updateItem(idx, { required_quantity: e.target.value.replace(/[^0-9]/g, '') })}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#243447]">
                        Reference Image <span className="text-[#B42318]">*</span>
                      </label>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {it.referenceImage && (
                          <img
                            src={it.referenceImage.preview}
                            alt="Reference part"
                            className="h-14 w-14 rounded-lg object-cover border border-[#CBD8D2]"
                          />
                        )}
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD8D2] bg-white text-xs font-medium cursor-pointer hover:bg-[#F4F7F5]">
                          <ImagePlus className="h-4 w-4 text-[#147D72]" />
                          {it.referenceImage ? 'Replace Image' : 'Upload Images'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (it.referenceImage) URL.revokeObjectURL(it.referenceImage.preview);
                              updateItem(idx, {
                                referenceImage: { id: `${Date.now()}`, file, preview: URL.createObjectURL(file) },
                              });
                              setFormErrors((p) => ({ ...p, [`items.${idx}.reference_image`]: '' }));
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                      {formErrors[`items.${idx}.reference_image`] && (
                        <p className="text-xs text-[#B42318]">{formErrors[`items.${idx}.reference_image`]}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#243447]">Additional Images (Optional)</label>
                      <div className="flex flex-wrap items-center gap-2">
                        {it.additionalImages.map((img) => (
                          <div key={img.id} className="relative">
                            <img src={img.preview} alt="Additional part" className="h-12 w-12 rounded object-cover border border-[#CBD8D2]" />
                            <button
                              type="button"
                              onClick={() => {
                                URL.revokeObjectURL(img.preview);
                                updateItem(idx, { additionalImages: it.additionalImages.filter((x) => x.id !== img.id) });
                              }}
                              className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#B42318] text-white flex items-center justify-center cursor-pointer"
                              aria-label="Remove additional image"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        ))}
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-[#CBD8D2] bg-white text-xs font-medium cursor-pointer hover:bg-[#F4F7F5]">
                          <Plus className="h-3.5 w-3.5 text-[#147D72]" /> Add More
                          <input
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => {
                              if (!e.target.files) return;
                              const extra = Array.from(e.target.files).map((file) => ({
                                id: `${Date.now()}-${Math.random()}`,
                                file,
                                preview: URL.createObjectURL(file),
                              }));
                              updateItem(idx, { additionalImages: [...it.additionalImages, ...extra].slice(0, 6) });
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <Button variant="outline" size="sm" onClick={() => setItems((p) => [...p, makeItem()])} leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Add Another Part
            </Button>

            {profileSnap && !profileSnap.is_complete ? (
              <Alert variant="warning" title="Profile Details Incomplete">
                Missing: <strong>{profileSnap.missing_fields.join(', ')}</strong>.{' '}
                <Link to="/technician/profile" className="underline font-semibold text-[#102A35]">
                  Update My Profile
                </Link>
              </Alert>
            ) : profileSnap ? (
              <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/55 px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#243447] flex items-center gap-1.5 min-w-0">
                  <Store className="h-3.5 w-3.5 text-[#147D72] shrink-0" />
                  <span className="truncate">
                    <strong>{profileSnap.workshop_name}</strong> • {profileSnap.mobile}
                  </span>
                </span>
                <Link to="/technician/profile" className="text-[#147D72] hover:underline shrink-0">
                  Edit Profile
                </Link>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E2EAE6]">
              <Button variant="outline" onClick={() => { resetForm(); setFormOpen(false); }}>
                Cancel
              </Button>
              <Button variant="secondary" isLoading={saving} onClick={() => void handleSubmitForm()}>
                Submit Request
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
