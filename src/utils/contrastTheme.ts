/**
 * Computes WCAG-safe text, muted copy, readable accent ink, and frosted panel
 * surfaces automatically from any chosen card background hex + accent hex.
 */

export interface AdaptiveCardTheme {
  bgHex: string;
  isDark: boolean;
  textHex: string;
  mutedTextHex: string;
  accentHex: string;
  readableAccentHex: string;
  panelBg: string;
  panelBorder: string;
  pillBg: string;
  crestBg: string;
  textShadow: string;
}

function normalizeHex(hex: string | undefined, fallback: string): string {
  if (!hex) return fallback;
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(clean)) return `#${clean.toLowerCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toLowerCase();
  }
  return fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeHex(hex, '#4a0c16').slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getPerceivedBrightness(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function shiftHexBrightness(hex: string, factor: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const nr = clamp(factor >= 1 ? r + (255 - r) * (factor - 1) : r * factor);
  const ng = clamp(factor >= 1 ? g + (255 - g) * (factor - 1) : g * factor);
  const nb = clamp(factor >= 1 ? b + (255 - b) * (factor - 1) : b * factor);
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb
    .toString(16)
    .padStart(2, '0')}`;
}

export function isHexDark(hex: string | undefined, fallback = true): boolean {
  if (!hex) return fallback;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3,6}$/.test(clean)) return fallback;
  return getPerceivedBrightness(normalizeHex(hex, '#4a0c16')) < 148;
}

export function computeAdaptiveCardTheme(params: {
  bgHex?: string;
  accentHex?: string;
  preferredIsDark?: boolean;
  hasPhotoBg?: boolean;
}): AdaptiveCardTheme {
  const fallbackBg = params.preferredIsDark === false ? '#fffdf9' : '#4a0c16';
  const bgHex = normalizeHex(params.bgHex, fallbackBg);
  const isDark = params.bgHex ? isHexDark(bgHex, params.preferredIsDark ?? true) : (params.preferredIsDark ?? true);

  const rawAccent = normalizeHex(
    params.accentHex,
    isDark ? '#dcba6d' : '#7b5314'
  );
  const accentBrightness = getPerceivedBrightness(rawAccent);

  // Ensure accent remains crisp & readable as ink over the current background
  let readableAccentHex = rawAccent;
  if (isDark && accentBrightness < 120) {
    readableAccentHex = shiftHexBrightness(rawAccent, 1.42);
  } else if (!isDark && accentBrightness > 165) {
    readableAccentHex = shiftHexBrightness(rawAccent, 0.56);
  }

  const textHex = isDark ? '#fdf8f5' : '#1f1518';
  const mutedTextHex = isDark ? 'rgba(248, 239, 224, 0.88)' : 'rgba(54, 38, 42, 0.84)';
  const panelBg = isDark
    ? hexToRgba(shiftHexBrightness(bgHex, 0.48), 0.72)
    : 'rgba(255, 253, 249, 0.84)';
  const panelBorder = hexToRgba(readableAccentHex, isDark ? 0.52 : 0.45);
  const pillBg = isDark ? 'rgba(12, 3, 6, 0.44)' : 'rgba(255, 255, 255, 0.78)';
  const crestBg = isDark ? 'rgba(12, 3, 6, 0.52)' : 'rgba(255, 253, 249, 0.92)';
  const textShadow = params.hasPhotoBg
    ? isDark
      ? '0 1px 10px rgba(0, 0, 0, 0.72)'
      : '0 1px 10px rgba(255, 255, 255, 0.88)'
    : 'none';

  return {
    bgHex,
    isDark,
    textHex,
    mutedTextHex,
    accentHex: rawAccent,
    readableAccentHex,
    panelBg,
    panelBorder,
    pillBg,
    crestBg,
    textShadow,
  };
}
