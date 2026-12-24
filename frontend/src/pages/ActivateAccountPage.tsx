import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, KeyRound, ShieldAlert } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import type { ApiResponse } from '../types';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Alert, Button, Card, CardContent, CardHeader, Input } from '../components/ui';

export function ActivateAccountPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';

  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [activating, setActivating] = useState(false);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setLinkError('Activation token is missing from this link.');
      setChecking(false);
      return undefined;
    }
    api
      .get<ApiResponse<{ name: string; email: string }>>(`/auth/activation/${encodeURIComponent(token)}`)
      .then((res) => {
        if (!active) return;
        setEmail(res.data.data.email);
        setName(res.data.data.name);
      })
      .catch((err) => {
        if (active) setLinkError(extractApiError(err, 'Invalid or expired activation link.'));
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setFormError('Password must be at least 8 characters long.');
      return;
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      setFormError('Include at least one uppercase letter, lowercase letter, and number.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setActivating(true);
    setFormError(null);
    try {
      await api.post('/auth/activate', {
        token,
        password,
        password_confirmation: confirmPassword,
      });
      setActivated(true);
    } catch (err) {
      setFormError(extractApiError(err, 'Could not activate account.'));
    } finally {
      setActivating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <Card>
          <CardHeader
            title="Activate Your Account"
            description="Set a secure password to finish activating your verified PARTSPHERE Technician account."
          />
          <CardContent>
            {checking ? (
              <p className="text-sm text-[#5A6B7C] text-center py-6">Validating activation link...</p>
            ) : linkError ? (
              <div className="space-y-4">
                <Alert variant="danger" title="Activation Link Unavailable">
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{linkError}</span>
                  </div>
                </Alert>
                <div className="text-center">
                  <Link to="/login">
                    <Button variant="outline">Back to Sign In</Button>
                  </Link>
                </div>
              </div>
            ) : activated ? (
              <div className="text-center space-y-4 py-3">
                <div className="h-14 w-14 rounded-2xl bg-[#E8F4F2] text-[#147D72] border border-[#147D72]/25 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="text-lg font-bold text-[#102A35]">Account Activated</h2>
                <p className="text-sm text-[#5A6B7C]">
                  Your password has been saved. You can now sign in with <strong>{email}</strong>.
                </p>
                <Link to="/login">
                  <Button variant="primary" size="lg" className="w-full">Sign In to Technician Dashboard</Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleActivate} className="space-y-4" noValidate>
                {name && <p className="text-xs text-[#5A6B7C]">Welcome, <strong className="text-[#102A35]">{name}</strong>.</p>}
                {formError && <Alert variant="danger">{formError}</Alert>}

                <Input
                  label="Registered Email"
                  type="email"
                  value={email}
                  disabled
                  hint="This email address cannot be edited during activation."
                />
                <Input
                  label="New Password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  hint="Min 8 characters with uppercase, lowercase, and a number."
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={activating} leftIcon={<KeyRound className="h-4 w-4" />}>
                  Activate Account
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
