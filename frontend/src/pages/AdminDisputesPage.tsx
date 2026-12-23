import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDateTime } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Modal, Select, StatusBadge, Textarea, useToast } from '../components/ui';

interface DisputeRow { id: number; dispute_number: string; reason_type: string; description: string; status: string; admin_resolution_notes: string | null; created_at: string; order?: { order_number: string }; technician_profile?: { workshop_name: string } }

export function AdminDisputesPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<DisputeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<DisputeRow | null>(null);
  const [status, setStatus] = useState('RESOLVED_REPLACEMENT');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<DisputeRow[]>>('/admin/disputes');
      setRows(res.data.data);
    } catch (err) { setError(extractApiError(err)); } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  const handleResolve = async () => {
    if (!active) return;
    setSaving(true);
    try {
      await api.post(`/admin/disputes/${active.id}/resolve`, { status, admin_resolution_notes: notes });
      showToast('success', 'Dispute Updated', `${active.dispute_number} -> ${status}`);
      setActive(null); setNotes('');
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-[#B42318]" />Dispute Management</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Discrepancy claims for wrong, damaged, or missing items. Statutory customer rights preserved.</p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} loading={loading} emptyTitle="No discrepancy claims open" columns={[
          { key: 'num', header: 'Claim', render: (r) => <div><p className="font-mono text-xs font-semibold">{r.dispute_number}</p><p className="text-xs text-[#5A6B7C]">{r.order?.order_number} • {r.technician_profile?.workshop_name}</p></div> },
          { key: 'reason', header: 'Reason', render: (r) => <Badge variant="champagne">{r.reason_type}</Badge> },
          { key: 'desc', header: 'Description', render: (r) => <span className="text-xs max-w-xs block truncate">{r.description}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'dt', header: 'Opened', render: (r) => <span className="font-mono text-xs">{formatDateTime(r.created_at)}</span> },
          { key: 'act', header: '', className: 'text-right', render: (r) => <Button variant="secondary" size="sm" onClick={() => { setActive(r); setNotes(r.admin_resolution_notes || ''); }}>Resolve</Button> },
        ]} />
      </div>

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={`Resolve Claim: ${active?.dispute_number ?? ''}`} size="md" footer={<><Button variant="outline" onClick={() => setActive(null)}>Cancel</Button><Button variant="secondary" isLoading={saving} disabled={notes.trim().length < 5} onClick={handleResolve}>Save Resolution</Button></>}>
        <div className="space-y-3">
          <p className="text-xs text-[#5A6B7C]">{active?.description}</p>
          <Select label="Resolution Status" value={status} onChange={(e) => setStatus(e.target.value)} options={[
            { value: 'UNDER_REVIEW', label: 'Under Review' },
            { value: 'EVIDENCE_REQUESTED', label: 'Evidence Requested' },
            { value: 'RESOLVED_REPLACEMENT', label: 'Resolved — Replacement' },
            { value: 'RESOLVED_REFUND', label: 'Resolved — Refund' },
            { value: 'REJECTED', label: 'Rejected' },
            { value: 'CLOSED', label: 'Closed' },
          ]} />
          <Textarea label="Resolution Notes (Mandatory)" required value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </Modal>
    </AppLayout>
  );
}
