import { useEffect, useRef, useState } from 'react';
import { Scissors, Upload, Video } from 'lucide-react';
import {
  formatDuration,
  formatFileSize,
  inspectVideoFile,
  MAX_VIDEO_DURATION_SECONDS,
  trimAndCompressVideo,
} from '../../lib/videoProcessor';
import { Button } from './Button';

export type VideoUploadStage = 'idle' | 'inspecting' | 'needs_trim' | 'compressing' | 'uploading' | 'done' | 'error';

interface VideoTrimCompressUploaderProps {
  label: string;
  buttonLabel: string;
  disabled?: boolean;
  hasSavedVideo?: boolean;
  onStateChange?: (stage: VideoUploadStage) => void;
  onSelectionInvalidated?: () => void;
  onReadyToUpload: (
    compressedFile: File,
    meta: { durationSeconds: number; originalBytes: number; compressedBytes: number },
    onUploadProgress: (pct: number) => void,
  ) => Promise<void>;
}

export function VideoTrimCompressUploader({
  label,
  buttonLabel,
  disabled = false,
  hasSavedVideo = false,
  onStateChange,
  onSelectionInvalidated,
  onReadyToUpload,
}: VideoTrimCompressUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [sourceDuration, setSourceDuration] = useState<number>(0);
  const [trimStart, setTrimStart] = useState<number>(0);
  const [needsTrim, setNeedsTrim] = useState(false);

  const [pendingUpload, setPendingUpload] = useState<{
    file: File;
    url: string;
    durationSeconds: number;
    originalBytes: number;
    compressedBytes: number;
  } | null>(null);
  const [stage, setStage] = useState<VideoUploadStage>('idle');
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const updateStage = (next: VideoUploadStage) => {
    setStage(next);
    onStateChange?.(next);
  };

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
      if (pendingUpload?.url) URL.revokeObjectURL(pendingUpload.url);
    };
  }, [sourceUrl, compressedUrl, pendingUpload?.url]);

  const prepareAutoTrim = async (file: File, start: number, end: number) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setErrorText(null);
    setStatusText(null);
    try {
      updateStage('compressing');
      setProgress(0);
      const processed = await trimAndCompressVideo(file, start, end, (pct) => setProgress(pct));
      if (pendingUpload?.url) URL.revokeObjectURL(pendingUpload.url);
      const nextUrl = URL.createObjectURL(processed.file);
      setPendingUpload({
        file: processed.file,
        url: nextUrl,
        durationSeconds: processed.durationSeconds,
        originalBytes: processed.originalBytes,
        compressedBytes: processed.compressedBytes,
      });
      setNeedsTrim(false);
      updateStage('needs_trim'); // awaiting explicit Upload Video confirmation
      setStatusText(
        `Auto-trimmed to ${formatDuration(processed.durationSeconds)} (${formatFileSize(processed.originalBytes)} → ${formatFileSize(processed.compressedBytes)}). Preview and click Upload Video.`,
      );
    } catch (err) {
      updateStage('error');
      setErrorText(
        err instanceof Error
          ? `${err.message} Please manually trim the video to 15 seconds or shorter and try again.`
          : 'Auto-trim failed. Please manually trim the video to 15 seconds or shorter.',
      );
    } finally {
      busyRef.current = false;
    }
  };

  const confirmPendingUpload = async () => {
    if (!pendingUpload || busyRef.current) return;
    busyRef.current = true;
    setErrorText(null);
    try {
      updateStage('uploading');
      setProgress(0);
      await onReadyToUpload(
        pendingUpload.file,
        {
          durationSeconds: pendingUpload.durationSeconds,
          originalBytes: pendingUpload.originalBytes,
          compressedBytes: pendingUpload.compressedBytes,
        },
        (pct) => setProgress(pct),
      );
      updateStage('done');
      setProgress(100);
      setStatusText(
        `Uploaded (${formatDuration(pendingUpload.durationSeconds)}) • ${formatFileSize(pendingUpload.originalBytes)} → ${formatFileSize(pendingUpload.compressedBytes)}`,
      );
      URL.revokeObjectURL(pendingUpload.url);
      setPendingUpload(null);
      setSourceFile(null);
      if (sourceUrl) {
        URL.revokeObjectURL(sourceUrl);
        setSourceUrl(null);
      }
    } catch (err) {
      updateStage('error');
      setErrorText(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      busyRef.current = false;
    }
  };

  const runCompressAndUpload = async (file: File, start: number, end: number) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setErrorText(null);
    setStatusText(null);

    try {
      updateStage('compressing');
      setProgress(0);
      const processed = await trimAndCompressVideo(file, start, end, (pct) => setProgress(pct));

      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
      const nextCompUrl = URL.createObjectURL(processed.file);
      setCompressedUrl(nextCompUrl);

      updateStage('uploading');
      setProgress(0);
      await onReadyToUpload(
        processed.file,
        {
          durationSeconds: processed.durationSeconds,
          originalBytes: processed.originalBytes,
          compressedBytes: processed.compressedBytes,
        },
        (pct) => setProgress(pct),
      );

      updateStage('done');
      setProgress(100);
      setStatusText(
        `Compressed & uploaded (${formatDuration(processed.durationSeconds)}) • ${formatFileSize(processed.originalBytes)} → ${formatFileSize(processed.compressedBytes)}`,
      );
      // Clear local compressed preview immediately after upload succeeds so ONLY the parent's persisted video player renders
      URL.revokeObjectURL(nextCompUrl);
      setCompressedUrl(null);
      setNeedsTrim(false);
      setSourceFile(null);
      if (sourceUrl) {
        URL.revokeObjectURL(sourceUrl);
        setSourceUrl(null);
      }
    } catch (err) {
      updateStage('error');
      const msg = err instanceof Error ? err.message : 'Video processing or upload failed.';
      setErrorText(msg);
    } finally {
      busyRef.current = false;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || busyRef.current) return;

    // Immediately invalidate any previous pending video state when replacing
    onSelectionInvalidated?.();
    if (compressedUrl) {
      URL.revokeObjectURL(compressedUrl);
      setCompressedUrl(null);
    }

    const allowedExts = ['mp4', 'webm', 'mov', 'm4v'];
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!file.type.startsWith('video/') && !allowedExts.includes(ext)) {
      updateStage('error');
      setErrorText('Please choose a valid video file (MP4, WebM, or MOV).');
      return;
    }

    setErrorText(null);
    setStatusText(null);
    updateStage('inspecting');
    try {
      const meta = await inspectVideoFile(file);
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      const nextUrl = URL.createObjectURL(file);
      setSourceFile(file);
      setSourceUrl(nextUrl);
      setSourceDuration(meta.duration);
      setTrimStart(0);

      if (meta.duration > MAX_VIDEO_DURATION_SECONDS + 0.05) {
        // Automatically prepare a 15-second version with audio for preview before upload!
        setNeedsTrim(true);
        await prepareAutoTrim(file, 0, MAX_VIDEO_DURATION_SECONDS);
      } else {
        setNeedsTrim(false);
        await runCompressAndUpload(file, 0, Math.min(meta.duration, MAX_VIDEO_DURATION_SECONDS));
      }
    } catch (err) {
      updateStage('error');
      setErrorText(err instanceof Error ? err.message : 'Could not inspect video.');
    }
  };

  const trimEnd = Math.min(sourceDuration, trimStart + MAX_VIDEO_DURATION_SECONDS);
  const maxStart = Math.max(0, sourceDuration - MAX_VIDEO_DURATION_SECONDS);
  const isWorking = stage === 'inspecting' || stage === 'compressing' || stage === 'uploading';

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-[#243447] flex items-center gap-1.5">
          <Video className="h-3.5 w-3.5 text-[#147D72]" />
          {label} <span className="text-[10px] text-[#5A6B7C]">(max 15s, auto-compressed)</span>
        </label>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/*"
        className="sr-only"
        disabled={disabled || isWorking}
        onChange={(e) => void handleFileChange(e)}
      />

      <button
        type="button"
        disabled={disabled || isWorking}
        onClick={() => inputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#147D72]/50 bg-white px-3 py-2.5 text-xs font-medium text-[#102A35] hover:bg-[#E8F4F2]/50 disabled:opacity-60 cursor-pointer"
      >
        <Upload className="h-3.5 w-3.5 text-[#147D72]" />
        {isWorking
          ? `${stage === 'compressing' ? 'Compressing' : 'Uploading'}... ${progress}%`
          : buttonLabel}
      </button>

      {/* Progress Bar */}
      {isWorking && (
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full bg-[#E2EAE6] overflow-hidden">
            <div
              className={`h-full transition-all duration-150 ${stage === 'compressing' ? 'bg-[#D9B77E]' : 'bg-[#147D72]'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[10px] text-[#5A6B7C]">
            {stage === 'compressing'
              ? `Compressing & optimizing video clip (${progress}%)...`
              : `Uploading compressed video securely (${progress}%)...`}
          </p>
        </div>
      )}

      {/* Trim UI when duration > 15s */}
      {needsTrim && sourceFile && sourceUrl && !isWorking && (
        <div className="rounded-xl border border-[#D9B77E] bg-[#FBF6EC] p-3 space-y-2.5">
          <p className="text-[11px] font-semibold text-[#8A611C] flex items-center gap-1.5">
            <Scissors className="h-3.5 w-3.5" />
            Video is {formatDuration(sourceDuration)} — select a 15-second segment to upload:
          </p>
          <video
            ref={previewVideoRef}
            src={sourceUrl}
            controls
            muted
            className="w-full max-h-40 rounded-lg bg-black border border-[#E2EAE6]"
          />
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-[#6F4E17]">
              <span>Start: {formatDuration(trimStart)}</span>
              <span>End: {formatDuration(trimEnd)}</span>
              <span>Clip: {formatDuration(trimEnd - trimStart)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={maxStart}
              step={0.5}
              value={trimStart}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTrimStart(v);
                if (previewVideoRef.current) previewVideoRef.current.currentTime = v;
              }}
              className="w-full accent-[#147D72]"
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void runCompressAndUpload(sourceFile, trimStart, trimEnd)}
              leftIcon={<Scissors className="h-3.5 w-3.5" />}
            >
              Trim, Compress &amp; Upload
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setNeedsTrim(false);
                setSourceFile(null);
                if (sourceUrl) {
                  URL.revokeObjectURL(sourceUrl);
                  setSourceUrl(null);
                }
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {statusText && <p className="text-[11px] font-medium text-[#147D72]">{statusText}</p>}

      {/* Preview Auto-Trimmed Video (<= 15s with audio) before uploading */}
      {pendingUpload && !isWorking && (
        <div className="rounded-xl border border-[#147D72]/40 bg-[#E8F4F2]/55 p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-[#102A35]">
            <span>Preview Trimmed Video ({formatDuration(pendingUpload.durationSeconds)})</span>
            <span className="font-mono text-[#5A6B7C]">Original: {formatDuration(sourceDuration)}</span>
          </div>
          <video
            src={pendingUpload.url}
            controls
            playsInline
            className="w-full max-h-44 rounded-lg border border-[#CBD8D2] bg-black object-contain"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void confirmPendingUpload()}
              leftIcon={<Upload className="h-3.5 w-3.5" />}
            >
              Upload Video
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                URL.revokeObjectURL(pendingUpload.url);
                setPendingUpload(null);
                setSourceFile(null);
                if (sourceUrl) {
                  URL.revokeObjectURL(sourceUrl);
                  setSourceUrl(null);
                }
                updateStage('idle');
                setStatusText(null);
              }}
            >
              Cancel / Replace Video
            </Button>
          </div>
        </div>
      )}

      {/* Show temporary compressed preview ONLY while uploading a first video (never alongside a persisted uploaded player) */}
      {compressedUrl && stage === 'uploading' && !hasSavedVideo && (
        <div className="space-y-1">
          <p className="text-[10px] font-medium text-[#5A6B7C]">Compressed Preview (uploading...):</p>
          <video src={compressedUrl} controls playsInline className="w-full max-h-40 rounded-lg border border-[#E2EAE6] bg-black object-contain" />
        </div>
      )}
      {errorText && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-[#B42318]">{errorText}</p>
          {sourceFile && !needsTrim && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void runCompressAndUpload(sourceFile, trimStart, trimEnd)}
            >
              Retry Compress &amp; Upload
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
