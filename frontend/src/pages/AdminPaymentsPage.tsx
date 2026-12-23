import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, RefreshCw, ShieldX } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatCurrency, formatDate } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Button, DataTable, Input, Modal, StatusBadge, Textarea, useToast } from '../components/ui';

interface PayRow { id: number; payment_method: string; transaction_reference: string; payment_date: string; amount: string; status: string; order?: { order_number: string; grand_total: string }; technician_profile?: { workshop_name: string } }

export function AdminPaymentsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<PayRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState<{ row: PayRow; decision: 'VERIFIED' | 'REJECTED' } | null>(null);
  const [bankRef, setBankRef] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<PayRow[]>>('/admin/payments');
      setRows(res.data.data);
    } catch (err) { setError(extractApiError(err)); } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  const submit = async () => {
    if (!target) return;
    setSaving(true);
    setError(null);
    try {
      await api.post(`/admin/payments/${target.row.id}/verify`, {
        decision: target.decision,
        bank_statement_reference: bankRef || null,
        notes: notes || null,
      });
      showToast('success', `Payment ${target.decision}`, target.decision === 'VERIFIED' ? 'Final Invoice PDF generated.' : 'Technician notified.');
      setTarget(null); setBankRef(''); setNotes('');
      await load();
    } catch (err) { setError(extractApiError(err)); } finally { setSaving(false); }
  };

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><CreditCard className="h-5 w-5 text-[#147D72]" />Offline Payment Verification</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Verify actual bank/UPI statements before marking VERIFIED. Screenshots never auto-confirm payments.</p>
          </div>
          <Button variant="outline" size="sm" onClick={load} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <DataTable data={rows} rowKey={(r) => r.id} loading={loading} emptyTitle="No offline payments submitted" columns={[
          { key: 'ord', header: 'Order / Workshop', render: (r) => <div><p className="font-mono text-xs font-semibold text-[#102A35]">{r.order?.order_number}</p><p className="text-xs text-[#5A6B7C]">{r.technician_profile?.workshop_name}</p></div> },
          { key: 'ref', header: 'Method / Reference', render: (r) => <div className="text-xs"><p className="font-semibold">{r.payment_method}</p><p className="font-mono text-[#5A6B7C]">{r.transaction_reference}</p></div> },
          { key: 'amt', header: 'Amount', render: (r) => <div className="text-xs font-mono"><p className="font-semibold">{formatCurrency(Number(r.amount))}</p><p className="text-[#8292A1]">Order: {formatCurrency(Number(r.order?.grand_total ?? 0))}</p></div> },
          { key: 'dt', header: 'Date', render: (r) => <span className="font-mono text-xs">{formatDate(r.payment_date)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'act', header: '', className: 'text-right', render: (r) => (
            r.status !== 'VERIFIED' ? (
              <div className="flex justify-end gap-1.5">
                <Button variant="secondary" size="sm" onClick={() => setTarget({ row: r, decision: 'VERIFIED' })} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>Verify</Button>
                <Button variant="danger" size="sm" onClick={() => setTarget({ row: r, decision: 'REJECTED' })} leftIcon={<ShieldX className="h-3.5 w-3.5" />}>Reject</Button>
              </div>
            ) : null
          )},
        ]} />
      </div>

      <Modal open={Boolean(target)} onClose={() => setTarget(null)} title={`${target?.decision === 'VERIFIED' ? 'Verify' : 'Reject'} Payment`} size="sm"
        footer={<><Button variant="outline" onClick={() => setTarget(null)}>Cancel</Button><Button variant={target?.decision === 'VERIFIED' ? 'secondary' : 'danger'} isLoading={saving} onClick={submit}>Confirm</Button></>}>
        <div className="space-y-3">
          {target?.decision === 'VERIFIED' && <Input label="Bank / UPI Statement Reference (Mandatory)" required value={bankRef} onChange={(e) => setBankRef(e.target.value)} />}
          <Textarea label={target?.decision === 'REJECTED' ? 'Rejection Reason (Mandatory)' : 'Admin Remarks'} required={target?.decision === 'REJECTED'} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </Modal>
    </AppLayout>
  );
}
