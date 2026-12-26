import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, Store } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import { focusFirstInvalid } from '../lib/validation';
import type { ApiResponse } from '../types';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Alert, Button, Card, CardContent, CardHeader, Input, useToast } from '../components/ui';

interface CreatedSupplier {
  id: number;
  vendor_code: string;
  full_name: string;
  status: string;
}

export function VendorRegisterPage() {
  const { showToast } = useToast();
  const submitLock = useRef(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreatedSupplier | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLock.current) return;

    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.full_name = 'Supplier Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Enter a valid email address.';
    const digits = mobile.replace(/\D+/g, '');
    const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    if (!/^[6-9]\d{9}$/.test(normalized)) errs.mobile = 'Enter a valid 10-digit Indian mobile number.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const first = focusFirstInvalid(errs);
      showToast('error', 'Validation Error', first ?? 'Please fix the highlighted fields.');
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setErrors({});
    try {
      const res = await api.post<ApiResponse<CreatedSupplier>>('/suppliers/register', {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: normalized,
      });
      setCreated(res.data.data);
      showToast('success', 'Application Submitted', 'Your supplier registration is pending verification.');
    } catch (err) {
      if (typeof err === 'object' && err !== null && 'response' in err) {
        const apiErrors = (err as { response?: { data?: { errors?: Record<string, string[]> } } }).response?.data?.errors;
        if (apiErrors) {
          const mapped: Record<string, string> = {};
          for (const [k, vals] of Object.entries(apiErrors)) {
            if (vals?.[0]) mapped[k] = vals[0];
          }
          setErrors(mapped);
          focusFirstInvalid(mapped);
        }
      }
      showToast('error', 'Registration Failed', extractApiError(err, 'Unable to submit registration.'));
    } finally {
      setSubmitting(false);
      submitLock.current = false;
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] py-10 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-medium text-[#5A6B7C] hover:text-[#102A35]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <BrandLogo />
        </div>

        {created ? (
          <Card>
            <CardContent className="p-8 text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-[#E8F4F2] text-[#147D72] border border-[#147D72]/25 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h1 className="text-xl font-bold text-[#102A35]">Registration Submitted</h1>
              <p className="text-sm text-[#5A6B7C] leading-relaxed">
                Thank you, <strong>{created.full_name}</strong>. Your supplier application has been submitted for verification under reference{' '}
                <span className="font-mono font-semibold text-[#102A35]">{created.vendor_code}</span>.
              </p>
              <Alert variant="info">
                <strong>No Supplier Login Created:</strong> Our administration team will review your application and contact you to complete verification.
              </Alert>
              <div className="pt-2">
                <Link to="/">
                  <Button variant="secondary">Return to Website</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader
              title="Supplier Registration"
              description="Submit your basic contact details. Our team handles verification and cataloguing directly."
            />
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <Alert variant="info">
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      Suppliers do <strong>not</strong> receive login credentials. Your application stays pending until verified by Super Admin.
                    </span>
                  </div>
                </Alert>

                <Input
                  name="full_name"
                  label="Supplier Name"
                  required
                  placeholder="Enter your name or business name"
                  value={fullName}
                  error={errors.full_name}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrors((p) => ({ ...p, full_name: '' }));
                  }}
                />
                <Input
                  name="email"
                  label="Email Address"
                  type="email"
                  required
                  placeholder="supplier@example.com"
                  value={email}
                  error={errors.email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((p) => ({ ...p, email: '' }));
                  }}
                />
                <Input
                  name="mobile"
                  label="Mobile Number"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  placeholder="10-digit Indian mobile number"
                  value={mobile}
                  error={errors.mobile}
                  onChange={(e) => {
                    setMobile(e.target.value.replace(/\D+/g, '').slice(0, 10));
                    setErrors((p) => ({ ...p, mobile: '' }));
                  }}
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full mt-2"
                  isLoading={submitting}
                  disabled={submitting}
                  leftIcon={<Store className="h-4 w-4" />}
                >
                  Submit Registration
                </Button>

                <p className="text-center text-xs text-[#5A6B7C] pt-2 border-t border-[#E2EAE6]">
                  Are you a technician?{' '}
                  <Link to="/register" className="text-[#147D72] font-medium hover:underline">Register as Technician</Link>
                </p>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
