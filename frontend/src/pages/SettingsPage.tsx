import { useEffect, useState } from 'react';
import { Mail, Save, Send } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatStatusLabel } from '../lib/utils';
import type { ApiResponse, SystemSetting } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  useToast,
} from '../components/ui';

interface MailStatus {
  mailer: string;
  smtp_configured: boolean;
  host: string | null;
  port: number | null;
  encryption: string;
  username_set: boolean;
  password_set: boolean;
  from_address: string;
  from_name: string;
  queue_enabled: boolean;
  missing_settings: string[];
}

export function SettingsPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [mailStatus, setMailStatus] = useState<MailStatus | null>(null);
  const [testEmail, setTestEmail] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ tone: 'success' | 'info' | 'danger'; message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const [settingsRes, mailRes] = await Promise.all([
        api.get<ApiResponse<SystemSetting[]>>('/admin/settings'),
        api.get<ApiResponse<MailStatus>>('/admin/mail/status'),
      ]);
      setSettings(settingsRes.data.data);
      setMailStatus(mailRes.data.data);
      const initial: Record<string, string> = {};
      for (const item of settingsRes.data.data) {
        initial[item.key] = item.value ?? '';
      }
      setDrafts(initial);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load platform settings.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = settings.map((item) => ({
        key: item.key,
        value: drafts[item.key] ?? '',
      }));
      const response = await api.put<ApiResponse<SystemSetting[]>>('/admin/settings', {
        settings: payload,
      });
      setSettings(response.data.data);
      showToast('success', 'Settings saved', 'Platform configuration has been updated and logged.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to save platform settings.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTest(true);
    setTestResult(null);
    try {
      const res = await api.post<ApiResponse<{ real_smtp_delivery: boolean }>>('/admin/mail/test', {
        recipient_email: testEmail.trim(),
      });
      setTestResult({
        tone: res.data.data.real_smtp_delivery ? 'success' : 'info',
        message: res.data.message,
      });
      showToast('success', 'Test Email Processed', res.data.message);
    } catch (err) {
      const msg = extractApiError(err, 'Failed to send test email.');
      setTestResult({ tone: 'danger', message: msg });
    } finally {
      setSendingTest(false);
    }
  };

  const groups = settings.reduce<Record<string, SystemSetting[]>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35]">System Settings</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Configure company profile, GST defaults, invoice prefixes, offline payments, and outbound SMTP diagnostics.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={handleSave}
            isLoading={saving}
            disabled={loading || settings.length === 0}
            leftIcon={<Save className="h-4 w-4" />}
          >
            Save Changes
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* SMTP Status & Test Email Card */}
        {mailStatus && (
          <Card>
            <CardHeader
              title="Email & SMTP Configuration Status"
              description="Credentials are managed exclusively via backend/.env and are never exposed in the browser."
              action={
                <Badge variant={mailStatus.smtp_configured ? 'emerald' : 'champagne'} dot>
                  {mailStatus.smtp_configured ? 'SMTP Configured' : `Driver: ${mailStatus.mailer}`}
                </Badge>
              }
            />
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {[
                  { label: 'MAIL_MAILER', value: mailStatus.mailer },
                  { label: 'MAIL_HOST', value: mailStatus.host || '—' },
                  { label: 'MAIL_PORT', value: mailStatus.port ? String(mailStatus.port) : '—' },
                  { label: 'MAIL_ENCRYPTION', value: mailStatus.encryption },
                  { label: 'MAIL_USERNAME', value: mailStatus.username_set ? 'Configured' : 'Not Set' },
                  { label: 'MAIL_PASSWORD', value: mailStatus.password_set ? 'Configured' : 'Not Set' },
                  { label: 'MAIL_FROM_ADDRESS', value: mailStatus.from_address || '—' },
                  { label: 'Queue Mode', value: mailStatus.queue_enabled ? 'Async Queue' : 'Sync Fallback' },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/50 p-2.5">
                    <p className="text-[10px] font-mono text-[#8292A1]">{item.label}</p>
                    <p className="text-xs font-semibold text-[#102A35] mt-0.5 truncate">{item.value}</p>
                  </div>
                ))}
              </div>

              {mailStatus.missing_settings.length > 0 && (
                <Alert variant="warning" title="Live SMTP Settings Required for Inbox Delivery">
                  Configure these keys in <code>backend/.env</code>: {mailStatus.missing_settings.join(', ')}.
                </Alert>
              )}

              {testResult && <Alert variant={testResult.tone}>{testResult.message}</Alert>}

              <div className="flex flex-col sm:flex-row gap-2.5 sm:items-end pt-2 border-t border-[#E2EAE6]">
                <div className="flex-1 max-w-sm">
                  <Input
                    label="Send Test Email"
                    type="email"
                    placeholder="recipient@example.com"
                    leftIcon={<Mail className="h-4 w-4" />}
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                  />
                </div>
                <Button
                  variant="primary"
                  isLoading={sendingTest}
                  disabled={!testEmail.trim()}
                  onClick={handleSendTestEmail}
                  leftIcon={<Send className="h-4 w-4" />}
                >
                  Send Test Email
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <Card>
            <CardContent className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 rounded-lg bg-[#E2EAE6]/60 animate-pulse" />
              ))}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5">
            {Object.entries(groups).map(([groupName, items]) => (
              <Card key={groupName}>
                <CardHeader
                  title={formatStatusLabel(groupName)}
                  description={`Manage ${groupName.replace(/_/g, ' ')} parameters stored in MySQL.`}
                />
                <CardContent className="grid sm:grid-cols-2 gap-4">
                  {items.map((item) =>
                    item.type === 'boolean' ? (
                      <div
                        key={item.key}
                        className="flex items-start justify-between gap-4 rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/50 p-3.5"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#102A35]">{item.label}</p>
                          {item.description && (
                            <p className="text-[11px] text-[#5A6B7C] mt-0.5">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={drafts[item.key] === 'true' || drafts[item.key] === '1'}
                          onClick={() =>
                            setDrafts((prev) => ({
                              ...prev,
                              [item.key]:
                                prev[item.key] === 'true' || prev[item.key] === '1'
                                  ? 'false'
                                  : 'true',
                            }))
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                            drafts[item.key] === 'true' || drafts[item.key] === '1'
                              ? 'bg-[#147D72]'
                              : 'bg-[#CBD8D2]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                              drafts[item.key] === 'true' || drafts[item.key] === '1'
                                ? 'translate-x-5'
                                : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    ) : (
                      <Input
                        key={item.key}
                        label={item.label}
                        hint={item.description ?? undefined}
                        type={item.type === 'integer' || item.type === 'decimal' ? 'number' : 'text'}
                        value={drafts[item.key] ?? ''}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [item.key]: e.target.value }))
                        }
                      />
                    ),
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
