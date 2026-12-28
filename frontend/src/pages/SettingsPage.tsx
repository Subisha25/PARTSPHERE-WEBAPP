import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Eye,
  LayoutDashboard,
  Palette,
  RotateCcw,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import { useTheme } from '../context/ThemeContext';
import {
  DEFAULT_THEME,
  derivePresetTheme,
  isValidHex,
  THEME_FIELD_GROUPS,
  type AppTheme,
} from '../theme/tokens';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Button, Card, CardContent, CardHeader, Input, useToast } from '../components/ui';

type SettingsTab = 'ui-colours' | 'dashboard';

interface DashboardPrefs {
  compact_kpi_cards: boolean;
  show_quick_actions: boolean;
  show_stock_summary: boolean;
  default_rows_per_page: '10' | '20' | '50';
}

const DASHBOARD_PREFS_KEY = 'partsphere_dashboard_prefs';

const DEFAULT_DASHBOARD_PREFS: DashboardPrefs = {
  compact_kpi_cards: false,
  show_quick_actions: true,
  show_stock_summary: true,
  default_rows_per_page: '10',
};

function loadDashboardPrefs(): DashboardPrefs {
  try {
    const raw = localStorage.getItem(DASHBOARD_PREFS_KEY);
    if (!raw) return DEFAULT_DASHBOARD_PREFS;
    return { ...DEFAULT_DASHBOARD_PREFS, ...(JSON.parse(raw) as Partial<DashboardPrefs>) };
  } catch {
    return DEFAULT_DASHBOARD_PREFS;
  }
}

export function SettingsPage() {
  const { theme, presets, applyTheme, previewTheme, resetTheme } = useTheme();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<SettingsTab>('ui-colours');
  const [draft, setDraft] = useState<AppTheme>(() => ({ ...theme }));
  const [saving, setSaving] = useState(false);
  const [livePreviewEnabled, setLivePreviewEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [dashPrefs, setDashPrefs] = useState<DashboardPrefs>(() => loadDashboardPrefs());

  const updateColour = (key: keyof AppTheme, value: string) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (livePreviewEnabled && isValidHex(value)) {
        previewTheme(next);
      }
      return next;
    });
  };

  const handleToggleLivePreview = () => {
    const nextEnabled = !livePreviewEnabled;
    setLivePreviewEnabled(nextEnabled);
    if (nextEnabled) {
      previewTheme(draft);
    } else {
      previewTheme(theme);
    }
  };

  const handleApplyPreset = (primary: string, accent: string) => {
    const next = derivePresetTheme(primary, accent);
    setDraft(next);
    if (livePreviewEnabled) {
      previewTheme(next);
    }
  };

  const handleResetDefault = () => {
    setDraft({ ...DEFAULT_THEME });
    resetTheme();
    setLivePreviewEnabled(false);
    setError(null);
    showToast('success', 'Theme Reset', 'Default PARTSPHERE theme tokens have been restored.');
  };

  const handleSaveTheme = async () => {
    const invalidKey = (Object.keys(DEFAULT_THEME) as Array<keyof AppTheme>).find(
      (k) => !isValidHex(draft[k]),
    );
    if (invalidKey) {
      const msg = `Enter a valid 6-digit HEX colour for "${invalidKey.replace(/_/g, ' ')}" (e.g. #102A35).`;
      setError(msg);
      showToast('error', 'Invalid Colour', msg);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // Persist core brand colours to backend API without altering backend schema
      await api.put<ApiResponse<{ primary_color: string; accent_color: string }>>('/admin/theme', {
        primary_color: draft.primary_color,
        accent_color: draft.secondary_color,
      });
      // Apply and persist full 24-token centralized palette globally
      applyTheme(draft);
      setLivePreviewEnabled(false);
      showToast('success', 'Theme Saved', 'All UI colour tokens are now applied across public and authenticated pages.');
    } catch (err) {
      const msg = extractApiError(err, 'Could not save theme settings to server.');
      setError(msg);
      showToast('error', 'Save Failed', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDashboardPrefs = () => {
    try {
      localStorage.setItem(DASHBOARD_PREFS_KEY, JSON.stringify(dashPrefs));
      showToast('success', 'Dashboard Settings Saved', 'Your dashboard display preferences have been saved.');
    } catch {
      showToast('error', 'Save Failed', 'Unable to store dashboard preferences in this browser.');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5 max-w-5xl animate-fade-in">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--color-heading)] flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-[var(--color-secondary)]" />
              Settings
            </h1>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              Manage centralized UI colours and dashboard display preferences independently.
            </p>
          </div>

          {activeTab === 'ui-colours' && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={livePreviewEnabled ? 'secondary' : 'outline'}
                size="sm"
                onClick={handleToggleLivePreview}
                leftIcon={<Eye className="h-3.5 w-3.5" />}
              >
                {livePreviewEnabled ? 'Live Preview: ON' : 'Live Preview'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetDefault}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Reset to Default
              </Button>
              <Button
                variant="primary"
                size="sm"
                isLoading={saving}
                onClick={handleSaveTheme}
                leftIcon={<Save className="h-3.5 w-3.5" />}
              >
                Save Theme
              </Button>
            </div>
          )}
        </div>

        {/* Separated Settings Tabs */}
        <div
          role="tablist"
          aria-label="Settings sections"
          className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-card-bg)] p-1 gap-1 shadow-[var(--shadow-xs)]"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'ui-colours'}
            onClick={() => setActiveTab('ui-colours')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'ui-colours'
                ? 'bg-[var(--color-primary)] text-[var(--color-text-on-primary)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            UI Colours
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-[var(--color-primary)] text-[var(--color-text-on-primary)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-heading)] hover:bg-[var(--color-page-bg)]'
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Dashboard
          </button>
        </div>

        {activeTab === 'ui-colours' ? (
          <div className="space-y-5">
            {error && <Alert variant="danger">{error}</Alert>}

            {/* Quick Presets */}
            <Card>
              <CardHeader
                title="Quick Colour Presets"
                description="Apply a balanced starting palette, then fine-tune any individual colour below."
              />
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {presets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleApplyPreset(p.primary, p.accent)}
                      className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)]/60 hover:bg-[var(--color-surface-elevated)] hover:border-[var(--color-secondary)] p-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex shrink-0 overflow-hidden rounded-md border border-black/10">
                        <span className="h-6 w-6" style={{ backgroundColor: p.primary }} />
                        <span className="h-6 w-6" style={{ backgroundColor: p.accent }} />
                      </div>
                      <span className="text-xs font-medium text-[var(--color-heading)]">{p.name}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* All 5 Centralized Colour Groups */}
            {THEME_FIELD_GROUPS.map((group) => (
              <Card key={group.id}>
                <CardHeader title={group.title} description={group.description} />
                <CardContent>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {group.fields.map((field) => {
                      const val = draft[field.key];
                      const safePickerVal = isValidHex(val) ? val : DEFAULT_THEME[field.key];
                      return (
                        <div
                          key={field.key}
                          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)]/45 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={`theme-${field.key}`}
                              className="text-xs font-semibold text-[var(--color-heading)]"
                            >
                              {field.label}
                            </label>
                            <span
                              className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: safePickerVal }}
                              title={val}
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={safePickerVal}
                              onChange={(e) => updateColour(field.key, e.target.value.toUpperCase())}
                              aria-label={`${field.label} colour picker`}
                              className="h-9 w-11 rounded-lg border border-[var(--color-input-border)] cursor-pointer p-0.5 bg-white shrink-0"
                            />
                            <Input
                              id={`theme-${field.key}`}
                              value={val}
                              onChange={(e) => updateColour(field.key, e.target.value.toUpperCase())}
                              className="font-mono text-xs h-9"
                              placeholder="#000000"
                            />
                          </div>
                          <p className="text-[11px] text-[var(--color-text-muted)] leading-snug">
                            {field.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Embedded Live Token Preview */}
            <Card>
              <CardHeader
                title="Live Component Preview"
                description="Preview how headings, buttons, surfaces, inputs, and status indicators render with your selected tokens."
              />
              <CardContent>
                <div
                  className="rounded-xl border overflow-hidden"
                  style={{ borderColor: draft.border_color, backgroundColor: draft.page_bg }}
                >
                  <div
                    className="px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2"
                    style={{ backgroundColor: draft.header_bg }}
                  >
                    <span className="text-sm font-bold tracking-wide">PARTSPHERE</span>
                    <span
                      className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold"
                      style={{ backgroundColor: draft.accent_color, color: '#07151B' }}
                    >
                      Active Tokens
                    </span>
                  </div>
                  <div className="p-4 grid md:grid-cols-2 gap-4">
                    <div
                      className="rounded-lg border p-4 space-y-2"
                      style={{ backgroundColor: draft.card_bg, borderColor: draft.border_color }}
                    >
                      <h4 className="text-sm font-bold" style={{ color: draft.heading_color }}>
                        Sample Card Heading
                      </h4>
                      <p className="text-xs" style={{ color: draft.text_secondary }}>
                        Secondary readable body text with clear contrast.
                      </p>
                      <p className="text-[11px]" style={{ color: draft.text_muted }}>
                        Muted caption &amp; helper metadata •{' '}
                        <span className="underline font-medium" style={{ color: draft.link_color }}>
                          Sample Link
                        </span>
                      </p>
                    </div>
                    <div className="space-y-3 flex flex-col justify-center">
                      <div className="flex flex-wrap gap-2">
                        <span
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white"
                          style={{ backgroundColor: draft.primary_color }}
                        >
                          Primary
                        </span>
                        <span
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white"
                          style={{ backgroundColor: draft.secondary_color }}
                        >
                          Secondary
                        </span>
                        <span
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold"
                          style={{ backgroundColor: draft.accent_color, color: '#07151B' }}
                        >
                          Accent
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-white">
                        <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: draft.success_color }}>
                          Success
                        </span>
                        <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: draft.warning_color }}>
                          Warning
                        </span>
                        <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: draft.error_color }}>
                          Error
                        </span>
                        <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: draft.info_color }}>
                          Info
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* TAB 2: DASHBOARD SETTINGS (cleanly separated from UI Colours) */
          <div className="space-y-5">
            <Card>
              <CardHeader
                title="Dashboard Display Preferences"
                description="Control layout density and default widgets shown on your Super Admin dashboard."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleSaveDashboardPrefs}
                    leftIcon={<Save className="h-3.5 w-3.5" />}
                  >
                    Save Preferences
                  </Button>
                }
              />
              <CardContent className="space-y-4">
                <label className="flex items-start justify-between gap-4 rounded-xl border border-[var(--color-border)] p-4 cursor-pointer hover:bg-[var(--color-page-bg)]/50">
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-heading)]">Compact KPI Cards</div>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      Show tighter vertical spacing on dashboard metric cards for smaller laptop screens.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={dashPrefs.compact_kpi_cards}
                    onChange={(e) => setDashPrefs((p) => ({ ...p, compact_kpi_cards: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--color-secondary)] mt-1"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 rounded-xl border border-[var(--color-border)] p-4 cursor-pointer hover:bg-[var(--color-page-bg)]/50">
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-heading)]">Show Quick Actions Panel</div>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      Display shortcuts for Parts Catalogue, Stock Management, Requests, and Orders.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={dashPrefs.show_quick_actions}
                    onChange={(e) => setDashPrefs((p) => ({ ...p, show_quick_actions: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--color-secondary)] mt-1"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 rounded-xl border border-[var(--color-border)] p-4 cursor-pointer hover:bg-[var(--color-page-bg)]/50">
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-heading)]">Show Stock Availability Summary</div>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      Highlight Our Stock vs. Supplier Stock availability breakdown on the dashboard.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={dashPrefs.show_stock_summary}
                    onChange={(e) => setDashPrefs((p) => ({ ...p, show_stock_summary: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--color-secondary)] mt-1"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] p-4">
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-heading)]">Default Table Rows</div>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      Preferred page size for catalogue, orders, and audit listings.
                    </p>
                  </div>
                  <select
                    value={dashPrefs.default_rows_per_page}
                    onChange={(e) =>
                      setDashPrefs((p) => ({ ...p, default_rows_per_page: e.target.value as '10' | '20' | '50' }))
                    }
                    className="h-9 rounded-lg border border-[var(--color-input-border)] bg-[var(--color-input-bg)] px-3 text-xs font-medium text-[var(--color-text-secondary)]"
                  >
                    <option value="10">10 rows</option>
                    <option value="20">20 rows</option>
                    <option value="50">50 rows</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                title="Dashboard Shortcuts"
                description="Jump directly to core operational dashboards and analytics."
              />
              <CardContent className="flex flex-wrap gap-2.5">
                <Link to="/admin/dashboard">
                  <Button variant="outline" size="sm" leftIcon={<LayoutDashboard className="h-3.5 w-3.5" />}>
                    Open Admin Dashboard
                  </Button>
                </Link>
                <Link to="/admin/reports">
                  <Button variant="outline" size="sm" leftIcon={<BarChart3 className="h-3.5 w-3.5" />}>
                    View Reports &amp; Analytics
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
