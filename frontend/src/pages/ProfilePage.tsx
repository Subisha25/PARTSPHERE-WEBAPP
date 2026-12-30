import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  KeyRound,
  LogOut,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { extractApiError, formatDateTime, formatStatusLabel } from '../lib/utils';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  ConfirmDialog,
  Input,
  StatusBadge,
  useToast,
} from '../components/ui';

interface ProfileData {
  id: number;
  name: string;
  email: string;
  mobile: string | null;
  role: string;
  is_active: boolean;
  has_profile_photo: boolean;
  must_change_password: boolean;
  password_changed_at: string | null;
  last_login_at: string | null;
  created_at: string;
}

interface SecurityData {
  last_login_at: string | null;
  password_changed_at: string | null;
  must_change_password: boolean;
  sessions: Array<{
    id: number;
    name: string;
    is_current: boolean;
    last_used_at: string | null;
    created_at: string;
  }>;
  login_history: Array<{
    id: number;
    action: string;
    description: string | null;
    ip_address: string | null;
    created_at: string;
  }>;
}

export function ProfilePage() {
  const { updateUser, refreshUser, logout } = useAuth();
  const { showToast } = useToast();
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [security, setSecurity] = useState<SecurityData | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({ name: '', email: '', mobile: '', current_password: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [revokeOthersOpen, setRevokeOthersOpen] = useState(false);
  const [revoking, setRevoking] = useState(false);

  const loadPhotoBlob = async (hasPhoto: boolean) => {
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    if (!hasPhoto) return;
    try {
      const res = await api.get<Blob>('/profile/photo', { responseType: 'blob' });
      setPhotoUrl(URL.createObjectURL(res.data));
    } catch {
      setPhotoUrl(null);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, sRes] = await Promise.all([
        api.get<ApiResponse<ProfileData>>('/profile'),
        api.get<ApiResponse<SecurityData>>('/profile/security'),
      ]);
      setProfile(pRes.data.data);
      setSecurity(sRes.data.data);
      setForm({
        name: pRes.data.data.name,
        email: pRes.data.data.email,
        mobile: pRes.data.data.mobile ?? '',
        current_password: '',
      });
      await loadPhotoBlob(pRes.data.data.has_profile_photo);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load profile information.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sensitiveChanged =
    profile !== null &&
    (form.email.trim().toLowerCase() !== profile.email.toLowerCase() ||
      form.mobile.trim() !== (profile.mobile ?? ''));

  const extractFieldErrors = (err: unknown): Record<string, string> => {
    const out: Record<string, string> = {};
    if (typeof err === 'object' && err !== null && 'response' in err) {
      const errors = (err as { response?: { data?: { errors?: Record<string, string[]> } } }).response?.data?.errors;
      if (errors) {
        for (const [k, vals] of Object.entries(errors)) {
          if (vals?.[0]) out[k] = vals[0];
        }
      }
    }
    return out;
  };

  const handleSaveProfile = async () => {
    const clientErrors: Record<string, string> = {};
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim().toLowerCase();
    const trimmedMobile = form.mobile.trim();

    if (trimmedName.length < 2) clientErrors.name = 'Full name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) clientErrors.email = 'Enter a valid email address.';
    if (!/^\d{10}$/.test(trimmedMobile)) clientErrors.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (sensitiveChanged && !form.current_password) {
      clientErrors.current_password = 'Enter your current password to confirm email or mobile changes.';
    }

    if (Object.keys(clientErrors).length > 0) {
      setProfileErrors(clientErrors);
      setProfileSuccess(null);
      return;
    }

    setSavingProfile(true);
    setError(null);
    setProfileErrors({});
    setProfileSuccess(null);
    try {
      const res = await api.put<ApiResponse<ProfileData>>('/profile', {
        name: trimmedName,
        email: trimmedEmail,
        mobile: trimmedMobile,
        current_password: sensitiveChanged ? form.current_password : undefined,
      });
      const updated = res.data.data;
      setProfile(updated);
      setForm({
        name: updated.name,
        email: updated.email,
        mobile: updated.mobile ?? '',
        current_password: '',
      });
      // Immediately reflect updated name/email/mobile across header, sidebar, and dashboard
      updateUser({
        name: updated.name,
        email: updated.email,
        mobile: updated.mobile,
        has_profile_photo: updated.has_profile_photo,
        must_change_password: updated.must_change_password,
      });
      void refreshUser();
      setProfileSuccess(`Profile saved. Active account email: ${updated.email}`);
      showToast('success', 'Profile Updated', `Saved to database (${updated.email}).`);
    } catch (err) {
      const fields = extractFieldErrors(err);
      setProfileErrors(fields);
      setError(extractApiError(err, 'Unable to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadPhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const res = await api.post<ApiResponse<ProfileData>>('/profile/photo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(res.data.data);
      await loadPhotoBlob(true);
      await refreshUser();
      showToast('success', 'Photo Updated', 'Stored securely in private storage.');
    } catch (err) {
      setError(extractApiError(err, 'Profile photo upload failed.'));
    }
  };

  const handleRemovePhoto = async () => {
    setError(null);
    try {
      const res = await api.delete<ApiResponse<ProfileData>>('/profile/photo');
      setProfile(res.data.data);
      await loadPhotoBlob(false);
      await refreshUser();
      showToast('info', 'Photo Removed', 'Reverted to account initials.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to remove photo.'));
    }
  };

  const handleChangePassword = async () => {
    const clientErrors: Record<string, string> = {};
    if (!pwForm.current_password) clientErrors.current_password = 'Enter your current password.';
    if (pwForm.new_password.length < 8) clientErrors.new_password = 'Password must be at least 8 characters.';
    if (pwForm.new_password !== pwForm.new_password_confirmation) {
      clientErrors.new_password_confirmation = 'Passwords do not match.';
    }
    if (Object.keys(clientErrors).length > 0) {
      setPwErrors(clientErrors);
      return;
    }

    setSavingPassword(true);
    setError(null);
    setPwErrors({});
    try {
      const res = await api.post<ApiResponse<ProfileData>>('/profile/change-password', pwForm);
      setProfile(res.data.data);
      setPwForm({ current_password: '', new_password: '', new_password_confirmation: '' });
      updateUser({ must_change_password: res.data.data.must_change_password });
      await refreshUser();
      const sRes = await api.get<ApiResponse<SecurityData>>('/profile/security');
      setSecurity(sRes.data.data);
      showToast('success', 'Password Changed', 'All other active sessions were signed out.');
    } catch (err) {
      setPwErrors(extractFieldErrors(err));
      setError(extractApiError(err, 'Password change failed.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogoutOthers = async () => {
    setRevoking(true);
    try {
      const res = await api.post<ApiResponse<{ revoked_count: number }>>('/profile/logout-others');
      setRevokeOthersOpen(false);
      const sRes = await api.get<ApiResponse<SecurityData>>('/profile/security');
      setSecurity(sRes.data.data);
      showToast('success', 'Sessions Revoked', res.data.message);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setRevoking(false);
    }
  };

  const initials = (profile?.name ?? 'PS')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div>
          <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-[#147D72]" />
            Account Profile &amp; Security
          </h1>
          <p className="text-xs text-[#5A6B7C] mt-0.5">
            Manage your database-backed identity, profile photo, password, active sessions, and login history.
          </p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading && !profile ? (
          <Card><CardContent className="h-40 animate-pulse bg-[#F4F7F5]" /></Card>
        ) : profile && (
          <>
            <div className="grid lg:grid-cols-3 gap-5">
              {/* Summary & Photo Card */}
              <Card>
                <CardHeader title="Account Summary" />
                <CardContent className="space-y-4 text-xs">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl border border-[#E2EAE6] bg-[#102A35] text-white flex items-center justify-center overflow-hidden shrink-0 text-lg font-bold">
                      {photoUrl ? (
                        <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" />
                      ) : (
                        initials
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold text-[#102A35]">{profile.name}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge status={profile.role} />
                        <Badge variant={profile.is_active ? 'emerald' : 'danger'} dot>
                          {profile.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => void handleUploadPhoto(e.target.files?.[0])}
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => photoInputRef.current?.click()}
                      leftIcon={<Camera className="h-3.5 w-3.5" />}
                    >
                      {profile.has_profile_photo ? 'Change Photo' : 'Upload Photo'}
                    </Button>
                    {profile.has_profile_photo && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRemovePhoto}
                        leftIcon={<Trash2 className="h-3.5 w-3.5 text-[#B42318]" />}
                      >
                        Remove
                      </Button>
                    )}
                  </div>

                  <div className="space-y-2 pt-3 border-t border-[#E2EAE6]">
                    {[
                      { label: 'Role', value: formatStatusLabel(profile.role) },
                      { label: 'Created', value: formatDateTime(profile.created_at) },
                      { label: 'Last Login', value: formatDateTime(profile.last_login_at) },
                      { label: 'Password Changed', value: formatDateTime(profile.password_changed_at) },
                    ].map((row) => (
                      <div key={row.label} className="flex justify-between gap-2">
                        <span className="text-[#5A6B7C]">{row.label}</span>
                        <span className="font-mono text-[11px] text-[#102A35]">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Edit Profile */}
              <Card className="lg:col-span-2">
                <CardHeader
                  title="Profile Details"
                  description="Email and mobile number changes require current password re-authentication."
                />
                <CardContent className="space-y-4">
                  {profileSuccess && <Alert variant="success">{profileSuccess}</Alert>}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="Full Name"
                      required
                      value={form.name}
                      error={profileErrors.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        setProfileErrors((prev) => ({ ...prev, name: '' }));
                      }}
                    />
                    <Input
                      label="Mobile Number"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={form.mobile}
                      error={profileErrors.mobile}
                      onChange={(e) => {
                        setForm({ ...form, mobile: e.target.value.replace(/\D+/g, '').slice(0, 10) });
                        setProfileErrors((prev) => ({ ...prev, mobile: '' }));
                      }}
                    />
                    <div className="sm:col-span-2">
                      <Input
                        label="Email Address"
                        type="email"
                        required
                        value={form.email}
                        error={profileErrors.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          setProfileErrors((prev) => ({ ...prev, email: '' }));
                        }}
                      />
                    </div>
                  </div>
                  {sensitiveChanged && (
                    <Input
                      label="Current Password (Required for Email/Mobile Change)"
                      type="password"
                      required
                      value={form.current_password}
                      error={profileErrors.current_password}
                      hint="Changing your login email or mobile requires confirming your current password."
                      onChange={(e) => {
                        setForm({ ...form, current_password: e.target.value });
                        setProfileErrors((prev) => ({ ...prev, current_password: '' }));
                      }}
                    />
                  )}
                  <div className="flex justify-end">
                    <Button variant="secondary" isLoading={savingProfile} onClick={handleSaveProfile}>
                      Save Profile Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Change Password */}
            <Card id="change-password">
              <CardHeader
                title="Change Password"
                description="Minimum 8 characters with uppercase, lowercase, and numbers. Revokes all other active sessions."
              />
              <CardContent className="grid sm:grid-cols-3 gap-4 items-start">
                <Input
                  label="Current Password"
                  type="password"
                  required
                  value={pwForm.current_password}
                  error={pwErrors.current_password}
                  onChange={(e) => {
                    setPwForm({ ...pwForm, current_password: e.target.value });
                    setPwErrors((prev) => ({ ...prev, current_password: '' }));
                  }}
                />
                <Input
                  label="New Password"
                  type="password"
                  required
                  value={pwForm.new_password}
                  error={pwErrors.new_password}
                  onChange={(e) => {
                    setPwForm({ ...pwForm, new_password: e.target.value });
                    setPwErrors((prev) => ({ ...prev, new_password: '' }));
                  }}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  required
                  value={pwForm.new_password_confirmation}
                  error={pwErrors.new_password_confirmation}
                  onChange={(e) => {
                    setPwForm({ ...pwForm, new_password_confirmation: e.target.value });
                    setPwErrors((prev) => ({ ...prev, new_password_confirmation: '' }));
                  }}
                />
                <div className="sm:col-span-3 flex justify-end">
                  <Button
                    variant="primary"
                    isLoading={savingPassword}
                    onClick={handleChangePassword}
                    leftIcon={<KeyRound className="h-4 w-4" />}
                  >
                    Update Password
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Active Sessions & Login History */}
            <div className="grid lg:grid-cols-2 gap-5">
              <Card>
                <CardHeader
                  title="Active Sessions"
                  description="Sanctum API tokens currently active for your account."
                  action={
                    (security?.sessions.length ?? 0) > 1 ? (
                      <Button variant="outline" size="sm" onClick={() => setRevokeOthersOpen(true)} leftIcon={<LogOut className="h-3.5 w-3.5" />}>
                        Sign out others
                      </Button>
                    ) : undefined
                  }
                />
                <CardContent className="p-0">
                  <ul className="divide-y divide-[#E2EAE6]/80">
                    {(security?.sessions ?? []).map((sess) => (
                      <li key={sess.id} className="px-5 py-3 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#147D72]" />
                            <span className="font-medium text-[#102A35]">{sess.name}</span>
                            {sess.is_current && <Badge variant="emerald">Current</Badge>}
                          </div>
                          <p className="text-[11px] text-[#8292A1] font-mono mt-0.5">
                            Last active: {formatDateTime(sess.last_used_at || sess.created_at)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Login & Security History" description="Recent authentication and password change events." />
                <CardContent className="p-0">
                  <ul className="divide-y divide-[#E2EAE6]/80 max-h-72 overflow-y-auto">
                    {(security?.login_history ?? []).map((h) => (
                      <li key={h.id} className="px-5 py-3 flex items-start justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <Badge variant={h.action === 'AUTH_LOGIN_FAILED' ? 'danger' : h.action === 'PASSWORD_CHANGED' ? 'champagne' : 'emerald'}>
                            {h.action}
                          </Badge>
                          <p className="text-[11px] text-[#5A6B7C] mt-1 truncate">{h.description}</p>
                        </div>
                        <span className="text-[11px] font-mono text-[#8292A1] whitespace-nowrap">
                          {formatDateTime(h.created_at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </>
        )}
        <div className="pt-2">
          <Button
            variant="outline"
            className="w-full sm:w-auto border-[#FECDCA] text-[#B42318] hover:bg-[#FEF3F2]"
            onClick={() => setConfirmSignOut(true)}
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Sign Out
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        onConfirm={async () => {
          setSigningOut(true);
          try {
            await logout();
          } finally {
            setSigningOut(false);
          }
        }}
        title="Sign out of VRepair?"
        description="Your current session token will be revoked on the server."
        confirmLabel="Sign out"
        variant="danger"
        isLoading={signingOut}
      />

      <ConfirmDialog
        open={revokeOthersOpen}
        onClose={() => setRevokeOthersOpen(false)}
        onConfirm={handleLogoutOthers}
        title="Sign out all other sessions?"
        description="Every other active token/device for your account will be revoked immediately. Your current session will remain signed in."
        confirmLabel="Revoke Other Sessions"
        variant="danger"
        isLoading={revoking}
      />
    </AppLayout>
  );
}
