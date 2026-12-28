import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { api } from '../../lib/api';
import { extractApiError } from '../../lib/utils';
import type { ApiResponse } from '../../types';
import { Alert, Badge, Button, Input, Modal, useToast } from '../ui';
import { VoiceRecorder, type RecordedVoice } from '../ui/VoiceRecorder';

interface AiStatus {
  configured: boolean;
  provider: string;
}

interface ImageItem {
  id: string;
  file: File;
  preview: string;
}

interface ExtractedFields {
  part_name: string;
  brand: string;
  category_name: string;
  quantity: string;
  model_number: string | null;
  confidence: string;
  parsed_source: string;
  needs_clarification: boolean;
  image_blurry: boolean;
  dimension_warning: boolean;
}

interface AnalyzeApiData {
  ai_configured: boolean;
  provider: string;
  parsed_source?: string;
  transcript: string | null;
  summary_line?: string | null;
  follow_up_en: string;
  extraction: {
    appliance_category?: string | null;
    brand?: string | null;
    model_number?: string | null;
    model_unknown?: boolean;
    part_name?: string | null;
    quantity?: number | null;
    needs_clarification?: boolean;
    image_blurry?: boolean;
    dimension_warning?: boolean;
    confidence?: string;
  } | null;
}

const makeKey = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `vr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * SINGLE shared voice request panel reused by:
 * 1. Technician Dashboard modal
 * 2. Technician Parts Request page
 * 3. Existing Chatbot (inline inside scrollable ChatWorkspace drawer)
 *
 * Simple English UI labels. Free-first (no paid API key required for recording,
 * upload, browser speech recognition, or local Tamil/Tanglish extraction).
 */
export function TamilVoiceRequestPanel({
  compact = false,
  onSubmitted,
  onCancel,
}: {
  compact?: boolean;
  onSubmitted: (requestNumber: string, summaryLine: string, requestId: number) => void;
  onCancel?: () => void;
}) {
  const { showToast } = useToast();
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [voice, setVoice] = useState<RecordedVoice | null>(null);
  const [finalTranscript, setFinalTranscript] = useState<string>('');
  const [images, setImages] = useState<ImageItem[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showManualEdit, setShowManualEdit] = useState(false);
  const [followUpEn, setFollowUpEn] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [createdReqNo, setCreatedReqNo] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => makeKey());

  const [fields, setFields] = useState<ExtractedFields>({
    part_name: '',
    brand: '',
    category_name: '',
    quantity: '',
    model_number: null,
    confidence: 'low',
    parsed_source: 'none',
    needs_clarification: true,
    image_blurry: false,
    dimension_warning: false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<number>(0);

  const recordingSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const sttSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition,
    );

  useEffect(() => {
    api
      .get<ApiResponse<AiStatus>>('/technician/ai/status')
      .then((res) => setAiStatus(res.data.data))
      .catch(() => setAiStatus({ configured: false, provider: 'none' }));

    return () => {
      window.clearTimeout(debounceRef.current);
    };
  }, []);

  const runAnalysis = useCallback(
    async (textToAnalyze: string, audioFile: File | null, currentImages: ImageItem[]) => {
      const clean = textToAnalyze.trim();
      if (!clean && !audioFile && currentImages.length === 0) return;

      setAnalyzing(true);
      setError(null);
      try {
        const fd = new FormData();
        fd.append('language', 'ta');
        if (clean) fd.append('text', clean);
        if (audioFile) fd.append('audio', audioFile);
        currentImages.forEach((img) => fd.append('images[]', img.file));

        const res = await api.post<ApiResponse<AnalyzeApiData>>('/technician/ai/analyze', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const d = res.data.data;
        const ex = d.extraction;

        if (ex) {
          setFields({
            part_name: ex.part_name || '',
            brand: ex.brand || '',
            category_name: ex.appliance_category || '',
            quantity: ex.quantity !== null && ex.quantity !== undefined ? String(ex.quantity) : '',
            model_number: ex.model_unknown ? null : (ex.model_number ?? null),
            confidence: ex.confidence || 'low',
            parsed_source: d.parsed_source || 'none',
            needs_clarification: Boolean(ex.needs_clarification || !ex.part_name || !ex.quantity),
            image_blurry: Boolean(ex.image_blurry),
            dimension_warning: Boolean(ex.dimension_warning),
          });
        } else {
          setFields((prev) => ({
            ...prev,
            needs_clarification: true,
            parsed_source: d.parsed_source || 'none',
          }));
        }

        setFollowUpEn(d.follow_up_en || '');
      } catch (err) {
        setError(extractApiError(err, 'Could not analyze request details. You can edit them manually.'));
      } finally {
        setAnalyzing(false);
      }
    },
    [],
  );

  const handleVoiceRecorded = (recorded: RecordedVoice) => {
    if (voice && voice.url !== recorded.url) {
      URL.revokeObjectURL(voice.url);
    }
    setVoice(recorded);
    const txt = recorded.transcript ?? '';
    setFinalTranscript(txt);
    void runAnalysis(txt, recorded.file, images);
  };

  const handleTranscriptEdit = (newText: string) => {
    setFinalTranscript(newText);
    window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      void runAnalysis(newText, null, images);
    }, 550);
  };

  const handleAddImages = (files: FileList | null) => {
    if (!files) return;
    const valid: ImageItem[] = [];
    Array.from(files).forEach((f) => {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
        showToast('error', 'Invalid Image', `${f.name}: JPG, PNG, WEBP only.`);
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        showToast('error', 'File Too Large', `${f.name}: Max 5 MB.`);
        return;
      }
      valid.push({
        id: makeKey(),
        file: f,
        preview: URL.createObjectURL(f),
      });
    });
    if (valid.length > 0) {
      const next = [...images, ...valid].slice(0, 6);
      setImages(next);
      if (aiStatus?.configured) {
        void runAnalysis(finalTranscript, null, next);
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    const normalizedPart = fields.part_name.trim();
    const parsedQty = parseInt(fields.quantity || '', 10);
    const cleanedTranscript = finalTranscript.trim();
    const hasTranscript = cleanedTranscript.length > 0;

    if (!voice && !hasTranscript && images.length === 0) {
      setError('Please record a voice message, type a transcript, or upload an image.');
      return;
    }

    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setError('Please confirm the quantity (at least 1) before submitting.');
      setShowManualEdit(true);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const finalPartName = normalizedPart || 'Spare Part (Pending Review)';

      const aiSnapshot = {
        part_name: fields.part_name || null,
        brand: fields.brand || null,
        category_name: fields.category_name || null,
        quantity: parsedQty,
        model_number: fields.model_number,
        confidence: fields.confidence,
        parsed_source: fields.parsed_source,
        needs_clarification: fields.needs_clarification,
      };

      const res = await api.post<
        ApiResponse<{ id: number; request_number: string; items: Array<{ id: number }> }>
      >('/technician/parts-requests', {
        submission_mode: 'VOICE_AI',
        request_language: 'ta',
        category_name: fields.category_name || null,
        brand: fields.brand.trim() || null,
        model_type: fields.model_number || null,
        equipment_name:
          [fields.brand.trim(), finalPartName].filter(Boolean).join(' ') || 'Voice Request',
        urgency: 'NORMAL',
        voice_transcript: cleanedTranscript || null,
        ai_extraction: aiSnapshot,
        ai_provider: aiStatus?.configured ? aiStatus.provider : 'free-local',
        client_request_key: idempotencyKey,
        items: [
          {
            category_name: fields.category_name || null,
            brand: fields.brand.trim() || null,
            model_type: fields.model_number || null,
            part_name: finalPartName,
            required_quantity: parsedQty,
            is_manual_part: true,
            condition_preference: 'ANY',
            ai_suggested_fields: aiSnapshot,
          },
        ],
      });

      const pr = res.data.data;
      const firstItemId = pr.items?.[0]?.id;

      // 1. Upload ONE common voice recording FIRST — backend links it to the single [[PARTS_REQUEST:{id}]] chat message
      if (voice) {
        const vfd = new FormData();
        vfd.append('file', voice.file);
        if (firstItemId) vfd.append('item_id', String(firstItemId));
        if (cleanedTranscript) {
          vfd.append('transcript', cleanedTranscript);
        }
        vfd.append('duration_seconds', String(voice.durationSec));
        await api.post(`/technician/parts-requests/${pr.id}/voice`, vfd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      // 2. Upload ALL images under the same single request item
      if (firstItemId) {
        for (let i = 0; i < images.length; i += 1) {
          const pfd = new FormData();
          pfd.append('photo_type', i === 0 ? 'reference_image' : 'damaged_part');
          pfd.append('file', images[i].file);
          await api.post(`/technician/parts-requests/${pr.id}/items/${firstItemId}/photo`, pfd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
      }

      const summaryLine = [fields.brand.trim(), finalPartName, `Qty: ${parsedQty}`]
        .filter(Boolean)
        .join(' – ');

      setCreatedReqNo(pr.request_number);
      showToast('success', 'Request Submitted', `${pr.request_number}`);
      onSubmitted(pr.request_number, summaryLine, pr.id);
    } catch (err) {
      setError(extractApiError(err, 'Failed to submit request or upload audio. Please retry.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (createdReqNo) {
    return (
      <div className="py-5 text-center space-y-3">
        <div className="h-12 w-12 rounded-2xl bg-[var(--color-accent-soft)] text-[var(--color-secondary)] flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="text-base font-bold text-[var(--color-heading)]">Request Submitted</h3>
        <p className="font-mono text-sm font-bold text-[var(--color-secondary)] bg-[var(--color-page-bg)] inline-block px-4 py-1 rounded-full border border-[var(--color-border)]">
          {createdReqNo}
        </p>
        <p className="text-xs text-[var(--color-text-muted)]">
          Your voice recording, transcript, and images are attached to this single request.
        </p>
        <div className="flex justify-center gap-2 pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (voice) URL.revokeObjectURL(voice.url);
              images.forEach((img) => URL.revokeObjectURL(img.preview));
              setVoice(null);
              setImages([]);
              setFinalTranscript('');
              setCreatedReqNo(null);
              setIdempotencyKey(makeKey());
            }}
          >
            New Request
          </Button>
          {onCancel && (
            <Button variant="primary" size="sm" onClick={onCancel}>
              Close
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Honest Free-First Feature Statuses (NO alarming paid API key error!) */}
      <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
        <Badge variant={recordingSupported ? 'emerald' : 'danger'}>
          Audio Recording: {recordingSupported ? 'Available' : 'Unavailable'}
        </Badge>
        <Badge variant="emerald">Audio Upload: Available</Badge>
        <Badge variant={sttSupported ? 'emerald' : 'champagne'}>
          Browser Speech Recognition: {sttSupported ? 'Available' : 'Unavailable'}
        </Badge>
        <Badge variant={aiStatus?.configured ? 'emerald' : 'neutral'}>
          AI Parts Extraction: {aiStatus?.configured ? 'Available' : 'Free Local Parser'}
        </Badge>
      </div>

      {/* 1. ONE Common Voice Recorder */}
      <VoiceRecorder
        compact={compact}
        language="ta"
        label="Record Voice"
        value={voice}
        onRecorded={handleVoiceRecorded}
        onTranscriptEdit={handleTranscriptEdit}
        onClear={() => {
          if (voice) URL.revokeObjectURL(voice.url);
          setVoice(null);
          setFinalTranscript('');
          setFields({
            part_name: '',
            brand: '',
            category_name: '',
            quantity: '',
            model_number: null,
            confidence: 'low',
            parsed_source: 'none',
            needs_clarification: true,
            image_blurry: false,
            dimension_warning: false,
          });
          setFollowUpEn('');
        }}
        onError={(msg) => setError(msg)}
      />

      {/* Fallback text input when no recording yet */}
      {!voice && (
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-[var(--color-heading)] block">
            Or type Tamil / Tanglish text
          </label>
          <textarea
            rows={2}
            dir="auto"
            value={finalTranscript}
            onChange={(e) => handleTranscriptEdit(e.target.value)}
            placeholder="Example: LG AC compressor rendu venum."
            className="w-full rounded-xl border border-[var(--color-input-border)] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[var(--color-secondary)]"
          />
        </div>
      )}

      {/* 2. ONE Common Multi-Image Upload Area (no per-image voice notes!) */}
      <div className="rounded-xl border border-[var(--color-border)] bg-white p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--color-heading)]">Upload Images</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => handleAddImages(e.target.files)}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            leftIcon={<ImagePlus className="h-3.5 w-3.5 text-[var(--color-secondary)]" />}
          >
            Upload Images ({images.length})
          </Button>
        </div>

        {images.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {images.map((img) => (
              <div key={img.id} className="relative">
                <img
                  src={img.preview}
                  alt="Part"
                  className="h-14 w-14 rounded-lg object-cover border border-[var(--color-border)]"
                />
                <button
                  type="button"
                  onClick={() => removeImage(img.id)}
                  aria-label="Remove image"
                  className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#B42318] text-white flex items-center justify-center shadow cursor-pointer"
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Review Request Summary */}
      {(voice || finalTranscript.trim() || fields.part_name || fields.brand || analyzing) && (
        <div className="rounded-2xl border border-[var(--color-secondary)]/40 bg-white p-3.5 space-y-2.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-bold text-[var(--color-heading)]">Review Request</h4>
            <div className="flex items-center gap-1.5">
              {analyzing ? (
                <Badge variant="info">
                  <Loader2 className="h-3 w-3 animate-spin inline mr-1" />
                  Extracting...
                </Badge>
              ) : (
                <button
                  type="button"
                  onClick={() => void runAnalysis(finalTranscript, null, images)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[var(--color-secondary)] hover:underline cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" /> Re-check
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowManualEdit((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--color-heading)] hover:bg-[var(--color-page-bg)] cursor-pointer"
              >
                <Edit3 className="h-3 w-3" /> {showManualEdit ? 'Done' : 'Edit'}
              </button>
            </div>
          </div>

          {!showManualEdit ? (
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg bg-[var(--color-page-bg)] px-2.5 py-2">
                <p className="text-[10px] text-[var(--color-text-muted)]">Part Name</p>
                <p className="font-bold text-[var(--color-heading)] truncate">
                  {fields.part_name || '—'}
                </p>
              </div>
              <div className="rounded-lg bg-[var(--color-page-bg)] px-2.5 py-2">
                <p className="text-[10px] text-[var(--color-text-muted)]">Brand</p>
                <p className="font-bold text-[var(--color-heading)] truncate">
                  {fields.brand || '—'}
                </p>
              </div>
              <div className="rounded-lg bg-[var(--color-page-bg)] px-2.5 py-2">
                <p className="text-[10px] text-[var(--color-text-muted)]">Quantity</p>
                <p className="font-bold text-[var(--color-secondary)] font-mono">
                  {fields.quantity || '—'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-3 gap-2.5">
              <Input
                label="Part Name"
                value={fields.part_name}
                onChange={(e) => setFields((p) => ({ ...p, part_name: e.target.value }))}
              />
              <Input
                label="Brand"
                value={fields.brand}
                onChange={(e) => setFields((p) => ({ ...p, brand: e.target.value }))}
              />
              <Input
                label="Quantity"
                type="number"
                min={1}
                value={fields.quantity}
                onChange={(e) => setFields((p) => ({ ...p, quantity: e.target.value }))}
              />
            </div>
          )}

          {fields.dimension_warning && (
            <Alert variant="warning">
              Note: Dimension/measurement numbers (e.g., inch/cm) were excluded from Quantity.
            </Alert>
          )}

          {fields.image_blurry && (
            <Alert variant="warning">
              Image appears blurry. Consider uploading a clearer photo.
            </Alert>
          )}

          {followUpEn && fields.needs_clarification && (
            <p className="text-[11px] font-medium text-[#7A5923] bg-[#FBF6EC] border border-[#D9B77E] rounded-lg px-2.5 py-1.5">
              {followUpEn}
            </p>
          )}
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Sticky always-visible submit controls */}
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2 bg-white/95 backdrop-blur-xs pt-2 pb-1 border-t border-[var(--color-divider)]">
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          isLoading={submitting}
          onClick={() => void handleSubmit()}
          leftIcon={<CheckCircle2 className="h-4 w-4" />}
        >
          Submit Request
        </Button>
      </div>
    </div>
  );
}

export function TamilVoiceAssistant({
  open,
  onClose,
  onSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitted: (requestNumber: string) => void;
  categories?: string[];
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Voice Spare Part Request"
      description="Record in Tamil or Tanglish, attach part images, review details, and submit."
    >
      <TamilVoiceRequestPanel
        onSubmitted={(reqNo) => onSubmitted(reqNo)}
        onCancel={onClose}
      />
    </Modal>
  );
}
