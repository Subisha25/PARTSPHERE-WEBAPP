import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  Mic,
  RotateCcw,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import type { ApiResponse } from '../../types';

export interface RecordedVoice {
  id: string;
  file: File;
  url: string;
  durationSec: number;
  transcript: string | null;
  micLevelPeak?: number;
  transcriptionSource?: 'browser' | 'ai' | 'none';
  aiConfigured?: boolean;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function makeVoiceId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `vr-voice-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/mp4',
    'audio/aac',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // continue checking fallbacks
    }
  }
  return '';
}

function isInsecureContext(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.isSecureContext === 'boolean') {
    return !window.isSecureContext;
  }
  const { protocol, hostname } = window.location;
  const isLoopback = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  return protocol !== 'https:' && !isLoopback;
}

function extForMime(mime: string): string {
  if (mime.includes('ogg')) return 'ogg';
  if (mime.includes('mp4') || mime.includes('aac')) return 'm4a';
  if (mime.includes('mpeg') || mime.includes('mp3')) return 'mp3';
  if (mime.includes('wav')) return 'wav';
  return 'webm';
}

const BAR_COUNT = 12;

/**
 * SINGLE shared VoiceRecorder component for the entire VRepair application.
 * Simple English UI. Captures real audio via MediaRecorder + native browser
 * SpeechRecognition (ta-IN / en-IN). Editable final transcript via normal keyboard.
 */
export function VoiceRecorder({
  language = 'ta',
  disabled = false,
  label,
  value,
  enableAiFallback = true,
  compact = false,
  onRecorded,
  onTranscriptEdit,
  onClear,
  onError,
  onRecordingStateChange,
  className,
}: {
  language?: 'ta' | 'en';
  disabled?: boolean;
  label?: string;
  value?: RecordedVoice | null;
  enableAiFallback?: boolean;
  compact?: boolean;
  onRecorded: (voice: RecordedVoice) => void;
  onTranscriptEdit?: (text: string) => void;
  onClear?: () => void;
  onError?: (msg: string) => void;
  onRecordingStateChange?: (recording: boolean) => void;
  className?: string;
}) {
  const [speechLang, setSpeechLang] = useState<'ta-IN' | 'en-IN'>(language === 'en' ? 'en-IN' : 'ta-IN');
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [liveFinal, setLiveFinal] = useState('');
  const [liveInterim, setLiveInterim] = useState('');
  const [editableTranscript, setEditableTranscript] = useState(value?.transcript ?? '');
  const [levels, setLevels] = useState<number[]>(() => Array(BAR_COUNT).fill(0.1));
  const [localError, setLocalError] = useState<string | null>(null);
  const [sttStatus, setSttStatus] = useState<string | null>(null);
  const insecureOrigin = isInsecureContext();

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number>(0);
  const startedAtRef = useRef<number>(0);
  const isRecordingRef = useRef(false);
  const cancelledRef = useRef(false);
  const peakLevelRef = useRef(0);
  const finalRef = useRef('');
  const interimRef = useRef('');
  const recogRef = useRef<SpeechRecognitionInstance | null>(null);
  const recogFatalRef = useRef(false);

  useEffect(() => {
    setEditableTranscript(value?.transcript ?? '');
  }, [value?.id, value?.transcript]);

  const applyTranscriptUpdate = (nextText: string) => {
    setEditableTranscript(nextText);
    if (value) {
      onRecorded({ ...value, transcript: nextText });
    }
    onTranscriptEdit?.(nextText);
  };

  const stopAudioMeter = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    analyserRef.current = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setLevels(Array(BAR_COUNT).fill(0.1));
  };

  const stopRecognition = () => {
    recogFatalRef.current = true;
    const r = recogRef.current;
    recogRef.current = null;
    if (r) {
      r.onend = null;
      r.onresult = null;
      r.onerror = null;
      try {
        r.stop();
      } catch {
        // ignore
      }
    }
  };

  const cleanupStreams = () => {
    isRecordingRef.current = false;
    window.clearInterval(timerRef.current);
    stopRecognition();
    stopAudioMeter();
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setRecording(false);
    onRecordingStateChange?.(false);
  };

  useEffect(() => {
    return () => {
      cleanupStreams();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reportError = (msg: string) => {
    setLocalError(msg);
    onError?.(msg);
  };

  const startAudioMeter = (stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      const buf = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(buf);
        const next: number[] = [];
        let maxInFrame = 0;
        for (let i = 0; i < BAR_COUNT; i += 1) {
          const idx = Math.min(buf.length - 1, Math.floor((i * buf.length) / BAR_COUNT));
          const norm = Math.max(0.1, Math.min(1, buf[idx] / 210));
          if (norm > maxInFrame) maxInFrame = norm;
          next.push(norm);
        }
        if (maxInFrame > peakLevelRef.current) peakLevelRef.current = maxInFrame;
        setLevels(next);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Waveform optional; recording still continues.
    }
  };

  const startSpeechRecognition = () => {
    const SpeechRec =
      (window as unknown as Record<string, new () => SpeechRecognitionInstance>).SpeechRecognition ||
      (window as unknown as Record<string, new () => SpeechRecognitionInstance>).webkitSpeechRecognition;
    if (!SpeechRec) {
      setSttStatus('Automatic transcription is unavailable in this browser. Your voice will still upload — you can type the transcript manually.');
      return;
    }

    recogFatalRef.current = false;
    const recog = new SpeechRec();
    recog.lang = speechLang;
    recog.interimResults = true;
    recog.continuous = true;

    recog.onresult = (event) => {
      let finals = finalRef.current;
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const piece = res[0]?.transcript?.trim() ?? '';
        if (!piece) continue;
        if (res.isFinal) {
          finals = `${finals} ${piece}`.trim();
        } else {
          interim = `${interim} ${piece}`.trim();
        }
      }
      finalRef.current = finals;
      interimRef.current = interim;
      setLiveFinal(finals);
      setLiveInterim(interim);
    };

    recog.onerror = (event) => {
      const code = event?.error ?? '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        recogFatalRef.current = true;
        setSttStatus('Browser speech recognition permission blocked. Audio recording continues normally.');
      } else if (code === 'audio-capture') {
        recogFatalRef.current = true;
        reportError('No microphone device was detected on this device. Connect or enable a microphone and try again.');
      } else if (code === 'network') {
        setSttStatus('Network issue during live transcription. Audio recording continues.');
      }
    };

    recog.onend = () => {
      if (isRecordingRef.current && !recogFatalRef.current) {
        try {
          recog.start();
        } catch {
          // ignore transient restart errors
        }
      }
    };

    try {
      recog.start();
      recogRef.current = recog;
    } catch {
      setSttStatus('Could not start live transcription. Audio recording continues normally.');
    }
  };

  const tryBackendTranscribe = async (
    file: File,
  ): Promise<{ transcript: string | null; configured: boolean }> => {
    try {
      const fd = new FormData();
      fd.append('language', speechLang === 'en-IN' ? 'en' : 'ta');
      fd.append('audio', file);
      const res = await api.post<
        ApiResponse<{
          ai_configured: boolean;
          transcript: string | null;
        }>
      >('/technician/ai/analyze', fd, { headers: { 'Content-Type': 'multipart/form-data' } });

      return {
        configured: Boolean(res.data.data?.ai_configured),
        transcript: res.data.data?.transcript ?? null,
      };
    } catch {
      return { configured: false, transcript: null };
    }
  };

  const start = async () => {
    if (disabled || recording) return;

    setLocalError(null);
    setSttStatus(null);
    setLiveFinal('');
    setLiveInterim('');
    finalRef.current = '';
    interimRef.current = '';
    peakLevelRef.current = 0;
    cancelledRef.current = false;

    if (isInsecureContext()) {
      reportError('Secure HTTPS connection is required for microphone recording.');
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      reportError('Voice recording is not supported in this browser. Use Chrome or Edge.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const audioTrack = stream.getAudioTracks()[0];
      if (!audioTrack || audioTrack.readyState !== 'live') {
        cleanupStreams();
        reportError('No live microphone audio track returned. Check device microphone settings and try again.');
        return;
      }
      if (audioTrack.muted) {
        setSttStatus('Warning: Microphone appears muted in device sound settings.');
      }

      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setElapsed(0);

      const mime = pickSupportedAudioMime();
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onerror = () => {
        reportError('Recording failed. Please retry.');
        cleanupStreams();
      };

      recorder.onstop = async () => {
        const wasCancelled = cancelledRef.current;
        const dur = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
        const capturedText = `${finalRef.current} ${interimRef.current}`.trim();
        const peak = peakLevelRef.current;
        const blobType = recorder.mimeType || mime || 'audio/webm';
        const blobs = [...chunksRef.current];
        cleanupStreams();

        if (wasCancelled) return;
        if (blobs.length === 0) {
          reportError('Recording was empty. Please speak clearly and click Stop Recording.');
          return;
        }

        const ext = extForMime(blobType);
        const blob = new Blob(blobs, { type: blobType });
        if (blob.size < 200) {
          reportError('No usable audio captured. Check microphone mute and input volume.');
          return;
        }

        const file = new File([blob], `vrepair-voice-${Date.now()}.${ext}`, { type: blobType });
        const url = URL.createObjectURL(blob);

        let finalTranscript: string | null = capturedText || null;
        let source: 'browser' | 'ai' | 'none' = capturedText ? 'browser' : 'none';
        let aiConfigured: boolean | undefined;

        if (!finalTranscript && enableAiFallback) {
          setTranscribing(true);
          const aiRes = await tryBackendTranscribe(file);
          setTranscribing(false);
          aiConfigured = aiRes.configured;
          if (aiRes.transcript) {
            finalTranscript = aiRes.transcript;
            source = 'ai';
          } else {
            setSttStatus('Voice recorded successfully. Automatic transcript unavailable — type or edit below.');
          }
        }

        if (peak < 0.14 && !finalTranscript) {
          setSttStatus('Low microphone volume detected. Check mic mute/volume and re-record if needed.');
        }

        const recorded: RecordedVoice = {
          id: makeVoiceId(),
          file,
          url,
          durationSec: dur,
          transcript: finalTranscript,
          micLevelPeak: Number(peak.toFixed(2)),
          transcriptionSource: source,
          aiConfigured,
        };

        setEditableTranscript(finalTranscript ?? '');
        onRecorded(recorded);
      };

      recorder.start(250);
      isRecordingRef.current = true;
      setRecording(true);
      onRecordingStateChange?.(true);

      startAudioMeter(stream);
      timerRef.current = window.setInterval(() => {
        setElapsed(Math.round((Date.now() - startedAtRef.current) / 1000));
      }, 300);

      startSpeechRecognition();
    } catch (err) {
      const domErr = err as { name?: string };
      if (domErr?.name === 'NotAllowedError' || domErr?.name === 'PermissionDeniedError') {
        reportError('Microphone permission denied. Please allow microphone access in your browser site settings and try again.');
      } else if (domErr?.name === 'NotFoundError' || domErr?.name === 'DevicesNotFoundError') {
        reportError('No microphone device was detected on this device. Connect or enable a microphone and try again.');
      } else if (domErr?.name === 'NotReadableError' || domErr?.name === 'TrackStartError') {
        reportError('Microphone is currently in use by another app or blocked by device privacy settings.');
      } else if (domErr?.name === 'SecurityError') {
        reportError('Secure HTTPS connection is required for microphone recording.');
      } else {
        reportError('Could not start microphone. Please retry.');
      }
      cleanupStreams();
    }
  };

  const stop = () => {
    cancelledRef.current = false;
    isRecordingRef.current = false;
    stopRecognition();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    } else {
      cleanupStreams();
    }
  };

  const cancel = () => {
    cancelledRef.current = true;
    isRecordingRef.current = false;
    stopRecognition();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    } else {
      cleanupStreams();
    }
  };

  const liveCaption = `${liveFinal} ${liveInterim}`.trim();

  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--color-secondary)]/35 bg-[var(--color-accent-soft)]/45 space-y-3',
        compact ? 'p-3' : 'p-4',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-bold text-[var(--color-heading)]">
          {label || 'Record Voice'}
        </span>
        <div className="inline-flex rounded-lg border border-[var(--color-border)] bg-white p-0.5 text-[10.5px] font-semibold">
          <button
            type="button"
            disabled={recording}
            onClick={() => setSpeechLang('ta-IN')}
            className={cn(
              'px-2 py-0.5 rounded cursor-pointer',
              speechLang === 'ta-IN'
                ? 'bg-[var(--color-primary)] text-white'
                : 'text-[var(--color-text-secondary)]',
            )}
          >
            Tamil (ta-IN)
          </button>
          <button
            type="button"
            disabled={recording}
            onClick={() => setSpeechLang('en-IN')}
            className={cn(
              'px-2 py-0.5 rounded cursor-pointer',
              speechLang === 'en-IN'
                ? 'bg-[var(--color-primary)] text-white'
                : 'text-[var(--color-text-secondary)]',
            )}
          >
            English / Tanglish
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => (recording ? stop() : void start())}
          disabled={disabled || transcribing}
          aria-label={recording ? 'Stop Recording' : 'Record Voice'}
          className={cn(
            'rounded-full flex items-center justify-center shrink-0 shadow-md transition-all cursor-pointer disabled:opacity-50',
            compact ? 'h-12 w-12' : 'h-14 w-14',
            recording
              ? 'bg-[#D92D20] text-white scale-105 ring-4 ring-red-200'
              : 'bg-[var(--color-secondary)] hover:bg-[var(--color-primary)] text-white',
          )}
        >
          {transcribing ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : recording ? (
            <Square className="h-5 w-5" />
          ) : (
            <Mic className={compact ? 'h-5 w-5' : 'h-6 w-6'} />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          {recording ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 border border-red-300 px-2 py-0.5 font-mono text-[10px] font-bold text-[#B42318] tabular-nums">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D92D20]" />
                  REC {formatDuration(elapsed)}
                </span>
                <div
                  className="flex items-end gap-1 h-6 bg-white/90 rounded-lg border border-red-200 px-2 py-1"
                  aria-label="Live audio waveform"
                >
                  {levels.map((lvl, i) => (
                    <span
                      key={i}
                      className="w-1 rounded-full bg-[#D92D20] transition-all duration-75"
                      style={{ height: `${Math.max(15, Math.round(lvl * 100))}%` }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#D92D20] text-white cursor-pointer"
                >
                  <Square className="h-3 w-3" /> Stop Recording
                </button>
                <button
                  type="button"
                  onClick={cancel}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-md border border-red-300 text-[#B42318] bg-white cursor-pointer"
                >
                  <X className="h-3 w-3" /> Cancel
                </button>
              </div>
              <div className="text-[11.5px] text-[var(--color-heading)] bg-white border border-[var(--color-secondary)]/30 rounded-lg px-2.5 py-1.5 min-h-[28px]">
                {liveCaption || (
                  <span className="text-[var(--color-text-muted)] italic">
                    Listening... speak naturally in Tamil or Tanglish...
                  </span>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[var(--color-heading)]">
                {transcribing
                  ? 'Processing audio...'
                  : value
                    ? 'Play Recording or Re-record below'
                    : 'Click Record Voice to speak in Tamil or Tanglish'}
              </p>
              <p className="text-[11px] text-[var(--color-text-muted)]">
                Your original audio recording is preserved and attached to the request.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Saved Recording Playback + Plain Editable Transcript (physical keyboard / native IME) */}
      {value && !recording && (
        <div className="space-y-2 rounded-xl border border-[var(--color-border)] bg-white p-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Volume2 className="h-4 w-4 text-[var(--color-secondary)] shrink-0" />
            <span className="text-[11px] font-semibold text-[var(--color-heading)] shrink-0">
              Play Recording ({formatDuration(value.durationSec)})
            </span>
            <audio controls src={value.url} className="h-7 flex-1 min-w-[140px]" />
            <button
              type="button"
              onClick={() => void start()}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold border border-[var(--color-border)] text-[var(--color-heading)] hover:bg-[var(--color-page-bg)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Re-record
            </button>
            {onClear && (
              <button
                type="button"
                onClick={() => {
                  setEditableTranscript('');
                  onClear();
                }}
                aria-label="Delete recording"
                className="p-1.5 rounded-md text-[#B42318] hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[var(--color-heading)]">
              <label>Transcript (editable before submit)</label>
              {value.transcriptionSource === 'browser' && (
                <span className="text-[10px] font-medium text-[var(--color-secondary)] inline-flex items-center gap-0.5">
                  <Check className="h-3 w-3" /> Browser STT
                </span>
              )}
              {value.transcriptionSource === 'ai' && (
                <span className="text-[10px] font-medium text-[var(--color-secondary)] inline-flex items-center gap-0.5">
                  <Check className="h-3 w-3" /> AI STT
                </span>
              )}
            </div>
            <textarea
              rows={2}
              dir="auto"
              value={editableTranscript}
              onChange={(e) => applyTranscriptUpdate(e.target.value)}
              placeholder="Example: LG AC compressor rendu venum."
              className="w-full rounded-lg border border-[var(--color-input-border)] bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-[var(--color-secondary)]"
            />
          </div>
        </div>
      )}

      {insecureOrigin && !localError && (
        <p className="text-[11px] text-[#8A611C] bg-[#FBF6EC] border border-[#D9B77E]/60 rounded-lg px-2.5 py-1.5 font-medium">
          Secure HTTPS connection is required for microphone recording. Open this app via HTTPS (e.g., https://192.168.1.8:5173) or localhost.
        </p>
      )}
      {sttStatus && <p className="text-[11px] text-[var(--color-secondary)] font-medium">{sttStatus}</p>}
      {localError && <p className="text-[11px] text-[#B42318] font-medium">{localError}</p>}
    </div>
  );
}
