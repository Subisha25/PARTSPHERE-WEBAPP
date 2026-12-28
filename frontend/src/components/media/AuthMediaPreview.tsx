import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from '../../lib/api';

/**
 * Streams private Sanctum-protected image, video, or audio files via Blob URL.
 */
export function AuthMediaPreview({
  endpoint,
  mimeType,
  label,
}: {
  endpoint: string;
  mimeType: string;
  label: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    api
      .get<Blob>(endpoint, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(res.data);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [endpoint]);

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700">
        Unable to load {label}
      </div>
    );
  }

  if (!url) {
    return (
      <div className="flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)] px-2.5 py-2 text-[11px] text-[var(--color-text-muted)]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading {label}...
      </div>
    );
  }

  if (mimeType.startsWith('audio/') || endpoint.includes('/voice/')) {
    return <audio controls src={url} className="w-full h-8" aria-label={label} />;
  }

  if (mimeType.startsWith('video/')) {
    return (
      <video controls src={url} className="w-full max-h-60 rounded-lg border border-[var(--color-border)] bg-black">
        <track kind="captions" />
      </video>
    );
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" className="block rounded-lg overflow-hidden border border-[var(--color-border)] bg-white">
      <img src={url} alt={label} className="w-full h-24 object-cover" />
    </a>
  );
}
