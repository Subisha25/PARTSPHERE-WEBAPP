import { useEffect, useState } from 'react';
import { CalendarCheck, Plus, RefreshCw, ShieldCheck, Store } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDate } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, Select, StatusBadge, Textarea, useToast, type Column } from '../components/ui';

interface VendorRow {
  id: number;
  vendor_code: string;
  full_name: string;
  shop_name: string;
  mobile: string;
  email: string | null;
  city: string;
  state: string;
  gstin: string | null;
  status: string;
  physical_visit_date: string | null;
  documents_count: number;
  visits_count: number;
  stock_count: number;
}

export function AdminVendorsPage({ defaultStatus = '', title = 'Vendor Management' }: { defaultStatus?: string; title?: string }) {
  const { showToast } = useToast();
  const [rows, setRows] = useState<VendorRow[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(defaultStatus);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '', shop_name: '', mobile: '', email: '', address: '', city: '', district: '', state: '', pincode: '', gstin: '', business_details: '',
  });

  const [visitVendor, setVisitVendor] = useState<VendorRow | null>(null);
  const [visitForm, setVisitForm] = useState({
    scheduled_date: new Date().toISOString().slice(0, 10),
    visited_date: new Date().toISOString().slice(0, 10),
    identity_verified: true,
    shop_existence_verified: true,
    parts_inspected: true,
    part_numbers_checked: true,
    outcome: 'APPROVED',
    notes: '',
  });

  const [statusVendor, setStatusVendor] = useState<VendorRow | null>(null);
  const [newStatus, setNewStatus] = useState('VERIFIED');
  const [statusNotes, setStatusNotes] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<VendorRow[]>>('/admin/vendors', {
        params: { search: search.trim() || undefined, status: status || undefined, per_page: 50 },
      });
      setRows(res.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load vendors.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setStatus(defaultStatus);
  }, [defaultStatus]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 150);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  const handleCreate = async () => {
    setSaving(true);
    setError(null);
    try {
      await api.post('/admin/vendors', form);
      showToast('success', 'Vendor Created', 'No login account was created for this vendor.');
      setCreateOpen(false);
      setForm({ full_name: '', shop_name: '', mobile: '', email: '', address: '', city: '', district: '', state: '', pincode: '', gstin: '', business_details: '' });
      await load();
    } catch (err) {
      setError(extractApiError(err, 'Failed to create vendor.'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogVisit = async () => {
    if (!visitVendor) return;
    setSaving(true);
    try {
      await api.post(`/admin/vendors/${visitVendor.id}/visits`, visitForm);
      showToast('success', 'Visit Recorded', `Outcome: ${visitForm.outcome}`);
      setVisitVendor(null);
      await load();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save visit.'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!statusVendor) return;
    setSaving(true);
    try {
      await api.post(`/admin/vendors/${statusVendor.id}/status`, { status: newStatus, notes: statusNotes || undefined });
      showToast('success', 'Vendor Status Updated', `${statusVendor.shop_name} -> ${newStatus}`);
      setStatusVendor(null);
      setStatusNotes('');
      await load();
    } catch (err) {
      setError(extractApiError(err, 'Status update failed.'));
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<VendorRow>[] = [
    {
      key: 'shop',
      header: 'Vendor Shop',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#102A35] text-sm">{r.shop_name}</p>
          <p className="text-xs text-[#5A6B7C]">{r.full_name} • <span className="font-mono">{r.vendor_code}</span></p>
        </div>
      ),
    },
    { key: 'contact', header: 'Contact', render: (r) => <div className="text-xs"><p className="font-mono">{r.mobile}</p><p className="text-[#8292A1]">{r.city}, {r.state}</p></div> },
    { key: 'visit', header: 'Physical Visit', render: (r) => <div className="text-xs"><p className="font-mono">{formatDate(r.physical_visit_date)}</p><Badge variant="neutral">{r.visits_count} visit(s)</Badge></div> },
    { key: 'stock', header: 'Vendor Stock SKUs', render: (r) => <Badge variant="champagne">{r.stock_count} SKU(s)</Badge> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <Button variant="outline" size="sm" onClick={() => setVisitVendor(r)} leftIcon={<CalendarCheck className="h-3.5 w-3.5" />}>Visit</Button>
          <Button variant="secondary" size="sm" onClick={() => { setStatusVendor(r); setNewStatus(r.status === 'VERIFIED' ? 'INACTIVE' : 'VERIFIED'); }} leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}>Status</Button>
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
            <p className="text-xs text-[#5A6B7C] mt-0.5">External spare parts suppliers managed exclusively by Super Admin. Vendors have no login access.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
            <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-3.5 w-3.5" />}>Add Vendor</Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          columns={columns}
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search shop, name, code, city, GSTIN..."
          filters={
            <div className="w-44">
              <Select value={status} onChange={(e) => setStatus(e.target.value)} placeholder="All Statuses" options={[
                { value: 'IDENTIFIED', label: 'Identified' },
                { value: 'VISIT_SCHEDULED', label: 'Visit Scheduled' },
                { value: 'UNDER_REVIEW', label: 'Under Review' },
                { value: 'VERIFIED', label: 'Verified' },
                { value: 'REJECTED', label: 'Rejected' },
                { value: 'INACTIVE', label: 'Inactive' },
              ]} />
            </div>
          }
          emptyTitle="No vendors yet"
          emptyDescription="Add external spare parts suppliers and record physical shop verification visits."
        />
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Vendor Profile" description="No login credentials are generated for vendors." size="lg"
        footer={<><Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleCreate}>Save Vendor</Button></>}>
        <div className="grid sm:grid-cols-2 gap-3.5">
          <Input label="Contact Full Name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <Input label="Shop Name" required value={form.shop_name} onChange={(e) => setForm({ ...form, shop_name: e.target.value })} />
          <Input label="Mobile" required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <Input label="Email (Optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Input label="District" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          <Input label="State" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          <Input label="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          <Input label="GSTIN (Optional)" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
          <div className="sm:col-span-2"><Textarea label="Shop Address" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="sm:col-span-2"><Textarea label="Business Details" value={form.business_details} onChange={(e) => setForm({ ...form, business_details: e.target.value })} /></div>
        </div>
      </Modal>

      <Modal open={Boolean(visitVendor)} onClose={() => setVisitVendor(null)} title={`Physical Verification Visit: ${visitVendor?.shop_name ?? ''}`} size="md"
        footer={<><Button variant="outline" onClick={() => setVisitVendor(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleLogVisit}>Save Visit</Button></>}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input type="date" label="Scheduled Date" value={visitForm.scheduled_date} onChange={(e) => setVisitForm({ ...visitForm, scheduled_date: e.target.value })} />
            <Input type="date" label="Visited Date" value={visitForm.visited_date} onChange={(e) => setVisitForm({ ...visitForm, visited_date: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { k: 'identity_verified', label: 'Identity Verified' },
              { k: 'shop_existence_verified', label: 'Shop Existence Verified' },
              { k: 'parts_inspected', label: 'Spare Parts Inspected' },
              { k: 'part_numbers_checked', label: 'Part Numbers Checked' },
            ].map((chk) => (
              <label key={chk.k} className="flex items-center gap-2 rounded-lg border border-[#E2EAE6] p-2.5 cursor-pointer">
                <input type="checkbox" checked={Boolean(visitForm[chk.k as keyof typeof visitForm])} onChange={(e) => setVisitForm({ ...visitForm, [chk.k]: e.target.checked })} />
                <span>{chk.label}</span>
              </label>
            ))}
          </div>
          <Select label="Visit Outcome" value={visitForm.outcome} onChange={(e) => setVisitForm({ ...visitForm, outcome: e.target.value })} options={[
            { value: 'SCHEDULED', label: 'Scheduled' },
            { value: 'COMPLETED', label: 'Completed (Under Review)' },
            { value: 'APPROVED', label: 'Approved (Mark VERIFIED)' },
            { value: 'REJECTED', label: 'Rejected' },
            { value: 'FOLLOW_UP', label: 'Follow-Up Required' },
          ]} />
          <Textarea label="Inspection Remarks" value={visitForm.notes} onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })} />
        </div>
      </Modal>

      <Modal open={Boolean(statusVendor)} onClose={() => setStatusVendor(null)} title={`Update Status: ${statusVendor?.shop_name ?? ''}`} size="sm"
        footer={<><Button variant="outline" onClick={() => setStatusVendor(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleStatusUpdate}>Update Status</Button></>}>
        <div className="space-y-3">
          <Select label="New Status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)} options={[
            { value: 'IDENTIFIED', label: 'Identified' },
            { value: 'VISIT_SCHEDULED', label: 'Visit Scheduled' },
            { value: 'UNDER_REVIEW', label: 'Under Review' },
            { value: 'VERIFIED', label: 'Verified (Can Supply)' },
            { value: 'REJECTED', label: 'Rejected' },
            { value: 'INACTIVE', label: 'Inactive' },
          ]} />
          <Textarea label="Remarks / Reason" required={newStatus === 'REJECTED' || newStatus === 'INACTIVE'} value={statusNotes} onChange={(e) => setStatusNotes(e.target.value)} />
        </div>
      </Modal>
    </AppLayout>
  );
}
