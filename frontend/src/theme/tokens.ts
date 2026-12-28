export interface AppTheme {
  /* Core API-backed Brand fields */
  primary_color: string;
  accent_color: string;

  /* Extended Brand */
  primary_hover: string;
  secondary_color: string;

  /* Backgrounds */
  page_bg: string;
  card_bg: string;
  elevated_surface: string;
  header_bg: string;
  sidebar_bg: string;

  /* Typography */
  heading_color: string;
  text_primary: string;
  text_secondary: string;
  text_muted: string;
  link_color: string;

  /* UI Elements */
  border_color: string;
  divider_color: string;
  input_bg: string;
  input_border: string;
  focus_ring: string;

  /* Status */
  success_color: string;
  warning_color: string;
  error_color: string;
  info_color: string;
}

export interface ThemeFieldDef {
  key: keyof AppTheme;
  label: string;
  group: 'brand' | 'backgrounds' | 'typography' | 'ui' | 'status';
  description: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  primary: string;
  accent: string;
}

export const THEME_STORAGE_KEY = 'partsphere_theme_cache_v2';
export const LEGACY_THEME_STORAGE_KEY = 'partsphere_theme_cache';

export const DEFAULT_THEME: AppTheme = {
  primary_color: '#102A35',
  primary_hover: '#183B4A',
  secondary_color: '#147D72',
  accent_color: '#35B7A1',

  page_bg: '#F4F7F5',
  card_bg: '#FFFFFF',
  elevated_surface: '#FFFFFF',
  header_bg: '#102A35',
  sidebar_bg: '#102A35',

  heading_color: '#102A35',
  text_primary: '#102A35',
  text_secondary: '#243447',
  text_muted: '#5A6B7C',
  link_color: '#147D72',

  border_color: '#E2EAE6',
  divider_color: '#E2EAE6',
  input_bg: '#FFFFFF',
  input_border: '#CBD8D2',
  focus_ring: '#35B7A1',

  success_color: '#147D72',
  warning_color: '#B5822E',
  error_color: '#D92D20',
  info_color: '#2563EB',
};

export const THEME_FIELD_GROUPS: Array<{
  id: ThemeFieldDef['group'];
  title: string;
  description: string;
  fields: ThemeFieldDef[];
}> = [
  {
    id: 'brand',
    title: 'Brand Colours',
    description: 'Core brand identity applied across buttons, highlights, and navigation.',
    fields: [
      { key: 'primary_color', label: 'Primary', group: 'brand', description: 'Main brand colour' },
      { key: 'primary_hover', label: 'Primary Hover', group: 'brand', description: 'Hover state for primary controls' },
      { key: 'secondary_color', label: 'Secondary', group: 'brand', description: 'Action buttons & badges' },
      { key: 'accent_color', label: 'Accent', group: 'brand', description: 'Glows, indicators & highlights' },
    ],
  },
  {
    id: 'backgrounds',
    title: 'Backgrounds',
    description: 'Shared application canvases, cards, modals, header, and sidebar surfaces.',
    fields: [
      { key: 'page_bg', label: 'Main Background', group: 'backgrounds', description: 'Default page canvas' },
      { key: 'card_bg', label: 'Card Background', group: 'backgrounds', description: 'Cards, panels & tables' },
      { key: 'elevated_surface', label: 'Elevated Surface', group: 'backgrounds', description: 'Modals, popovers & drawers' },
      { key: 'header_bg', label: 'Header Background', group: 'backgrounds', description: 'Top navigation bar tone' },
      { key: 'sidebar_bg', label: 'Sidebar Background', group: 'backgrounds', description: 'App sidebar background' },
    ],
  },
  {
    id: 'typography',
    title: 'Typography',
    description: 'Global text hierarchy maintaining contrast across all views.',
    fields: [
      { key: 'heading_color', label: 'Heading Colour', group: 'typography', description: 'Page & card titles' },
      { key: 'text_primary', label: 'Primary Text', group: 'typography', description: 'Emphasized body text' },
      { key: 'text_secondary', label: 'Secondary Text', group: 'typography', description: 'Standard readable copy' },
      { key: 'text_muted', label: 'Muted Text', group: 'typography', description: 'Hints, captions & metadata' },
      { key: 'link_color', label: 'Link Colour', group: 'typography', description: 'Interactive links & CTAs' },
    ],
  },
  {
    id: 'ui',
    title: 'UI Elements',
    description: 'Borders, dividers, form inputs, and keyboard focus outlines.',
    fields: [
      { key: 'border_color', label: 'Border Colour', group: 'ui', description: 'Card & layout borders' },
      { key: 'divider_color', label: 'Divider Colour', group: 'ui', description: 'Table rows & section rules' },
      { key: 'input_bg', label: 'Input Background', group: 'ui', description: 'Form fields & selects' },
      { key: 'input_border', label: 'Input Border', group: 'ui', description: 'Default input outline' },
      { key: 'focus_ring', label: 'Focus Ring', group: 'ui', description: 'Keyboard & active focus glow' },
    ],
  },
  {
    id: 'status',
    title: 'Status Colours',
    description: 'Alerts, badges, validation states, and workflow feedback.',
    fields: [
      { key: 'success_color', label: 'Success', group: 'status', description: 'Approved, verified & completed' },
      { key: 'warning_color', label: 'Warning', group: 'status', description: 'Pending & attention states' },
      { key: 'error_color', label: 'Error', group: 'status', description: 'Validation & failure alerts' },
      { key: 'info_color', label: 'Information', group: 'status', description: 'Neutral notices & tips' },
    ],
  },
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'midnight-emerald',
    name: 'Midnight Petrol & Emerald (Default)',
    primary: '#102A35',
    accent: '#147D72',
  },
  {
    id: 'slate-teal',
    name: 'Slate Navy & Teal',
    primary: '#16263B',
    accent: '#0D9488',
  },
  {
    id: 'charcoal-amber',
    name: 'Deep Charcoal & Amber',
    primary: '#1E242B',
    accent: '#B45309',
  },
  {
    id: 'forest-mint',
    name: 'Forest Green & Mint',
    primary: '#122E27',
    accent: '#059669',
  },
  {
    id: 'indigo-cyan',
    name: 'Deep Indigo & Cyan',
    primary: '#1B2242',
    accent: '#0E7490',
  },
];

export function isValidHex(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
}

function normalizeHex(hex: string | undefined, fallback: string): string {
  const clean = (hex ?? '').trim();
  return isValidHex(clean) ? clean.toUpperCase() : fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`.toUpperCase();
}

export function darkenHex(hex: string, factor = 0.14): string {
  if (!isValidHex(hex)) return hex;
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * (1 - factor), g * (1 - factor), b * (1 - factor));
}

export function lightenHex(hex: string, factor = 0.16): string {
  if (!isValidHex(hex)) return hex;
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + (255 - r) * factor, g + (255 - g) * factor, b + (255 - b) * factor);
}

export function mixHex(hexA: string, hexB: string, weightA = 0.5): string {
  if (!isValidHex(hexA) || !isValidHex(hexB)) return hexA;
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightA));
  return rgbToHex(r1 * w + r2 * (1 - w), g1 * w + g2 * (1 - w), b1 * w + b2 * (1 - w));
}

export function hexToRgba(hex: string, alpha: number): string {
  if (!isValidHex(hex)) return `rgba(20, 125, 114, ${alpha})`;
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getContrastText(hex: string): string {
  if (!isValidHex(hex)) return '#FFFFFF';
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.45 ? '#102A35' : '#FFFFFF';
}

export function sanitizeTheme(input?: Partial<AppTheme> | null): AppTheme {
  const result = { ...DEFAULT_THEME };
  if (!input) return result;
  (Object.keys(DEFAULT_THEME) as Array<keyof AppTheme>).forEach((k) => {
    result[k] = normalizeHex(input[k], DEFAULT_THEME[k]);
  });
  return result;
}

export function derivePresetTheme(primary: string, accent: string): AppTheme {
  const p = normalizeHex(primary, DEFAULT_THEME.primary_color);
  const s = normalizeHex(accent, DEFAULT_THEME.secondary_color);
  const a = lightenHex(s, 0.22);
  return sanitizeTheme({
    ...DEFAULT_THEME,
    primary_color: p,
    primary_hover: lightenHex(p, 0.12),
    secondary_color: s,
    accent_color: a,
    header_bg: p,
    sidebar_bg: p,
    heading_color: p,
    text_primary: p,
    link_color: s,
    focus_ring: a,
    success_color: s,
  });
}

export function buildThemeCssVariables(rawTheme: AppTheme): Record<string, string> {
  const t = sanitizeTheme(rawTheme);
  const primaryActive = darkenHex(t.primary_color, 0.18);
  const primaryDeep = darkenHex(t.primary_color, 0.34);
  const secondaryHover = darkenHex(t.secondary_color, 0.14);
  const accentSoft = mixHex(t.secondary_color, '#FFFFFF', 0.1);

  return {
    /* Brand */
    '--color-primary': t.primary_color,
    '--color-primary-hover': t.primary_hover,
    '--color-primary-active': primaryActive,
    '--color-primary-deep': primaryDeep,
    '--color-secondary': t.secondary_color,
    '--color-secondary-hover': secondaryHover,
    '--color-accent': t.accent_color,
    '--color-accent-hover': t.secondary_color,
    '--color-accent-soft': accentSoft,
    '--color-accent-tint': hexToRgba(t.accent_color, 0.14),

    /* Backgrounds & Surfaces */
    '--color-page-bg': t.page_bg,
    '--color-surface': t.card_bg,
    '--color-card-bg': t.card_bg,
    '--color-surface-elevated': t.elevated_surface,
    '--color-modal-bg': t.elevated_surface,
    '--color-surface-muted': mixHex(t.primary_color, '#FFFFFF', 0.045),
    '--color-header-bg': t.header_bg,
    '--color-sidebar-bg': t.sidebar_bg,
    '--color-sidebar-hover': lightenHex(t.sidebar_bg, 0.1),
    '--color-sidebar-active': hexToRgba(t.accent_color, 0.18),
    '--color-table-header-bg': mixHex(t.page_bg, t.primary_color, 0.96),
    '--color-modal-overlay': hexToRgba(t.primary_color, 0.5),

    /* Typography */
    '--color-heading': t.heading_color,
    '--color-text-primary': t.text_primary,
    '--color-text-secondary': t.text_secondary,
    '--color-text-muted': t.text_muted,
    '--color-text-subtle': mixHex(t.text_muted, '#FFFFFF', 0.72),
    '--color-link': t.link_color,
    '--color-text-inverse': '#FFFFFF',
    '--color-text-on-primary': getContrastText(t.primary_color),
    '--color-text-on-secondary': getContrastText(t.secondary_color),

    /* UI Elements */
    '--color-border': t.border_color,
    '--color-border-strong': darkenHex(t.border_color, 0.09),
    '--color-divider': t.divider_color,
    '--color-input-bg': t.input_bg,
    '--color-input-border': t.input_border,
    '--color-focus-ring': t.focus_ring,
    '--color-focus-ring-soft': hexToRgba(t.focus_ring, 0.28),

    /* Semantic Status */
    '--color-success': t.success_color,
    '--color-success-bg': mixHex(t.success_color, '#FFFFFF', 0.11),
    '--color-success-border': hexToRgba(t.success_color, 0.3),
    '--color-warning': t.warning_color,
    '--color-warning-bg': mixHex(t.warning_color, '#FFFFFF', 0.11),
    '--color-warning-border': hexToRgba(t.warning_color, 0.38),
    '--color-error': t.error_color,
    '--color-error-bg': mixHex(t.error_color, '#FFFFFF', 0.09),
    '--color-error-border': hexToRgba(t.error_color, 0.32),
    '--color-info': t.info_color,
    '--color-info-bg': mixHex(t.info_color, '#FFFFFF', 0.1),
    '--color-info-border': hexToRgba(t.info_color, 0.3),

    /* Backward-compatible legacy aliases */
    '--color-petrol': t.primary_color,
    '--color-petrol-light': t.primary_hover,
    '--color-petrol-dark': primaryDeep,
    '--color-emerald': t.secondary_color,
    '--color-emerald-hover': secondaryHover,
    '--color-emerald-soft': accentSoft,
    '--ps-primary': t.primary_color,
    '--ps-primary-hover': t.primary_hover,
    '--ps-accent': t.secondary_color,
    '--ps-accent-hover': secondaryHover,
    '--ps-accent-soft': accentSoft,
  };
}
