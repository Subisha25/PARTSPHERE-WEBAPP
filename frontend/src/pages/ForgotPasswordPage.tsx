import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, Send } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import type { ApiResponse } from '../types';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Alert, Button, Input } from '../components/ui';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentMessage(null);
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<ApiResponse<null>>('/auth/forgot-password', { email: email.trim() });
      setSentMessage(res.data.message);
    } catch (err) {
      setError(extractApiError(err, 'Unable to process your request right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-[430px] space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>
          <Link to="/login" className="inline-flex items-center gap-1 text-xs font-medium text-[#147D72] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </div>

        <div className="bg-white border border-[#E2EAE6] rounded-2xl shadow-[0_18px_48px_-20px_rgba(16,42,53,0.18)] p-7 sm:p-8 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147D72] mb-1">
              Account Recovery
            </p>
            <h1 className="font-display text-2xl font-bold text-[#102A35]">Forgot Password</h1>
            <p className="text-xs text-[#5A6B7C] mt-1">
              Enter your registered email address and we will send a secure single-use reset link.
            </p>
          </div>

          {error && <Alert variant="danger">{error}</Alert>}
          {sentMessage && <Alert variant="success">{sentMessage}</Alert>}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <Input
              label="Registered Email Address"
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={submitting}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Send Reset Link
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
