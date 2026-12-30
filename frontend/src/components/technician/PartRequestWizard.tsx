import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Car,
  Check,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Factory,
  ImagePlus,
  Loader2,
  Mic,
  PackagePlus,
  Refrigerator,
  Search,
  Sparkles,
  Trash2,
  WashingMachine,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { api } from '../../lib/api';
import { cn, extractApiError } from '../../lib/utils';
import type { ApiResponse } from '../../types';
import { Alert, Badge, Button, Input, Modal, useToast } from '../ui';
import { VoiceRecorder, type RecordedVoice } from '../ui/VoiceRecorder';

interface CategoryNode {
  id: number;
  name: string;
  subcategories: Array<{ id: number; name: string }>;
}

interface CataloguePart {
  id: number;
  name: string;
  category_name: string;
  subcategory_name: string | null;
  brand: string | null;
  part_number: string | null;
  primary_image_id?: string | null;
  image_url?: string | null;
}

interface DraftImage {
  id: string;
  file: File;
  preview: string;
}

interface AnalyzeResponse {
  ai_configured: boolean;
  provider: string;
  transcript: string | null;
  follow_up_en: string;
  extraction: {
    appliance_category?: string | null;
    brand?: string | null;
    part_name?: string | null;
    quantity?: number | null;
    extracted_dimensions?: string | null;
    estimated_dimensions?: string | null;
    needs_clarification?: boolean;
    dimension_warning?: boolean;
    confidence?: string;
  } | null;
}

// Form path:  category -> method -> part_select -> details -> review
// Voice path: category -> method -> voice_details -> review  (skips part_select!)
type WizardStage = 'category' | 'method' | 'part_select' | 'details' | 'review';
type RequestMethod = 'FORM' | 'VOICE_AI';

const makeKey = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `vr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

function getCategoryIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes('ac') || n.includes('air') || n.includes('hvac') || n.includes('cool')) return Wind;
  if (n.includes('wash')) return WashingMachine;
  if (n.includes('fridge') || n.includes('refrig')) return Refrigerator;
  if (n.includes('car') || n.includes('vehicle') || n.includes('auto') || n.includes('bike')) return Car;
  if (n.includes('electro') || n.includes('pcb') || n.includes('chip')) return Cpu;
  if (n.includes('electr') || n.includes('wire') || n.includes('power')) return Zap;
  if (n.includes('indus') || n.includes('machin')) return Factory;
  return Wrench;
}

function CataloguePartThumb({ url, alt }: { url?: string | null; alt: string }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!url) {
      setBlobUrl(null);
      return undefined;
    }
    let active = true;
    let obj: string | null = null;
    api
      .get<Blob>(url, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        obj = URL.createObjectURL(res.data);
        setBlobUrl(obj);
      })
      .catch(() => {
        if (active) setBlobUrl(null);
      });
    return () => {
      active = false;
      if (obj) URL.revokeObjectURL(obj);
    };
  }, [url]);

  if (blobUrl) {
    return (
      <img
        src={blobUrl}
        alt={alt}
        className="h-12 w-12 rounded-xl object-cover border border-[#E2EAE6] shrink-0 bg-white"
      />
    );
  }
  return (
    <div className="h-12 w-12 rounded-xl border border-[#E2EAE6] bg-[#F4F7F5] text-[#8292A1] flex items-center justify-center shrink-0">
      <Boxes className="h-5 w-5" />
    </div>
  );
}

/**
 * Unified guided Part Request workflow reused on:
 *  - Technician Chat (`inline={true}` — embedded full-height inside chat panel, no popup modal)
 *  - Technician Parts Request Page & Dashboard (`inline={false}` — polished modal)
 *
 * Exact sequence:
 *  Step 1: Select Category (active DB categories only; NO Form/Voice shown yet)
 *  Step 2: Select Request Type (Form Request | Voice Request)
 *    - Form Request  -> Part Selection (checkboxes, NO auto-advance, NO stock counts, Custom Part option) -> Details -> Review
 *    - Voice Request -> Direct to Voice Recording (NO part selection, NO separate Size/Dimensions input) -> Review
 */
export function PartRequestWizard({
  open,
  inline = false,
  onClose,
  onSubmitted,
}: {
  open: boolean;
  inline?: boolean;
  onClose: () => void;
  onSubmitted: (requestNumber: string, requestId: number) => void;
}) {
  const { showToast } = useToast();
  const [stage, setStage] = useState<WizardStage>('category');
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [loadingCats, setLoadingCats] = useState(false);
  const [parts, setParts] = useState<CataloguePart[]>([]);
  const [loadingParts, setLoadingParts] = useState(false);
  const [partSearch, setPartSearch] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [selectedPart, setSelectedPart] = useState<CataloguePart | null>(null);
  const [isCustomPart, setIsCustomPart] = useState(false);

  const [method, setMethod] = useState<RequestMethod>('FORM');
  const [partName, setPartName] = useState('');
  const [brand, setBrand] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [extractedDimensions, setExtractedDimensions] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');

  const [voice, setVoice] = useState<RecordedVoice | null>(null);
  const [transcript, setTranscript] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [followUpHint, setFollowUpHint] = useState('');

  const [referenceImage, setReferenceImage] = useState<DraftImage | null>(null);
  const [additionalImages, setAdditionalImages] = useState<DraftImage[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => makeKey());

  const refImgInput = useRef<HTMLInputElement>(null);
  const addImgInput = useRef<HTMLInputElement>(null);
  const analyzeTimer = useRef<number>(0);

  const resetAll = useCallback(() => {
    setStage('category');
    setPartSearch('');
    setSelectedCategory('');
    setSelectedSubcategory('');
    setSelectedPart(null);
    setIsCustomPart(false);
    setMethod('FORM');
    setPartName('');
    setBrand('');
    setQuantity('1');
    setExtractedDimensions('');
    setAdditionalDetails('');
    setTranscript('');
    setNeedsConfirm(false);
    setFollowUpHint('');
    setError(null);
    setSubmitting(false);
    setAnalyzing(false);
    setIdempotencyKey(makeKey());
    setVoice((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
    setReferenceImage((prev) => {
      if (prev) URL.revokeObjectURL(prev.preview);
      return null;
    });
    setAdditionalImages((prev) => {
      prev.forEach((im) => URL.revokeObjectURL(im.preview));
      return [];
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    resetAll();
    setLoadingCats(true);
    api
      .get<ApiResponse<CategoryNode[]>>('/categories/tree')
      .then((res) => setCategories(res.data.data ?? []))
      .catch((err) => setError(extractApiError(err, 'Could not load categories.')))
      .finally(() => setLoadingCats(false));
  }, [open, resetAll]);

  useEffect(() => {
    if (!open || !selectedCategory || stage !== 'part_select') {
      return;
    }
    setLoadingParts(true);
    api
      .get<ApiResponse<CataloguePart[]>>('/technician/catalogue/active', {
        params: { category: selectedCategory },
      })
      .then((res) => setParts(res.data.data ?? []))
      .catch(() => setParts([]))
      .finally(() => setLoadingParts(false));
  }, [open, selectedCategory, stage]);

  useEffect(() => () => window.clearTimeout(analyzeTimer.current), []);

  const filteredParts = useMemo(() => {
    const q = partSearch.trim().toLowerCase();
    if (!q) return parts;
    return parts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.subcategory_name ?? '').toLowerCase().includes(q) ||
        (p.brand ?? '').toLowerCase().includes(q) ||
        (p.part_number ?? '').toLowerCase().includes(q),
    );
  }, [parts, partSearch]);

  // Toggle selection ONLY — never auto-advance!
  const toggleCataloguePart = (p: CataloguePart) => {
    setError(null);
    if (selectedPart?.id === p.id && !isCustomPart) {
      setSelectedPart(null);
      setSelectedSubcategory('');
      return;
    }
    setSelectedPart(p);
    setIsCustomPart(false);
    setSelectedSubcategory(p.subcategory_name ?? '');
    setPartName(p.name);
    setBrand(p.brand ?? '');
    setQuantity('1');
  };

  const toggleCustomPart = () => {
    setError(null);
    if (isCustomPart) {
      setIsCustomPart(false);
      return;
    }
    setSelectedPart(null);
    setIsCustomPart(true);
    setSelectedSubcategory('');
    setPartName('');
    setBrand('');
    setQuantity('1');
  };

  const chooseRequestMethod = (nextMethod: RequestMethod) => {
    setMethod(nextMethod);
    setError(null);
    if (nextMethod === 'FORM') {
      setStage('part_select');
    } else {
      // Voice Request skips part selection completely!
      setSelectedPart(null);
      setIsCustomPart(true);
      setSelectedSubcategory('');
      setPartName('');
      setBrand('');
      setQuantity('1');
      setExtractedDimensions('');
      setStage('details');
    }
  };

  const parseTranscript = useCallback(
    async (text: string, audioFile: File | null) => {
      const clean = text.trim();
      if (!clean && !audioFile) return;
      setAnalyzing(true);
      try {
        const fd = new FormData();
        if (clean) fd.append('text', clean);
        if (audioFile) fd.append('audio', audioFile);
        if (selectedCategory) fd.append('category_name', selectedCategory);
        fd.append('language', 'ta');
        const res = await api.post<ApiResponse<AnalyzeResponse>>('/technician/ai/analyze', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const ext = res.data.data.extraction;
        if (ext) {
          if (ext.part_name) setPartName(ext.part_name);
          if (ext.brand) setBrand(ext.brand);
          if (ext.quantity && ext.quantity >= 1) setQuantity(String(ext.quantity));
          const dim = ext.extracted_dimensions || ext.estimated_dimensions || '';
          if (dim) setExtractedDimensions(dim);
          setNeedsConfirm(Boolean(ext.needs_clarification || !ext.part_name || !ext.quantity));
        } else {
          setNeedsConfirm(true);
        }
        setFollowUpHint(res.data.data.follow_up_en ?? '');
      } catch {
        // Keep fields editable on transient error
      } finally {
        setAnalyzing(false);
      }
    },
    [selectedCategory],
  );

  const handleVoiceRecorded = (rec: RecordedVoice) => {
    setVoice((prev) => {
      if (prev && prev.url !== rec.url) URL.revokeObjectURL(prev.url);
      return rec;
    });
    const spoken = (rec.transcript ?? '').trim();
    if (spoken) {
      setTranscript(spoken);
      void parseTranscript(spoken, rec.file);
    } else {
      setNeedsConfirm(true);
      setFollowUpHint(
        'Speech recognition did not return text. You can type what you said or fill the fields below.',
      );
    }
  };

  const handleTranscriptEdit = (val: string) => {
    setTranscript(val);
    window.clearTimeout(analyzeTimer.current);
    analyzeTimer.current = window.setTimeout(() => {
      if (val.trim().length >= 3) {
        void parseTranscript(val, null);
      }
    }, 650);
  };

  const handleReferencePicked = (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    setReferenceImage((prev) => {
      if (prev) URL.revokeObjectURL(prev.preview);
      return { id: makeKey(), file, preview: URL.createObjectURL(file) };
    });
    setError(null);
    if (refImgInput.current) refImgInput.current.value = '';
  };

  const handleAdditionalPicked = (fileList: FileList | null) => {
    if (!fileList) return;
    const picked = Array.from(fileList).slice(0, 6 - additionalImages.length);
    setAdditionalImages((prev) => [
      ...prev,
      ...picked.map((f) => ({ id: makeKey(), file: f, preview: URL.createObjectURL(f) })),
    ]);
    if (addImgInput.current) addImgInput.current.value = '';
  };

  const validateDetails = (): boolean => {
    setError(null);
    if (method === 'VOICE_AI' && !voice) {
      setError('Please record your voice request before reviewing.');
      return false;
    }
    if (partName.trim().length < 2) {
      setError('Please enter or confirm the Part Name.');
      return false;
    }
    const qtyNum = Number(quantity);
    if (!Number.isInteger(qtyNum) || qtyNum < 1) {
      setError('Please enter a valid whole number quantity (at least 1).');
      return false;
    }
    if (!referenceImage) {
      setError('Reference Image is compulsory. Please upload a photo of the required spare part.');
      return false;
    }
    return true;
  };

  const handleBack = () => {
    setError(null);
    if (stage === 'method') setStage('category');
    else if (stage === 'part_select') setStage('method');
    else if (stage === 'details') setStage(method === 'FORM' ? 'part_select' : 'method');
    else if (stage === 'review') setStage('details');
  };

  const handleConfirmSubmit = async () => {
    if (!validateDetails() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const descParts = [
        extractedDimensions.trim() ? `Size/Dimensions (from voice): ${extractedDimensions.trim()}` : '',
        method === 'FORM' ? additionalDetails.trim() : '',
      ].filter(Boolean);

      const createRes = await api.post<
        ApiResponse<{ id: number; request_number: string; items: Array<{ id: number }> }>
      >('/technician/parts-requests', {
        submission_mode: method,
        request_language: method === 'VOICE_AI' ? 'ta' : 'en',
        client_request_key: idempotencyKey,
        category_name: selectedCategory || null,
        subcategory_name: selectedSubcategory || null,
        equipment_name: partName.trim(),
        brand: brand.trim() || null,
        voice_transcript: method === 'VOICE_AI' ? transcript.trim() || null : null,
        ai_extraction:
          method === 'VOICE_AI'
            ? {
                part_name: partName.trim(),
                brand: brand.trim() || null,
                appliance_category: selectedCategory || null,
                quantity: Number(quantity),
                extracted_dimensions: extractedDimensions.trim() || null,
                needs_clarification: needsConfirm,
              }
            : null,
        items: [
          {
            category_name: selectedCategory || null,
            subcategory_name: selectedSubcategory || null,
            matched_part_id: method === 'FORM' ? selectedPart?.id ?? null : null,
            is_manual_part: method === 'VOICE_AI' || isCustomPart || !selectedPart,
            part_name: partName.trim(),
            brand: brand.trim() || null,
            required_quantity: Number(quantity),
            description: descParts.length > 0 ? descParts.join('\n') : null,
          },
        ],
      });

      const reqId = createRes.data.data.id;
      const reqNo = createRes.data.data.request_number;
      const itemId = createRes.data.data.items?.[0]?.id;

      // Upload mandatory Reference Image + optional Additional Images
      if (itemId && referenceImage) {
        const fd = new FormData();
        fd.append('file', referenceImage.file);
        fd.append('photo_type', 'reference_image');
        await api.post(`/technician/parts-requests/${reqId}/items/${itemId}/photo`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        for (const extra of additionalImages) {
          const efd = new FormData();
          efd.append('file', extra.file);
          efd.append('photo_type', 'reference_image');
          await api.post(`/technician/parts-requests/${reqId}/items/${itemId}/photo`, efd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
      }

      // Upload original Voice Recording linked to the same single request
      if (method === 'VOICE_AI' && voice) {
        const vfd = new FormData();
        vfd.append('file', voice.file);
        vfd.append('language', 'ta');
        vfd.append('duration_seconds', String(voice.durationSec));
        if (transcript.trim()) vfd.append('transcript', transcript.trim());
        await api.post(`/technician/parts-requests/${reqId}/voice`, vfd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      showToast('success', 'Part Request Submitted', `Request ${reqNo} has been sent to Super Admin.`);
      onSubmitted(reqNo, reqId);
      onClose();
    } catch (err) {
      setError(
        extractApiError(err, 'Could not submit part request. Please check your details and try again.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  const stepsForIndicator: Array<{ key: WizardStage; label: string }> =
    method === 'VOICE_AI' && stage !== 'method' && stage !== 'category'
      ? [
          { key: 'category', label: '1. Category' },
          { key: 'method', label: '2. Type' },
          { key: 'details', label: '3. Voice' },
          { key: 'review', label: '4. Review' },
        ]
      : [
          { key: 'category', label: '1. Category' },
          { key: 'method', label: '2. Type' },
          { key: 'part_select', label: '3. Part' },
          { key: 'details', label: '4. Details' },
          { key: 'review', label: '5. Review' },
        ];

  const currentIdx = stepsForIndicator.findIndex((s) => s.key === stage);

  const footerContent = (
    <div className="w-full flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5">
        {stage !== 'category' ? (
          <Button
            variant="outline"
            size="sm"
            disabled={submitting}
            onClick={handleBack}
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
          >
            Back
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {stage === 'category' && (
          <Button
            variant="primary"
            size="sm"
            disabled={!selectedCategory}
            onClick={() => {
              setError(null);
              setStage('method');
            }}
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          >
            Next
          </Button>
        )}
        {stage === 'part_select' && (
          <Button
            variant="primary"
            size="sm"
            disabled={!selectedPart && !isCustomPart}
            onClick={() => {
              setError(null);
              setStage('details');
            }}
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          >
            Next
          </Button>
        )}
        {stage === 'details' && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (validateDetails()) setStage('review');
            }}
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          >
            Review
          </Button>
        )}
        {stage === 'review' && (
          <Button
            variant="primary"
            size="sm"
            isLoading={submitting}
            onClick={() => void handleConfirmSubmit()}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
          >
            Confirm &amp; Submit
          </Button>
        )}
      </div>
    </div>
  );

  const currentStepHeading =
    stage === 'category'
      ? 'Select Category'
      : stage === 'method'
        ? 'Choose Request Type'
        : stage === 'part_select'
          ? 'Select Part'
          : stage === 'details'
            ? method === 'VOICE_AI'
              ? 'Record Voice'
              : 'Request Details'
            : 'Review Request';

  const bodyContent = (
    <div className="space-y-4">
      {/* Mobile (< 768px): Compact numbered circles connected by a thin horizontal progress line */}
      <div className="md:hidden space-y-2.5">
        <div className="flex items-center w-full px-1" aria-label={`Step ${currentIdx + 1} of ${stepsForIndicator.length}: ${currentStepHeading}`}>
          {stepsForIndicator.map((st, idx) => {
            const active = st.key === stage;
            const done = currentIdx > idx;
            const isLast = idx === stepsForIndicator.length - 1;
            return (
              <div key={st.key} className={cn('flex items-center', !isLast && 'flex-1')}>
                <div
                  className={cn(
                    'h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors',
                    active
                      ? 'bg-[#102A35] text-white ring-2 ring-[#102A35]/20'
                      : done
                        ? 'bg-[#147D72] text-white'
                        : 'bg-[#E2EAE6] text-[#5A6B7C]',
                  )}
                >
                  {idx + 1}
                </div>
                {!isLast && (
                  <div
                    className={cn(
                      'h-[2px] flex-1 mx-1.5 rounded-full transition-colors',
                      done ? 'bg-[#147D72]' : 'bg-[#E2EAE6]',
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
        <h3 className="text-sm font-bold text-[#102A35] px-0.5">{currentStepHeading}</h3>
      </div>

      {/* Desktop & Tablet (>= 768px): Existing text step indicator preserved unchanged */}
      <div className="hidden md:flex items-center gap-1 overflow-x-auto pb-0.5">
        {stepsForIndicator.map((st, idx) => {
          const active = st.key === stage;
          const done = currentIdx > idx;
          return (
            <div
              key={st.key}
              className={cn(
                'flex-1 min-w-[60px] rounded-lg px-2 py-1.5 text-center text-[10.5px] font-semibold border transition-colors whitespace-nowrap',
                active
                  ? 'bg-[#102A35] text-white border-[#102A35]'
                  : done
                    ? 'bg-[#E8F4F2] text-[#147D72] border-[#147D72]/30'
                    : 'bg-[#F4F7F5] text-[#8292A1] border-[#E2EAE6]',
              )}
            >
              {st.label}
            </div>
          );
        })}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* STEP 1 – CATEGORY SELECTION ONLY (no Form/Voice shown yet!) */}
      {stage === 'category' && (
        <div className="space-y-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#102A35]">
              What type of spare part are you looking for?
            </h3>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Select one category to continue.</p>
          </div>
          {loadingCats ? (
            <div className="py-10 text-center text-xs text-[#8292A1] flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <Alert variant="warning">No active categories found. Contact Super Admin.</Alert>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {categories.map((cat) => {
                const Icon = getCategoryIcon(cat.name);
                const active = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={cn(
                      'flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-3.5 text-center transition-all cursor-pointer',
                      active
                        ? 'border-[#147D72] bg-[#E8F4F2] text-[#102A35] shadow-xs'
                        : 'border-[#E2EAE6] bg-white hover:border-[#147D72]/45 text-[#243447]',
                    )}
                  >
                    <div
                      className={cn(
                        'h-10 w-10 rounded-xl flex items-center justify-center transition-colors',
                        active ? 'bg-[#147D72] text-white' : 'bg-[#F4F7F5] text-[#147D72]',
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold leading-tight">{cat.name}</span>
                    {active && <span className="text-[10px] font-bold text-[#147D72]">Selected</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* STEP 2 – REQUEST TYPE SELECTION (Form Request vs Voice Request) */}
      {stage === 'method' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#102A35]">
                How would you like to submit your request?
              </h3>
              <p className="text-xs text-[#5A6B7C] mt-0.5">
                Selected category: <strong className="text-[#102A35]">{selectedCategory}</strong>
              </p>
            </div>
            <Badge variant="emerald">{selectedCategory}</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => chooseRequestMethod('FORM')}
              className="group flex items-start gap-3.5 rounded-2xl border-2 border-[#E2EAE6] bg-white hover:border-[#102A35] hover:bg-[#F4F7F5]/60 p-4 text-left transition-all cursor-pointer"
            >
              <div className="h-12 w-12 rounded-xl bg-[#102A35] text-white flex items-center justify-center shrink-0">
                <ClipboardList className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-bold text-[#102A35]">Form Request</p>
                <p className="text-xs text-[#5A6B7C] leading-relaxed">
                  Browse parts in {selectedCategory} or enter a custom part, add quantity and photo.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => chooseRequestMethod('VOICE_AI')}
              className="group flex items-start gap-3.5 rounded-2xl border-2 border-[#147D72]/45 bg-[#E8F4F2]/40 hover:border-[#147D72] hover:bg-[#E8F4F2] p-4 text-left transition-all cursor-pointer"
            >
              <div className="h-12 w-12 rounded-xl bg-[#147D72] text-white flex items-center justify-center shrink-0">
                <Mic className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-bold text-[#102A35]">Voice Request</p>
                <p className="text-xs text-[#5A6B7C] leading-relaxed">
                  Speak in Tamil or Tanglish directly — no part selection needed. Add a photo and confirm.
                </p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* FORM PATH – STEP 3: PART SELECTION (CHECKBOX INDICATOR, NO AUTO-NAV, NO STOCK COUNTS!) */}
      {stage === 'part_select' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#102A35]">Select a Part</h3>
              <p className="text-xs text-[#5A6B7C]">Check a part or Custom Part, then tap Next.</p>
            </div>
            <Badge variant="emerald">{selectedCategory}</Badge>
          </div>

          <div className="relative">
            <Search className="h-4 w-4 text-[#8292A1] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={partSearch}
              onChange={(e) => setPartSearch(e.target.value)}
              placeholder="Search part name, brand..."
              className="w-full h-10 rounded-xl border border-[#CBD8D2] bg-white pl-9 pr-3 text-sm focus:outline-none focus:border-[#147D72]"
            />
          </div>

          {/* Custom Part selectable option */}
          <button
            type="button"
            onClick={toggleCustomPart}
            className={cn(
              'w-full flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all cursor-pointer',
              isCustomPart
                ? 'border-[#147D72] bg-[#E8F4F2]'
                : 'border-dashed border-[#147D72]/55 bg-[#E8F4F2]/30 hover:bg-[#E8F4F2]/60',
            )}
          >
            <div
              className={cn(
                'h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors',
                isCustomPart ? 'bg-[#147D72] border-[#147D72] text-white' : 'bg-white border-[#94A3B8]',
              )}
              aria-hidden="true"
            >
              {isCustomPart && <Check className="h-3.5 w-3.5" />}
            </div>
            <div className="h-10 w-10 rounded-xl bg-[#147D72] text-white flex items-center justify-center shrink-0">
              <PackagePlus className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#102A35]">Custom Part</p>
              <p className="text-[11px] text-[#5A6B7C]">Part not listed? Select to enter it manually.</p>
            </div>
          </button>

          {loadingParts ? (
            <div className="py-8 text-center text-xs text-[#8292A1] flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading parts...
            </div>
          ) : filteredParts.length === 0 ? (
            <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 p-5 text-center text-xs text-[#5A6B7C]">
              No matching parts found. Select <strong>Custom Part</strong> above and tap Next.
            </div>
          ) : (
            <div className={cn('grid grid-cols-1 gap-2', !inline && 'sm:grid-cols-2 max-h-[300px] overflow-y-auto pr-1')}>
              {filteredParts.map((p) => {
                const checked = !isCustomPart && selectedPart?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleCataloguePart(p)}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition-all cursor-pointer',
                      checked
                        ? 'border-[#147D72] bg-[#E8F4F2]/70 shadow-xs'
                        : 'border-[#E2EAE6] bg-white hover:border-[#147D72]/45',
                    )}
                  >
                    <div
                      className={cn(
                        'h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors',
                        checked ? 'bg-[#147D72] border-[#147D72] text-white' : 'bg-white border-[#94A3B8]',
                      )}
                      aria-hidden="true"
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </div>
                    <CataloguePartThumb url={p.image_url} alt={p.name} />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-xs sm:text-[13px] font-bold text-[#102A35] truncate">{p.name}</p>
                      {p.brand && (
                        <div className="pt-0.5">
                          <Badge variant="neutral">{p.brand}</Badge>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* DETAILS STAGE (FORM Details OR VOICE Recording + Extracted Fields — NO Size/Dimensions input in Voice mode!) */}
      {stage === 'details' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald">{selectedCategory}</Badge>
            <Badge variant={method === 'VOICE_AI' ? 'mint' : 'neutral'}>
              {method === 'VOICE_AI' ? 'Voice Request' : isCustomPart ? 'Custom Part' : selectedPart?.name}
            </Badge>
          </div>

          {method === 'VOICE_AI' && (
            <div className="space-y-3 rounded-xl border border-[#147D72]/30 bg-[#E8F4F2]/35 p-3">
              <div className="rounded-lg border border-[#147D72]/25 bg-white px-3 py-2 text-[11px] text-[#243447]">
                <p className="font-semibold text-[#102A35] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#147D72]" />
                  Speak in Tamil, Tanglish, or English:
                </p>
                <p className="italic text-[#5A6B7C] mt-0.5">
                  &ldquo;LG AC compressor venum, rendu venum, 1.5 ton&rdquo;
                </p>
              </div>

              <VoiceRecorder
                compact
                language="ta"
                value={voice}
                onRecorded={handleVoiceRecorded}
                onClear={() => {
                  if (voice) URL.revokeObjectURL(voice.url);
                  setVoice(null);
                }}
                onError={(msg) => setError(msg)}
              />

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#102A35]">Transcript (Editable)</label>
                  {analyzing && (
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-[#147D72]">
                      <Loader2 className="h-3 w-3 animate-spin" /> Extracting...
                    </span>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={transcript}
                  onChange={(e) => handleTranscriptEdit(e.target.value)}
                  placeholder="Recognized speech appears here. Edit if needed..."
                  className="w-full rounded-lg border border-[#CBD8D2] bg-white px-3 py-2 text-xs text-[#102A35] focus:outline-none focus:border-[#147D72]"
                />
                {followUpHint && <p className="text-[11px] text-[#8A611C]">{followUpHint}</p>}
              </div>

              {extractedDimensions && (
                <p className="text-[11px] text-[#0F665D] bg-white/80 border border-[#147D72]/25 rounded-lg px-2.5 py-1.5">
                  Detected spec from voice: <strong>{extractedDimensions}</strong>
                </p>
              )}

              {needsConfirm && (
                <Alert variant="warning">
                  Please confirm Part Name, Brand, and Quantity below.
                </Alert>
              )}
            </div>
          )}

          {/* Essential fields ONLY — NO Size / Dimensions input in Voice Request mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={method === 'FORM' && !isCustomPart && selectedPart ? 'Selected Part' : 'Part Name'}
              required
              value={partName}
              onChange={(e) => setPartName(e.target.value)}
              readOnly={method === 'FORM' && !isCustomPart && Boolean(selectedPart)}
              placeholder="e.g. AC Compressor"
            />
            <Input
              label="Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. LG, Samsung, Voltas"
            />
            <Input
              label="Quantity"
              required
              type="number"
              min={1}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>

          {method === 'FORM' && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#102A35]">Additional Details (Optional)</label>
              <textarea
                rows={2}
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                placeholder="Any size, rating, or fitment notes..."
                className="w-full rounded-lg border border-[#CBD8D2] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#147D72]"
              />
            </div>
          )}

          {/* Compulsory Reference Image Upload */}
          <div className="space-y-2.5 rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/55 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#102A35]">
                  Reference Image <span className="text-[#B42318]">*</span>
                </p>
                <p className="text-[11px] text-[#5A6B7C]">Compulsory for both Form and Voice requests.</p>
              </div>
              <input
                ref={refImgInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleReferencePicked(e.target.files)}
              />
              <Button
                type="button"
                variant={referenceImage ? 'outline' : 'secondary'}
                size="sm"
                onClick={() => refImgInput.current?.click()}
                leftIcon={<ImagePlus className="h-3.5 w-3.5" />}
              >
                {referenceImage ? 'Change Photo' : 'Upload Photo'}
              </Button>
            </div>

            {referenceImage && (
              <div className="relative inline-block">
                <img
                  src={referenceImage.preview}
                  alt="Reference part"
                  className="h-20 w-20 rounded-xl object-cover border border-[#CBD8D2]"
                />
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(referenceImage.preview);
                    setReferenceImage(null);
                  }}
                  aria-label="Remove reference image"
                  className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full bg-[#B42318] text-white flex items-center justify-center shadow cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            )}

            <div className="pt-2 border-t border-[#E2EAE6] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#5A6B7C]">Additional Images (Optional)</span>
              <input
                ref={addImgInput}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => handleAdditionalPicked(e.target.files)}
              />
              <button
                type="button"
                onClick={() => addImgInput.current?.click()}
                className="text-[11px] font-semibold text-[#147D72] hover:underline cursor-pointer"
              >
                + Add more photos
              </button>
            </div>

            {additionalImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {additionalImages.map((img) => (
                  <div key={img.id} className="relative">
                    <img
                      src={img.preview}
                      alt="Additional"
                      className="h-14 w-14 rounded-lg object-cover border border-[#CBD8D2]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(img.preview);
                        setAdditionalImages((prev) => prev.filter((x) => x.id !== img.id));
                      }}
                      aria-label="Remove photo"
                      className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[#B42318] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* REVIEW STAGE */}
      {stage === 'review' && (
        <div className="space-y-3.5">
          <h3 className="text-sm font-bold text-[#102A35]">Review Your Part Request</h3>

          <div className="rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/55 p-3.5 space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <p className="text-[10.5px] text-[#8292A1]">Category</p>
                <p className="font-semibold text-[#102A35]">{selectedCategory}</p>
              </div>
              <div>
                <p className="text-[10.5px] text-[#8292A1]">Request Type</p>
                <Badge variant={method === 'VOICE_AI' ? 'mint' : 'neutral'}>
                  {method === 'VOICE_AI' ? 'Voice Request' : 'Form Request'}
                </Badge>
              </div>
              <div>
                <p className="text-[10.5px] text-[#8292A1]">Part Name</p>
                <p className="font-semibold text-[#102A35]">{partName}</p>
              </div>
              <div>
                <p className="text-[10.5px] text-[#8292A1]">Brand</p>
                <p className="font-semibold text-[#102A35]">{brand.trim() || '—'}</p>
              </div>
              <div>
                <p className="text-[10.5px] text-[#8292A1]">Quantity</p>
                <p className="font-semibold text-[#102A35]">{quantity}</p>
              </div>
              {extractedDimensions.trim() && (
                <div>
                  <p className="text-[10.5px] text-[#8292A1]">Voice Specs</p>
                  <p className="font-semibold text-[#102A35]">{extractedDimensions}</p>
                </div>
              )}
            </div>

            {method === 'FORM' && additionalDetails.trim() && (
              <div className="pt-2 border-t border-[#E2EAE6]">
                <p className="text-[10.5px] text-[#8292A1]">Additional Details</p>
                <p className="text-[#243447] mt-0.5">{additionalDetails}</p>
              </div>
            )}

            {method === 'VOICE_AI' && voice && (
              <div className="pt-2 border-t border-[#E2EAE6] space-y-1.5">
                <p className="text-[10.5px] font-semibold text-[#147D72]">Original Voice Recording</p>
                <audio controls src={voice.url} className="w-full h-8" />
                {transcript.trim() && (
                  <p className="text-[#243447] bg-white rounded-lg border border-[#E2EAE6] p-2">
                    {transcript}
                  </p>
                )}
              </div>
            )}

            {referenceImage && (
              <div className="pt-2 border-t border-[#E2EAE6] space-y-1.5">
                <p className="text-[10.5px] font-semibold text-[#102A35]">Reference Image Preview</p>
                <div className="flex flex-wrap gap-2">
                  <img
                    src={referenceImage.preview}
                    alt="Reference preview"
                    className="h-20 w-20 rounded-xl object-cover border border-[#CBD8D2]"
                  />
                  {additionalImages.map((im) => (
                    <img
                      key={im.id}
                      src={im.preview}
                      alt="Additional preview"
                      className="h-20 w-20 rounded-xl object-cover border border-[#CBD8D2]"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  // INLINE FULL-HEIGHT MODE (inside mobile & desktop Chatbot panel — no centered popup!)
  if (inline) {
    return (
      <div className="flex-1 min-h-0 flex flex-col bg-white overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-[#E2EAE6] bg-[#F4F7F5]/70 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#102A35] truncate">New Part Request</h2>
            <p className="text-[10.5px] text-[#5A6B7C] truncate">
              {selectedCategory ? `Category: ${selectedCategory}` : 'Choose a spare part category'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Part Request"
            className="p-1.5 rounded-lg text-[#5A6B7C] hover:text-[#102A35] hover:bg-white border border-transparent hover:border-[#E2EAE6] shrink-0 cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5">{bodyContent}</div>

        <div className="px-3.5 py-2.5 border-t border-[#E2EAE6] bg-[#F4F7F5]/80 shrink-0">
          {footerContent}
        </div>
      </div>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New Part Request"
      description="Follow the steps below to submit your spare part request."
      size="lg"
      footer={footerContent}
    >
      {bodyContent}
    </Modal>
  );
}
