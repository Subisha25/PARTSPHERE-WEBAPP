import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Plus, RefreshCw, ShieldCheck, Store, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDate } from '../lib/utils';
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
  StatusBadge,
  Textarea,
  useToast,
  type Column,
} from '../components/ui';

interface SupplierDoc {
  id: number;
  document_type: string;
  original_name: string;
  mime_type: string;
}

interface SupplierRow {
  id: number;
  vendor_code: string;
  full_name: string;
  shop_name: string;
  mobile: string;
  email: string | null;
  city: string;
  state: string;
  business_type?: string | null;
  products_supplied?: string | null;
  application_source?: string | null;
  rejection_reason?: string | null;
  status: string;
  physical_visit_date: string | null;
  documents?: SupplierDoc[];
  visits_count: number;
  stock_count: number;
}

interface SummaryCounts {
  ALL: number;
  PENDING: number;
  IDENTIFIED: number;
  VISIT_SCHEDULED: number;
  UNDER_REVIEW: number;
  VERIFIED: number;
  REJECTED: number;
  INACTIVE: number;
}

const VERIFICATION_TABS = [
  { key: 'PENDING', label: 'Pending Applications' },
  { key: 'VERIFIED', label: 'Verified' },
  { key: 'REJECTED', label: 'Rejected' },
  { key: 'INACTIVE', label: 'Inactive' },
];

export function AdminVendorsPage({
  defaultStatus = '',
  title = 'Supplier Management',
}: {
  defaultStatus?: string;
  title?: string;
}) {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || defaultStatus || (title.includes('Verification') ? 'PENDING' : '');

  const [rows, setRows] = useState<SupplierRow[]>([]);
  const [summary, setSummary] = useState<SummaryCounts>({
    ALL: 0, PENDING: 0, IDENTIFIED: 0, VISIT_SCHEDULED: 0, UNDER_REVIEW: 0, VERIFIED: 0, REJECTED: 0, INACTIVE: 0,
  });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Direct Admin Create Supplier modal
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '', shop_name: '', mobile: '', email: '', address: '', city: '', state: '', pincode: '', products_supplied: '',
  });

  // Review & Verification Modal (for Pending Suppliers)
  const [verifyTarget, setVerifyTarget] = useState<SupplierRow | null>(null);
  const [vAddress, setVAddress] = useState('');
  const [hasShop, setHasShop] = useState(false);
  const [vShopName, setVShopName] = useState('');
  const [vShopDetails, setVShopDetails] = useState('');
  const [vNotes, setVNotes] = useState('');
  const [supplierPhoto, setSupplierPhoto] = useState<File | null>(null);
  const [shopPhoto, setShopPhoto] = useState<File | null>(null);
  const [businessProof, setBusinessProof] = useState<File | null>(null);
  const [vErrors, setVErrors] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<SupplierRow[]> & { summary?: SummaryCounts }>('/admin/vendors', {
        params: { search: search.trim() || undefined, status: status || undefined, per_page: 50 },
      });
      setRows(res.data.data);
      if (res.data.summary) setSummary(res.data.summary);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load suppliers.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 150);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  const handleCreate = async () => {
    if (!form.full_name.trim() || !form.shop_name.trim() || !form.mobile.trim() || !form.address.trim() || !form.city.trim() || !form.state.trim()) {
      showToast('error', 'Validation Error', 'Please fill all required supplier fields (*).');
      return;
    }
    setSaving(true);
    try {
      await api.post('/admin/vendors', form);
      showToast('success', 'Supplier Created & Active', 'Supplier is immediately Verified & Active (no login account).');
      setCreateOpen(false);
      setForm({ full_name: '', shop_name: '', mobile: '', email: '', address: '', city: '', state: '', pincode: '', products_supplied: '' });
      await load();
    } catch (err) {
      showToast('error', 'Failed', extractApiError(err, 'Failed to create supplier.'));
    } finally {
      setSaving(false);
    }
  };

  const openVerifyModal = (row: SupplierRow) => {
    setVerifyTarget(row);
    setVAddress('');
    setHasShop(false);
    setVShopName(row.shop_name !== row.full_name ? row.shop_name : '');
    setVShopDetails('');
    setVNotes('');
    setSupplierPhoto(null);
    setShopPhoto(null);
    setBusinessProof(null);
    setVErrors({});
  };

  const handleVerifyDecision = async (decision: 'VERIFIED' | 'REJECTED') => {
    if (!verifyTarget || saving) return;
    const errs: Record<string, string> = {};
    if (decision === 'VERIFIED' && hasShop && vShopName.trim().length < 2) {
      errs.shop_name = 'Shop Name is required when supplier has a shop.';
    }
    if (decision === 'REJECTED' && vNotes.trim().length < 3) {
      errs.notes = 'Enter a rejection reason.';
    }
    if (Object.keys(errs).length > 0) {
      setVErrors(errs);
      showToast('error', 'Validation Error', focusFirstInvalid(errs) ?? '');
      return;
    }

    setSaving(true);
    setVErrors({});
    try {
      const fd = new FormData();
      fd.append('decision', decision);
      if (vAddress.trim()) fd.append('address', vAddress.trim());
      fd.append('has_shop', hasShop ? '1' : '0');
      if (hasShop && vShopName.trim()) fd.append('shop_name', vShopName.trim());
      if (vShopDetails.trim()) fd.append('shop_details', vShopDetails.trim());
      if (vNotes.trim()) fd.append('notes', vNotes.trim());
      if (supplierPhoto) fd.append('supplier_photo', supplierPhoto);
      if (shopPhoto) fd.append('shop_photo', shopPhoto);
      if (businessProof) fd.append('business_proof', businessProof);

      await api.post(`/admin/vendors/${verifyTarget.id}/verify-details`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('success', decision === 'VERIFIED' ? 'Supplier Approved' : 'Supplier Rejected', verifyTarget.full_name);
      setVerifyTarget(null);
      await load();
    } catch (err) {
      showToast('error', 'Verification Failed', extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<SupplierRow>[] = [
    {
      key: 'shop',
      header: 'Supplier',
      render: (r) => (
        <div>
          <Link to={`/admin/suppliers/${r.id}`} className="font-semibold text-[#102A35] text-sm hover:text-[#147D72] hover:underline inline-flex items-center gap-1.5 cursor-pointer">
            {r.shop_name || r.full_name}
            <ExternalLink className="h-3 w-3 opacity-60" />
            {r.application_source === 'SELF_REGISTRATION' && <Badge variant="champagne">Public App</Badge>}
          </Link>
          <p className="text-xs text-[#5A6B7C]">{r.full_name} • <span className="font-mono">{r.vendor_code}</span></p>
          {r.rejection_reason && r.status === 'REJECTED' && <p className="text-[11px] text-[#B42318]">Reason: {r.rejection_reason}</p>}
        </div>
      ),
    },
    { key: 'contact', header: 'Contact', render: (r) => <div className="text-xs"><p className="font-mono">{r.mobile}</p><p className="text-[#8292A1]">{r.email || '—'}</p></div> },
    { key: 'loc', header: 'Location', render: (r) => <span className="text-xs text-[#5A6B7C]">{r.city !== 'Pending' ? `${r.city}, ${r.state}` : 'Pending review'}</span> },
    { key: 'visit', header: 'Visit Date', render: (r) => <span className="font-mono text-xs">{formatDate(r.physical_visit_date)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <Link to={`/admin/suppliers/${r.id}`}>
            <Button variant="ghost" size="sm">Details</Button>
          </Link>
          {r.status === 'PENDING' && (
            <Button variant="secondary" size="sm" onClick={() => openVerifyModal(r)} leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}>
              Verify
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><Store className="h-5 w-5 text-[#147D72]" />{title}</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Suppliers do not have login accounts. Admin-created suppliers become Active immediately.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
            <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-3.5 w-3.5" />}>Add Supplier</Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[#E2EAE6] pb-2">
          <button type="button" onClick={() => setStatus('')} className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${status === '' ? 'bg-[#102A35] text-white' : 'bg-white border border-[#E2EAE6] text-[#243447] hover:bg-[#F4F7F5]'}`}>
            All ({summary.ALL})
          </button>
          {VERIFICATION_TABS.map((t) => (
            <button key={t.key} type="button" onClick={() => setStatus(t.key)} className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${status === t.key ? 'bg-[#147D72] text-white' : 'bg-white border border-[#E2EAE6] text-[#243447] hover:bg-[#F4F7F5]'}`}>
              {t.label} ({summary[t.key as keyof SummaryCounts] ?? 0})
            </button>
          ))}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable columns={columns} data={rows} rowKey={(r) => r.id} loading={loading} searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search supplier name, email, mobile, ID..." emptyTitle="No suppliers found" />
      </div>

      {/* Direct Admin Create Supplier */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Supplier" description="Newly created suppliers become Verified & Active immediately (no login created)." size="lg"
        footer={<><Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleCreate}>Save &amp; Activate</Button></>}>
        <div className="grid sm:grid-cols-2 gap-3.5">
          <Input label="Supplier Contact Name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <Input label="Shop / Business Name" required value={form.shop_name} onChange={(e) => setForm({ ...form, shop_name: e.target.value })} />
          <Input label="Mobile Number" required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <Input label="Email Address (Optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Input label="State" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          <Input label="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          <div className="sm:col-span-2"><Textarea label="Business Address" required rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="sm:col-span-2"><Textarea label="Products Supplied (Optional)" rows={2} value={form.products_supplied} onChange={(e) => setForm({ ...form, products_supplied: e.target.value })} /></div>
        </div>
      </Modal>

      {/* Simple Additional Verification Form for Pending Suppliers */}
      <Modal open={Boolean(verifyTarget)} onClose={() => setVerifyTarget(null)} title={`Verify Supplier: ${verifyTarget?.full_name ?? ''}`} description={verifyTarget ? `${verifyTarget.email ?? ''} • ${verifyTarget.mobile} • ${verifyTarget.vendor_code}` : ''} size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setVerifyTarget(null)}>Cancel</Button>
            <Button variant="danger" isLoading={saving} onClick={() => void handleVerifyDecision('REJECTED')} leftIcon={<XCircle className="h-4 w-4" />}>Reject</Button>
            <Button variant="secondary" isLoading={saving} onClick={() => void handleVerifyDecision('VERIFIED')} leftIcon={<CheckCircle2 className="h-4 w-4" />}>Approve &amp; Activate</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Textarea label="Business Address (Optional)" rows={2} value={vAddress} onChange={(e) => setVAddress(e.target.value)} />

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#243447] block">Supplier Photo (Optional)</label>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="text-xs" onChange={(e) => setSupplierPhoto(e.target.files?.[0] ?? null)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#243447] block">Any One Business Proof (Optional)</label>
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="text-xs" onChange={(e) => setBusinessProof(e.target.files?.[0] ?? null)} />
            </div>
          </div>

          <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-3.5 space-y-3">
            <p className="text-xs font-semibold text-[#102A35]">Does the supplier have a shop?</p>
            <div className="flex gap-2">
              {[{ v: true, l: 'Yes' }, { v: false, l: 'No' }].map((opt) => (
                <button key={opt.l} type="button" onClick={() => setHasShop(opt.v)} className={`px-4 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${hasShop === opt.v ? 'bg-[#147D72] text-white border-[#147D72]' : 'bg-white border-[#CBD8D2] text-[#243447]'}`}>
                  {opt.l}
                </button>
              ))}
            </div>
            {hasShop && (
              <div className="space-y-3 pt-2">
                <Input name="shop_name" label="Shop Name" required value={vShopName} error={vErrors.shop_name} onChange={(e) => { setVShopName(e.target.value); setVErrors((p) => ({ ...p, shop_name: '' })); }} />
                <Textarea label="Shop Details / Address (Optional)" rows={2} value={vShopDetails} onChange={(e) => setVShopDetails(e.target.value)} />
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#243447] block">Shop Photo (Optional)</label>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="text-xs" onChange={(e) => setShopPhoto(e.target.files?.[0] ?? null)} />
                </div>
              </div>
            )}
          </div>

          <Textarea name="notes" label="Verification Notes / Rejection Reason" rows={2} value={vNotes} error={vErrors.notes} onChange={(e) => { setVNotes(e.target.value); setVErrors((p) => ({ ...p, notes: '' })); }} placeholder="Required when rejecting; optional when approving." />
        </div>
      </Modal>
    </AppLayout>
  );
}
