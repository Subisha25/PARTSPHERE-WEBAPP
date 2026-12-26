import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { focusFirstInvalid } from '../lib/validation';
import {
  Boxes,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  ImagePlus,
  PackagePlus,
  Power,
  RefreshCw,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatStatusLabel } from '../lib/utils';
import type { ApiResponse, PaginationMeta } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  Input,
  Modal,
  Select,
  Textarea,
  useToast,
  type Column,
} from '../components/ui';
import { SearchableSelect } from '../components/ui/SearchableSelect';

interface CategoryNode {
  id: number;
  name: string;
  subcategories: Array<{ id: number; parent_id: number; name: string }>;
}

interface SpherePartImage {
  id: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  external_url?: string | null;
  is_primary: boolean;
}

interface SpherePartRow {
  id: number;
  name: string;
  category_name: string;
  subcategory_id: number | null;
  subcategory_name: string | null;
  part_source: 'OUR_STOCK' | 'SUPPLIER_STOCK';
  brand: string | null;
  part_number: string | null;
  compatible_equipment: string | null;
  model_type: string | null;
  description: string;
  condition_type: string;
  unit: string;
  selling_price: number;
  purchase_price: number | null;
  gst_rate: number | null;
  vendor_id: number | null;
  supplier: { id: number; supplier_code: string; shop_name: string; status: string } | null;
  stock_status: string;
  warranty_details: string | null;
  storage_location: string | null;
  stock_quantity: number;
  available_stock: number;
  quantity_on_hand: number;
  quantity_reserved: number;
  quantity_damaged: number;
  images: SpherePartImage[];
  has_legacy_photo: boolean;
  is_active: boolean;
}

interface SupplierOption {
  id: number;
  vendor_code: string;
  shop_name: string;
  status: string;
}

interface ImportPreviewRow {
  row_number: number;
  part_name: string;
  category: string;
  subcategory: string;
  part_source: string;
  supplier_id: string;
  part_number: string;
  brand: string;
  compatible_equipment: string;
  description: string;
  condition: string;
  quantity: string;
  unit: string;
  selling_price: string;
  purchase_price: string;
  gst_percent: string;
  image_urls: string;
  is_valid: boolean;
  errors: string[];
}

const CONDITION_OPTIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'OEM_NEW', label: 'OEM New' },
  { value: 'AFTERMARKET_NEW', label: 'Aftermarket New' },
  { value: 'REFURBISHED', label: 'Refurbished' },
  { value: 'USED_TESTED', label: 'Used (Tested)' },
];

const EMPTY_FORM = {
  name: '',
  category_name: '',
  subcategory_name: '',
  part_source: 'OUR_STOCK' as 'OUR_STOCK' | 'SUPPLIER_STOCK',
  vendor_id: '',
  brand: '',
  part_number: '',
  compatible_equipment: '',
  model_type: '',
  description: '',
  condition_type: 'NEW',
  available_quantity: '0',
  unit: 'Nos',
  selling_price: '',
  purchase_price: '',
  gst_rate: '',
  stock_quantity: '0',
  warranty_details: '',
  storage_location: '',
};

function PartThumb({ part, image, className = 'h-10 w-10 rounded-lg object-cover border border-[#E2EAE6]' }: { part: SpherePartRow; image?: SpherePartImage; className?: string }) {
  const img = image ?? part.images[0];
  const [src, setSrc] = useState<string | null>(img?.external_url ?? null);

  useEffect(() => {
    if (img?.external_url) {
      setSrc(img.external_url);
      return undefined;
    }
    let active = true;
    let obj: string | null = null;
    const ep = img?.id ? `/admin/sphere-parts/${part.id}/images/${img.id}` : part.has_legacy_photo ? `/admin/parts/${part.id}/photo` : null;
    if (!ep) return undefined;
    api.get<Blob>(ep, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        obj = URL.createObjectURL(res.data);
        setSrc(obj);
      })
      .catch(() => { if (active) setSrc(null); });
    return () => { active = false; if (obj) URL.revokeObjectURL(obj); };
  }, [part.id, part.has_legacy_photo, img?.id, img?.external_url]);

  if (!src) return <div className={`${className} bg-[#F4F7F5] flex items-center justify-center text-[#8292A1] shrink-0`}><Wrench className="h-4 w-4" /></div>;
  return <img src={src} alt={part.name} className={`${className} shrink-0`} />;
}

export function SpherePartsPage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialTab = (['ALL', 'OUR_STOCK', 'SUPPLIER_STOCK', 'OUT_OF_STOCK'] as const).includes(
    (searchParams.get('tab') ?? 'ALL') as 'ALL' | 'OUR_STOCK' | 'SUPPLIER_STOCK' | 'OUT_OF_STOCK',
  )
    ? ((searchParams.get('tab') ?? 'ALL') as 'ALL' | 'OUR_STOCK' | 'SUPPLIER_STOCK' | 'OUT_OF_STOCK')
    : 'ALL';

  const [rows, setRows] = useState<SpherePartRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [categoryTree, setCategoryTree] = useState<CategoryNode[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);

  const [stockTab, setStockTab] = useState<'ALL' | 'OUR_STOCK' | 'SUPPLIER_STOCK' | 'OUT_OF_STOCK'>(initialTab);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add / Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SpherePartRow | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [pendingImages, setPendingImages] = useState<Array<{ id: string; file: File; preview: string }>>([]);
  const [saving, setSaving] = useState(false);

  // View details modal
  const [viewPart, setViewPart] = useState<SpherePartRow | null>(null);

  // Stock update modal
  const [stockPart, setStockPart] = useState<SpherePartRow | null>(null);
  const [stockForm, setStockForm] = useState({ mode: 'ADD' as 'ADD' | 'REDUCE' | 'DAMAGED', quantity: '1', unit_cost: '0', reason: '' });
  const [savingStock, setSavingStock] = useState(false);

  // Activate / Disable confirmation modal
  const [toggleTarget, setToggleTarget] = useState<SpherePartRow | null>(null);
  const [toggling, setToggling] = useState(false);

  // Excel bulk import modal
  const [importOpen, setImportOpen] = useState(false);
  const [importPreview, setImportPreview] = useState<{ total_rows: number; valid_count: number; error_count: number; rows: ImportPreviewRow[] } | null>(null);
  const [importResult, setImportResult] = useState<{ imported_count: number; failed_count: number; failed_rows: Array<{ row_number: number; part_name: string; errors: string[] }> } | null>(null);
  const [importing, setImporting] = useState(false);

  const loadRefs = async () => {
    try {
      const [cRes, sRes] = await Promise.all([
        api.get<ApiResponse<CategoryNode[]>>('/admin/category-tree'),
        api.get<ApiResponse<SupplierOption[]>>('/admin/vendors', { params: { status: 'VERIFIED', per_page: 100 } }),
      ]);
      setCategoryTree(cRes.data.data);
      setSuppliers(sRes.data.data);
    } catch {
      // Ignore transient ref failure
    }
  };

  const load = async (targetPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number | undefined> = {
        page: targetPage,
        per_page: 15,
        search: search.trim() || undefined,
      };
      if (stockTab === 'OUR_STOCK' || stockTab === 'SUPPLIER_STOCK') params.part_source = stockTab;
      if (stockTab === 'OUT_OF_STOCK') params.stock_status = stockTab;

      const res = await api.get<ApiResponse<SpherePartRow[]> & { meta: PaginationMeta }>('/admin/sphere-parts', { params });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load parts.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadRefs(); }, []);
  useEffect(() => {
    const t = window.setTimeout(() => void load(page), 150);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, stockTab, page]);

  const selectedCategoryNode = categoryTree.find((c) => c.name.toLowerCase() === form.category_name.trim().toLowerCase());
  const subcategoryOptions = (selectedCategoryNode?.subcategories ?? []).map((s) => ({ value: s.name, label: s.name }));

  const handleCreateCategory = async (name: string) => {
    try {
      await api.post('/admin/categories-main', { name });
      await loadRefs();
      setForm((prev) => ({ ...prev, category_name: name, subcategory_name: '' }));
      showToast('success', 'Category Added', name);
    } catch (err) {
      setError(extractApiError(err, 'Could not add category.'));
    }
  };

  const handleCreateSubcategory = async (name: string) => {
    if (!selectedCategoryNode) {
      setForm((prev) => ({ ...prev, subcategory_name: name }));
      return;
    }
    try {
      await api.post('/admin/subcategories', { parent_id: selectedCategoryNode.id, name });
      await loadRefs();
      setForm((prev) => ({ ...prev, subcategory_name: name }));
      showToast('success', 'Subcategory Added', name);
    } catch (err) {
      setError(extractApiError(err, 'Could not add subcategory.'));
    }
  };

  const clearPendingImages = () => {
    setPendingImages((prev) => { prev.forEach((p) => URL.revokeObjectURL(p.preview)); return []; });
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    clearPendingImages();
    setFormOpen(true);
  };

  const openEdit = (p: SpherePartRow) => {
    setEditing(p);
    setForm({
      name: p.name,
      category_name: p.category_name,
      subcategory_name: p.subcategory_name ?? '',
      part_source: p.part_source || 'OUR_STOCK',
      vendor_id: p.vendor_id ? String(p.vendor_id) : '',
      brand: p.brand ?? '',
      part_number: p.part_number ?? '',
      compatible_equipment: p.compatible_equipment ?? '',
      model_type: p.model_type ?? '',
      description: p.description,
      condition_type: p.condition_type || 'NEW',
      available_quantity: String(p.available_stock),
      unit: p.unit || 'Nos',
      selling_price: String(p.selling_price),
      purchase_price: p.purchase_price !== null ? String(p.purchase_price) : '',
      gst_rate: p.gst_rate !== null ? String(p.gst_rate) : '',
      stock_quantity: String(p.stock_quantity ?? p.quantity_on_hand ?? p.available_stock ?? 0),
      warranty_details: p.warranty_details ?? '',
      storage_location: p.storage_location ?? '',
    });
    setFormErrors({});
    clearPendingImages();
    setFormOpen(true);
  };

  const handleSave = async () => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Part name is required.';
    if (!form.category_name.trim()) errs.category_name = 'Category is required.';
    if (!form.subcategory_name.trim()) errs.subcategory_name = 'Subcategory is required.';
    if (form.part_source === 'SUPPLIER_STOCK' && !form.vendor_id) errs.vendor_id = 'Select a verified supplier.';
    if (form.selling_price === '' || Number.isNaN(Number(form.selling_price)) || Number(form.selling_price) < 0) {
      errs.selling_price = 'Enter a valid non-negative selling price.';
    }
    const qtyNum = Number(form.stock_quantity);
    if (form.stock_quantity === '' || !Number.isInteger(qtyNum) || qtyNum < 0) {
      errs.stock_quantity = 'Enter a non-negative whole number for Stock Quantity.';
    }
    if (!editing) {
      if (pendingImages.length < 1) errs.images = 'Upload at least one part image.';
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      showToast('error', 'Validation Error', focusFirstInvalid(errs) ?? 'Please fix the highlighted fields.');
      return;
    }

    setSaving(true);
    setFormErrors({});
    try {
      const qtyNum = Number(form.stock_quantity);
    if (form.stock_quantity === '' || !Number.isInteger(qtyNum) || qtyNum < 0) {
      errs.stock_quantity = 'Enter a non-negative whole number for Stock Quantity.';
    }
    if (!editing) {
        const fd = new FormData();
        fd.append('name', form.name.trim());
        fd.append('category_name', form.category_name.trim());
        fd.append('subcategory_name', form.subcategory_name.trim());
        fd.append('part_source', form.part_source);
        if (form.part_source === 'SUPPLIER_STOCK' && form.vendor_id) fd.append('vendor_id', form.vendor_id);
        if (form.brand.trim()) fd.append('brand', form.brand.trim());
        if (form.part_number.trim()) fd.append('part_number', form.part_number.trim());
        if (form.compatible_equipment.trim()) fd.append('compatible_equipment', form.compatible_equipment.trim());
        if (form.model_type.trim()) fd.append('model_type', form.model_type.trim());
        if (form.description.trim()) fd.append('description', form.description.trim());
        fd.append('condition_type', form.condition_type);
        fd.append('unit', form.unit.trim() || 'NOS');
        fd.append('selling_price', String(Number(form.selling_price)));
        if (form.purchase_price !== '') fd.append('purchase_price', String(Number(form.purchase_price)));
        if (form.gst_rate !== '') fd.append('gst_rate', String(Number(form.gst_rate)));
        fd.append('stock_quantity', String(Number(form.stock_quantity || 0)));
        if (form.warranty_details.trim()) fd.append('warranty_details', form.warranty_details.trim());
        if (form.storage_location.trim()) fd.append('storage_location', form.storage_location.trim());
        pendingImages.forEach((img) => fd.append('images[]', img.file));

        await api.post('/admin/sphere-parts', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        showToast('success', 'Part Added', form.name.trim());
      } else {
        await api.put(`/admin/sphere-parts/${editing.id}`, {
          name: form.name.trim(),
          category_name: form.category_name.trim(),
          subcategory_name: form.subcategory_name.trim(),
          brand: form.brand.trim() || null,
          part_number: form.part_number.trim() || null,
          compatible_equipment: form.compatible_equipment.trim() || null,
          description: form.description.trim() || null,
          condition_type: form.condition_type,
          unit: form.unit.trim(),
          selling_price: Number(form.selling_price),
          purchase_price: form.purchase_price !== '' ? Number(form.purchase_price) : null,
          gst_rate: form.gst_rate !== '' ? Number(form.gst_rate) : null,
          stock_quantity: Number(form.stock_quantity || 0),
          warranty_details: form.warranty_details.trim() || null,
          storage_location: form.storage_location.trim() || null,
        });
        if (pendingImages.length > 0) {
          const fd = new FormData();
          pendingImages.forEach((img) => fd.append('images[]', img.file));
          await api.post(`/admin/sphere-parts/${editing.id}/images`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        }
        showToast('success', 'Part Updated', form.name.trim());
      }
      clearPendingImages();
      setFormOpen(false);
      await load(editing ? page : 1);
      void loadRefs();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save part.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmToggleActive = async () => {
    if (!toggleTarget || toggling) return;
    setToggling(true);
    try {
      await api.put(`/admin/sphere-parts/${toggleTarget.id}`, { is_active: !toggleTarget.is_active });
      showToast('info', toggleTarget.is_active ? 'Part Disabled' : 'Part Activated', toggleTarget.name);
      setToggleTarget(null);
      await load(page);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setToggling(false);
    }
  };

  const handleStockUpdate = async () => {
    if (!stockPart) return;
    if (stockForm.reason.trim().length < 3) {
      setError('Enter a clear reason for the stock adjustment.');
      return;
    }
    setSavingStock(true);
    setError(null);
    try {
      await api.post(`/admin/sphere-parts/${stockPart.id}/stock`, {
        mode: stockForm.mode,
        quantity: Number(stockForm.quantity),
        unit_cost: Number(stockForm.unit_cost || 0),
        reason: stockForm.reason.trim(),
      });
      showToast('success', 'Stock Updated', `${stockPart.name} recalculated.`);
      setStockPart(null);
      await load(page);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSavingStock(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const res = await api.get<Blob>('/admin/sphere-parts/import/template', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'partsphere-parts-import-template.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err, 'Failed to download template.'));
    }
  };

  const handlePreviewExcel = async (file: File | undefined) => {
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post<ApiResponse<typeof importPreview>>('/admin/sphere-parts/import/preview', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImportPreview(res.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Could not validate Excel file.'));
    } finally {
      setImporting(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!importPreview) return;
    const validRows = importPreview.rows.filter((r) => r.is_valid);
    if (validRows.length === 0) {
      setError('No valid rows available to import. Fix the errors in Excel and re-upload.');
      return;
    }
    setImporting(true);
    setError(null);
    try {
      const res = await api.post<ApiResponse<NonNullable<typeof importResult>>>('/admin/sphere-parts/import/confirm', {
        rows: importPreview.rows,
      });
      setImportResult(res.data.data);
      setImportPreview(null);
      showToast('success', 'Import Complete', `${res.data.data.imported_count} imported, ${res.data.data.failed_count} failed.`);
      await load(1);
      void loadRefs();
    } catch (err) {
      setError(extractApiError(err, 'Bulk import failed.'));
    } finally {
      setImporting(false);
    }
  };

  const columns: Column<SpherePartRow>[] = [
    { key: 'image', header: 'Image', render: (r) => <PartThumb part={r} /> },
    {
      key: 'name',
      header: 'Part Name',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#102A35] text-sm">{r.name}</p>
          <p className="text-[11px] text-[#8292A1]">{r.brand || 'Unbranded'}{r.part_number ? ` • ${r.part_number}` : ''}</p>
        </div>
      ),
    },
    {
      key: 'cat',
      header: 'Category / Subcategory',
      render: (r) => (
        <div className="text-xs">
          <p className="font-medium text-[#102A35]">{r.category_name}</p>
          <p className="text-[#8292A1]">{r.subcategory_name || '—'}</p>
        </div>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (r) => (
        r.part_source === 'SUPPLIER_STOCK' ? (
          <div className="text-xs">
            <Badge variant="champagne">Supplier Stock</Badge>
            <p className="text-[10px] text-[#5A6B7C] mt-0.5 truncate max-w-[140px]">
              {r.supplier?.shop_name} {r.supplier?.supplier_code ? `(${r.supplier.supplier_code})` : ''}
            </p>
          </div>
        ) : (
          <Badge variant="emerald">Our Stock</Badge>
        )
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (r) => (
        <div className="text-xs">
          <p className="font-mono font-semibold text-[#102A35]">{r.available_stock} {r.unit}</p>
          {r.part_source === 'OUR_STOCK' && (r.quantity_reserved > 0 || r.quantity_damaged > 0) && (
            <p className="text-[10px] text-[#5A6B7C] font-mono">
              On-hand: {r.quantity_on_hand} • Res: {r.quantity_reserved}
            </p>
          )}
          <Badge variant={r.stock_status === 'OUT_OF_STOCK' ? 'danger' : 'emerald'}>
            {r.stock_status.replace(/_/g, ' ')}
          </Badge>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      render: (r) => <span className="font-mono text-xs font-semibold text-[#102A35]">{formatCurrency(r.selling_price)}</span>,
    },
    {
      key: 'active',
      header: 'Active',
      render: (r) => <Badge variant={r.is_active ? 'emerald' : 'danger'} dot>{r.is_active ? 'Active' : 'Inactive'}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => setViewPart(r)} leftIcon={<Eye className="h-3.5 w-3.5" />} />
          <Button variant="ghost" size="sm" onClick={() => openEdit(r)} leftIcon={<Edit3 className="h-3.5 w-3.5" />} />
          <Button variant="ghost" size="sm" title="Add / Adjust Stock" onClick={() => { setStockPart(r); setStockForm({ mode: 'ADD', quantity: '1', unit_cost: String(r.purchase_price ?? 0), reason: '' }); }} leftIcon={<Boxes className="h-3.5 w-3.5 text-[#147D72]" />}>Stock</Button>
          <Button
            variant="ghost"
            size="sm"
            title={r.is_active ? 'Disable Part' : 'Activate Part'}
            onClick={() => setToggleTarget(r)}
            leftIcon={<Power className={`h-3.5 w-3.5 ${r.is_active ? 'text-[#B42318]' : 'text-[#147D72]'}`} />}
          />
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><Wrench className="h-5 w-5 text-[#147D72]" />SPHERE PARTS</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Simple universal parts catalogue with Category → Subcategory, Our Stock &amp; Supplier Stock, and Excel Bulk Import.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => { setImportOpen(true); setImportPreview(null); setImportResult(null); }} leftIcon={<FileSpreadsheet className="h-3.5 w-3.5 text-[#147D72]" />}>Bulk Import Excel</Button>
            <Button variant="outline" size="sm" onClick={() => void load(page)} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
            <Button variant="primary" size="sm" onClick={openCreate} leftIcon={<PackagePlus className="h-3.5 w-3.5" />}>Add Part</Button>
          </div>
        </div>

        {/* Stock Status Tabs (includes separate Out of Stock list!) */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#E2EAE6] pb-2">
          {([
            { k: 'ALL', l: 'All Parts' },
            { k: 'OUR_STOCK', l: 'Our Stock' },
            { k: 'SUPPLIER_STOCK', l: 'Supplier Stock' },
            { k: 'OUT_OF_STOCK', l: 'Out of Stock' },
          ] as const).map((tab) => (
            <button
              key={tab.k}
              type="button"
              onClick={() => { setStockTab(tab.k); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                stockTab === tab.k ? (tab.k === 'OUT_OF_STOCK' ? 'bg-[#B42318] text-white' : 'bg-[#147D72] text-white') : 'bg-white border border-[#E2EAE6] text-[#243447] hover:bg-[#F4F7F5]'
              }`}
            >
              {tab.l}
            </button>
          ))}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          columns={columns}
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          searchValue={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search part name, category, subcategory, brand, part number..."
          emptyTitle={stockTab === 'OUT_OF_STOCK' ? 'No out-of-stock parts' : 'No parts found'}
        />

        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-between text-xs text-[#5A6B7C]">
            <span>Showing {meta.from ?? 0}–{meta.to ?? 0} of {meta.total}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Part Modal */}
      <Modal open={formOpen} onClose={() => { clearPendingImages(); setFormOpen(false); }} title={editing ? `Edit Part: ${editing.name}` : 'Add Part'} size="xl"
        footer={<><Button variant="outline" onClick={() => { clearPendingImages(); setFormOpen(false); }}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleSave}>{editing ? 'Save Changes' : 'Save Part'}</Button></>}>
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <Input label="Part Name" required value={form.name} error={formErrors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <SearchableSelect
              label="Category"
              required
              placeholder="Select or add category..."
              value={form.category_name}
              error={formErrors.category_name}
              options={categoryTree.map((c) => ({ value: c.name, label: c.name }))}
              allowCustom
              customActionLabel="Create category"
              onCreateCustom={handleCreateCategory}
              onChange={(val) => setForm({ ...form, category_name: val, subcategory_name: '' })}
            />
            <SearchableSelect
              label="Subcategory"
              required
              placeholder={form.category_name ? 'Select or add subcategory...' : 'Select category first'}
              value={form.subcategory_name}
              error={formErrors.subcategory_name}
              disabled={!form.category_name}
              options={subcategoryOptions}
              allowCustom
              customActionLabel="Create subcategory"
              onCreateCustom={handleCreateSubcategory}
              onChange={(val) => setForm({ ...form, subcategory_name: val })}
            />
          </div>

          {/* Part Source */}
          {!editing && (
            <div className="grid sm:grid-cols-2 gap-3.5 rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/55 p-3.5">
              <div>
                <label className="text-xs font-medium text-[#243447] block mb-1.5">Part Source <span className="text-[#B42318]">*</span></label>
                <div className="flex gap-2">
                  {([
                    { k: 'OUR_STOCK', l: 'Our Stock' },
                    { k: 'SUPPLIER_STOCK', l: 'Supplier Stock' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => setForm({ ...form, part_source: opt.k, vendor_id: opt.k === 'OUR_STOCK' ? '' : form.vendor_id })}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        form.part_source === opt.k ? 'bg-[#147D72] text-white border-[#147D72]' : 'bg-white text-[#243447] border-[#CBD8D2] hover:bg-[#F4F7F5]'
                      }`}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
              </div>

              {form.part_source === 'SUPPLIER_STOCK' && (
                <SearchableSelect
                  label="Supplier (Verified Only)"
                  required
                  placeholder="Search verified supplier..."
                  value={form.vendor_id}
                  error={formErrors.vendor_id}
                  options={suppliers.map((s) => ({ value: String(s.id), label: s.shop_name, sublabel: `ID: ${s.vendor_code}` }))}
                  onChange={(val) => setForm({ ...form, vendor_id: val })}
                />
              )}
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-3.5">
            <Input label="Part Number" placeholder="Optional" value={form.part_number} onChange={(e) => setForm({ ...form, part_number: e.target.value })} />
            <Input label="Brand / Manufacturer" placeholder="Optional" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            <Input label="Compatible Equipment / Model" placeholder="Optional" value={form.compatible_equipment} onChange={(e) => setForm({ ...form, compatible_equipment: e.target.value })} />
          </div>

          <Textarea label="Description (Optional)" rows={2} value={form.description} error={formErrors.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Select label="Condition" required value={form.condition_type} options={CONDITION_OPTIONS} onChange={(e) => setForm({ ...form, condition_type: e.target.value })} />
            <Input label="Selling Price (₹)" type="number" min={0} step="0.01" required value={form.selling_price} error={formErrors.selling_price} onChange={(e) => setForm({ ...form, selling_price: e.target.value })} />
            <Input label="Purchase Price (₹)" type="number" min={0} step="0.01" placeholder="Optional" value={form.purchase_price} onChange={(e) => setForm({ ...form, purchase_price: e.target.value })} />
            <Input label="GST (%)" type="number" min={0} max={28} step="0.01" placeholder="Optional" value={form.gst_rate} onChange={(e) => setForm({ ...form, gst_rate: e.target.value })} />
            <Input
              label="Stock Quantity"
              type="number"
              min={0}
              step={1}
              required
              value={form.stock_quantity}
              error={formErrors.stock_quantity}
              onChange={(e) => setForm({ ...form, stock_quantity: e.target.value.replace(/[^\d]/g, '') })}
            />
          </div>

          {/* Multiple Images */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#243447]">Multiple Part Images {!editing && <span className="text-[#B42318]">*</span>}</label>
              <input ref={fileInputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => {
                if (!e.target.files) return;
                const next = Array.from(e.target.files).filter((f) => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type) && f.size <= 5 * 1024 * 1024)
                  .map((file) => ({ id: `${Date.now()}-${Math.random()}`, file, preview: URL.createObjectURL(file) }));
                setPendingImages((prev) => [...prev, ...next].slice(0, 10));
                setFormErrors((prev) => ({ ...prev, images: '' }));
                e.target.value = '';
              }} />
              <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} leftIcon={<ImagePlus className="h-3.5 w-3.5" />}>Select Images</Button>
            </div>
            {formErrors.images && <p className="text-xs text-[#B42318]">{formErrors.images}</p>}
            {editing && editing.images && editing.images.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-[#5A6B7C]">Existing Images</p>
                <div className="flex flex-wrap gap-2">
                  {editing.images.map((img) => (
                    <div key={img.id} className="rounded-lg border border-[#E2EAE6] p-1 bg-[#F4F7F5]/60">
                      <PartThumb part={editing} image={img} className="h-16 w-16 rounded object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {pendingImages.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {pendingImages.map((img) => (
                  <div key={img.id} className="relative rounded-lg border border-[#CBD8D2] p-1 bg-white">
                    <img src={img.preview} alt={img.file.name} className="h-16 w-16 rounded object-cover" />
                    <button type="button" onClick={() => setPendingImages((p) => p.filter((x) => x.id !== img.id))} className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#B42318] text-white flex items-center justify-center"><X className="h-3 w-3" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Excel Bulk Import Modal */}
      <Modal open={importOpen} onClose={() => setImportOpen(false)} title="Excel Bulk Import — Parts, Categories & Subcategories" size="xl"
        footer={
          importPreview ? (
            <>
              <Button variant="outline" onClick={() => setImportPreview(null)}>Re-upload File</Button>
              <Button variant="secondary" isLoading={importing} disabled={importPreview.valid_count === 0} onClick={handleConfirmImport}>
                Confirm Import ({importPreview.valid_count} valid row(s))
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setImportOpen(false)}>Close</Button>
          )
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-4">
            <div className="text-xs text-[#243447] space-y-1">
              <p className="font-semibold text-[#102A35]">Step 1: Download the official Excel template</p>
              <p className="text-[#5A6B7C]">Fill categories, subcategories, part source (<code>OUR_STOCK</code> or <code>SUPPLIER_STOCK</code>), supplier ID, quantities, prices, and optional image URLs.</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => void downloadTemplate()} leftIcon={<Download className="h-3.5 w-3.5" />}>Download Template (.xlsx)</Button>
          </div>

          {!importPreview && (
            <label className="block rounded-xl border-2 border-dashed border-[#CBD8D2] bg-white p-8 text-center cursor-pointer hover:border-[#147D72] transition-colors">
              <Upload className="h-6 w-6 text-[#147D72] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#102A35]">Step 2: Upload Excel (.xlsx / .xls) or CSV file</p>
              <p className="text-xs text-[#8292A1] mt-1">All rows will be validated and previewed before anything is saved.</p>
              <input type="file" accept=".xlsx,.xls,.csv" className="sr-only" onChange={(e) => { void handlePreviewExcel(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
          )}

          {importResult && (
            <Alert variant={importResult.failed_count > 0 ? 'warning' : 'success'} title="Import Summary">
              <p><strong>{importResult.imported_count}</strong> part(s) imported successfully. <strong>{importResult.failed_count}</strong> failed.</p>
              {importResult.failed_rows.length > 0 && (
                <ul className="mt-2 list-disc list-inside text-xs space-y-0.5">
                  {importResult.failed_rows.map((fr, i) => (
                    <li key={i}>Row {fr.row_number} ({fr.part_name}): {fr.errors.join(' ')}</li>
                  ))}
                </ul>
              )}
            </Alert>
          )}

          {importPreview && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge variant="neutral">Total Rows: {importPreview.total_rows}</Badge>
                <Badge variant="emerald">Valid: {importPreview.valid_count}</Badge>
                <Badge variant="danger">Errors: {importPreview.error_count}</Badge>
              </div>
              <div className="max-h-80 overflow-auto border border-[#E2EAE6] rounded-xl">
                <table className="w-full text-xs">
                  <thead className="bg-[#F4F7F5] text-[#5A6B7C] sticky top-0 border-b border-[#E2EAE6]">
                    <tr>
                      <th className="px-3 py-2 text-left">Row</th>
                      <th className="px-3 py-2 text-left">Part Name</th>
                      <th className="px-3 py-2 text-left">Category / Sub</th>
                      <th className="px-3 py-2 text-left">Source</th>
                      <th className="px-3 py-2 text-right">Qty / Price</th>
                      <th className="px-3 py-2 text-left">Validation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2EAE6]">
                    {importPreview.rows.map((r) => (
                      <tr key={r.row_number} className={r.is_valid ? 'bg-white' : 'bg-[#FEF3F2]/70'}>
                        <td className="px-3 py-2 font-mono">{r.row_number}</td>
                        <td className="px-3 py-2 font-medium text-[#102A35]">{r.part_name || '—'}</td>
                        <td className="px-3 py-2">{r.category} / {r.subcategory}</td>
                        <td className="px-3 py-2">{r.part_source}{r.supplier_id ? ` (${r.supplier_id})` : ''}</td>
                        <td className="px-3 py-2 text-right font-mono">{r.quantity} / ₹{r.selling_price}</td>
                        <td className="px-3 py-2">
                          {r.is_valid ? <Badge variant="emerald">Valid</Badge> : <span className="text-[#B42318]">{r.errors.join(' ')}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Details Modal */}
      <Modal open={Boolean(viewPart)} onClose={() => setViewPart(null)} title={viewPart?.name ?? 'Part Details'} size="lg">
        {viewPart && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap gap-2.5">
              {viewPart.images.map((img) => <PartThumb key={img.id} part={viewPart} image={img} className="h-24 w-24 rounded-lg object-cover border border-[#E2EAE6]" />)}
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {[
                ['Category', viewPart.category_name],
                ['Subcategory', viewPart.subcategory_name || '—'],
                ['Source', viewPart.part_source === 'SUPPLIER_STOCK' ? `Supplier Stock (${viewPart.supplier?.shop_name ?? ''})` : 'Our Stock'],
                ['Condition', formatStatusLabel(viewPart.condition_type)],
                ['Available Stock', `${viewPart.available_stock} ${viewPart.unit} (${viewPart.stock_status.replace(/_/g, ' ')})`],
                ['Selling Price', formatCurrency(viewPart.selling_price)],
                ['Purchase Price', viewPart.purchase_price !== null ? formatCurrency(viewPart.purchase_price) : '—'],
                ['GST %', viewPart.gst_rate !== null ? `${viewPart.gst_rate}%` : '—'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/50 p-2.5">
                  <p className="text-[10px] uppercase text-[#8292A1]">{k}</p>
                  <p className="font-medium text-[#102A35] mt-0.5">{v}</p>
                </div>
              ))}
            </div>
            <p className="text-[#243447] whitespace-pre-line">{viewPart.description}</p>
          </div>
        )}
      </Modal>

      {/* Unified Stock Adjust Modal (works for BOTH Our Stock & Supplier Stock!) */}
      <Modal open={Boolean(stockPart)} onClose={() => setStockPart(null)} title={`Adjust Stock: ${stockPart?.name ?? ''}`}
        description={stockPart?.part_source === 'SUPPLIER_STOCK' ? `Updates Supplier Stock ONLY (${stockPart.supplier?.shop_name ?? ''}).` : 'Updates Our Stock (Warehouse) and recalculates stock status.'}
        size="sm"
        footer={<><Button variant="outline" onClick={() => setStockPart(null)}>Cancel</Button><Button variant="secondary" isLoading={savingStock} onClick={handleStockUpdate}>Apply</Button></>}>
        <div className="space-y-3">
          <Select label="Action" value={stockForm.mode} onChange={(e) => setStockForm({ ...stockForm, mode: e.target.value as 'ADD' | 'REDUCE' | 'DAMAGED' })} options={[
            { value: 'ADD', label: 'Add Stock (+)' },
            { value: 'REDUCE', label: 'Reduce Stock (-)' },
            { value: 'DAMAGED', label: 'Mark Damaged (-)' },
          ]} />
          <Input label="Quantity" type="number" min={1} required value={stockForm.quantity} onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })} />
          {stockForm.mode === 'ADD' && (
            <Input label="Unit Cost (₹)" type="number" min={0} step="0.01" value={stockForm.unit_cost} onChange={(e) => setStockForm({ ...stockForm, unit_cost: e.target.value })} />
          )}
          <Textarea label="Reason" required value={stockForm.reason} onChange={(e) => setStockForm({ ...stockForm, reason: e.target.value })} />
          <div className="text-[11px] text-[#5A6B7C]">
            <Trash2 className="h-3 w-3 inline mr-1" />
            Stock reaching 0 marks this part <strong>Out of Stock</strong> while keeping its <strong>Active</strong> status unchanged unless manually disabled.
          </div>
        </div>
      </Modal>

      {/* Confirm Activate / Disable Part Modal */}
      <Modal
        open={Boolean(toggleTarget)}
        onClose={() => !toggling && setToggleTarget(null)}
        title={toggleTarget?.is_active ? 'Disable Part?' : 'Activate Part?'}
        description="Please confirm this status change before updating the catalogue."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setToggleTarget(null)} disabled={toggling}>Cancel</Button>
            <Button
              variant={toggleTarget?.is_active ? 'danger' : 'secondary'}
              isLoading={toggling}
              onClick={() => void handleConfirmToggleActive()}
            >
              {toggleTarget?.is_active ? 'Confirm Disable' : 'Confirm Activate'}
            </Button>
          </>
        }
      >
        {toggleTarget && (
          <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-3.5 text-xs space-y-2">
            <div className="flex justify-between gap-2">
              <span className="text-[#5A6B7C]">Part Name:</span>
              <span className="font-semibold text-[#102A35] text-right">{toggleTarget.name}</span>
            </div>
            <div className="flex justify-between gap-2 items-center">
              <span className="text-[#5A6B7C]">Current Status:</span>
              <Badge variant={toggleTarget.is_active ? 'emerald' : 'danger'} dot>{toggleTarget.is_active ? 'Active' : 'Inactive'}</Badge>
            </div>
            <div className="flex justify-between gap-2 items-center">
              <span className="text-[#5A6B7C]">New Status:</span>
              <Badge variant={toggleTarget.is_active ? 'danger' : 'emerald'} dot>{toggleTarget.is_active ? 'Inactive' : 'Active'}</Badge>
            </div>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
