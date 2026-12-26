import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, Plus, Power, RefreshCw, Store, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDate } from '../lib/utils';
import { focusFirstInvalid } from '../lib/validation';
import type { ApiResponse } from '../types';
import { INDIAN_STATES_AND_UTS } from '../data/indianStates';
import { AppLayout } from '../components/layout/AppLayout';
import { SearchableSelect } from '../components/ui/SearchableSelect';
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
  address?: string | null;
  city: string;
  state: string;
  pincode?: string | null;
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

const EMPTY_CREATE_FORM = {
  full_name: '',
  email: '',
  mobile: '',
  has_shop: true,
  shop_name: '',
  state: '',
  city: '',
  address: '',
  pincode: '',
  physical_visit_date: '',
};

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
  const [form, setForm] = useState(EMPTY_CREATE_FORM);
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [createSupplierPhoto, setCreateSupplierPhoto] = useState<File | null>(null);
  const [createBusinessProof, setCreateBusinessProof] = useState<File | null>(null);
  const [createShopPhoto, setCreateShopPhoto] = useState<File | null>(null);

  // Approve -> Supplier Verification form modal (read-only Name/Email/Phone + matching business fields)
  const [approveTarget, setApproveTarget] = useState<SupplierRow | null>(null);
  const [vHasShop, setVHasShop] = useState(true);
  const [vShopName, setVShopName] = useState('');
  const [vState, setVState] = useState('');
  const [vCity, setVCity] = useState('');
  const [vAddress, setVAddress] = useState('');
  const [vPincode, setVPincode] = useState('');
  const [vVisitDate, setVVisitDate] = useState('');
  const [vSupplierPhoto, setVSupplierPhoto] = useState<File | null>(null);
  const [vShopPhoto, setVShopPhoto] = useState<File | null>(null);
  const [vBusinessProof, setVBusinessProof] = useState<File | null>(null);
  const [vErrors, setVErrors] = useState<Record<string, string>>({});

  // Separate Reject modal with mandatory reason
  const [rejectTarget, setRejectTarget] = useState<SupplierRow | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);

  // Activate / Deactivate confirmation modal
  const [toggleTarget, setToggleTarget] = useState<SupplierRow | null>(null);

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

  const resetCreateModal = () => {
    setForm(EMPTY_CREATE_FORM);
    setCreateErrors({});
    setCreateSupplierPhoto(null);
    setCreateBusinessProof(null);
    setCreateShopPhoto(null);
  };

  const openApproveModal = (row: SupplierRow) => {
    setApproveTarget(row);
    const initialHasShop = Boolean(row.shop_name && row.shop_name !== row.full_name);
    setVHasShop(initialHasShop);
    setVShopName(initialHasShop ? row.shop_name : '');
    setVState(row.state && row.state !== 'Pending' ? row.state : '');
    setVCity(row.city && row.city !== 'Pending' ? row.city : '');
    setVAddress(row.address && row.address !== 'Pending' ? row.address : '');
    setVPincode(row.pincode ?? '');
    setVVisitDate(row.physical_visit_date ? row.physical_visit_date.slice(0, 10) : '');
    setVSupplierPhoto(null);
    setVShopPhoto(null);
    setVBusinessProof(null);
    setVErrors({});
  };

  const handleCreate = async () => {
    if (saving) return;
    const errs: Record<string, string> = {};
    if (form.full_name.trim().length < 2) errs.full_name = 'Supplier Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (!/^\d{10}$/.test(form.mobile.trim())) errs.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (!createSupplierPhoto) errs.supplier_photo = 'Supplier photo is required.';
    if (!createBusinessProof) errs.business_proof = 'At least one business proof document is required.';
    if (form.has_shop && form.shop_name.trim().length < 2) errs.shop_name = 'Shop Name is required when supplier has a shop.';
    if (!form.state.trim()) errs.state = 'State is required.';
    if (form.city.trim().length < 2) errs.city = 'City is required.';
    if (form.address.trim().length < 5) errs.address = 'Address is required.';
    if (!/^\d{6}$/.test(form.pincode.trim())) errs.pincode = 'Enter a valid 6-digit Indian pincode.';

    if (Object.keys(errs).length > 0) {
      setCreateErrors(errs);
      showToast('error', 'Validation Error', focusFirstInvalid(errs) ?? 'Please fill all required fields.');
      return;
    }

    setSaving(true);
    setCreateErrors({});
    try {
      const fd = new FormData();
      fd.append('full_name', form.full_name.trim());
      fd.append('email', form.email.trim().toLowerCase());
      fd.append('mobile', form.mobile.trim());
      fd.append('has_shop', form.has_shop ? '1' : '0');
      fd.append('shop_name', form.has_shop ? form.shop_name.trim() : form.full_name.trim());
      fd.append('state', form.state.trim());
      fd.append('city', form.city.trim());
      fd.append('address', form.address.trim());
      fd.append('pincode', form.pincode.trim());
      if (form.physical_visit_date) fd.append('physical_visit_date', form.physical_visit_date);
      if (createSupplierPhoto) fd.append('supplier_photo', createSupplierPhoto);
      if (createBusinessProof) fd.append('business_proof', createBusinessProof);
      if (form.has_shop && createShopPhoto) fd.append('shop_photo', createShopPhoto);

      await api.post('/admin/vendors', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('success', 'Supplier Created & Active', 'Supplier is immediately Verified & Active (no login access).');
      setCreateOpen(false);
      resetCreateModal();
      await load();
    } catch (err) {
      showToast('error', 'Failed', extractApiError(err, 'Failed to create supplier.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitApprove = async () => {
    if (!approveTarget || saving) return;
    const existingTypes = (approveTarget.documents ?? []).map((d) => d.document_type);
    const hasExistingPhoto = existingTypes.includes('IDENTITY_PROOF');
    const hasExistingProof = existingTypes.includes('GST_CERTIFICATE');

    const errs: Record<string, string> = {};
    if (!vSupplierPhoto && !hasExistingPhoto) errs.supplier_photo = 'Supplier photo is required.';
    if (!vBusinessProof && !hasExistingProof) errs.business_proof = 'At least one business proof document is required.';
    if (vHasShop && vShopName.trim().length < 2) errs.shop_name = 'Shop Name is required when supplier has a shop.';
    if (!vState.trim()) errs.state = 'State is required.';
    if (vCity.trim().length < 2) errs.city = 'City is required.';
    if (vAddress.trim().length < 5) errs.address = vHasShop ? 'Shop address is required.' : 'Business address is required.';
    if (!/^\d{6}$/.test(vPincode.trim())) errs.pincode = 'Enter a valid 6-digit Indian pincode.';

    if (Object.keys(errs).length > 0) {
      setVErrors(errs);
      showToast('error', 'Validation Error', focusFirstInvalid(errs) ?? 'Please complete all required verification fields.');
      return;
    }

    setSaving(true);
    setVErrors({});
    try {
      const fd = new FormData();
      fd.append('decision', 'VERIFIED');
      fd.append('has_shop', vHasShop ? '1' : '0');
      if (vHasShop) fd.append('shop_name', vShopName.trim());
      fd.append('state', vState.trim());
      fd.append('city', vCity.trim());
      fd.append('address', vAddress.trim());
      fd.append('pincode', vPincode.trim());
      if (vVisitDate) fd.append('physical_visit_date', vVisitDate);
      if (vSupplierPhoto) fd.append('supplier_photo', vSupplierPhoto);
      if (vShopPhoto && vHasShop) fd.append('shop_photo', vShopPhoto);
      if (vBusinessProof) fd.append('business_proof', vBusinessProof);

      await api.post(`/admin/vendors/${approveTarget.id}/verify-details`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('success', 'Supplier Approved', `${approveTarget.full_name} is now Verified & Active.`);
      setApproveTarget(null);
      await load();
    } catch (err) {
      showToast('error', 'Approval Failed', extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget || saving) return;
    if (rejectReason.trim().length < 3) {
      setRejectError('Please enter a clear rejection reason.');
      return;
    }
    setSaving(true);
    setRejectError(null);
    try {
      await api.patch(`/admin/vendors/${rejectTarget.id}/status`, {
        status: 'REJECTED',
        notes: rejectReason.trim(),
      });
      showToast('info', 'Supplier Rejected', rejectTarget.shop_name || rejectTarget.full_name);
      setRejectTarget(null);
      setRejectReason('');
      await load();
    } catch (err) {
      showToast('error', 'Rejection Failed', extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!toggleTarget || saving) return;
    const nextStatus = toggleTarget.status === 'VERIFIED' ? 'INACTIVE' : 'VERIFIED';
    setSaving(true);
    try {
      await api.patch(`/admin/vendors/${toggleTarget.id}/status`, {
        status: nextStatus,
        notes: nextStatus === 'INACTIVE' ? 'Deactivated by Super Admin.' : undefined,
      });
      showToast(
        'info',
        nextStatus === 'VERIFIED' ? 'Supplier Activated' : 'Supplier Deactivated',
        toggleTarget.shop_name || toggleTarget.full_name,
      );
      setToggleTarget(null);
      await load();
    } catch (err) {
      showToast('error', 'Status Update Failed', extractApiError(err));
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
      render: (r) => {
        const isPending = ['PENDING', 'UNDER_REVIEW', 'VISIT_SCHEDULED', 'IDENTIFIED'].includes(r.status);
        return (
          <div className="flex flex-wrap justify-end gap-1.5">
            <Link to={`/admin/suppliers/${r.id}`}>
              <Button variant="outline" size="sm" leftIcon={<Eye className="h-3.5 w-3.5" />}>Review</Button>
            </Link>
            {isPending && (
              <>
                <Button variant="secondary" size="sm" onClick={() => openApproveModal(r)} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                  Approve
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    setRejectTarget(r);
                    setRejectReason('');
                    setRejectError(null);
                  }}
                  leftIcon={<XCircle className="h-3.5 w-3.5" />}
                >
                  Reject
                </Button>
              </>
            )}
            {(r.status === 'VERIFIED' || r.status === 'INACTIVE') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setToggleTarget(r)}
                leftIcon={<Power className={`h-3.5 w-3.5 ${r.status === 'VERIFIED' ? 'text-[#B42318]' : 'text-[#147D72]'}`} />}
              >
                {r.status === 'VERIFIED' ? 'Deactivate' : 'Activate'}
              </Button>
            )}
          </div>
        );
      },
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
            <Button variant="primary" size="sm" onClick={() => { resetCreateModal(); setCreateOpen(true); }} leftIcon={<Plus className="h-3.5 w-3.5" />}>Add Supplier</Button>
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
      <Modal
        open={createOpen}
        onClose={() => !saving && setCreateOpen(false)}
        title="Add Supplier"
        description="Newly created suppliers become Verified & Active immediately (no login created)."
        size="lg"
        footer={<><Button variant="outline" onClick={() => setCreateOpen(false)} disabled={saving}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleCreate}>Save &amp; Activate</Button></>}
      >
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <Input name="full_name" label="Supplier Name" required value={form.full_name} error={createErrors.full_name} onChange={(e) => { setForm({ ...form, full_name: e.target.value }); setCreateErrors((p) => ({ ...p, full_name: '' })); }} />
            <Input name="email" label="Email Address" type="email" required value={form.email} error={createErrors.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setCreateErrors((p) => ({ ...p, email: '' })); }} />
            <Input name="mobile" label="Mobile Number (10 digits)" inputMode="numeric" maxLength={10} required value={form.mobile} error={createErrors.mobile} onChange={(e) => { setForm({ ...form, mobile: e.target.value.replace(/\D+/g, '').slice(0, 10) }); setCreateErrors((p) => ({ ...p, mobile: '' })); }} />
            <Input name="physical_visit_date" label="Visit Date (Optional)" type="date" value={form.physical_visit_date} onChange={(e) => setForm({ ...form, physical_visit_date: e.target.value })} />
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#243447] block">Supplier Photo <span className="text-[#B42318]">*</span></label>
              <input name="supplier_photo" type="file" accept="image/jpeg,image/png,image/webp" className="text-xs w-full" onChange={(e) => { setCreateSupplierPhoto(e.target.files?.[0] ?? null); setCreateErrors((p) => ({ ...p, supplier_photo: '' })); }} />
              {createErrors.supplier_photo && <p className="text-[11px] text-[#B42318]">{createErrors.supplier_photo}</p>}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#243447] block">Any One Business Proof <span className="text-[#B42318]">*</span></label>
              <input name="business_proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="text-xs w-full" onChange={(e) => { setCreateBusinessProof(e.target.files?.[0] ?? null); setCreateErrors((p) => ({ ...p, business_proof: '' })); }} />
              {createErrors.business_proof && <p className="text-[11px] text-[#B42318]">{createErrors.business_proof}</p>}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-3.5 space-y-3">
            <p className="text-xs font-semibold text-[#102A35]">Does the supplier have a shop? <span className="text-[#B42318]">*</span></p>
            <div className="flex gap-2">
              {[{ v: true, l: 'Yes' }, { v: false, l: 'No' }].map((opt) => (
                <button key={opt.l} type="button" onClick={() => setForm({ ...form, has_shop: opt.v })} className={`px-4 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${form.has_shop === opt.v ? 'bg-[#147D72] text-white border-[#147D72]' : 'bg-white border-[#CBD8D2] text-[#243447]'}`}>
                  {opt.l}
                </button>
              ))}
            </div>
            {form.has_shop && (
              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <Input name="shop_name" label="Shop Name" required value={form.shop_name} error={createErrors.shop_name} onChange={(e) => { setForm({ ...form, shop_name: e.target.value }); setCreateErrors((p) => ({ ...p, shop_name: '' })); }} />
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#243447] block">Shop Photo (Optional)</label>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="text-xs w-full" onChange={(e) => setCreateShopPhoto(e.target.files?.[0] ?? null)} />
                </div>
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <SearchableSelect
              name="state"
              label="State"
              required
              placeholder="Search state..."
              value={form.state}
              error={createErrors.state}
              options={INDIAN_STATES_AND_UTS.map((st) => ({ value: st, label: st }))}
              onChange={(val) => { setForm({ ...form, state: val }); setCreateErrors((p) => ({ ...p, state: '' })); }}
            />
            <Input name="city" label="City" required value={form.city} error={createErrors.city} onChange={(e) => { setForm({ ...form, city: e.target.value }); setCreateErrors((p) => ({ ...p, city: '' })); }} />
            <Input name="pincode" label="Pincode (6 digits)" inputMode="numeric" maxLength={6} required value={form.pincode} error={createErrors.pincode} onChange={(e) => { setForm({ ...form, pincode: e.target.value.replace(/\D+/g, '').slice(0, 6) }); setCreateErrors((p) => ({ ...p, pincode: '' })); }} />
          </div>

          <Textarea
            name="address"
            label={form.has_shop ? 'Shop / Business Address' : 'Business Address'}
            required
            rows={2}
            value={form.address}
            error={createErrors.address}
            onChange={(e) => { setForm({ ...form, address: e.target.value }); setCreateErrors((p) => ({ ...p, address: '' })); }}
          />
        </div>
      </Modal>

      {/* Approve -> Supplier Verification Form (Read-only Name/Email/Phone + matching business fields) */}
      <Modal
        open={Boolean(approveTarget)}
        onClose={() => !saving && setApproveTarget(null)}
        title="Verify & Approve Supplier"
        description="Complete business verification details to activate this supplier."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setApproveTarget(null)} disabled={saving}>Cancel</Button>
            <Button variant="secondary" isLoading={saving} onClick={() => void handleSubmitApprove()} leftIcon={<CheckCircle2 className="h-4 w-4" />}>
              Approve &amp; Activate
            </Button>
          </>
        }
      >
        {approveTarget && (
          <div className="space-y-4">
            {/* Read-only registered info */}
            <div className="grid sm:grid-cols-3 gap-3 rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-3 text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-[#8292A1]">Supplier Name</p>
                <p className="font-semibold text-[#102A35] mt-0.5">{approveTarget.full_name}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-[#8292A1]">Email Address</p>
                <p className="font-medium text-[#102A35] mt-0.5 truncate">{approveTarget.email || '—'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-[#8292A1]">Phone Number</p>
                <p className="font-mono font-medium text-[#102A35] mt-0.5">{approveTarget.mobile}</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#243447] block">Supplier Photo <span className="text-[#B42318]">*</span></label>
                <input name="supplier_photo" type="file" accept="image/jpeg,image/png,image/webp" className="text-xs w-full" onChange={(e) => { setVSupplierPhoto(e.target.files?.[0] ?? null); setVErrors((p) => ({ ...p, supplier_photo: '' })); }} />
                {vErrors.supplier_photo && <p className="text-[11px] text-[#B42318]">{vErrors.supplier_photo}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#243447] block">Any One Business Proof <span className="text-[#B42318]">*</span></label>
                <input name="business_proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="text-xs w-full" onChange={(e) => { setVBusinessProof(e.target.files?.[0] ?? null); setVErrors((p) => ({ ...p, business_proof: '' })); }} />
                {vErrors.business_proof && <p className="text-[11px] text-[#B42318]">{vErrors.business_proof}</p>}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-3.5 space-y-3">
              <p className="text-xs font-semibold text-[#102A35]">Does the supplier have a shop? <span className="text-[#B42318]">*</span></p>
              <div className="flex gap-2">
                {[{ v: true, l: 'Yes' }, { v: false, l: 'No' }].map((opt) => (
                  <button key={opt.l} type="button" onClick={() => setVHasShop(opt.v)} className={`px-4 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${vHasShop === opt.v ? 'bg-[#147D72] text-white border-[#147D72]' : 'bg-white border-[#CBD8D2] text-[#243447]'}`}>
                    {opt.l}
                  </button>
                ))}
              </div>
              {vHasShop && (
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  <Input name="shop_name" label="Shop Name" required value={vShopName} error={vErrors.shop_name} onChange={(e) => { setVShopName(e.target.value); setVErrors((p) => ({ ...p, shop_name: '' })); }} />
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#243447] block">Shop Photo (Optional)</label>
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="text-xs w-full" onChange={(e) => setVShopPhoto(e.target.files?.[0] ?? null)} />
                  </div>
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-3 gap-3.5">
              <SearchableSelect
                name="state"
                label="State"
                required
                placeholder="Search state..."
                value={vState}
                error={vErrors.state}
                options={INDIAN_STATES_AND_UTS.map((st) => ({ value: st, label: st }))}
                onChange={(val) => { setVState(val); setVErrors((p) => ({ ...p, state: '' })); }}
              />
              <Input name="city" label="City" required value={vCity} error={vErrors.city} onChange={(e) => { setVCity(e.target.value); setVErrors((p) => ({ ...p, city: '' })); }} />
              <Input name="pincode" label="Pincode (6 digits)" inputMode="numeric" maxLength={6} required value={vPincode} error={vErrors.pincode} onChange={(e) => { setVPincode(e.target.value.replace(/\D+/g, '').slice(0, 6)); setVErrors((p) => ({ ...p, pincode: '' })); }} />
            </div>

            <Textarea
              name="address"
              label={vHasShop ? 'Shop / Business Address' : 'Business Address'}
              required
              rows={2}
              value={vAddress}
              error={vErrors.address}
              onChange={(e) => { setVAddress(e.target.value); setVErrors((p) => ({ ...p, address: '' })); }}
            />

            <Input name="physical_visit_date" label="Visit Date (Optional)" type="date" value={vVisitDate} onChange={(e) => setVVisitDate(e.target.value)} />
          </div>
        )}
      </Modal>

      {/* Separate Reject Modal (Mandatory Reason) */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => !saving && setRejectTarget(null)}
        title="Reject Supplier Application"
        description={rejectTarget ? `${rejectTarget.shop_name || rejectTarget.full_name} (${rejectTarget.vendor_code})` : ''}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectTarget(null)} disabled={saving}>Cancel</Button>
            <Button variant="danger" isLoading={saving} onClick={() => void handleConfirmReject()}>Confirm Reject</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Textarea
            label="Rejection Reason"
            required
            rows={3}
            value={rejectReason}
            error={rejectError ?? undefined}
            onChange={(e) => { setRejectReason(e.target.value); setRejectError(null); }}
            placeholder="Explain why this supplier application is being rejected..."
          />
        </div>
      </Modal>

      {/* Activate / Deactivate Confirmation Modal */}
      <Modal
        open={Boolean(toggleTarget)}
        onClose={() => !saving && setToggleTarget(null)}
        title={toggleTarget?.status === 'VERIFIED' ? 'Deactivate Supplier?' : 'Activate Supplier?'}
        description="Please confirm this status change."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setToggleTarget(null)} disabled={saving}>Cancel</Button>
            <Button variant={toggleTarget?.status === 'VERIFIED' ? 'danger' : 'secondary'} isLoading={saving} onClick={() => void handleConfirmToggleStatus()}>
              {toggleTarget?.status === 'VERIFIED' ? 'Confirm Deactivate' : 'Confirm Activate'}
            </Button>
          </>
        }
      >
        {toggleTarget && (
          <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-3.5 text-xs space-y-2">
            <div className="flex justify-between gap-2"><span className="text-[#5A6B7C]">Supplier:</span><span className="font-semibold text-[#102A35]">{toggleTarget.shop_name || toggleTarget.full_name}</span></div>
            <div className="flex justify-between gap-2 items-center"><span className="text-[#5A6B7C]">Current Status:</span><StatusBadge status={toggleTarget.status} /></div>
            <div className="flex justify-between gap-2 items-center"><span className="text-[#5A6B7C]">New Status:</span><StatusBadge status={toggleTarget.status === 'VERIFIED' ? 'INACTIVE' : 'VERIFIED'} /></div>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
