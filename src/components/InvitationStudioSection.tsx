import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Globe,
  Layers,
  Lock,
  Mail,
  MapPin,
  Navigation,
  Palette,
  Pause,
  Play,
  Printer,
  QrCode,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Type,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CARD_DESIGNS,
  CardDesign,
  CardTraditionCategory,
} from '../data/cardCatalog';
import { fetchCardsFromDatabase } from '../data/catalogService';
import { getCategoryCounts } from '../data/largeCatalogDb';
import {
  COLOR_THEME_PRESETS,
  EVENT_BG_PRESETS,
  FONT_PRESETS,
  getFontClass,
} from '../data/languagesAndMedia';
import { EventColorThemeId, EventFontFamily } from '../types/appWorkspace';
import {
  buildDirectionsUrl,
  CardCustomDetails,
  CardEventItem,
  getCoupleMonogram,
  PinterestDesignStyle,
  VENUE_LOCATION_PRESETS,
} from '../types/cardStudio';
import { triggerHaptic } from '../utils/haptics';
import { computeAdaptiveCardTheme, isHexDark } from '../utils/contrastTheme';
import { useGoogleFont } from '../utils/webDesignLibrary';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';
import { DesignExplorerModal, DesignExplorerSection } from './DesignExplorerModal';
import { EnvelopeVideoModal } from './EnvelopeVideoModal';
import { EventQrMatrix } from './EventQrMatrix';
import { LoggedInUser } from './ShareLoginModal';
import { ShareViaQrModal } from './ShareViaQrModal';

type FilterType = CardTraditionCategory | 'All';
type StyleFilter = PinterestDesignStyle | 'all';
type StudioEditorTab = 'fonts' | 'colors' | 'design' | 'text';

interface InvitationStudioSectionProps {
  musicPlaying: boolean;
  onToggleMusic: () => void;
  loggedInUser: LoggedInUser | null;
  externalSelectedCard?: CardDesign | null;
  onRequireAppSignup: (reason: string, onUnlocked?: () => void) => void;
}

interface StoryScreenItem {
  id: number;
  type: 'cover' | 'note' | 'event' | 'map';
  label: string;
  eventItem?: CardEventItem;
  eventOrder?: number;
  eventTotal?: number;
}

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'All', label: 'All Showcase' },
  { id: 'Muslim', label: 'Muslim' },
  { id: 'Corporate', label: 'Corporate' },
  { id: 'Hindu', label: 'Hindu' },
  { id: 'Sikh', label: 'Sikh' },
  { id: 'Christian', label: 'Christian' },
  { id: 'Birthday & More', label: 'Birthday & More' },
];

const STYLE_FILTERS: { id: StyleFilter; label: string }[] = [
  { id: 'all', label: 'All Silhouettes' },
  { id: 'arch-foil', label: 'Arch Foil' },
  { id: 'monogram-crest', label: 'Wax Crest' },
  { id: 'moody-luxe', label: 'Velvet Gold' },
  { id: 'passport-itinerary', label: 'Passport' },
  { id: 'kids-storybook', label: 'Storybook' },
];

const DESIGN_FRAMES: { id: PinterestDesignStyle; label: string; desc: string }[] = [
  { id: 'arch-foil', label: 'Botanical Arch', desc: 'Curved foil arch' },
  { id: 'monogram-crest', label: 'Wax Seal Crest', desc: 'Crisp estate frame' },
  { id: 'moody-luxe', label: 'Velvet Foil', desc: 'Double brass rule' },
  { id: 'passport-itinerary', label: 'Destination Pass', desc: 'Dashed travel border' },
  { id: 'kids-storybook', label: 'Storybook', desc: 'Soft festive dot' },
  { id: 'classic', label: 'Minimalist Linen', desc: 'Pure borderless' },
];

const PREVIEW_SCHEDULE: CardEventItem[] = [
  { id: 'ev-1', title: 'Welcome & Greeting', time: '6:30 PM', note: 'Main Courtyard Gate A' },
  { id: 'ev-2', title: 'Main Ceremony', time: '7:30 PM', note: 'Grand Crystal Hall' },
  { id: 'ev-3', title: 'Celebration Dinner', time: '9:00 PM', note: 'Garden Pavilion' },
];

export function InvitationStudioSection({
  musicPlaying,
  onToggleMusic,
  loggedInUser,
  externalSelectedCard = null,
  onRequireAppSignup,
}: InvitationStudioSectionProps) {
  const [filter, setFilter] = useState<FilterType>('All');
  const [styleFilter, setStyleFilter] = useState<StyleFilter>('all');
  const [pageOffset, setPageOffset] = useState<number>(0);
  const [cards, setCards] = useState<CardDesign[]>(CARD_DESIGNS.slice(0, 6));
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>(CARD_DESIGNS[0].id);
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [swipeDir, setSwipeDir] = useState<1 | -1>(1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [envelopeOpen, setEnvelopeOpen] = useState<boolean>(false);
  const [qrShareOpen, setQrShareOpen] = useState<boolean>(false);

  // Instant 1-Tap Card Customizer State (No Login Required!)
  const [editorTab, setEditorTab] = useState<StudioEditorTab>('fonts');
  const [customCouple, setCustomCouple] = useState<string | null>(null);
  const [customDate, setCustomDate] = useState<string | null>(null);
  const [customVenue, setCustomVenue] = useState<string | null>(null);
  const [customWording, setCustomWording] = useState<string | null>(null);
  const [customFont, setCustomFont] = useState<EventFontFamily>('calligraphic');
  const [customFontName, setCustomFontName] = useState<string | null>(null);
  const [customPaletteId, setCustomPaletteId] = useState<string | null>(null);
  const [customBgHex, setCustomBgHex] = useState<string | null>(null);
  const [customAccentHex, setCustomAccentHex] = useState<string | null>(null);
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [customDesignStyle, setCustomDesignStyle] = useState<PinterestDesignStyle | null>(null);
  const [customIsDark, setCustomIsDark] = useState<boolean | null>(null);
  const [explorerOpen, setExplorerOpen] = useState<boolean>(false);
  const [explorerSection, setExplorerSection] = useState<DesignExplorerSection>('fonts');
  const editorPanelRef = useRef<HTMLDivElement | null>(null);

  useGoogleFont(customFontName);

  const openExplorer = (section: DesignExplorerSection) => {
    triggerHaptic('light');
    setExplorerSection(section);
    setExplorerOpen(true);
  };

  const categoryCounts = useMemo(() => getCategoryCounts(), []);

  useEffect(() => {
    if (!externalSelectedCard) return;
    setFilter(externalSelectedCard.tradition);
    setSelectedId(externalSelectedCard.id);
    setCards((prev) =>
      prev.some((c) => c.id === externalSelectedCard.id)
        ? prev
        : [externalSelectedCard, ...prev.slice(0, 5)]
    );
    setSlideIndex(0);
    setCustomBgUrl(null);
    setCustomPaletteId(null);
    setCustomBgHex(null);
    setCustomAccentHex(null);
    setCustomDesignStyle(null);
    setCustomIsDark(null);
  }, [externalSelectedCard]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCardsFromDatabase({
      category: filter,
      style: styleFilter === 'all' ? undefined : styleFilter,
      offset: pageOffset,
      limit: 6,
      showcase: filter === 'All' && styleFilter === 'all' && pageOffset === 0,
    })
      .then((res) => {
        if (!active) return;
        const limited = res.cards.slice(0, 6);
        setCards(limited);
        if (limited.length > 0 && !limited.some((c) => c.id === selectedId)) {
          setSelectedId(limited[0].id);
          setSlideIndex(0);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter, styleFilter, pageOffset]);

  const selectedCard = cards.find((c) => c.id === selectedId) ?? cards[0] ?? CARD_DESIGNS[0];

  const handleResetCustomizations = () => {
    triggerHaptic('light');
    setCustomCouple(null);
    setCustomDate(null);
    setCustomVenue(null);
    setCustomWording(null);
    setCustomFont('calligraphic');
    setCustomFontName(null);
    setCustomPaletteId(null);
    setCustomBgHex(null);
    setCustomAccentHex(null);
    setCustomBgUrl(null);
    setCustomDesignStyle(null);
    setCustomIsDark(null);
  };

  const activePalette = useMemo(
    () => (customPaletteId ? COLOR_THEME_PRESETS.find((p) => p.id === customPaletteId) ?? null : null),
    [customPaletteId]
  );

  const rawBgHex = customBgHex ?? activePalette?.bgHex ?? (selectedCard.isDarkCanvas ? '#2b0911' : '#fffdf9');
  const effectiveIsDark = customBgHex
    ? isHexDark(customBgHex, selectedCard.isDarkCanvas)
    : customIsDark !== null
    ? customIsDark
    : activePalette
    ? activePalette.isDark
    : selectedCard.isDarkCanvas;

  const rawAccentHex =
    customAccentHex ??
    activePalette?.accentHex ??
    (effectiveIsDark ? '#e5c67b' : selectedCard.accentColor || '#8d6528');
  const effectiveBgUrl = customBgUrl ?? selectedCard.canvasImage;
  const effectiveDesignStyle = customDesignStyle ?? selectedCard.designStyle ?? 'arch-foil';
  const effectiveFontClass = useMemo(() => getFontClass(customFont), [customFont]);

  const adaptiveTheme = useMemo(
    () =>
      computeAdaptiveCardTheme({
        bgHex: rawBgHex,
        accentHex: rawAccentHex,
        preferredIsDark: effectiveIsDark,
        hasPhotoBg: Boolean(effectiveBgUrl),
      }),
    [rawBgHex, rawAccentHex, effectiveIsDark, effectiveBgUrl]
  );

  const effectiveBgHex = adaptiveTheme.bgHex;
  const effectiveAccentHex = adaptiveTheme.readableAccentHex;
  const effectiveTextHex = activePalette && !customBgHex ? activePalette.textHex : adaptiveTheme.textHex;

  const matchedMap = useMemo(() => {
    const venueText = customVenue ?? selectedCard.defaultVenue;
    return (
      VENUE_LOCATION_PRESETS.find((p) =>
        venueText.toLowerCase().includes(p.city.toLowerCase())
      ) ?? VENUE_LOCATION_PRESETS[0]
    );
  }, [customVenue, selectedCard.defaultVenue]);

  const activeDetails: CardCustomDetails = useMemo(
    () => ({
      couple: customCouple !== null ? customCouple : selectedCard.defaultCouple,
      date: customDate !== null ? customDate : selectedCard.defaultDate,
      venue: customVenue !== null ? customVenue : selectedCard.defaultVenue,
      wording: customWording !== null ? customWording : selectedCard.invitationWording,
      dressCode: selectedCard.dressCode,
      customBgUrl: effectiveBgUrl,
      customPortraitUrl: '',
      mapLocation: matchedMap,
      events: PREVIEW_SCHEDULE,
    }),
    [customCouple, customDate, customVenue, customWording, selectedCard, effectiveBgUrl, matchedMap]
  );

  const eventCode = useMemo(() => {
    const src = `${selectedCard.id}-${activeDetails.couple}`;
    let hash = 0;
    for (let i = 0; i < src.length; i += 1) {
      hash = (hash * 31 + src.charCodeAt(i)) % 1679616;
    }
    return `GT-${Math.abs(hash).toString(36).toUpperCase().padStart(6, '7').slice(0, 6)}`;
  }, [selectedCard.id, activeDetails.couple]);

  const storyScreens: StoryScreenItem[] = useMemo(() => {
    const list: StoryScreenItem[] = [
      { id: 0, type: 'cover', label: 'Cover' },
      { id: 1, type: 'note', label: 'Note' },
    ];
    activeDetails.events.forEach((ev, idx) => {
      list.push({
        id: list.length,
        type: 'event',
        label: ev.title.split(' ')[0] || `Event ${idx + 1}`,
        eventItem: ev,
        eventOrder: idx + 1,
        eventTotal: activeDetails.events.length,
      });
    });
    list.push({ id: list.length, type: 'map', label: 'Map & QR' });
    return list;
  }, [activeDetails.events]);

  const safeSlideIndex = Math.min(slideIndex, Math.max(0, storyScreens.length - 1));
  const currentScreen = storyScreens[safeSlideIndex] ?? storyScreens[0];

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setSwipeDir(1);
      setSlideIndex((prev) => (prev + 1) % storyScreens.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [autoPlay, storyScreens.length]);

  const stepSlide = (dir: 1 | -1) => {
    setSwipeDir(dir);
    setSlideIndex((prev) => (prev + dir + storyScreens.length) % storyScreens.length);
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -45 || info.velocity.y < -300) {
      setAutoPlay(false);
      stepSlide(1);
    } else if (info.offset.y > 45 || info.velocity.y > 300) {
      setAutoPlay(false);
      stepSlide(-1);
    }
  };

  const handleOpenStudioInApp = () => {
    onRequireAppSignup(
      `Sign in with Google or mobile OTP to save "${activeDetails.couple}" invite, manage guest RSVPs & broadcast on WhatsApp.`
    );
  };

  const handlePrintKeepsake = () => {
    triggerHaptic('medium');
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const totalForActiveFilter =
    filter === 'All'
      ? categoryCounts.All || 3000
      : categoryCounts[filter] || 500;

  return (
    <section
      id="studio"
      className="py-12 md:py-20 bg-gradient-to-b from-white via-[#fcf9f7] to-white border-b border-[#e9e1e2] scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6d1220] mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#c19a4b]" aria-hidden="true" />
              <span>
                Bespoke Card Studio &middot; {totalForActiveFilter.toLocaleString()}+ Digital Invitations
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1e1719] leading-tight">
              Pick a Pinterest-style card, customize fonts, colors &amp; text in seconds
            </h2>
          </div>

          <button
            type="button"
            onClick={handleOpenStudioInApp}
            className="gt-shimmer-btn gt-tactile min-h-[44px] px-5 py-2.5 rounded-xl bg-maroon-gradient text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:brightness-110 cursor-pointer gt-shadow-card self-start md:self-auto whitespace-nowrap shrink-0"
          >
            {!loggedInUser && <Lock className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />}
            <span>Save &amp; Send in App</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Category Filter Bar + Silhouette Chips + Shuffle Next 6 */}
        <div className="space-y-2.5 mb-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {FILTERS.map((f) => {
                const active = filter === f.id;
                const countVal = categoryCounts[f.id] ?? 500;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setFilter(f.id);
                      setPageOffset(0);
                      setAutoPlay(false);
                      setSlideIndex(0);
                    }}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#6d1220] text-white gt-shadow-card'
                        : 'bg-white text-[#5c5054] border border-[#e8dfe0] hover:border-[#6d1220] hover:text-[#1e1719]'
                    }`}
                  >
                    <span>{f.label}</span>
                    <span
                      className={`text-[10px] font-mono tabular-nums ${
                        active ? 'text-[#dcba6d]' : 'text-[#8a7c80]'
                      }`}
                    >
                      {countVal}+
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setPageOffset((prev) => (prev + 6) % 120);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border border-[#e8dfe0] hover:border-[#c19a4b] text-xs font-semibold text-[#6d1220] cursor-pointer shrink-0 gt-shadow-card whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Next 6 Cards</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {STYLE_FILTERS.map((st) => {
                const active = styleFilter === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setStyleFilter(st.id);
                      setPageOffset(0);
                    }}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#f8efdb] text-[#6d1220] border border-[#c19a4b]'
                        : 'bg-[#faf6f4] text-[#5c5054] border border-transparent hover:border-[#e8dfe0]'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setPageOffset((prev) => (prev + 6) % 120);
              }}
              className="sm:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#e8dfe0] text-[11px] font-semibold text-[#6d1220] cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Next 6</span>
            </button>
          </div>
        </div>

        {/* Redesigned Pinterest Template Strip (Scrollable on mobile, 3x2 Showcase Grid on desktop) */}
        <div className="mb-8">
          <div
            className={`flex lg:grid lg:grid-cols-6 gap-3.5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-2 no-scrollbar transition-opacity ${
              loading ? 'opacity-65' : 'opacity-100'
            }`}
          >
            {cards.map((card, idx) => {
              const active = selectedCard.id === card.id;
              const monogram = getCoupleMonogram(card.defaultCouple);
              const textInk = card.isDarkCanvas ? '#fdf8f5' : card.textColor || '#231a1c';
              const accentInk = card.isDarkCanvas ? '#e5c67b' : card.accentColor || '#6d1220';

              return (
                <motion.button
                  key={card.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.03 }}
                  onClick={() => {
                    triggerHaptic('light');
                    setSelectedId(card.id);
                    setSlideIndex(0);
                    setAutoPlay(false);
                    setCustomBgUrl(null);
                    setCustomPaletteId(null);
                    setCustomBgHex(null);
                    setCustomAccentHex(null);
                    setCustomDesignStyle(null);
                    setCustomIsDark(null);
                  }}
                  className={`snap-start shrink-0 w-[44vw] sm:w-[190px] lg:w-auto group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer relative gt-foil-sweep gt-card-lift ${
                    active
                      ? 'border-[#c19a4b] ring-2 ring-[#6d1220]/45 gt-shadow-royal -translate-y-1'
                      : 'border-[#e8dfe0] gt-shadow-card'
                  }`}
                >
                  <div
                    className="aspect-[3/4] relative overflow-hidden p-3 flex flex-col justify-between text-center"
                    style={{ color: textInk }}
                  >
                    <CoutureCardBackdrop
                      isDark={card.isDarkCanvas}
                      bgImageUrl={card.canvasImage}
                      accentColor={accentInk}
                      designStyle={card.designStyle}
                      tradition={card.tradition}
                      compact
                    />

                    <div className="relative z-10 pt-1">
                      <div
                        className="gt-font-heritage text-[8px] font-bold tracking-[0.22em]"
                        style={{ color: accentInk }}
                      >
                        {card.tradition}
                      </div>
                    </div>

                    <div className="relative z-10 my-auto space-y-1.5 px-1">
                      <div
                        className="mx-auto w-8 h-8 rounded-full border flex items-center justify-center gt-font-cormorant text-[10px] font-bold"
                        style={{
                          borderColor: `${accentInk}cc`,
                          color: accentInk,
                          backgroundColor: card.isDarkCanvas
                            ? 'rgba(14,4,8,0.48)'
                            : 'rgba(255,252,247,0.88)',
                        }}
                      >
                        {monogram}
                      </div>

                      <div className="gt-font-calligraphic text-xl leading-tight line-clamp-2">
                        {card.defaultCouple}
                      </div>

                      <div
                        className="w-7 h-px mx-auto"
                        style={{ backgroundColor: accentInk }}
                      />
                    </div>

                    <div className="relative z-10 pb-0.5">
                      <div className="text-[10px] font-semibold truncate">{card.themeName}</div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Live Interactive Workbench: Left = Effortless 1-Tap Customizer | Right = Live Card Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Effortless 1-Tap Font Library, Color Palettes, Card Design & Quick Text */}
          <div
            ref={editorPanelRef}
            className="lg:col-span-7 bg-white rounded-3xl border border-[#e8dfe0] p-4 sm:p-6 gt-shadow-card space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#f1e9ea]">
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#1e1719]">
                  Easy 1-Tap Card Customizer
                </h3>
                <p className="text-xs text-[#5c5054]">
                  Switch calligraphy fonts, luxury paper colors, frames &amp; wording instantly — no login needed to preview.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetCustomizations}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-semibold text-[#6d1220] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Card</span>
              </button>
            </div>

            {/* Segmented Quick-Customize Tabs */}
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#faf6f4] rounded-xl border border-[#e8dfe0]">
              {(
                [
                  { id: 'fonts', label: 'Font Library', short: 'Fonts', icon: Type },
                  { id: 'colors', label: 'Colors', short: 'Colors', icon: Palette },
                  { id: 'design', label: 'Card Design', short: 'Design', icon: Layers },
                  { id: 'text', label: 'Edit Names', short: 'Text', icon: Type },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = editorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setEditorTab(tab.id);
                      setSlideIndex(0);
                    }}
                    className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#6d1220] text-white shadow-xs'
                        : 'text-[#5c5054] hover:text-[#1e1719] hover:bg-white/80'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#dcba6d]' : ''}`} aria-hidden="true" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.short}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: FONT LIBRARY (8 Real Calligraphy & Editorial Fonts + More / Web Search) */}
            {editorTab === 'fonts' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#1e1719]">
                    Calligraphy &amp; Serif Font Library (Tap to apply live)
                  </span>
                  <button
                    type="button"
                    onClick={() => openExplorer('fonts')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fdf0f3] border border-[#6d1220]/30 hover:bg-[#6d1220] hover:text-white text-xs font-bold text-[#6d1220] transition-colors cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>More Fonts &amp; Search Net</span>
                  </button>
                </div>
                {customFontName && (
                  <div className="px-3 py-2 rounded-xl bg-[#fdf0f3] border border-[#c19a4b]/60 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#6d1220]">
                      Web Font Active:{' '}
                      <strong style={{ fontFamily: `"${customFontName}", serif` }}>{customFontName}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => openExplorer('fonts')}
                      className="text-[11px] font-bold underline text-[#6d1220] cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FONT_PRESETS.map((f) => {
                    const active = !customFontName && customFont === f.id;
                    const displayPreview =
                      activeDetails.couple.length <= 24 ? activeDetails.couple : f.previewText;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setCustomFontName(null);
                          setCustomFont(f.id);
                          setSlideIndex(0);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-[#fdf0f3] border-[#6d1220] ring-1 ring-[#c19a4b]'
                            : 'bg-[#fcfaf9] border-[#e8dfe0] hover:border-[#6d1220]/50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[#5c5054]">
                            {f.label} &middot; {f.category}
                          </div>
                          <div className={`${f.cssClass} text-xl text-[#1e1719] truncate mt-0.5`}>
                            {displayPreview}
                          </div>
                        </div>
                        {active && (
                          <span className="w-6 h-6 rounded-full bg-[#6d1220] text-[#dcba6d] flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => openExplorer('fonts')}
                  className="w-full min-h-[42px] px-4 py-2 rounded-2xl border border-dashed border-[#6d1220]/45 bg-[#fcf7f8] hover:bg-[#fdf0f3] text-xs font-bold text-[#6d1220] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Globe className="w-4 h-4 text-[#c19a4b]" aria-hidden="true" />
                  <span>Explore More Calligraphy &amp; Search Online Fonts</span>
                </button>
              </div>
            )}

            {/* TAB 2: 1-CLICK COLOR PALETTES + CUSTOM COLOR PICKERS */}
            {editorTab === 'colors' && (
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-[#1e1719]">
                      1-Click Wedding &amp; Celebration Palettes
                    </span>
                    <button
                      type="button"
                      onClick={() => openExplorer('colors')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fdf0f3] border border-[#6d1220]/30 hover:bg-[#6d1220] hover:text-white text-xs font-bold text-[#6d1220] transition-colors cursor-pointer"
                    >
                      <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>More Themes &amp; Colors</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {COLOR_THEME_PRESETS.map((c) => {
                      const active = customPaletteId === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic('light');
                            setCustomPaletteId(c.id);
                            setCustomBgHex(c.bgHex);
                            setCustomAccentHex(c.accentHex);
                            setCustomIsDark(c.isDark);
                            setSlideIndex(0);
                          }}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                            active
                              ? 'border-[#6d1220] ring-2 ring-[#dcba6d]'
                              : 'border-[#e8dfe0] hover:scale-[1.02]'
                          }`}
                          style={{ backgroundColor: c.bgHex, color: c.textHex }}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span
                              className="w-4 h-4 rounded-full border border-white/40"
                              style={{ backgroundColor: c.accentHex }}
                            />
                            {active && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <div className="text-[11px] font-bold leading-tight truncate">{c.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Background & Foil Ink Pickers */}
                <div className="pt-3 border-t border-[#f1e9ea] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="p-3 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <div className="text-xs font-bold text-[#1e1719]">Custom Paper / Tint</div>
                      <div className="text-[11px] text-[#5c5054] font-mono">{effectiveBgHex}</div>
                    </div>
                    <input
                      type="color"
                      value={effectiveBgHex}
                      onChange={(e) => {
                        setCustomPaletteId(null);
                        setCustomBgHex(e.target.value);
                        setCustomIsDark(isHexDark(e.target.value, effectiveIsDark));
                      }}
                      className="w-9 h-9 rounded-lg border border-[#e8dfe0] cursor-pointer bg-transparent"
                      aria-label="Pick custom card background color"
                    />
                  </label>

                  <label className="p-3 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <div className="text-xs font-bold text-[#1e1719]">Custom Foil / Gold Ink</div>
                      <div className="text-[11px] text-[#5c5054] font-mono">{effectiveAccentHex}</div>
                    </div>
                    <input
                      type="color"
                      value={effectiveAccentHex}
                      onChange={(e) => {
                        setCustomPaletteId(null);
                        setCustomAccentHex(e.target.value);
                      }}
                      className="w-9 h-9 rounded-lg border border-[#e8dfe0] cursor-pointer bg-transparent"
                      aria-label="Pick custom foil accent color"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB 3: CARD DESIGN FRAMES & CLEAN PINTEREST CANVAS ARTWORK */}
            {editorTab === 'design' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold text-[#1e1719] mb-2">
                    Arch &amp; Border Frame Style
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {DESIGN_FRAMES.map((frame) => {
                      const active = effectiveDesignStyle === frame.id;
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic('light');
                            setCustomDesignStyle(frame.id);
                            setSlideIndex(0);
                          }}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#6d1220] text-white border-[#6d1220]'
                              : 'bg-[#faf6f4] text-[#1e1719] border-[#e8dfe0] hover:border-[#6d1220]'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">{frame.label}</div>
                          <div className="text-[10px] opacity-80 truncate">{frame.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-[#1e1719]">
                      Paper Texture &amp; Botanical Canvas (Zero Preset Text Clutter)
                    </span>
                    <button
                      type="button"
                      onClick={() => openExplorer('designs')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fdf0f3] border border-[#6d1220]/30 hover:bg-[#6d1220] hover:text-white text-xs font-bold text-[#6d1220] transition-colors cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>More Designs &amp; Search Net</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {EVENT_BG_PRESETS.map((bg) => {
                      const active = effectiveBgUrl === bg.url;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic('light');
                            setCustomBgUrl(bg.url);
                            setCustomPaletteId(bg.themeId);
                            const presetTheme = COLOR_THEME_PRESETS.find((t) => t.id === bg.themeId);
                            if (presetTheme) {
                              setCustomBgHex(presetTheme.bgHex);
                              setCustomAccentHex(presetTheme.accentHex);
                              setCustomIsDark(presetTheme.isDark);
                            } else {
                              setCustomIsDark(bg.isDark);
                            }
                            setSlideIndex(0);
                          }}
                          className={`rounded-xl overflow-hidden border-2 text-left cursor-pointer transition-all ${
                            active
                              ? 'border-[#6d1220] ring-2 ring-[#dcba6d]'
                              : 'border-[#e8dfe0] hover:border-[#6d1220]/60'
                          }`}
                        >
                          <img
                            src={bg.url}
                            alt={bg.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-16 object-cover"
                          />
                          <div className="px-2 py-1.5 bg-white text-[10px] font-bold text-[#1e1719] truncate">
                            {bg.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: INSTANT TEXT EDITOR (Names, Date, Venue, Blessing) */}
            {editorTab === 'text' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block sm:col-span-2">
                  <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                    Couple / Host Name
                  </span>
                  <input
                    type="text"
                    value={activeDetails.couple}
                    onChange={(e) => {
                      setCustomCouple(e.target.value);
                      setSlideIndex(0);
                    }}
                    placeholder="e.g. Saira & Zain"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                    Date &amp; Time
                  </span>
                  <input
                    type="text"
                    value={activeDetails.date}
                    onChange={(e) => {
                      setCustomDate(e.target.value);
                      setSlideIndex(0);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                    Venue &amp; City
                  </span>
                  <input
                    type="text"
                    value={activeDetails.venue}
                    onChange={(e) => {
                      setCustomVenue(e.target.value);
                      setSlideIndex(0);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                    Invitation Wording
                  </span>
                  <textarea
                    rows={2}
                    value={activeDetails.wording}
                    onChange={(e) => setCustomWording(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                  />
                </label>
              </div>
            )}
          </div>

          {/* RIGHT: Live Story Card Preview + Export Actions */}
          <div className="lg:col-span-5 gt-royal-surface rounded-3xl p-4 sm:p-6 gt-shadow-royal border border-[#dcba6d]/45">
            <div className="flex items-center justify-between gap-2 mb-3.5 text-white">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#dcba6d]">
                  {selectedCard.tradition} &middot; Live Preview
                </div>
                <div className="font-serif text-base font-bold truncate">
                  {activeDetails.couple || selectedCard.themeName}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setQrShareOpen(true)}
                  aria-label="Share via QR Code"
                  title="Share via QR Code"
                  className="h-9 px-2.5 rounded-xl bg-[#dcba6d] text-[#2b1904] hover:brightness-105 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer gt-tactile"
                >
                  <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">QR Share</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleMusic}
                  aria-label={musicPlaying ? 'Mute preview chime' : 'Play preview chime'}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  {musicPlaying ? <Volume2 className="w-4 h-4 text-[#dcba6d]" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause story preview' : 'Play story preview'}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  {autoPlay ? <Pause className="w-4 h-4 text-[#dcba6d]" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    stepSlide(-1);
                  }}
                  aria-label="Previous window"
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    stepSlide(1);
                  }}
                  aria-label="Next window"
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Vertical Scrollable Mobile Story Viewport */}
            <div
              onWheel={(e) => {
                if (Math.abs(e.deltaY) < 18) return;
                setAutoPlay(false);
                stepSlide(e.deltaY > 0 ? 1 : -1);
              }}
              className="max-w-[274px] mx-auto rounded-[28px] overflow-hidden border-[3px] border-[#dcba6d]/80 gt-shadow-royal bg-[#1f070b]"
            >
              <motion.div
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={0.25}
                onDragEnd={handleDragEnd}
                onClick={(e) => {
                  const target = e.target as HTMLElement | null;
                  if (target?.closest('button, a')) return;
                  triggerHaptic('light');
                  setAutoPlay(false);
                  setEditorTab('text');
                  editorPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }}
                title="Click card to edit names, date & wording"
                className="relative aspect-[9/15] w-full flex flex-col justify-between p-4 cursor-pointer active:cursor-grabbing gt-foil-sweep"
              >
                <CoutureCardBackdrop
                  isDark={adaptiveTheme.isDark}
                  bgHex={effectiveBgHex}
                  bgImageUrl={effectiveBgUrl}
                  accentColor={effectiveAccentHex}
                  designStyle={effectiveDesignStyle}
                  tradition={selectedCard.tradition}
                />

                {/* Top Story Segment Progress */}
                <div
                  className="relative z-10 grid gap-1 pt-1"
                  style={{ gridTemplateColumns: `repeat(${storyScreens.length}, minmax(0, 1fr))` }}
                >
                  {storyScreens.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`View ${s.label} window`}
                      onClick={() => {
                        setAutoPlay(false);
                        setSwipeDir(s.id >= safeSlideIndex ? 1 : -1);
                        setSlideIndex(s.id);
                      }}
                      className={`h-1 rounded-full cursor-pointer transition-opacity ${
                        s.id <= safeSlideIndex ? 'bg-[#dcba6d]' : 'bg-white/35'
                      }`}
                    />
                  ))}
                </div>

                {/* Window Content */}
                <div
                  className="relative z-10 my-auto text-center px-2"
                  style={{
                    color: effectiveTextHex,
                    textShadow: adaptiveTheme.textShadow,
                  }}
                >
                  <AnimatePresence mode="wait" custom={swipeDir}>
                    {currentScreen.type === 'cover' && (
                      <motion.div
                        key="prev-cover"
                        initial={{ opacity: 0, y: swipeDir * 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -swipeDir * 24 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-2.5"
                      >
                        <div
                          className="mx-auto w-12 h-12 rounded-full border-2 flex items-center justify-center gt-font-cormorant text-sm font-bold shadow-sm"
                          style={{
                            borderColor: effectiveAccentHex,
                            color: effectiveAccentHex,
                            backgroundColor: adaptiveTheme.crestBg,
                          }}
                        >
                          {getCoupleMonogram(activeDetails.couple)}
                        </div>
                        <div
                          className="gt-font-heritage text-[9px] font-semibold tracking-[0.18em]"
                          style={{ color: effectiveAccentHex }}
                        >
                          {selectedCard.blessingLine}
                        </div>
                        <div className="text-[11px]" style={{ color: adaptiveTheme.mutedTextHex }}>
                          {selectedCard.eventTitle}
                        </div>
                        <div
                          className={`${effectiveFontClass} text-[28px] font-bold leading-tight`}
                          style={customFontName ? { fontFamily: `"${customFontName}", serif` } : undefined}
                        >
                          {activeDetails.couple}
                        </div>
                        <div
                          className="w-12 h-px mx-auto"
                          style={{ backgroundColor: effectiveAccentHex }}
                        />
                        <div className="text-[11px] font-medium pt-0.5">
                          {activeDetails.date}
                        </div>
                        <div className="text-[10px]" style={{ color: adaptiveTheme.mutedTextHex }}>
                          {activeDetails.venue}
                        </div>
                      </motion.div>
                    )}

                    {currentScreen.type === 'note' && (
                      <motion.div
                        key="prev-note"
                        initial={{ opacity: 0, y: swipeDir * 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -swipeDir * 24 }}
                        transition={{ duration: 0.25 }}
                        className="rounded-xl p-4 backdrop-blur-md border text-left space-y-2 shadow-lg"
                        style={{
                          backgroundColor: adaptiveTheme.panelBg,
                          borderColor: adaptiveTheme.panelBorder,
                          color: effectiveTextHex,
                        }}
                      >
                        <div
                          className="text-[10px] font-semibold uppercase tracking-wider"
                          style={{ color: effectiveAccentHex }}
                        >
                          Invitation Note
                        </div>
                        <p className="text-xs italic leading-relaxed" style={{ color: adaptiveTheme.mutedTextHex }}>
                          &ldquo;{activeDetails.wording}&rdquo;
                        </p>
                      </motion.div>
                    )}

                    {currentScreen.type === 'event' && currentScreen.eventItem && (
                      <motion.div
                        key={`prev-ev-${currentScreen.eventItem.id}`}
                        initial={{ opacity: 0, y: swipeDir * 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -swipeDir * 24 }}
                        transition={{ duration: 0.25 }}
                        className="rounded-xl p-4 backdrop-blur-md border space-y-2.5 shadow-lg"
                        style={{
                          backgroundColor: adaptiveTheme.panelBg,
                          borderColor: adaptiveTheme.panelBorder,
                          color: effectiveTextHex,
                        }}
                      >
                        <div
                          className="text-[10px] font-semibold uppercase tracking-wider"
                          style={{ color: effectiveAccentHex }}
                        >
                          Window {currentScreen.eventOrder} of {currentScreen.eventTotal}
                        </div>
                        <div className="font-serif text-lg font-bold">
                          {currentScreen.eventItem.title}
                        </div>
                        <div
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono border"
                          style={{
                            backgroundColor: adaptiveTheme.pillBg,
                            borderColor: adaptiveTheme.panelBorder,
                            color: effectiveAccentHex,
                          }}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>{currentScreen.eventItem.time}</span>
                        </div>
                        <div className="text-xs" style={{ color: adaptiveTheme.mutedTextHex }}>
                          {currentScreen.eventItem.note}
                        </div>
                      </motion.div>
                    )}

                    {currentScreen.type === 'map' && (
                      <motion.div
                        key="prev-map"
                        initial={{ opacity: 0, y: swipeDir * 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -swipeDir * 24 }}
                        transition={{ duration: 0.25 }}
                        className="rounded-xl p-3 backdrop-blur-md border space-y-2 shadow-lg"
                        style={{
                          backgroundColor: adaptiveTheme.panelBg,
                          borderColor: adaptiveTheme.panelBorder,
                          color: effectiveTextHex,
                        }}
                      >
                        <div className="flex justify-center pt-0.5">
                          <EventQrMatrix
                            value={`${
                              typeof window !== 'undefined' ? window.location.origin : 'https://gettogether.appsnation.net'
                            }/e/${eventCode}?rsvp=1`}
                            size={82}
                          />
                        </div>
                        <div className="flex items-center justify-center gap-1 text-xs font-semibold">
                          <MapPin className="w-3.5 h-3.5" style={{ color: effectiveAccentHex }} />
                          <span className="truncate">{activeDetails.venue}</span>
                        </div>
                        <div
                          className="flex items-center justify-between text-[10px] pt-1 border-t"
                          style={{ borderColor: adaptiveTheme.panelBorder }}
                        >
                          <span
                            className="inline-flex items-center gap-1 font-mono"
                            style={{ color: effectiveAccentHex }}
                          >
                            <QrCode className="w-3 h-3" />
                            <span>{eventCode}</span>
                          </span>
                          <a
                            href={buildDirectionsUrl(activeDetails.venue, matchedMap.lat, matchedMap.lng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 underline"
                            style={{ color: effectiveTextHex }}
                          >
                            <Navigation className="w-3 h-3" style={{ color: effectiveAccentHex }} />
                            <span>Directions</span>
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Window Selector Footer */}
                <div
                  className="relative z-10 flex items-center justify-center gap-1 text-[10px] font-medium"
                  style={{
                    color: adaptiveTheme.mutedTextHex,
                    textShadow: adaptiveTheme.textShadow,
                  }}
                >
                  <Sparkles className="w-3 h-3" style={{ color: effectiveAccentHex }} aria-hidden="true" />
                  <span>Click card to edit &middot; Swipe for story</span>
                </div>
              </motion.div>
            </div>

            {/* Envelope Preview + Share via QR + Print as Keepsake + App Customization Gate CTA */}
            <div className="mt-4 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEnvelopeOpen(true)}
                  className="gt-tactile min-h-[42px] py-2 px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                  <span>Wax-Seal Reveal</span>
                </button>

                <button
                  type="button"
                  onClick={() => setQrShareOpen(true)}
                  className="gt-tactile min-h-[42px] py-2 px-3 rounded-xl bg-white text-[#4a0c16] border border-[#dcba6d] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#faf6f4] gt-shadow-card"
                >
                  <QrCode className="w-4 h-4 text-[#6d1220]" aria-hidden="true" />
                  <span>Share via QR Code</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrintKeepsake}
                className="w-full gt-tactile min-h-[42px] py-2 px-3 rounded-xl bg-white/14 hover:bg-white/22 border border-[#dcba6d]/55 text-xs font-semibold text-[#f8efdb] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                <span>Print as Keepsake (PDF)</span>
              </button>

              <button
                type="button"
                onClick={handleOpenStudioInApp}
                className="w-full gt-shimmer-btn gt-tactile min-h-[44px] py-2.5 px-3 rounded-xl bg-gold-gradient hover:brightness-105 text-xs font-bold text-[#2b1904] flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>{loggedInUser ? 'Open Dashboard' : 'Publish & Track RSVPs in App'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Archival 5x7" Printable Keepsake Sheet rendered exclusively under @media print */}
      <div
        aria-hidden="true"
        className="hidden print:flex gt-print-keepsake relative rounded-2xl border-2 text-center"
        style={{
          backgroundColor: effectiveBgHex,
          color: effectiveTextHex,
          borderColor: effectiveAccentHex,
        }}
      >
        {/* Corner Registration Crop / Trim Marks */}
        <span className="absolute -top-2.5 -left-2.5 w-4 h-4 border-t-2 border-l-2 border-[#6d1220]" />
        <span className="absolute -top-2.5 -right-2.5 w-4 h-4 border-t-2 border-r-2 border-[#6d1220]" />
        <span className="absolute -bottom-2.5 -left-2.5 w-4 h-4 border-b-2 border-l-2 border-[#6d1220]" />
        <span className="absolute -bottom-2.5 -right-2.5 w-4 h-4 border-b-2 border-r-2 border-[#6d1220]" />

        <div className="absolute inset-0 rounded-[14px] overflow-hidden">
          <CoutureCardBackdrop
            isDark={effectiveIsDark}
            bgHex={customBgHex ?? activePalette?.bgHex}
            bgImageUrl={effectiveBgUrl}
            accentColor={effectiveAccentHex}
            designStyle={effectiveDesignStyle}
            tradition={selectedCard.tradition}
          />
        </div>

        <div className="relative z-10 flex flex-col justify-between flex-1 px-4 py-3">
          <div className="space-y-2 pt-1">
            <div
              className="gt-font-heritage text-[10px] font-bold tracking-[0.24em]"
              style={{ color: effectiveAccentHex }}
            >
              {selectedCard.tradition} &middot; {selectedCard.blessingLine}
            </div>

            <div
              className="mx-auto w-12 h-12 rounded-full border-2 flex items-center justify-center gt-font-cormorant text-sm font-bold"
              style={{
                borderColor: effectiveAccentHex,
                color: effectiveAccentHex,
                backgroundColor: effectiveIsDark ? 'rgba(0,0,0,0.34)' : 'rgba(255,255,255,0.86)',
              }}
            >
              {getCoupleMonogram(activeDetails.couple)}
            </div>
          </div>

          <div className="my-auto py-3 space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-85">
              {selectedCard.eventTitle}
            </div>
            <h2
              className={`${effectiveFontClass} text-3xl font-bold leading-tight`}
              style={customFontName ? { fontFamily: `"${customFontName}", serif` } : undefined}
            >
              {activeDetails.couple}
            </h2>
            <div
              className="w-16 h-px mx-auto"
              style={{ backgroundColor: effectiveAccentHex }}
            />
            <p className="text-xs italic opacity-90 leading-relaxed max-w-sm mx-auto">
              &ldquo;{activeDetails.wording}&rdquo;
            </p>

            <div className="pt-2 grid grid-cols-3 gap-2 text-left">
              {activeDetails.events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-2 rounded-lg border text-[10px]"
                  style={{
                    backgroundColor: adaptiveTheme.panelBg,
                    borderColor: adaptiveTheme.panelBorder,
                    color: effectiveTextHex,
                  }}
                >
                  <div className="font-bold truncate" style={{ color: effectiveAccentHex }}>
                    {ev.title}
                  </div>
                  <div className="font-mono opacity-90">{ev.time}</div>
                  <div className="opacity-75 truncate">{ev.note}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div
              className="p-3 rounded-xl border flex items-center justify-between gap-3 text-left"
              style={{
                backgroundColor: adaptiveTheme.panelBg,
                borderColor: adaptiveTheme.panelBorder,
                color: effectiveTextHex,
              }}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-bold" style={{ color: effectiveAccentHex }}>
                  {activeDetails.date}
                </div>
                <div className="text-xs font-semibold truncate">{activeDetails.venue}</div>
                <div className="text-[10px] opacity-80">Attire: {activeDetails.dressCode}</div>
                <div className="font-mono text-[10px] font-bold pt-0.5">
                  RSVP Code: {eventCode}
                </div>
              </div>
              <div className="shrink-0 bg-white p-1.5 rounded-lg">
                <EventQrMatrix
                  value={`${
                    typeof window !== 'undefined'
                      ? window.location.origin
                      : 'https://gettogether.appsnation.net'
                  }/e/${eventCode}?rsvp=1`}
                  size={74}
                  darkColor="#4a0c16"
                />
              </div>
            </div>
            <div className="text-[9px] uppercase tracking-[0.18em] opacity-70">
              GetTogether Keepsake Edition &middot; {selectedCard.themeName}
            </div>
          </div>
        </div>
      </div>

      {/* Wax-Seal Animated Envelope Reveal Modal */}
      <EnvelopeVideoModal
        open={envelopeOpen}
        card={{
          ...selectedCard,
          canvasImage: effectiveBgUrl,
          isDarkCanvas: effectiveIsDark,
          accentColor: effectiveAccentHex,
          textColor: effectiveTextHex,
          designStyle: effectiveDesignStyle,
        }}
        details={activeDetails}
        musicPlaying={musicPlaying}
        onToggleMusic={onToggleMusic}
        onOpenWebview={handleOpenStudioInApp}
        onClose={() => setEnvelopeOpen(false)}
      />

      {/* Dynamic Share via QR Code Modal for Instant Guest RSVP */}
      <ShareViaQrModal
        open={qrShareOpen}
        cardMeta={{
          title: selectedCard.eventTitle,
          couple: activeDetails.couple,
          tradition: selectedCard.tradition,
          date: activeDetails.date,
          venue: activeDetails.venue,
          eventCode,
          wording: activeDetails.wording,
          dressCode: activeDetails.dressCode,
          isDark: effectiveIsDark,
          accentHex: effectiveAccentHex,
          designStyle: effectiveDesignStyle,
          bgImageUrl: effectiveBgUrl,
        }}
        onClose={() => setQrShareOpen(false)}
        onOpenInstantRsvp={(rsvpUrl) => {
          window.history.pushState({}, '', rsvpUrl);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }}
      />

      <DesignExplorerModal
        open={explorerOpen}
        initialSection={explorerSection}
        couplePreview={activeDetails.couple}
        activeCustomFontName={customFontName || undefined}
        activeFontId={customFont}
        activeColorThemeId={customPaletteId as EventColorThemeId | undefined}
        activeBgHex={effectiveBgHex}
        activeAccentHex={effectiveAccentHex}
        activeBgUrl={effectiveBgUrl}
        onSelectWebFont={(familyName, fallbackFontId) => {
          setCustomFontName(familyName);
          setCustomFont(fallbackFontId);
          setSlideIndex(0);
        }}
        onSelectColorPalette={(palette) => {
          setCustomPaletteId(palette.presetId);
          setCustomBgHex(palette.bgHex);
          setCustomAccentHex(palette.accentHex);
          setCustomIsDark(palette.isDark);
          setSlideIndex(0);
        }}
        onPickCustomColors={(bgHex, accentHex, isDark) => {
          setCustomPaletteId(null);
          setCustomBgHex(bgHex);
          setCustomAccentHex(accentHex);
          setCustomIsDark(isDark);
        }}
        onSelectDesignCard={(card) => {
          setFilter(card.tradition);
          setSelectedId(card.id);
          setCards((prev) => (prev.some((c) => c.id === card.id) ? prev : [card, ...prev.slice(0, 5)]));
          setCustomBgUrl(null);
          setCustomPaletteId(null);
          setCustomBgHex(null);
          setCustomAccentHex(null);
          setCustomDesignStyle(null);
          setCustomIsDark(null);
          setSlideIndex(0);
        }}
        onSelectBackgroundUrl={(url, _label, isDark) => {
          setCustomBgUrl(url);
          setCustomIsDark(isDark);
          setSlideIndex(0);
        }}
        onClose={() => setExplorerOpen(false)}
      />
    </section>
  );
}
