import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Globe,
  Layers,
  Loader2,
  Palette,
  Search,
  Type,
  X,
} from 'lucide-react';
import { CardDesign } from '../data/cardCatalog';
import { queryCardDatabase } from '../data/largeCatalogDb';
import { EVENT_BG_PRESETS } from '../data/languagesAndMedia';
import { EventColorThemeId, EventFontFamily } from '../types/appWorkspace';
import { triggerHaptic } from '../utils/haptics';
import {
  EXTENDED_COLOR_PALETTES,
  ExtendedColorPalette,
  loadGoogleFont,
} from '../utils/webDesignLibrary';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';

export type DesignExplorerSection = 'fonts' | 'colors' | 'designs';

interface WebFontResult {
  family: string;
  category: string;
  popularity: number;
}

interface WebThemeImageResult {
  id: string;
  title: string;
  imageUrl: string;
  sourceLabel: string;
  isDark: boolean;
}

interface DesignExplorerModalProps {
  open: boolean;
  initialSection: DesignExplorerSection;
  couplePreview?: string;
  activeCustomFontName?: string;
  activeFontId?: EventFontFamily;
  activeColorThemeId?: EventColorThemeId;
  activeBgHex?: string;
  activeAccentHex?: string;
  activeBgUrl?: string;
  onSelectWebFont: (familyName: string, fallbackFontId: EventFontFamily) => void;
  onSelectColorPalette: (palette: ExtendedColorPalette) => void;
  onPickCustomColors?: (bgHex: string, accentHex: string, isDark: boolean) => void;
  onSelectDesignCard?: (card: CardDesign) => void;
  onSelectBackgroundUrl: (url: string, label: string, isDark: boolean) => void;
  onClose: () => void;
}

const FONT_CATEGORIES = ['All', 'Handwriting', 'Serif', 'Display', 'Arabic / Urdu', 'Sans Serif'] as const;

const THEME_QUICK_SEARCHES = [
  'Floral watercolor wedding',
  'Gold botanical border',
  'Islamic geometric gold',
  'White roses background',
  'Lantern night sky',
  'Pastel silk texture',
];

function mapCategoryToFontId(category: string): EventFontFamily {
  const c = category.toLowerCase();
  if (c.includes('handwriting') || c.includes('script')) return 'calligraphic';
  if (c.includes('display')) return 'heritage-display';
  if (c.includes('sans')) return 'modern-sans';
  return 'serif-editorial';
}

export function DesignExplorerModal({
  open,
  initialSection,
  couplePreview = 'Saira & Zain',
  activeCustomFontName,
  activeColorThemeId,
  activeBgHex = '#4a0c16',
  activeAccentHex = '#dcba6d',
  activeBgUrl,
  onSelectWebFont,
  onSelectColorPalette,
  onPickCustomColors,
  onSelectDesignCard,
  onSelectBackgroundUrl,
  onClose,
}: DesignExplorerModalProps) {
  const [section, setSection] = useState<DesignExplorerSection>(initialSection);

  // Web Fonts Search State
  const [fontQuery, setFontQuery] = useState('');
  const [fontCategory, setFontCategory] = useState<string>('All');
  const [webFonts, setWebFonts] = useState<WebFontResult[]>([]);
  const [fontsLoading, setFontsLoading] = useState(false);
  const [fontsSource, setFontsSource] = useState<'google-fonts-live' | 'catalog'>('catalog');
  const [fontsTotal, setFontsTotal] = useState(0);

  // Color Themes Search State
  const [colorQuery, setColorQuery] = useState('');
  const [customBg, setCustomBg] = useState(activeBgHex);
  const [customAccent, setCustomAccent] = useState(activeAccentHex);

  // Card Designs & Online Theme Search State
  const [themeQuery, setThemeQuery] = useState('');
  const [webThemes, setWebThemes] = useState<WebThemeImageResult[]>([]);
  const [themesLoading, setThemesLoading] = useState(false);
  const [hasSearchedThemes, setHasSearchedThemes] = useState(false);

  useEffect(() => {
    if (open) {
      setSection(initialSection);
      setCustomBg(activeBgHex);
      setCustomAccent(activeAccentHex);
    }
  }, [open, initialSection, activeBgHex, activeAccentHex]);

  // Fetch online fonts when modal opens on fonts tab or category/query changes
  useEffect(() => {
    if (!open || section !== 'fonts') return;
    let active = true;
    const timer = window.setTimeout(async () => {
      setFontsLoading(true);
      try {
        const res = await fetch(
          `/api/web-search/fonts?q=${encodeURIComponent(fontQuery.trim())}&category=${encodeURIComponent(
            fontCategory
          )}`
        );
        if (res.ok && active) {
          const data = (await res.json()) as {
            fonts?: WebFontResult[];
            source?: 'google-fonts-live' | 'catalog';
            totalAvailable?: number;
          };
          const list = data.fonts || [];
          setWebFonts(list);
          setFontsSource(data.source || 'catalog');
          setFontsTotal(data.totalAvailable || list.length);
          // Load top 16 visible fonts live from Google Fonts for instant visual preview
          list.slice(0, 16).forEach((f) => loadGoogleFont(f.family));
        }
      } catch {
        // Ignore network transient failures
      } finally {
        if (active) setFontsLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, section, fontQuery, fontCategory]);

  const handleSearchWebThemes = async (queryOverride?: string) => {
    const q = (queryOverride ?? themeQuery).trim() || 'floral watercolor wedding invitation background';
    if (queryOverride !== undefined) setThemeQuery(queryOverride);
    setThemesLoading(true);
    setHasSearchedThemes(true);
    try {
      const res = await fetch(`/api/web-search/themes?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = (await res.json()) as { results?: WebThemeImageResult[] };
        setWebThemes(data.results || []);
      }
    } catch {
      setWebThemes([]);
    } finally {
      setThemesLoading(false);
    }
  };

  useEffect(() => {
    if (open && section === 'designs' && !hasSearchedThemes) {
      void handleSearchWebThemes('floral watercolor wedding');
    }
  }, [open, section]);

  const filteredPalettes = useMemo(() => {
    const q = colorQuery.trim().toLowerCase();
    if (!q) return EXTENDED_COLOR_PALETTES;
    return EXTENDED_COLOR_PALETTES.filter(
      (p) =>
        p.label.toLowerCase().includes(q) ||
        p.mood.toLowerCase().includes(q) ||
        p.bgHex.toLowerCase().includes(q)
    );
  }, [colorQuery]);

  const matchedCatalogCards = useMemo(() => {
    const q = themeQuery.trim();
    return queryCardDatabase({
      category: 'All',
      q: q || undefined,
      offset: 0,
      limit: 12,
      showcase: !q,
    }).cards;
  }, [themeQuery]);

  if (!open) return null;

  const sampleLine = couplePreview.trim() || 'Saira & Zain';

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="More Fonts, Color Themes & Online Design Search"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-3xl border border-[#e8dfe0] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-[#4a0c16] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#dcba6d] flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Studio Library &amp; Online Web Search</span>
            </div>
            <h2 className="font-serif text-lg sm:text-xl font-bold truncate">
              Explore More Fonts, Color Themes &amp; Card Designs
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close design explorer panel"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 pt-3 pb-2 bg-[#faf6f4] border-b border-[#e8dfe0] grid grid-cols-3 gap-2 shrink-0">
          {(
            [
              { id: 'fonts', label: 'More Fonts (Web)', icon: Type },
              { id: 'colors', label: 'More Color Themes', icon: Palette },
              { id: 'designs', label: 'Card Designs & Net', icon: Layers },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = section === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setSection(t.id);
                }}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#6d1220] text-white shadow-xs'
                    : 'bg-white text-[#5c5054] border border-[#e8dfe0] hover:border-[#6d1220]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#dcba6d]' : ''}`} />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* ================= SECTION 1: ONLINE GOOGLE FONTS EXPLORER ================= */}
          {section === 'fonts' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#5c5054] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={fontQuery}
                    onChange={(e) => setFontQuery(e.target.value)}
                    placeholder="Search fonts online (e.g. Dancing Script, Sacramento, Amiri, Bodoni)..."
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                  />
                </div>
                {fontQuery.trim().length >= 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      const typed = fontQuery.trim();
                      loadGoogleFont(typed);
                      onSelectWebFont(typed, mapCategoryToFontId(fontCategory));
                      onClose();
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    Load &ldquo;{fontQuery.trim()}&rdquo; Live
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {FONT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFontCategory(cat)}
                      className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                        fontCategory === cat
                          ? 'bg-[#6d1220] text-white'
                          : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-semibold text-[#5c5054]">
                  {fontsSource === 'google-fonts-live'
                    ? `Connected to Google Fonts (${fontsTotal.toLocaleString()} families)`
                    : `${fontsTotal} wedding & script fonts`}
                </span>
              </div>

              {fontsLoading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#5c5054]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#6d1220]" />
                  <span>Searching font library online...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {webFonts.map((f) => {
                    const selected =
                      activeCustomFontName?.toLowerCase() === f.family.toLowerCase();
                    return (
                      <button
                        key={f.family}
                        type="button"
                        onMouseEnter={() => loadGoogleFont(f.family)}
                        onClick={() => {
                          triggerHaptic('light');
                          loadGoogleFont(f.family);
                          onSelectWebFont(f.family, mapCategoryToFontId(f.category));
                          onClose();
                        }}
                        className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between gap-2 ${
                          selected
                            ? 'bg-[#fdf0f3] border-[#6d1220] ring-2 ring-[#dcba6d]'
                            : 'bg-[#fcfaf9] border-[#e8dfe0] hover:border-[#6d1220]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[#5c5054] truncate">
                            {f.family} &middot; {f.category}
                          </div>
                          <div
                            className="text-2xl text-[#1e1719] truncate mt-1 leading-snug"
                            style={{ fontFamily: `"${f.family}", "Playfair Display", serif` }}
                          >
                            {sampleLine}
                          </div>
                        </div>
                        {selected && (
                          <span className="w-6 h-6 rounded-full bg-[#6d1220] text-[#dcba6d] flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= SECTION 2: MORE COLOR THEMES & PALETTES ================= */}
          {section === 'colors' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5c5054] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={colorQuery}
                  onChange={(e) => setColorQuery(e.target.value)}
                  placeholder="Search themes by color or mood (e.g. Emerald, Lavender, Pearl, Gold, Black-Tie)..."
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {filteredPalettes.map((pal) => {
                  const active = activeColorThemeId === pal.presetId && activeBgHex === pal.bgHex;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        onSelectColorPalette(pal);
                        onClose();
                      }}
                      className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all gt-card-lift ${
                        active
                          ? 'border-[#6d1220] ring-2 ring-[#dcba6d]'
                          : 'border-[#e8dfe0]'
                      }`}
                      style={{ backgroundColor: pal.bgHex, color: pal.textHex }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className="w-5 h-5 rounded-full border border-white/40"
                          style={{ backgroundColor: pal.accentHex }}
                        />
                        {active && <Check className="w-4 h-4" />}
                      </div>
                      <div className="font-serif text-sm font-bold leading-tight truncate">
                        {pal.label}
                      </div>
                      <div className="text-[10px] opacity-80 truncate mt-0.5">{pal.mood}</div>
                    </button>
                  );
                })}
              </div>

              {onPickCustomColors && (
                <div className="p-4 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] space-y-3">
                  <div className="text-xs font-bold text-[#6d1220]">
                    Custom Paper &amp; Foil Color Picker
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    <label className="p-2.5 rounded-xl bg-white border border-[#e8dfe0] flex items-center justify-between gap-2 cursor-pointer">
                      <div>
                        <div className="text-xs font-bold text-[#1e1719]">Paper Background</div>
                        <div className="text-[10px] font-mono text-[#5c5054]">{customBg}</div>
                      </div>
                      <input
                        type="color"
                        value={customBg}
                        onChange={(e) => setCustomBg(e.target.value)}
                        className="w-9 h-9 rounded-lg border border-[#e8dfe0] cursor-pointer"
                      />
                    </label>
                    <label className="p-2.5 rounded-xl bg-white border border-[#e8dfe0] flex items-center justify-between gap-2 cursor-pointer">
                      <div>
                        <div className="text-xs font-bold text-[#1e1719]">Foil / Border Ink</div>
                        <div className="text-[10px] font-mono text-[#5c5054]">{customAccent}</div>
                      </div>
                      <input
                        type="color"
                        value={customAccent}
                        onChange={(e) => setCustomAccent(e.target.value)}
                        className="w-9 h-9 rounded-lg border border-[#e8dfe0] cursor-pointer"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const hex = customBg.replace('#', '');
                        const r = parseInt(hex.slice(0, 2), 16) || 0;
                        const g = parseInt(hex.slice(2, 4), 16) || 0;
                        const b = parseInt(hex.slice(4, 6), 16) || 0;
                        const isDark = (r * 299 + g * 587 + b * 114) / 1000 < 140;
                        onPickCustomColors(customBg, customAccent, isDark);
                        onClose();
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold cursor-pointer"
                    >
                      Apply Custom Colors
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= SECTION 3: ONLINE THEME & DESIGN SEARCH ================= */}
          {section === 'designs' && (
            <div className="space-y-5">
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  void handleSearchWebThemes();
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#5c5054] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={themeQuery}
                    onChange={(e) => setThemeQuery(e.target.value)}
                    placeholder="Search invitation themes & backgrounds on the web (e.g. gold floral, roses, lanterns)..."
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={themesLoading}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  {themesLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Globe className="w-4 h-4 text-[#dcba6d]" />
                  )}
                  <span>{themesLoading ? 'Searching Net...' : 'Search Net'}</span>
                </button>
              </form>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {THEME_QUICK_SEARCHES.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void handleSearchWebThemes(chip)}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-semibold text-[#5c5054] shrink-0 cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Online Web Search Image Results */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#6d1220]">
                    Web Background Results
                  </span>
                  <span className="text-[11px] text-[#5c5054]">
                    Tap any photo to set it as your card canvas
                  </span>
                </div>

                {themesLoading ? (
                  <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#5c5054]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#6d1220]" />
                    <span>Searching Wikimedia Commons &amp; web design archive...</span>
                  </div>
                ) : webThemes.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {webThemes.map((item) => {
                      const active = activeBgUrl === item.imageUrl;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic('medium');
                            onSelectBackgroundUrl(item.imageUrl, item.title, item.isDark);
                            onClose();
                          }}
                          className={`rounded-2xl overflow-hidden border-2 text-left cursor-pointer bg-white gt-card-lift ${
                            active
                              ? 'border-[#6d1220] ring-2 ring-[#dcba6d]'
                              : 'border-[#e8dfe0]'
                          }`}
                        >
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-24 object-cover"
                          />
                          <div className="p-2 space-y-0.5">
                            <div className="text-[11px] font-bold text-[#1e1719] truncate">
                              {item.title}
                            </div>
                            <div className="text-[9px] text-[#5c5054] truncate">
                              {item.sourceLabel}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#faf6f4] border border-dashed border-[#e8dfe0] text-xs text-[#5c5054]">
                    Showing curated studio backgrounds below. Try keywords like &ldquo;watercolor flowers&rdquo; or &ldquo;gold ornament&rdquo; to search online.
                  </div>
                )}
              </div>

              {/* Studio Clean Stationery Presets */}
              <div className="space-y-2.5 pt-2 border-t border-[#e8dfe0]">
                <div className="text-xs font-bold text-[#1e1719]">
                  Clean Stationery Backdrops
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {EVENT_BG_PRESETS.map((bg) => (
                    <button
                      key={`exp-${bg.id}`}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        onSelectBackgroundUrl(bg.url, bg.label, bg.isDark);
                        onClose();
                      }}
                      className={`rounded-xl overflow-hidden border-2 text-left cursor-pointer ${
                        activeBgUrl === bg.url
                          ? 'border-[#6d1220] ring-2 ring-[#dcba6d]'
                          : 'border-[#e8dfe0]'
                      }`}
                    >
                      <img
                        src={bg.url}
                        alt={bg.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-16 object-cover"
                      />
                      <div className="px-2 py-1 text-[10px] font-bold text-[#1e1719] truncate bg-white">
                        {bg.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Studio Card Templates */}
              {onSelectDesignCard && (
                <div className="space-y-2.5 pt-2 border-t border-[#e8dfe0]">
                  <div className="text-xs font-bold text-[#1e1719]">
                    Matching Card Silhouettes
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {matchedCatalogCards.map((card) => {
                      const accentInk = card.isDarkCanvas ? '#dcba6d' : card.accentColor || '#6d1220';
                      return (
                        <button
                          key={`exp-card-${card.id}`}
                          type="button"
                          onClick={() => {
                            triggerHaptic('medium');
                            onSelectDesignCard(card);
                            onClose();
                          }}
                          className="rounded-2xl overflow-hidden border border-[#e8dfe0] hover:border-[#6d1220] text-left cursor-pointer relative h-28 gt-card-lift"
                        >
                          <CoutureCardBackdrop
                            isDark={card.isDarkCanvas}
                            bgImageUrl={card.canvasImage}
                            accentColor={accentInk}
                            designStyle={card.designStyle}
                            tradition={card.tradition}
                            compact
                          />
                          <div
                            className="relative z-10 h-full p-2.5 flex flex-col justify-between text-center"
                            style={{ color: card.isDarkCanvas ? '#fdf8f5' : '#1e1719' }}
                          >
                            <div
                              className="text-[9px] font-bold uppercase tracking-wider"
                              style={{ color: accentInk }}
                            >
                              {card.tradition}
                            </div>
                            <div className="font-serif text-xs font-bold leading-tight line-clamp-2">
                              {card.themeName}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
