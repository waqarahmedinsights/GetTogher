import { useEffect } from 'react';
import { COLOR_THEME_PRESETS } from '../data/languagesAndMedia';
import { EventColorThemeId } from '../types/appWorkspace';

const loadedFontsSet = new Set<string>();

/**
 * Dynamically injects a Google Fonts stylesheet into document.head
 * so any font searched from the internet renders immediately in the browser.
 */
export function loadGoogleFont(familyName?: string | null): void {
  if (typeof document === 'undefined' || !familyName) return;
  const clean = familyName.trim();
  if (!clean) return;
  const key = clean.toLowerCase();
  if (loadedFontsSet.has(key)) return;
  loadedFontsSet.add(key);

  const linkId = `gt-gfont-${key.replace(/[^a-z0-9]+/g, '-')}`;
  if (document.getElementById(linkId)) return;

  const formatted = encodeURIComponent(clean).replace(/%20/g, '+');
  const link = document.createElement('link');
  link.id = linkId;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${formatted}:ital,wght@0,400;0,600;0,700;1,400&display=swap`;
  document.head.appendChild(link);
}

export function useGoogleFont(familyName?: string | null): void {
  useEffect(() => {
    loadGoogleFont(familyName);
  }, [familyName]);
}

export interface ExtendedColorPalette {
  id: string;
  presetId: EventColorThemeId;
  label: string;
  mood: string;
  bgHex: string;
  accentHex: string;
  textHex: string;
  isDark: boolean;
}

export const EXTENDED_COLOR_PALETTES: ExtendedColorPalette[] = [
  ...COLOR_THEME_PRESETS.map((p) => ({
    id: p.id,
    presetId: p.id,
    label: p.label,
    mood: p.isDark ? 'Royal Dark Velvet' : 'Ivory & Pastel Linen',
    bgHex: p.bgHex,
    accentHex: p.accentHex,
    textHex: p.textHex,
    isDark: p.isDark,
  })),
  {
    id: 'champagne-pearl',
    presetId: 'blush-rose',
    label: 'Champagne & Pearl',
    mood: 'Warm Wedding Neutral',
    bgHex: '#fcf8f2',
    accentHex: '#b3873b',
    textHex: '#2b2018',
    isDark: false,
  },
  {
    id: 'deep-teal-brass',
    presetId: 'emerald-gold',
    label: 'Peacock Teal & Brass',
    mood: 'Mehndi & Festive Night',
    bgHex: '#0a3d3f',
    accentHex: '#e7c572',
    textHex: '#effbfa',
    isDark: true,
  },
  {
    id: 'lavender-mist',
    presetId: 'dusty-rose-gold',
    label: 'Lavender & Rose Gold',
    mood: 'Garden Tea & Engagement',
    bgHex: '#f6f2fa',
    accentHex: '#7e5a9b',
    textHex: '#271c34',
    isDark: false,
  },
  {
    id: 'crimson-zardozi',
    presetId: 'maroon-gold',
    label: 'Crimson Zardozi',
    mood: 'Baraat & Heritage Bridal',
    bgHex: '#630d19',
    accentHex: '#f1cc75',
    textHex: '#fff8f6',
    isDark: true,
  },
  {
    id: 'olive-parchment',
    presetId: 'sage-botanical',
    label: 'Olive & Parchment',
    mood: 'Organic Botanical Arch',
    bgHex: '#f5f6ee',
    accentHex: '#4f6236',
    textHex: '#222b18',
    isDark: false,
  },
  {
    id: 'peach-garland',
    presetId: 'terracotta-ivory',
    label: 'Peach & Marigold',
    mood: 'Haldi & Daytime Celebration',
    bgHex: '#fff5ec',
    accentHex: '#c85a2b',
    textHex: '#3a1d11',
    isDark: false,
  },
  {
    id: 'obsidian-champagne',
    presetId: 'corporate-slate',
    label: 'Obsidian Black-Tie',
    mood: 'Evening Gala & Keynote',
    bgHex: '#111317',
    accentHex: '#dec078',
    textHex: '#f9fafb',
    isDark: true,
  },
  {
    id: 'royal-sapphire',
    presetId: 'navy-champagne',
    label: 'Royal Sapphire',
    mood: 'Starlight Reception',
    bgHex: '#10244a',
    accentHex: '#f2d084',
    textHex: '#f3f7ff',
    isDark: true,
  },
  {
    id: 'mauve-silk',
    presetId: 'velvet-plum',
    label: 'Mauve & Antique Gold',
    mood: 'Nikah & Walima Pastel',
    bgHex: '#4b2338',
    accentHex: '#e8c48d',
    textHex: '#fdf5f9',
    isDark: true,
  },
  {
    id: 'sandstone-bronze',
    presetId: 'terracotta-ivory',
    label: 'Sandstone & Bronze',
    mood: 'Palace Courtyard',
    bgHex: '#f8efe4',
    accentHex: '#8d5329',
    textHex: '#2d1c10',
    isDark: false,
  },
];
