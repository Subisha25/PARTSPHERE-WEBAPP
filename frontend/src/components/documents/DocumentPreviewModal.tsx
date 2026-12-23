import { useEffect, useState } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';
import { extractApiError } from '../../lib/utils';
import { Alert, Button, Modal } from '../ui';

export function DocumentPreviewModal({
  open,
  onClose,
  title,
  endpoint,
  mimeType,
  originalName,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  endpoint: string | null;
  mimeType: string;
  originalName: string;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !endpoint) {
      setBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    const fetchPrivateFile = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get<Blob>(endpoint, { responseType: 'blob' });
        if (cancelled) return;
        objectUrl = URL.createObjectURL(response.data);
        setBlobUrl(objectUrl);
      } catch (err) {
        if (!cancelled) {
          setError(extractApiError(err, 'Unable to load private document.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchPrivateFile();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, endpoint]);

  const handleDownload = async () => {
    if (!endpoint) return;
    try {
      const sep = endpoint.includes('?') ? '&' : '?';
      const response = await api.get<Blob>(`${endpoint}${sep}download=1`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = originalName || 'document';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractApiError(err, 'Download failed.'));
    }
  };

  const isPdf = mimeType === 'application/pdf';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={`Private authenticated document • ${originalName}`}
      size="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="secondary"
            onClick={handleDownload}
            disabled={!endpoint}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Download Securely
          </Button>
        </>
      }
    >
      <div className="min-h-[360px] flex items-center justify-center rounded-xl border border-[#E2EAE6] bg-[#F4F7F5] overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center gap-2 text-[#5A6B7C]">
            <Loader2 className="h-6 w-6 animate-spin text-[#147D72]" />
            <p className="text-xs">Streaming from private storage...</p>
          </div>
        ) : error ? (
          <div className="p-6 w-full max-w-md">
            <Alert variant="danger">{error}</Alert>
          </div>
        ) : blobUrl ? (
          isPdf ? (
            <iframe
              src={blobUrl}
              title={title}
              className="w-full h-[65vh] border-0 bg-white"
            />
          ) : (
            <img
              src={blobUrl}
              alt={title}
              className="max-h-[65vh] w-auto object-contain"
            />
          )
        ) : (
          <div className="flex flex-col items-center gap-2 text-[#5A6B7C]">
            <FileText className="h-8 w-8" />
            <p className="text-xs">No preview available</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
