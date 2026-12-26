import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Eye,
  MessageSquareWarning,
  RefreshCw,
  ShieldX,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDateTime } from '../lib/utils';
import type {
  ApiResponse,
  DocumentChecklistItem,
  DocumentReviewStatus,
  TechnicianDetail,
  VerificationStatus,
} from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { DocumentPreviewModal } from '../components/documents/DocumentPreviewModal';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Modal,
  Select,
  StatusBadge,
  Textarea,
  useToast,
} from '../components/ui';

function InlineTechDocThumb({ profileId, docId, mimeType, label }: { profileId: number; docId: number; mimeType: string; label: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let obj: string | null = null;
    api.get<Blob>(`/admin/technicians/${profileId}/documents/${docId}/file`, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        obj = URL.createObjectURL(res.data);
        setUrl(obj);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      if (obj) URL.revokeObjectURL(obj);
    };
  }, [profileId, docId]);

  if (!url) return null;
  if (mimeType === 'application/pdf') {
    return <iframe src={url} title={label} className="mt-2.5 w-full max-w-sm h-48 rounded-lg border border-[#CBD8D2] bg-white" />;
  }
  return <img src={url} alt={label} className="mt-2.5 h-32 w-auto max-w-[220px] rounded-lg object-cover border border-[#CBD8D2] bg-white" />;
}

export function AdminTechnicianDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [detail, setDetail] = useState<TechnicianDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [previewDoc, setPreviewDoc] = useState<{
    id: number;
    title: string;
    mimeType: string;
    originalName: string;
  } | null>(null);

  const [reviewingItem, setReviewingItem] = useState<DocumentChecklistItem | null>(null);
  const [docStatus, setDocStatus] = useState<DocumentReviewStatus>('APPROVED');
  const [docNotes, setDocNotes] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);

  const [statusModalTarget, setStatusModalTarget] = useState<VerificationStatus | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [retryingEmail, setRetryingEmail] = useState(false);

  const handleRetryCredentials = async () => {
    if (!detail || retryingEmail) return;
    setRetryingEmail(true);
    setError(null);
    try {
      const res = await api.post<ApiResponse<{ email_status: string }>>(`/admin/technicians/${detail.id}/resend-credentials`);
      showToast('success', 'Approval Email Sent', res.data.message);
      await loadDetail();
    } catch (err) {
      const msg = extractApiError(err, 'Failed to resend approval email.');
      setError(msg);
      showToast('error', 'Retry Failed', msg);
    } finally {
      setRetryingEmail(false);
    }
  };

  const loadDetail = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<TechnicianDetail>>(`/admin/technicians/${id}`);
      setDetail(res.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load technician details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleReviewDocument = async () => {
    if (!detail || !reviewingItem?.document) return;
    setSavingDoc(true);
    setError(null);
    try {
      await api.post(
        `/admin/technicians/${detail.id}/documents/${reviewingItem.document.id}/review`,
        {
          review_status: docStatus,
          review_notes: docNotes.trim() || null,
        },
      );
      showToast('success', 'Document Reviewed', `Marked as ${docStatus}.`);
      setReviewingItem(null);
      setDocNotes('');
      await loadDetail();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update document review.'));
    } finally {
      setSavingDoc(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!detail || !statusModalTarget) return;
    setSavingStatus(true);
    setError(null);
    try {
      const payload =
        statusModalTarget === 'VERIFIED'
          ? { status: 'VERIFIED' }
          : {
              status: statusModalTarget,
              reason: statusReason.trim() || null,
              ...(statusModalTarget !== 'REJECTED' && adminNotes.trim() ? { admin_notes: adminNotes.trim() } : {}),
            };
      const res = await api.post<ApiResponse<{ email_status?: string | null }>>(
        `/admin/technicians/${detail.id}/status`,
        payload,
      );
      const emailStatus = res.data.data?.email_status;
      if (emailStatus === 'FAILED') {
        showToast('error', 'Status Updated — Email Failed', res.data.message);
      } else {
        showToast('success', 'Status Updated', res.data.message || `Technician is now ${statusModalTarget}.`);
      }
      setStatusModalTarget(null);
      setStatusReason('');
      setAdminNotes('');
      await loadDetail();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update technician status.'));
    } finally {
      setSavingStatus(false);
    }
  };

  const allowed = detail?.allowed_next_statuses ?? [];

  const requiresReason = (status: VerificationStatus | null) =>
    status === 'REJECTED' || status === 'MORE_INFO_REQUIRED' || status === 'SUSPENDED';

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <Link
              to="/admin/technicians"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#147D72] hover:underline mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Technician List
            </Link>
            <h1 className="text-xl font-bold text-[#102A35]">
              {detail?.workshop_name ?? 'Technician Profile'}
            </h1>
            {detail && (
              <p className="text-xs text-[#5A6B7C] mt-0.5">
                {detail.user.name} • <span className="font-mono">{detail.user.mobile}</span> •{' '}
                {detail.user.email}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {detail && <StatusBadge status={detail.verification_status} />}
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadDetail()}
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {detail?.approval_email_status === 'FAILED' && detail.can_retry_credentials && (
          <Alert variant="warning" title="Approval Email Delivery Failed">
            <div className="flex flex-wrap items-center justify-between gap-3 mt-1">
              <span>
                This technician is approved, but the approval email with temporary credentials failed to deliver
                {detail.approval_email_error ? ` (${detail.approval_email_error})` : ''}.
              </span>
              <Button variant="secondary" size="sm" isLoading={retryingEmail} onClick={() => void handleRetryCredentials()}>
                Retry Approval Email
              </Button>
            </div>
          </Alert>
        )}

        {detail && (
          <>
            {/* Admin Action Bar */}
            <Card>
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#5A6B7C]">
                  <span className="font-semibold text-[#102A35]">Verification Controls</span> — All transitions are validated on the backend and audit-logged.
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {allowed.includes('VERIFIED') && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setStatusModalTarget('VERIFIED')}
                      leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    >
                      Approve Technician
                    </Button>
                  )}
                  {allowed.includes('MORE_INFO_REQUIRED') && (
                    <Button
                      variant="champagne"
                      size="sm"
                      onClick={() => setStatusModalTarget('MORE_INFO_REQUIRED')}
                      leftIcon={<MessageSquareWarning className="h-3.5 w-3.5" />}
                    >
                      Request More Info
                    </Button>
                  )}
                  {allowed.includes('REJECTED') && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setStatusModalTarget('REJECTED')}
                      leftIcon={<ShieldX className="h-3.5 w-3.5" />}
                    >
                      Reject
                    </Button>
                  )}
                  {allowed.includes('SUSPENDED') && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setStatusModalTarget('SUSPENDED')}
                      leftIcon={<Ban className="h-3.5 w-3.5" />}
                    >
                      Suspend
                    </Button>
                  )}
                  {allowed.includes('UNDER_REVIEW') && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setStatusModalTarget('UNDER_REVIEW')}
                    >
                      Move to Under Review
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {detail.rejection_reason && (
              <Alert variant="warning" title="Latest Reason / Admin Instruction">
                {detail.rejection_reason}
              </Alert>
            )}

            {/* Profile Info */}
            <div className="grid lg:grid-cols-3 gap-5">
              <Card className="lg:col-span-2">
                <CardHeader title="Workshop & Registration Details" />
                <CardContent className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
                  {[
                    { label: 'Full Name', value: detail.user.name },
                    { label: 'Mobile (OTP Verified)', value: `${detail.user.mobile}${detail.user.mobile_verified_at ? ' ✓' : ''}` },
                    { label: 'Email', value: detail.user.email },
                    { label: 'Workshop Name', value: detail.workshop_name },
                    { label: 'City / District', value: `${detail.city} / ${detail.district}` },
                    { label: 'State / Pincode', value: `${detail.state} - ${detail.pincode}` },
                    { label: 'Experience', value: `${detail.years_of_experience} year(s)` },
                    { label: 'GSTIN', value: detail.gstin || 'Not provided' },
                    { label: 'Registered On', value: formatDateTime(detail.user.created_at) },
                    { label: 'Submitted For Review', value: formatDateTime(detail.submitted_at) },
                  ].map((item) => (
                    <div key={item.label} className="border-b border-[#E2EAE6]/60 pb-2">
                      <p className="text-[11px] text-[#8292A1]">{item.label}</p>
                      <p className="font-medium text-[#102A35] mt-0.5">{item.value}</p>
                    </div>
                  ))}
                  <div className="sm:col-span-2 border-b border-[#E2EAE6]/60 pb-2">
                    <p className="text-[11px] text-[#8292A1]">Shop Address</p>
                    <p className="font-medium text-[#102A35] mt-0.5">{detail.workshop_address}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[11px] text-[#8292A1]">Business Details</p>
                    <p className="text-[#243447] mt-0.5">{detail.business_details || 'Not provided'}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Verification Summary" />
                <CardContent className="space-y-3 text-xs">
                  <div className="flex justify-between border-b border-[#E2EAE6]/60 pb-2">
                    <span className="text-[#5A6B7C]">Current Status</span>
                    <StatusBadge status={detail.verification_status} />
                  </div>
                  <div className="flex justify-between border-b border-[#E2EAE6]/60 pb-2">
                    <span className="text-[#5A6B7C]">Verified At</span>
                    <span className="font-mono text-[#102A35]">{formatDateTime(detail.verified_at)}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#E2EAE6]/60 pb-2">
                    <span className="text-[#5A6B7C]">Reviewed By</span>
                    <span className="font-medium text-[#102A35]">{detail.verifier_name || '—'}</span>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#8292A1]">Internal Admin Notes</p>
                    <p className="text-[#243447] mt-0.5">{detail.admin_notes || 'No internal notes recorded.'}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Private Documents Review */}
            <Card>
              <CardHeader
                title="Mandatory Documents Review"
                description="Served strictly through authorized private API streaming with X-Content-Type-Options: nosniff."
              />
              <CardContent className="space-y-3">
                {detail.checklist.map((item) => (
                  <div
                    key={item.document_type}
                    className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/35 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-[#102A35]">{item.label}</p>
                        {item.document ? (
                          <Badge variant={item.document.capture_source === 'CAMERA' ? 'mint' : 'neutral'}>
                            {item.document.capture_source}
                          </Badge>
                        ) : (
                          <Badge variant="champagne">Missing</Badge>
                        )}
                      </div>
                      {item.document ? (
                        <>
                          <p className="text-[11px] font-mono text-[#5A6B7C] mt-1 truncate">
                            {item.document.original_name} • {(item.document.file_size / 1024).toFixed(0)} KB • SHA-256: {item.document.sha256_hash?.slice(0, 12) || 'n/a'}...
                          </p>
                          <InlineTechDocThumb
                            profileId={detail.id}
                            docId={item.document.id}
                            mimeType={item.document.mime_type}
                            label={item.label}
                          />
                          {item.document.review_notes && (
                            <p className="text-xs text-[#8A611C] mt-1">
                              Review note: {item.document.review_notes}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-xs text-[#8292A1] mt-1">Technician has not uploaded this document yet.</p>
                      )}
                    </div>

                    {item.document && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <StatusBadge
                          status={
                            detail.verification_status === 'VERIFIED' && item.document.review_status === 'PENDING'
                              ? 'APPROVED'
                              : item.document.review_status
                          }
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setPreviewDoc({
                              id: item.document!.id,
                              title: item.label,
                              mimeType: item.document!.mime_type,
                              originalName: item.document!.original_name,
                            })
                          }
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                        >
                          View
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Verification History */}
            <Card>
              <CardHeader title="Verification History" />
              <CardContent className="p-0">
                <ul className="divide-y divide-[#E2EAE6]/80">
                  {detail.history.map((entry) => (
                    <li key={entry.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {entry.from_status && (
                            <>
                              <StatusBadge status={entry.from_status} />
                              <span className="text-xs text-[#8292A1]">→</span>
                            </>
                          )}
                          <StatusBadge status={entry.to_status} />
                          {entry.acted_by_name && (
                            <span className="text-[11px] text-[#5A6B7C]">by {entry.acted_by_name}</span>
                          )}
                        </div>
                        {entry.notes && <p className="text-xs text-[#243447] mt-1">{entry.notes}</p>}
                      </div>
                      <span className="text-[11px] font-mono text-[#8292A1] whitespace-nowrap">
                        {formatDateTime(entry.created_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Preview Modal */}
      <DocumentPreviewModal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title ?? 'Document Preview'}
        endpoint={
          detail && previewDoc
            ? `/admin/technicians/${detail.id}/documents/${previewDoc.id}/file`
            : null
        }
        mimeType={previewDoc?.mimeType ?? ''}
        originalName={previewDoc?.originalName ?? ''}
      />

      {/* Document Review Modal */}
      <Modal
        open={Boolean(reviewingItem)}
        onClose={() => setReviewingItem(null)}
        title={`Review: ${reviewingItem?.label ?? 'Document'}`}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setReviewingItem(null)}>Cancel</Button>
            <Button variant="secondary" isLoading={savingDoc} onClick={handleReviewDocument}>
              Save Review
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Review Decision"
            value={docStatus}
            onChange={(e) => setDocStatus(e.target.value as DocumentReviewStatus)}
            options={[
              { value: 'APPROVED', label: 'Approved' },
              { value: 'REUPLOAD_REQUIRED', label: 'Re-upload Required' },
              { value: 'REJECTED', label: 'Rejected' },
              { value: 'PENDING', label: 'Pending' },
            ]}
          />
          <Textarea
            label="Review Notes"
            required={docStatus === 'REJECTED' || docStatus === 'REUPLOAD_REQUIRED'}
            placeholder="Describe any blur, mismatch, or expiry issues..."
            value={docNotes}
            onChange={(e) => setDocNotes(e.target.value)}
          />
        </div>
      </Modal>

      {/* Simple Approval Confirmation Dialog (NO optional fields!) OR Rejection/Other Modal */}
      {statusModalTarget === 'VERIFIED' ? (
        <Modal
          open
          onClose={() => setStatusModalTarget(null)}
          title="Approve Technician"
          size="sm"
          footer={
            <>
              <Button variant="outline" onClick={() => setStatusModalTarget(null)}>Cancel</Button>
              <Button variant="secondary" isLoading={savingStatus} onClick={handleStatusUpdate}>
                Yes, Approve
              </Button>
            </>
          }
        >
          <p className="text-sm text-[#243447] leading-relaxed">
            Are you sure you want to approve this Technician?
          </p>
        </Modal>
      ) : (
        <Modal
          open={Boolean(statusModalTarget)}
          onClose={() => setStatusModalTarget(null)}
          title={
            statusModalTarget === 'REJECTED'
              ? 'Reject Technician Application'
              : `Update Status to ${statusModalTarget?.replace(/_/g, ' ') ?? ''}`
          }
          description={
            statusModalTarget === 'REJECTED'
              ? 'Provide a clear reason for rejection. This reason will be emailed to the applicant.'
              : 'This action updates technician ordering eligibility and records an audit log + notification.'
          }
          size="md"
          footer={
            <>
              <Button variant="outline" onClick={() => setStatusModalTarget(null)}>Cancel</Button>
              <Button
                variant={
                  statusModalTarget === 'REJECTED' || statusModalTarget === 'SUSPENDED'
                    ? 'danger'
                    : 'secondary'
                }
                isLoading={savingStatus}
                disabled={requiresReason(statusModalTarget) && statusReason.trim().length === 0}
                onClick={handleStatusUpdate}
              >
                {statusModalTarget === 'REJECTED'
                  ? 'Confirm Rejection'
                  : `Confirm ${statusModalTarget?.replace(/_/g, ' ')}`}
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <Textarea
              label={
                statusModalTarget === 'REJECTED'
                  ? 'Reason (Mandatory)'
                  : requiresReason(statusModalTarget)
                    ? 'Reason / Instruction for Technician (Mandatory)'
                    : 'Notes for Technician (Optional)'
              }
              required={requiresReason(statusModalTarget)}
              placeholder={
                statusModalTarget === 'REJECTED'
                  ? 'Explain why this application is being rejected...'
                  : 'Provide clear context that will be sent to the technician...'
              }
              value={statusReason}
              onChange={(e) => setStatusReason(e.target.value)}
            />
            {statusModalTarget !== 'REJECTED' && (
              <Textarea
                label="Internal Admin Notes (Optional)"
                placeholder="Internal verification remarks (not visible to technician)..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
              />
            )}
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
