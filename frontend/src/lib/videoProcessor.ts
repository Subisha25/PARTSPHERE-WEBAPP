export const MAX_VIDEO_DURATION_SECONDS = 15;

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
}

export interface ProcessedVideoResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  durationSeconds: number;
  width: number;
  height: number;
  mimeType: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, seconds);
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  return `${m}m ${String(r).padStart(2, '0')}s`;
}

/**
 * Reads video metadata via an object URL (never loads the entire source file into RAM).
 */
export function inspectVideoFile(file: File): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => {
      video.onloadedmetadata = null;
      video.onerror = null;
      video.src = '';
      URL.revokeObjectURL(url);
    };

    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const width = video.videoWidth || 0;
      const height = video.videoHeight || 0;
      cleanup();
      if (duration <= 0) {
        reject(new Error('Could not read video duration. Please choose a standard MP4, WebM, or MOV file.'));
        return;
      }
      resolve({ duration, width, height });
    };

    video.onerror = () => {
      cleanup();
      reject(new Error('Unsupported or corrupted video file.'));
    };

    video.src = url;
  });
}

function pickSupportedMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return null;
}

/**
 * Trims (to <= 15s) and re-encodes/compresses the selected video in the browser using
 * Canvas + MediaRecorder while preserving exact aspect ratio and orientation.
 */
export async function trimAndCompressVideo(
  file: File,
  startSec: number,
  endSec: number,
  onProgress?: (percent: number) => void,
): Promise<ProcessedVideoResult> {
  const clipDuration = Math.max(0, endSec - startSec);
  if (clipDuration <= 0 || clipDuration > MAX_VIDEO_DURATION_SECONDS + 0.05) {
    throw new Error(`Selected video segment must be ${MAX_VIDEO_DURATION_SECONDS} seconds or shorter.`);
  }

  const chosenMime = pickSupportedMimeType();
  if (!chosenMime) {
    throw new Error('Your browser does not support video compression/recording. Please trim and compress the video to MP4/WebM (≤ 15s) before uploading.');
  }

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.src = objectUrl;
  video.playsInline = true;
  video.preload = 'auto';

  let stream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let rafId = 0;

  try {
    await new Promise<void>((resolve, reject) => {
      const onLoaded = () => resolve();
      const onErr = () => reject(new Error('Could not decode video for compression.'));
      video.addEventListener('loadedmetadata', onLoaded, { once: true });
      video.addEventListener('error', onErr, { once: true });
    });

    const srcW = video.videoWidth || 640;
    const srcH = video.videoHeight || 360;
    const maxEdge = 1280; // Max 720p-equivalent long edge; keeps aspect ratio & orientation intact
    const scale = Math.max(srcW, srcH) > maxEdge ? maxEdge / Math.max(srcW, srcH) : 1;
    // Keep even dimensions required by video encoders
    const outW = Math.max(2, Math.round((srcW * scale) / 2) * 2);
    const outH = Math.max(2, Math.round((srcH * scale) / 2) * 2);

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas context unavailable for video compression.');
    }

    if (typeof canvas.captureStream !== 'function') {
      throw new Error('Your browser does not support canvas stream capture for video compression.');
    }

    const canvasStream = canvas.captureStream(24);
    const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

    // Preserve synchronized audio track via Web Audio API (falls back safely if unsupported)
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          void audioCtx.resume().catch(() => undefined);
        }
        const source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        // Do NOT connect to audioCtx.destination so processing runs silently without playing out loud!
        dest.stream.getAudioTracks().forEach((tr) => combinedTracks.push(tr));
        video.muted = false;
      } else {
        video.muted = true;
      }
    } catch {
      video.muted = true;
    }

    stream = new MediaStream(combinedTracks);
    const recorder = new MediaRecorder(stream, {
      mimeType: chosenMime,
      videoBitsPerSecond: 1_100_000, // ~1.1 Mbps ≈ <= 2.1 MB for 15 seconds
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const stopped = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => {
        const baseMime = chosenMime.split(';')[0] || 'video/webm';
        resolve(new Blob(chunks, { type: baseMime }));
      };
      recorder.onerror = () => reject(new Error('Video compression failed while encoding.'));
    });

    // Seek to requested trim start
    if (startSec > 0) {
      await new Promise<void>((resolve) => {
        video.addEventListener('seeked', () => resolve(), { once: true });
        video.currentTime = startSec;
      });
    }

    const drawLoop = () => {
      if (video.currentTime >= endSec || video.ended) {
        if (recorder.state === 'recording') recorder.stop();
        video.pause();
        onProgress?.(100);
        return;
      }
      ctx.drawImage(video, 0, 0, outW, outH);
      const pct = Math.min(99, Math.max(0, Math.round(((video.currentTime - startSec) / clipDuration) * 100)));
      onProgress?.(pct);
      rafId = requestAnimationFrame(drawLoop);
    };

    recorder.start(250);
    await video.play();
    rafId = requestAnimationFrame(drawLoop);

    const blob = await stopped;
    if (!blob || blob.size === 0) {
      throw new Error('Compression produced an empty output file. Please try another video.');
    }

    const baseMime = blob.type || 'video/webm';
    const ext = baseMime.includes('mp4') ? 'mp4' : 'webm';
    const stem = file.name.replace(/\.[^.]+$/, '') || 'video';
    const outFile = new File([blob], `${stem}-compressed.${ext}`, { type: baseMime });

    return {
      file: outFile,
      originalBytes: file.size,
      compressedBytes: outFile.size,
      durationSeconds: Number(clipDuration.toFixed(2)),
      width: outW,
      height: outH,
      mimeType: baseMime,
    };
  } finally {
    if (rafId) cancelAnimationFrame(rafId);
    video.pause();
    video.src = '';
    stream?.getTracks().forEach((t) => t.stop());
    if (audioCtx) {
      void audioCtx.close().catch(() => undefined);
    }
    URL.revokeObjectURL(objectUrl);
  }
}
