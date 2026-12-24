import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import type { ApiResponse } from '../types';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Alert, Button, Input } from '../components/ui';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token || !email) {
      setError('Invalid password reset link. Please request a new reset email.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post<ApiResponse<null>>('/auth/reset-password', {
        email,
        token,
        password,
        password_confirmation: confirm,
      });
      setDone(true);
      setTimeout(() => navigate('/login', { replace: true }), 1800);
    } catch (err) {
      setError(extractApiError(err, 'Could not reset password.'));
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
            <ArrowLeft className="h-3.5 w-3.5" /> Sign In
          </Link>
        </div>

        <div className="bg-white border border-[#E2EAE6] rounded-2xl shadow-[0_18px_48px_-20px_rgba(16,42,53,0.18)] p-7 sm:p-8 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147D72] mb-1">
              Set New Password
            </p>
            <h1 className="font-display text-2xl font-bold text-[#102A35]">Reset Password</h1>
            {email && <p className="text-xs text-[#5A6B7C] mt-1 font-mono">{email}</p>}
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          {done ? (
            <div className="space-y-4">
              <Alert variant="success" title="Password Updated">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Your password has been reset. Redirecting to Sign In...</span>
                </div>
              </Alert>
              <Link to="/login" className="block">
                <Button variant="primary" size="lg" className="w-full">Go to Login</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <Input
                label="New Password"
                type="password"
                required
                autoComplete="new-password"
                placeholder="Min 8 chars, mixed case & number"
                leftIcon={<Lock className="h-4 w-4" />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Input
                label="Confirm New Password"
                type="password"
                required
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                leftIcon={<Lock className="h-4 w-4" />}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={submitting}>
                Save New Password
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
