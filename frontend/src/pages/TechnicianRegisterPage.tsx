import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import { focusFirstInvalid } from '../lib/validation';
import type { ApiResponse, AuthUser, DocumentType } from '../types';
import { BrandLogo } from '../components/layout/BrandLogo';
import { LiveCameraCapture, type CameraCaptureResult } from '../components/camera/LiveCameraCapture';
import { LocationPicker, type SelectedLocation } from '../components/map/LocationPicker';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { INDIAN_STATES_AND_UTS } from '../data/indianStates';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  FileUpload,
  Input,
  Modal,
  Textarea,
  useToast,
} from '../components/ui';

const detailsSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().email('Enter a valid email address.'),
  workshop_name: z.string().trim().min(2, 'Workshop name is required.'),
  workshop_address: z.string().trim().min(5, 'Full workshop address is required.'),
  city: z.string().trim().min(2, 'City is required.'),
  district: z.string().trim().min(2, 'District is required.'),
  state: z.string().trim().min(2, 'State is required.'),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit Indian pincode.'),
  years_of_experience: z.coerce.number().int().min(0).max(70),
  gstin: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i.test(val),
      'Invalid 15-character GSTIN format.',
    ),
  business_details: z.string().trim().max(2000).optional(),
});

type DetailsFormInput = z.input<typeof detailsSchema>;
type DetailsFormValues = z.output<typeof detailsSchema>;

const REQUIRED_DOCS: Array<{
  type: DocumentType;
  label: string;
  hint: string;
  allowsPdf: boolean;
  cameraMode: 'user' | 'environment';
  preferCamera?: boolean;
  cameraOnly?: boolean;
}> = [
  {
    type: 'LIVE_SELFIE',
    label: 'Live Selfie',
    hint: 'Live camera capture only — file upload is disabled for selfies. Front camera preferred where supported.',
    allowsPdf: false,
    cameraMode: 'user',
    preferCamera: true,
    cameraOnly: true,
  },
  {
    type: 'WORKSHOP_FRONT',
    label: 'Shop / Workshop Front Photo',
    hint: 'Show signboard and workshop entrance clearly. JPG/PNG/WEBP only (Max 5 MB).',
    allowsPdf: false,
    cameraMode: 'environment',
    preferCamera: true,
  },
  {
    type: 'VISITING_CARD',
    label: 'Visiting Card',
    hint: 'Clear photo or PDF of workshop visiting card (Max 5 MB).',
    allowsPdf: true,
    cameraMode: 'environment',
  },
  {
    type: 'IDENTITY_PROOF',
    label: 'Identity Proof',
    hint: 'Aadhaar / PAN / Driving Licence (JPG, PNG, WEBP, or PDF • Max 5 MB).',
    allowsPdf: true,
    cameraMode: 'environment',
  },
];

export function TechnicianRegisterPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [tempUploadToken, setTempUploadToken] = useState<string | null>(null);
  const [applicationRef, setApplicationRef] = useState<string | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [mobile, setMobile] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSentInfo, setOtpSentInfo] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [otpRequired, setOtpRequired] = useState<boolean>(false);
  const [registrationAllowed, setRegistrationAllowed] = useState<boolean>(true);
  const [policyMessage, setPolicyMessage] = useState<string>(
    'Mobile OTP verification will be enabled soon. You can continue your registration for now.',
  );
  const [stepError, setStepError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get<
        ApiResponse<{
          otp_required: boolean;
          registration_allowed: boolean;
          mobile_verification_mode: string;
          message: string;
        }>
      >('/auth/registration-config')
      .then((res) => {
        if (!active) return;
        setOtpRequired(res.data.data.otp_required);
        setRegistrationAllowed(res.data.data.registration_allowed);
        setPolicyMessage(res.data.data.message);
      })
      .catch(() => {
        // Fallback keeps safe deferred informational UI until backend responds
      });
    return () => {
      active = false;
    };
  }, []);

  const [uploadedDocs, setUploadedDocs] = useState<Partial<Record<DocumentType, { name: string; source: 'UPLOAD' | 'CAMERA'; previewUrl?: string; mimeType?: string }>>>({});
  const [uploadingType, setUploadingType] = useState<DocumentType | null>(null);
  const [cameraTarget, setCameraTarget] = useState<(typeof REQUIRED_DOCS)[number] | null>(null);
  const [shopLocation, setShopLocation] = useState<SelectedLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DetailsFormInput, unknown, DetailsFormValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: {
      years_of_experience: 0,
      state: '',
    },
  });
  const selectedState = watch('state') || '';
  const watchedAddress = watch('workshop_address') || '';
  const watchedCity = watch('city') || '';

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpCooldown]);

  const handleSendOtp = async () => {
    setStepError(null);
    const digits = mobile.replace(/\D+/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setStepError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setBusy(true);
    try {
      const res = await api.post<
        ApiResponse<{ masked_mobile: string; resend_cooldown_seconds: number; delivery_channel: string; dev_otp?: string }>
      >('/otp/send', {
        mobile: digits,
        purpose: 'TECHNICIAN_REGISTRATION',
      });
      setOtpSentInfo(res.data.message);
      setDevOtp(res.data.data.dev_otp ?? null);
      setOtpCooldown(res.data.data.resend_cooldown_seconds || 15);
      showToast('success', 'OTP Generated', res.data.data.dev_otp ? `Dev OTP: ${res.data.data.dev_otp}` : res.data.message);
    } catch (err) {
      const msg = extractApiError(err, 'Unable to send OTP.');
      setStepError(msg);
      showToast('error', 'OTP Error', msg);
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    setStepError(null);
    const digits = mobile.replace(/\D+/g, '');
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setStepError('Enter the 6-digit OTP code.');
      return;
    }

    setBusy(true);
    try {
      const res = await api.post<
        ApiResponse<{ otp_verification_token: string; mobile: string }>
      >('/otp/verify', {
        mobile: digits,
        otp: otpCode.trim(),
        purpose: 'TECHNICIAN_REGISTRATION',
      });
      setOtpToken(res.data.data.otp_verification_token);
      setMobile(res.data.data.mobile);
      setStep(2);
      showToast('success', 'Mobile Verified', 'Proceed with your workshop registration details.');
    } catch (err) {
      setStepError(extractApiError(err, 'Invalid or expired OTP.'));
    } finally {
      setBusy(false);
    }
  };

  const handleContinueWithoutOtp = () => {
    setStepError(null);
    const digits = mobile.replace(/\D+/g, '');
    const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    if (!/^[6-9]\d{9}$/.test(normalized)) {
      setStepError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setMobile(normalized);
    setStep(2);
  };

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  const handleCreateAccount = async (values: DetailsFormValues) => {
    if (busy) return;
    if (!termsAccepted) {
      setTermsError('தொடர Terms & Conditions மற்றும் Privacy Policy-ஐ ஏற்றுக்கொள்ளவும்.');
      showToast('error', 'Acceptance Required', 'Please accept the Terms & Conditions and Privacy Policy.');
      return;
    }
    setTermsError(null);
    if (otpRequired && !otpToken) {
      setStepError('Please verify your mobile number via OTP first.');
      setStep(1);
      return;
    }
    setLocationError(null);
    setStepError(null);
    setBusy(true);
    try {
      const payload = {
        ...values,
        mobile,
        terms_accepted: true,
        latitude: shopLocation ? shopLocation.latitude : null,
        longitude: shopLocation ? shopLocation.longitude : null,
        selected_address: shopLocation ? shopLocation.selectedAddress : null,
        ...(otpRequired && otpToken ? { otp_verification_token: otpToken } : {}),
      };
      const res = await api.post<ApiResponse<{ token: string; user: AuthUser }>>(
        '/auth/register-technician',
        payload,
      );
      // Keep token ONLY in memory for Step 3 document uploads — NEVER auto-login or save to localStorage!
      setTempUploadToken(res.data.data.token);
      const profId = res.data.data.user.technician_profile?.id;
      if (profId) setApplicationRef(`TECH-${String(profId).padStart(5, '0')}`);
      setStep(3);
      showToast('success', 'Details Saved', 'Now upload all 4 mandatory verification documents.');
    } catch (err) {
      const msg = extractApiError(err, 'Registration failed. Review your details and retry.');
      setStepError(msg);
      showToast('error', 'Registration Failed', msg);
    } finally {
      setBusy(false);
    }
  };

  const handleInvalidStep2 = (errs: Record<string, { message?: string }>) => {
    const flat: Record<string, string> = {};
    for (const [k, v] of Object.entries(errs)) {
      if (v?.message) flat[k] = v.message;
    }
    const firstMsg = focusFirstInvalid(flat);
    showToast('error', 'Please Fix Highlighted Fields', firstMsg ?? 'Review the form errors and try again.');
  };

  const uploadSingleDocument = async (
    docType: DocumentType,
    file: File,
    source: 'UPLOAD' | 'CAMERA',
    cameraMeta?: { cameraLabel: string; facingMode: 'user' | 'environment' | 'unknown' },
  ) => {
    setStepError(null);
    setUploadingType(docType);
    try {
      const formData = new FormData();
      formData.append('document_type', docType);
      formData.append('file', file);
      formData.append('capture_source', source);
      if (cameraMeta) {
        formData.append('camera_label', cameraMeta.cameraLabel);
        formData.append('facing_mode', cameraMeta.facingMode);
      }

      await api.post('/technician/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(tempUploadToken ? { Authorization: `Bearer ${tempUploadToken}` } : {}),
        },
      });

      const previewUrl = URL.createObjectURL(file);
      setUploadedDocs((prev) => {
        const old = prev[docType]?.previewUrl;
        if (old) URL.revokeObjectURL(old);
        return {
          ...prev,
          [docType]: { name: file.name, source, previewUrl, mimeType: file.type },
        };
      });
      showToast('success', 'Document Uploaded', `${docType.replace(/_/g, ' ')} saved securely.`);
    } catch (err) {
      setStepError(extractApiError(err, 'Document upload failed.'));
    } finally {
      setUploadingType(null);
    }
  };

  const handleCameraConfirm = (result: CameraCaptureResult) => {
    if (!cameraTarget) return;
    void uploadSingleDocument(cameraTarget.type, result.file, 'CAMERA', {
      cameraLabel: result.cameraLabel,
      facingMode: result.facingMode,
    });
  };

  const allUploaded = REQUIRED_DOCS.every((d) => Boolean(uploadedDocs[d.type]));

  const handleFinalSubmit = async () => {
    setStepError(null);
    setBusy(true);
    try {
      const authHeader = tempUploadToken ? { Authorization: `Bearer ${tempUploadToken}` } : undefined;
      await api.post('/technician/verification/submit', undefined, { headers: authHeader });
      // Immediately revoke temporary upload token so registrant has NO session or dashboard access!
      if (tempUploadToken) {
        await api.post('/auth/logout', undefined, { headers: authHeader }).catch(() => undefined);
        setTempUploadToken(null);
      }
      setStep(4);
      showToast('success', 'Registration Submitted', 'Your application is pending Super Admin verification.');
    } catch (err) {
      setStepError(extractApiError(err, 'Unable to submit for verification.'));
    } finally {
      setBusy(false);
    }
  };

  const stepItems = [
    { num: 1, label: 'Mobile Number' },
    { num: 2, label: 'Workshop Details' },
    { num: 3, label: 'Documents & Selfie' },
    { num: 4, label: 'Submitted' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7F5] py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <BrandLogo />
          <Link
            to="/login"
            className="text-xs font-medium text-[#147D72] hover:underline inline-flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Already registered? Sign in
          </Link>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {stepItems.map((item) => {
            const active = step === item.num;
            const completed = step > item.num;
            return (
              <div
                key={item.num}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center gap-2.5 text-xs ${
                  active
                    ? 'bg-[#102A35] text-white border-[#102A35]'
                    : completed
                      ? 'bg-[#E8F4F2] text-[#147D72] border-[#147D72]/30'
                      : 'bg-white text-[#5A6B7C] border-[#E2EAE6]'
                }`}
              >
                <span
                  className={`h-5.5 w-5.5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                    active
                      ? 'bg-[#35B7A1] text-[#102A35]'
                      : completed
                        ? 'bg-[#147D72] text-white'
                        : 'bg-[#F4F7F5] text-[#5A6B7C]'
                  }`}
                >
                  {completed ? <CheckCircle2 className="h-3.5 w-3.5" /> : item.num}
                </span>
                <span className="font-medium truncate">{item.label}</span>
              </div>
            );
          })}
        </div>

        {stepError && <Alert variant="danger">{stepError}</Alert>}

        {/* Step 1: Mobile Number (OTP Active or Deferred) */}
        {step === 1 && (
          <Card>
            <CardHeader
              title="Step 1: Mobile Number"
              description={
                otpRequired
                  ? 'Mobile OTP verification is required before creating a technician buyer account.'
                  : 'Enter your workshop mobile number to begin registration.'
              }
            />
            <CardContent className="space-y-5 max-w-lg">
              {!registrationAllowed ? (
                <Alert variant="warning" title="Registration Temporarily Paused">
                  {policyMessage}
                </Alert>
              ) : (
                <>
                  {!otpRequired && (
                    <Alert variant="info" title="OTP Verification Deferred">
                      {policyMessage}
                    </Alert>
                  )}

                  <Input
                    label="Mobile Number (10 digits)"
                    placeholder="e.g. 9876543210"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D+/g, '').slice(0, 10))}
                    leftIcon={<Smartphone className="h-4 w-4" />}
                    required
                  />

                  {otpRequired ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Button
                          variant="primary"
                          onClick={handleSendOtp}
                          isLoading={busy && !otpSentInfo}
                          disabled={otpCooldown > 0 || busy}
                        >
                          {otpCooldown > 0
                            ? `Resend in ${otpCooldown}s`
                            : otpSentInfo
                              ? 'Resend OTP'
                              : 'Send OTP'}
                        </Button>
                      </div>

                      {otpSentInfo && (
                        <>
                          <Alert variant="info" title={`OTP Sent to ${mobile}`}>
                            <p>{otpSentInfo}</p>
                            {devOtp && (
                              <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#102A35] text-white px-3 py-1.5 font-mono text-sm font-bold tracking-[0.2em]">
                                <span className="text-[10px] font-sans uppercase tracking-wider text-[#D9B77E]">Dev OTP:</span>
                                {devOtp}
                              </div>
                            )}
                          </Alert>
                          <Input
                            label="Enter 6-Digit OTP"
                            placeholder="••••••"
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D+/g, ''))}
                            required
                          />
                          <Button
                            variant="secondary"
                            onClick={handleVerifyOtp}
                            isLoading={busy}
                            rightIcon={<ArrowRight className="h-4 w-4" />}
                          >
                            Verify OTP &amp; Continue
                          </Button>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <Button
                        variant="secondary"
                        onClick={handleContinueWithoutOtp}
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                      >
                        Continue
                      </Button>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 2: Registration Form */}
        {step === 2 && (
          <Card>
            <CardHeader
              title="Step 2: Workshop & Account Details"
              description={`Verified mobile: ${mobile}. Provide accurate details matching your uploaded documents.`}
            />
            <CardContent>
              <form onSubmit={handleSubmit(handleCreateAccount, handleInvalidStep2)} className="space-y-4" noValidate>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="Full Name" required error={errors.name?.message} {...register('name')} />
                  <Input label="Email Address" type="email" required error={errors.email?.message} {...register('email')} />
                  <Input label="Workshop / Shop Name" required error={errors.workshop_name?.message} {...register('workshop_name')} />
                  <Input label="Years of Experience" type="number" required error={errors.years_of_experience?.message} {...register('years_of_experience')} />
                </div>

                <Textarea
                  label="Shop / Workshop Address"
                  required
                  error={errors.workshop_address?.message}
                  {...register('workshop_address')}
                />

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Input label="City" required error={errors.city?.message} {...register('city')} />
                  <Input label="District" required error={errors.district?.message} {...register('district')} />
                  <SearchableSelect
                    name="state"
                    label="State / Union Territory"
                    required
                    placeholder="Search state..."
                    value={selectedState}
                    error={errors.state?.message}
                    options={INDIAN_STATES_AND_UTS.map((st) => ({ value: st, label: st }))}
                    onChange={(val) => setValue('state', val, { shouldValidate: true })}
                  />
                  <Input
                    label="Pincode"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    error={errors.pincode?.message}
                    {...register('pincode', {
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(/\D+/g, '').slice(0, 6);
                      },
                    })}
                  />
                </div>

                <div className="pt-2 border-t border-[#E2EAE6]">
                  <LocationPicker
                    value={shopLocation}
                    addressContext={[watchedAddress, watchedCity].filter(Boolean).join(', ')}
                    stateContext={selectedState}
                    onChange={(loc) => {
                      setShopLocation(loc);
                      setLocationError(null);
                    }}
                    error={locationError ?? undefined}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="GSTIN (Optional)" placeholder="15-character GSTIN" error={errors.gstin?.message} {...register('gstin')} />
                  <Input label="Business Details (Optional)" placeholder="Vehicle specialties, bays, services..." error={errors.business_details?.message} {...register('business_details')} />
                </div>

                <div className="space-y-3 pt-3 border-t border-[var(--color-border)]">
                  <label className="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)]/60 p-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => {
                        setTermsAccepted(e.target.checked);
                        if (e.target.checked) setTermsError(null);
                      }}
                      className="h-4 w-4 mt-0.5 accent-[var(--color-secondary)] shrink-0"
                    />
                    <span className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      <strong>நான் வழங்கிய தகவல்கள் சரியானவை என்பதை உறுதிப்படுத்துகிறேன்.</strong>
                      <br />
                      VRepair{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setLegalModal('terms');
                        }}
                        className="underline font-semibold text-[var(--color-link)] cursor-pointer"
                      >
                        Terms &amp; Conditions
                      </button>{' '}
                      மற்றும்{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setLegalModal('privacy');
                        }}
                        className="underline font-semibold text-[var(--color-link)] cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                      -ஐ படித்து ஏற்றுக்கொள்கிறேன்.
                    </span>
                  </label>
                  {termsError && <p className="text-xs text-[#B42318] font-medium">{termsError}</p>}

                  <div className="flex items-center justify-end gap-2.5">
                    <Button
                      type="submit"
                      variant="secondary"
                      size="lg"
                      isLoading={busy}
                      disabled={!termsAccepted}
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Create Account &amp; Upload Documents
                    </Button>
                  </div>
                </div>
              </form>
              <Modal
                open={legalModal !== null}
                onClose={() => setLegalModal(null)}
                title={legalModal === 'privacy' ? 'VRepair Privacy Policy' : 'VRepair Terms & Conditions'}
              >
                <div className="space-y-3 text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  {legalModal === 'privacy' ? (
                    <>
                      <p>VRepair stores technician KYC documents, part photos, and optional voice recordings privately for order verification and fulfilment only.</p>
                      <p>Private identity documents are never shared with external AI services or exposed via public links.</p>
                      <p>You may request corrections to your workshop details through My Profile or Super Admin support.</p>
                    </>
                  ) : (
                    <>
                      <p>By registering on VRepair, you confirm that your workshop information and submitted documents are genuine and accurate.</p>
                      <p>Accounts are activated after Super Admin verification. Orders, quotations, taxes, and returns follow the approved quotation terms.</p>
                      <p>Version: v1.0</p>
                    </>
                  )}
                </div>
              </Modal>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Mandatory Documents + Live Camera Capture */}
        {step === 3 && (
          <Card>
            <CardHeader
              title="Step 3: Mandatory Verification Documents"
              description="Upload all 4 documents securely to private storage. Identity proofs are never exposed publicly."
            />
            <CardContent className="space-y-4">
              {REQUIRED_DOCS.map((doc) => {
                const uploaded = uploadedDocs[doc.type];
                const isUploading = uploadingType === doc.type;
                const isPhoto = doc.type === 'LIVE_SELFIE' || doc.type === 'WORKSHOP_FRONT';
                return (
                  <div
                    key={doc.type}
                    className={`rounded-xl border p-4 space-y-3 ${
                      uploaded ? 'border-[#147D72]/30 bg-white' : 'border-[#E2EAE6] bg-[#F4F7F5]/45'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#102A35]">{doc.label}</p>
                        {!uploaded && <p className="text-xs text-[#5A6B7C]">{doc.hint}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        {uploaded ? (
                          <Badge variant="emerald" dot>
                            <FileCheck2 className="h-3 w-3" />
                            {uploaded.source === 'CAMERA' ? 'Captured' : 'Uploaded'}
                          </Badge>
                        ) : (
                          <>
                            <Badge variant="champagne" dot>Required</Badge>
                            <Button
                              variant={doc.preferCamera ? 'secondary' : 'outline'}
                              size="sm"
                              disabled={isUploading}
                              onClick={() => setCameraTarget(doc)}
                              leftIcon={<Camera className="h-3.5 w-3.5" />}
                            >
                              Use Camera
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {uploaded ? (
                      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/45 p-3">
                        {uploaded.previewUrl && uploaded.mimeType === 'application/pdf' ? (
                          <iframe src={uploaded.previewUrl} title={uploaded.name} className="h-24 w-32 rounded border border-[#E2EAE6] bg-white" />
                        ) : uploaded.previewUrl ? (
                          <img src={uploaded.previewUrl} alt={doc.label} className="h-20 w-20 rounded-lg object-cover border border-[#CBD8D2] bg-white" />
                        ) : null}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <p className="text-xs font-semibold text-[#102A35] truncate">{uploaded.name}</p>
                          <p className="text-[11px] text-[#147D72]">
                            Saved securely via {uploaded.source === 'CAMERA' ? 'Live Camera' : 'File Upload'}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            {doc.cameraOnly ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isUploading}
                                onClick={() => setCameraTarget(doc)}
                                leftIcon={<Camera className="h-3.5 w-3.5" />}
                              >
                                Change Photo
                              </Button>
                            ) : (
                              <>
                                <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD8D2] bg-white px-3 py-1.5 text-xs font-medium text-[#102A35] hover:bg-[#F4F7F5] cursor-pointer">
                                  <span>{isPhoto ? 'Change Photo' : 'Change Document'}</span>
                                  <input
                                    type="file"
                                    className="hidden"
                                    accept={
                                      doc.allowsPdf
                                        ? 'image/jpeg,image/png,image/webp,application/pdf'
                                        : 'image/jpeg,image/png,image/webp'
                                    }
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) void uploadSingleDocument(doc.type, f, 'UPLOAD');
                                      e.currentTarget.value = '';
                                    }}
                                  />
                                </label>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={isUploading}
                                  onClick={() => setCameraTarget(doc)}
                                  leftIcon={<Camera className="h-3.5 w-3.5" />}
                                >
                                  Retake with Camera
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : doc.cameraOnly ? (
                      <p className="text-xs text-[#5A6B7C]">
                        Click <strong>Use Camera</strong> above to take your live selfie. File upload is not permitted for this step.
                      </p>
                    ) : (
                      <FileUpload
                        label="Or upload file from device"
                        accept={
                          doc.allowsPdf
                            ? 'image/jpeg,image/png,image/webp,application/pdf'
                            : 'image/jpeg,image/png,image/webp'
                        }
                        value={null}
                        onChange={(file) => {
                          if (file) void uploadSingleDocument(doc.type, file, 'UPLOAD');
                        }}
                      />
                    )}
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#E2EAE6]">
                <Button
                  variant="primary"
                  size="lg"
                  disabled={!allUploaded}
                  isLoading={busy}
                  onClick={handleFinalSubmit}
                  leftIcon={<ShieldCheck className="h-4 w-4" />}
                >
                  Submit for Super Admin Verification
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Success (NO auto-login, NO dashboard redirect — ONLY Go to Login!) */}
        {step === 4 && (
          <Card>
            <CardContent className="p-8 text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-[#E8F4F2] text-[#147D72] border border-[#147D72]/25 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-[#102A35]">
                Registration Submitted Successfully
              </h2>
              {applicationRef && (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#147D72]/30 bg-[#E8F4F2] px-3.5 py-1 text-xs font-mono font-semibold text-[#102A35]">
                  <span>Reference: {applicationRef}</span>
                  <span>•</span>
                  <span className="text-[#147D72]">PENDING VERIFICATION</span>
                </div>
              )}
              <p className="text-sm text-[#5A6B7C] max-w-lg mx-auto leading-relaxed">
                Registration successful. Your account is waiting for Super Admin approval. You will receive an email with your login credentials once your application is reviewed and approved.
              </p>
              <div className="pt-2">
                <Button variant="primary" size="lg" onClick={() => navigate('/login', { replace: true })}>
                  Go to Login
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <LiveCameraCapture
        open={Boolean(cameraTarget)}
        onClose={() => setCameraTarget(null)}
        onConfirm={handleCameraConfirm}
        title={cameraTarget ? `Capture ${cameraTarget.label}` : 'Capture Photo'}
        preferredFacingMode={cameraTarget?.cameraMode ?? 'environment'}
        filePrefix={cameraTarget?.type.toLowerCase() ?? 'document'}
      />
    </div>
  );
}
