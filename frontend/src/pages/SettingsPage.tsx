import { useEffect, useState } from 'react';
import { Palette, RotateCcw, Save } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import { useTheme } from '../context/ThemeContext';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Button, Card, CardContent, CardHeader, Input, useToast } from '../components/ui';

const PRESETS = [
  { name: 'Midnight Petrol & Emerald (Default)', primary: '#102A35', accent: '#147D72' },
  { name: 'Slate Navy & Teal', primary: '#16263B', accent: '#0D9488' },
  { name: 'Deep Charcoal & Amber', primary: '#1E242B', accent: '#B45309' },
  { name: 'Forest Green & Mint', primary: '#122E27', accent: '#10B981' },
];

export function SettingsPage() {
  const { theme, applyTheme } = useTheme();
  const { showToast } = useToast();

  const [primaryColor, setPrimaryColor] = useState(theme.primary_color);
  const [accentColor, setAccentColor] = useState(theme.accent_color);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPrimaryColor(theme.primary_color);
    setAccentColor(theme.accent_color);
  }, [theme.primary_color, theme.accent_color]);

  const handleSave = async () => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(primaryColor) || !/^#[0-9A-Fa-f]{6}$/.test(accentColor)) {
      const msg = 'Enter valid 6-digit hex colours (e.g. #102A35).';
      setError(msg);
      showToast('error', 'Invalid Colour', msg);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await api.put<ApiResponse<{ primary_color: string; accent_color: string }>>('/admin/theme', {
        primary_color: primaryColor,
        accent_color: accentColor,
      });
      applyTheme(res.data.data);
      showToast('success', 'Theme Saved', 'Your custom theme colours are now applied across the application.');
    } catch (err) {
      const msg = extractApiError(err, 'Could not save theme.');
      setError(msg);
      showToast('error', 'Save Failed', msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5 max-w-3xl animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <Palette className="h-5 w-5 text-[#147D72]" />
              Theme Settings
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Customize primary and accent brand colours applied consistently across PARTSPHERE.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPrimaryColor('#102A35');
                setAccentColor('#147D72');
              }}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Reset Default
            </Button>
            <Button variant="secondary" size="sm" isLoading={saving} onClick={handleSave} leftIcon={<Save className="h-3.5 w-3.5" />}>
              Save Theme
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Card>
          <CardHeader title="Brand Colours" description="Pick colours directly or enter hex values." />
          <CardContent className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#243447] block">Primary Colour</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-10 w-12 rounded-lg border border-[#CBD8D2] cursor-pointer p-0.5"
                    aria-label="Primary colour picker"
                  />
                  <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="font-mono" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-[#243447] block">Accent Colour</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="h-10 w-12 rounded-lg border border-[#CBD8D2] cursor-pointer p-0.5"
                    aria-label="Accent colour picker"
                  />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="font-mono" />
                </div>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#243447]">Quick Presets</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setPrimaryColor(p.primary);
                      setAccentColor(p.accent);
                    }}
                    className="flex items-center gap-3 rounded-xl border border-[#E2EAE6] bg-[#F4F7F5]/60 hover:bg-white p-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex shrink-0">
                      <span className="h-6 w-6 rounded-l-md" style={{ backgroundColor: p.primary }} />
                      <span className="h-6 w-6 rounded-r-md" style={{ backgroundColor: p.accent }} />
                    </div>
                    <span className="text-xs font-medium text-[#102A35]">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Preview */}
            <div className="space-y-2 pt-3 border-t border-[#E2EAE6]">
              <p className="text-xs font-medium text-[#243447]">Live Preview</p>
              <div className="rounded-xl border border-[#CBD8D2] overflow-hidden">
                <div className="px-4 py-3 text-white flex items-center justify-between" style={{ backgroundColor: primaryColor }}>
                  <span className="text-sm font-bold tracking-wide">PARTSPHERE</span>
                  <span className="text-[11px] px-2.5 py-1 rounded-full font-semibold" style={{ backgroundColor: accentColor }}>
                    Active Theme
                  </span>
                </div>
                <div className="p-4 bg-[#F4F7F5] flex flex-wrap items-center gap-3">
                  <button type="button" className="px-4 py-2 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: primaryColor }}>
                    Primary Button
                  </button>
                  <button type="button" className="px-4 py-2 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: accentColor }}>
                    Accent Button
                  </button>
                  <span className="text-xs font-medium" style={{ color: accentColor }}>
                    Accent Link &amp; Badge Preview
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
