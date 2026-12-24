import { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Eye,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { extractApiError, formatDateTime } from '../lib/utils';
import type {
  ApiResponse,
  DocumentChecklistItem,
  DocumentType,
  TechnicianVerificationResponse,
} from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { LiveCameraCapture, type CameraCaptureResult } from '../components/camera/LiveCameraCapture';
import { DocumentPreviewModal } from '../components/documents/DocumentPreviewModal';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  FileUpload,
  StatusBadge,
  useToast,
} from '../components/ui';

export function TechnicianVerificationPage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<TechnicianVerificationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadingType, setUploadingType] = useState<DocumentType | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [cameraItem, setCameraItem] = useState<DocumentChecklistItem | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    id: number;
    title: string;
    mimeType: string;
    originalName: string;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<TechnicianVerificationResponse>>('/technician/verification');
      setData(res.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load verification details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const uploadDoc = async (
    docType: DocumentType,
    file: File,
    source: 'UPLOAD' | 'CAMERA',
    cameraMeta?: { cameraLabel: string; facingMode: 'user' | 'environment' | 'unknown' },
  ) => {
    setUploadingType(docType);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('document_type', docType);
      fd.append('file', file);
      fd.append('capture_source', source);
      if (cameraMeta) {
        fd.append('camera_label', cameraMeta.cameraLabel);
        fd.append('facing_mode', cameraMeta.facingMode);
      }
      await api.post('/technician/documents', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('success', 'Document Saved', 'Uploaded securely to private storage.');
      await loadData();
    } catch (err) {
      setError(extractApiError(err, 'Upload failed.'));
    } finally {
      setUploadingType(null);
    }
  };

  const handleResubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await api.post('/technician/verification/submit');
      showToast('success', 'Submitted', 'Your documents are queued for Super Admin review.');
      await loadData();
      await refreshUser();
    } catch (err) {
      setError(extractApiError(err, 'Submission failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  const profile = data?.profile;
  const status = profile?.verification_status ?? 'PENDING';

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35]">My Verification</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Track your workshop approval status, private documents, and review history.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={status} />
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {profile && status === 'VERIFIED' && (
          <Alert variant="success" title="Workshop Verified">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Your account was verified on {formatDateTime(profile.verified_at)}. You are authorized to submit spare parts requests.</span>
            </div>
          </Alert>
        )}

        {profile && status === 'UNDER_REVIEW' && (
          <Alert variant="info" title="Under Super Admin Review">
            Your registration dossier was submitted on {formatDateTime(profile.submitted_at)}. Parts requests remain locked until Super Admin approves your documents.
          </Alert>
        )}

        {profile && status === 'MORE_INFO_REQUIRED' && (
          <Alert variant="warning" title="Additional Information Required">
            <div className="flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{profile.rejection_reason || 'Please re-upload the requested documents and resubmit.'}</span>
            </div>
          </Alert>
        )}

        {profile && (status === 'REJECTED' || status === 'SUSPENDED') && (
          <Alert variant="danger" title={status === 'REJECTED' ? 'Verification Rejected' : 'Account Suspended'}>
            <div className="flex items-start gap-2">
              <ShieldX className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{profile.rejection_reason || 'Contact Super Admin for more details.'}</span>
            </div>
          </Alert>
        )}

        {profile && status === 'PENDING' && (
          <Alert variant="warning" title="Documents Incomplete">
            Upload all 5 mandatory documents below and click Submit for Review.
          </Alert>
        )}

        {/* Documents Checklist */}
        <Card>
          <CardHeader
            title="Verification Documents"
            description="Stored privately. Only you and authorized Super Admin reviewers can view these files."
            action={
              profile?.can_upload_documents && data?.all_documents_uploaded ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleResubmit}
                  isLoading={submitting}
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                >
                  {status === 'MORE_INFO_REQUIRED' ? 'Resubmit for Review' : 'Submit for Review'}
                </Button>
              ) : undefined
            }
          />
          <CardContent className="space-y-3.5">
            {(data?.checklist ?? []).map((item) => (
              <div
                key={item.document_type}
                className="rounded-xl border border-[#E2EAE6] p-4 flex flex-col gap-3 bg-[#F4F7F5]/35"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#102A35]">{item.label}</p>
                    {item.document ? (
                      <p className="text-[11px] font-mono text-[#5A6B7C] mt-0.5">
                        {item.document.original_name} • {(item.document.file_size / 1024).toFixed(0)} KB • {item.document.capture_source}
                      </p>
                    ) : (
                      <p className="text-xs text-[#8292A1] mt-0.5">Not uploaded yet</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.document ? (
                      <>
                        <StatusBadge status={item.document.review_status} />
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
                      </>
                    ) : (
                      <Badge variant="champagne" dot>Missing</Badge>
                    )}
                    {profile?.can_upload_documents && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={uploadingType === item.document_type}
                        onClick={() => setCameraItem(item)}
                        leftIcon={<Camera className="h-3.5 w-3.5" />}
                      >
                        Camera
                      </Button>
                    )}
                  </div>
                </div>

                {item.document?.review_notes && (
                  <Alert variant="warning">
                    <strong>Admin note:</strong> {item.document.review_notes}
                  </Alert>
                )}

                {profile?.can_upload_documents && item.document_type !== 'LIVE_SELFIE' && (
                  <FileUpload
                    label={item.document ? 'Replace document' : 'Upload document'}
                    accept={
                      item.allows_pdf
                        ? 'image/jpeg,image/png,image/webp,application/pdf'
                        : 'image/jpeg,image/png,image/webp'
                    }
                    value={null}
                    onChange={(file) => {
                      if (file) void uploadDoc(item.document_type, file, 'UPLOAD');
                    }}
                  />
                )}
                {profile?.can_upload_documents && item.document_type === 'LIVE_SELFIE' && (
                  <p className="text-xs text-[#5A6B7C]">
                    Live selfie must be captured using the <strong>Camera</strong> button above (file upload disabled).
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Verification History */}
        <Card>
          <CardHeader title="Verification History" description="Complete status transition log." />
          <CardContent className="p-0">
            <ul className="divide-y divide-[#E2EAE6]/80">
              {(data?.history ?? []).map((entry) => (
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
      </div>

      <LiveCameraCapture
        open={Boolean(cameraItem)}
        onClose={() => setCameraItem(null)}
        onConfirm={(res: CameraCaptureResult) => {
          if (!cameraItem) return;
          void uploadDoc(cameraItem.document_type, res.file, 'CAMERA', {
            cameraLabel: res.cameraLabel,
            facingMode: res.facingMode,
          });
        }}
        title={cameraItem ? `Capture ${cameraItem.label}` : 'Capture Photo'}
        preferredFacingMode={cameraItem?.document_type === 'LIVE_SELFIE' ? 'user' : 'environment'}
        filePrefix={cameraItem?.document_type.toLowerCase() ?? 'document'}
      />

      <DocumentPreviewModal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title ?? 'Document Preview'}
        endpoint={previewDoc ? `/technician/documents/${previewDoc.id}/file` : null}
        mimeType={previewDoc?.mimeType ?? ''}
        originalName={previewDoc?.originalName ?? ''}
      />
    </AppLayout>
  );
}
