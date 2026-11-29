import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  Mail,
  MapPin,
  Navigation,
  Pause,
  Play,
  Printer,
  QrCode,
  RefreshCw,
  Sparkles,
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
  buildDirectionsUrl,
  CardCustomDetails,
  CardEventItem,
  getCoupleMonogram,
  PinterestDesignStyle,
  VENUE_LOCATION_PRESETS,
} from '../types/cardStudio';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';
import { EnvelopeVideoModal } from './EnvelopeVideoModal';
import { EventQrMatrix } from './EventQrMatrix';
import { LoggedInUser } from './ShareLoginModal';
import { ShareViaQrModal } from './ShareViaQrModal';
import { triggerHaptic } from '../utils/haptics';

type FilterType = CardTraditionCategory | 'All';
type StyleFilter = PinterestDesignStyle | 'all';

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
  { id: 'all', label: 'All Foil Styles' },
  { id: 'arch-foil', label: 'Arch Foil' },
  { id: 'monogram-crest', label: 'Wax Crest' },
  { id: 'moody-luxe', label: 'Velvet Gold' },
  { id: 'passport-itinerary', label: 'Passport' },
  { id: 'kids-storybook', label: 'Storybook' },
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
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [envelopeOpen, setEnvelopeOpen] = useState<boolean>(false);
  const [qrShareOpen, setQrShareOpen] = useState<boolean>(false);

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

  const matchedMap = useMemo(() => {
    return (
      VENUE_LOCATION_PRESETS.find((p) =>
        selectedCard.defaultVenue.toLowerCase().includes(p.city.toLowerCase())
      ) ?? VENUE_LOCATION_PRESETS[0]
    );
  }, [selectedCard.defaultVenue]);

  const activeDetails: CardCustomDetails = useMemo(
    () => ({
      couple: selectedCard.defaultCouple,
      date: selectedCard.defaultDate,
      venue: selectedCard.defaultVenue,
      wording: selectedCard.invitationWording,
      dressCode: selectedCard.dressCode,
      customBgUrl: '',
      customPortraitUrl: '',
      mapLocation: matchedMap,
      events: PREVIEW_SCHEDULE,
    }),
    [selectedCard, matchedMap]
  );

  const eventCode = useMemo(() => {
    const src = `${selectedCard.id}-${selectedCard.defaultCouple}`;
    let hash = 0;
    for (let i = 0; i < src.length; i += 1) {
      hash = (hash * 31 + src.charCodeAt(i)) % 1679616;
    }
    return `GT-${Math.abs(hash).toString(36).toUpperCase().padStart(6, '7').slice(0, 6)}`;
  }, [selectedCard.id, selectedCard.defaultCouple]);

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
      `Sign in with Google or mobile OTP to customize "${selectedCard.themeName}", edit fonts, music & send invites.`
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
        {/* Clean Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6d1220] mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#c19a4b]" aria-hidden="true" />
              <span>
                Pure Stationery Showcase &middot; {totalForActiveFilter.toLocaleString()}+ Bespoke Designs
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1e1719] leading-tight">
              Luxury typography &amp; foil invitation cards — zero photo clutter
            </h2>
          </div>

          <button
            type="button"
            onClick={handleOpenStudioInApp}
            className="gt-shimmer-btn gt-tactile min-h-[44px] px-5 py-2.5 rounded-xl bg-maroon-gradient text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:brightness-110 cursor-pointer gt-shadow-card self-start md:self-auto whitespace-nowrap shrink-0"
          >
            {!loggedInUser && <Lock className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />}
            <span>Customize &amp; Create in App</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Category Filter Bar + Style Chips + Shuffle Next 6 */}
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
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border border-[#e8dfe0] hover:border-[#c19a4b] text-xs font-semibold text-[#6d1220] cursor-pointer shrink-0 gt-shadow-card"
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
                    className={`min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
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

        {/* 2-Column Showcase: Left = 6 Pure Foil Stationery Cards | Right = Interactive Story Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: 6 Card Thumbnails (Zero Raster Images — Crisp Typographic Foil & Architectural Borders) */}
          <div className="lg:col-span-7">
            <div
              className={`flex lg:grid lg:grid-cols-3 gap-4 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-3 no-scrollbar transition-opacity ${
                loading ? 'opacity-65' : 'opacity-100'
              }`}
            >
              {cards.map((card, idx) => {
                const active = selectedCard.id === card.id;
                const monogram = getCoupleMonogram(card.defaultCouple);
                const textInk = card.isDarkCanvas ? '#fdf8f5' : card.textColor || '#2c2224';
                const accentInk = card.isDarkCanvas ? '#dcba6d' : card.accentColor || '#6d1220';

                return (
                  <motion.button
                    key={card.id}
                    type="button"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: idx * 0.04 }}
                    onClick={() => {
                      setSelectedId(card.id);
                      setSlideIndex(0);
                      setAutoPlay(false);
                    }}
                    className={`snap-start shrink-0 w-[62vw] sm:w-[220px] lg:w-auto group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer relative gt-foil-sweep gt-card-lift ${
                      active
                        ? 'border-[#c19a4b] ring-2 ring-[#6d1220]/35 gt-shadow-royal -translate-y-1'
                        : 'border-[#e8dfe0] gt-shadow-card'
                    }`}
                  >
                    <div
                      className="aspect-[3/4] relative overflow-hidden p-4 flex flex-col justify-between text-center"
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

                      <div className="relative z-10 pt-2">
                        <div
                          className="text-[9px] font-bold uppercase tracking-[0.2em]"
                          style={{ color: accentInk }}
                        >
                          {card.tradition}
                        </div>
                      </div>

                      <div className="relative z-10 my-auto space-y-2 px-1">
                        <div
                          className="mx-auto w-9 h-9 rounded-full border flex items-center justify-center font-serif text-xs font-bold"
                          style={{
                            borderColor: `${accentInk}99`,
                            color: accentInk,
                            backgroundColor: card.isDarkCanvas
                              ? 'rgba(0,0,0,0.22)'
                              : 'rgba(255,255,255,0.75)',
                          }}
                        >
                          {monogram}
                        </div>

                        <div className="text-[10px] opacity-80 line-clamp-1">
                          {card.eventTitle}
                        </div>

                        <div className="font-serif italic text-lg font-bold leading-snug line-clamp-2">
                          {card.defaultCouple}
                        </div>

                        <div
                          className="w-8 h-px mx-auto"
                          style={{ backgroundColor: accentInk }}
                        />
                      </div>

                      <div className="relative z-10 pb-1 space-y-0.5">
                        <div className="text-[11px] font-semibold truncate">{card.themeName}</div>
                        <div className="text-[10px] opacity-75 truncate">
                          {card.defaultDate.split('·')[0]}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Right: Compact Multi-Window Pure Stationery Story Preview */}
          <div className="lg:col-span-5 gt-royal-surface rounded-3xl p-4 sm:p-6 gt-shadow-royal border border-[#dcba6d]/45">
            <div className="flex items-center justify-between gap-2 mb-3.5 text-white">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#dcba6d]">
                  {selectedCard.tradition} &middot; Live Preview
                </div>
                <div className="font-serif text-base font-bold truncate">
                  {selectedCard.themeName}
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
                className="relative aspect-[9/15] w-full flex flex-col justify-between p-4 cursor-grab active:cursor-grabbing gt-foil-sweep"
              >
                <CoutureCardBackdrop
                  isDark={currentScreen.type !== 'cover' || selectedCard.isDarkCanvas}
                  bgImageUrl={selectedCard.canvasImage}
                  accentColor={
                    currentScreen.type !== 'cover' || selectedCard.isDarkCanvas
                      ? '#dcba6d'
                      : selectedCard.accentColor
                  }
                  designStyle={selectedCard.designStyle}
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
                    color:
                      currentScreen.type === 'cover' && !selectedCard.isDarkCanvas
                        ? selectedCard.textColor
                        : '#ffffff',
                  }}
                >
                  <AnimatePresence mode="wait" custom={swipeDir}>
                    {currentScreen.type === 'cover' && (
                      <motion.div
                        key="prev-cover"
                        initial={{ opacity: 0, y: swipeDir * 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -swipeDir * 24 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-2.5"
                      >
                        <div
                          className="mx-auto w-12 h-12 rounded-full border-2 flex items-center justify-center font-serif text-sm font-bold shadow-sm"
                          style={{
                            borderColor: selectedCard.isDarkCanvas ? '#fde68a' : selectedCard.accentColor,
                            color: selectedCard.isDarkCanvas ? '#fde68a' : selectedCard.accentColor,
                            backgroundColor: selectedCard.isDarkCanvas
                              ? 'rgba(0,0,0,0.28)'
                              : 'rgba(255,255,255,0.8)',
                          }}
                        >
                          {getCoupleMonogram(activeDetails.couple)}
                        </div>
                        <div
                          className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                          style={{
                            color: selectedCard.isDarkCanvas ? '#fde68a' : selectedCard.accentColor,
                          }}
                        >
                          {selectedCard.blessingLine}
                        </div>
                        <div className="text-[11px] opacity-90">{selectedCard.eventTitle}</div>
                        <div className="font-serif italic text-2xl font-bold leading-tight">
                          {activeDetails.couple}
                        </div>
                        <div
                          className="w-12 h-px mx-auto"
                          style={{
                            backgroundColor: selectedCard.isDarkCanvas
                              ? '#dcba6d'
                              : selectedCard.accentColor,
                          }}
                        />
                        <div className="text-[11px] font-medium opacity-90 pt-0.5">
                          {activeDetails.date}
                        </div>
                        <div className="text-[10px] opacity-75">{activeDetails.venue}</div>
                      </motion.div>
                    )}

                    {currentScreen.type === 'note' && (
                      <motion.div
                        key="prev-note"
                        initial={{ opacity: 0, y: swipeDir * 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -swipeDir * 24 }}
                        transition={{ duration: 0.3 }}
                        className="rounded-xl p-4 bg-black/45 backdrop-blur-md border border-[#dcba6d]/45 text-left space-y-2 shadow-lg"
                      >
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#dcba6d]">
                          Invitation Note
                        </div>
                        <p className="text-xs italic text-[#f8efdb] leading-relaxed">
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
                        transition={{ duration: 0.3 }}
                        className="rounded-xl p-4 bg-black/50 backdrop-blur-md border border-[#dcba6d]/50 space-y-2.5 shadow-lg"
                      >
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#dcba6d]">
                          Window {currentScreen.eventOrder} of {currentScreen.eventTotal}
                        </div>
                        <div className="font-serif text-lg font-bold text-white">
                          {currentScreen.eventItem.title}
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#dcba6d]/20 text-xs font-mono text-[#fde68a]">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{currentScreen.eventItem.time}</span>
                        </div>
                        <div className="text-xs text-[#f8efdb]">{currentScreen.eventItem.note}</div>
                      </motion.div>
                    )}

                    {currentScreen.type === 'map' && (
                      <motion.div
                        key="prev-map"
                        initial={{ opacity: 0, y: swipeDir * 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -swipeDir * 24 }}
                        transition={{ duration: 0.3 }}
                        className="rounded-xl p-3 bg-black/50 backdrop-blur-md border border-[#dcba6d]/50 space-y-2 shadow-lg"
                      >
                        <div className="flex justify-center pt-0.5">
                          <EventQrMatrix
                            value={`${
                              typeof window !== 'undefined' ? window.location.origin : 'https://gettogether.appsnation.net'
                            }/e/${eventCode}?rsvp=1`}
                            size={82}
                          />
                        </div>
                        <div className="flex items-center justify-center gap-1 text-xs font-semibold text-white">
                          <MapPin className="w-3.5 h-3.5 text-[#dcba6d]" />
                          <span className="truncate">{activeDetails.venue}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] pt-1 border-t border-white/15">
                          <span className="inline-flex items-center gap-1 font-mono text-[#dcba6d]">
                            <QrCode className="w-3 h-3" />
                            <span>{eventCode}</span>
                          </span>
                          <a
                            href={buildDirectionsUrl(activeDetails.venue, matchedMap.lat, matchedMap.lng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-white underline"
                          >
                            <Navigation className="w-3 h-3 text-[#dcba6d]" />
                            <span>Directions</span>
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Window Selector Footer */}
                <div
                  className="relative z-10 flex items-center justify-center gap-1 text-[10px] opacity-80"
                  style={{
                    color:
                      currentScreen.type === 'cover' && !selectedCard.isDarkCanvas
                        ? selectedCard.textColor
                        : '#ffffff',
                  }}
                >
                  <Sparkles className="w-3 h-3 text-[#dcba6d]" aria-hidden="true" />
                  <span>Full fonts, colors &amp; audio in App</span>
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
                <span>{loggedInUser ? 'Open Dashboard' : 'Customize & Manage in App'}</span>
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
          backgroundColor: selectedCard.isDarkCanvas ? '#24070e' : '#fffdf9',
          color: selectedCard.isDarkCanvas ? '#fdf8f5' : selectedCard.textColor || '#1e1719',
          borderColor: selectedCard.isDarkCanvas ? '#dcba6d' : selectedCard.accentColor || '#c19a4b',
        }}
      >
        {/* Corner Registration Crop / Trim Marks */}
        <span className="absolute -top-2.5 -left-2.5 w-4 h-4 border-t-2 border-l-2 border-[#6d1220]" />
        <span className="absolute -top-2.5 -right-2.5 w-4 h-4 border-t-2 border-r-2 border-[#6d1220]" />
        <span className="absolute -bottom-2.5 -left-2.5 w-4 h-4 border-b-2 border-l-2 border-[#6d1220]" />
        <span className="absolute -bottom-2.5 -right-2.5 w-4 h-4 border-b-2 border-r-2 border-[#6d1220]" />

        <div className="absolute inset-0 rounded-[14px] overflow-hidden">
          <CoutureCardBackdrop
            isDark={selectedCard.isDarkCanvas}
            bgImageUrl={selectedCard.canvasImage}
            accentColor={selectedCard.isDarkCanvas ? '#dcba6d' : selectedCard.accentColor}
            designStyle={selectedCard.designStyle}
            tradition={selectedCard.tradition}
          />
        </div>

        <div className="relative z-10 flex flex-col justify-between flex-1 px-4 py-3">
          <div className="space-y-2 pt-1">
            <div
              className="text-[10px] font-bold uppercase tracking-[0.24em]"
              style={{
                color: selectedCard.isDarkCanvas ? '#fde68a' : selectedCard.accentColor,
              }}
            >
              {selectedCard.tradition} &middot; {selectedCard.blessingLine}
            </div>

            <div
              className="mx-auto w-12 h-12 rounded-full border-2 flex items-center justify-center font-serif text-sm font-bold"
              style={{
                borderColor: selectedCard.isDarkCanvas ? '#fde68a' : selectedCard.accentColor,
                color: selectedCard.isDarkCanvas ? '#fde68a' : selectedCard.accentColor,
                backgroundColor: selectedCard.isDarkCanvas
                  ? 'rgba(0,0,0,0.32)'
                  : 'rgba(255,255,255,0.86)',
              }}
            >
              {getCoupleMonogram(activeDetails.couple)}
            </div>
          </div>

          <div className="my-auto py-3 space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-85">
              {selectedCard.eventTitle}
            </div>
            <h2 className="font-serif italic text-3xl font-bold leading-tight">
              {activeDetails.couple}
            </h2>
            <div
              className="w-16 h-px mx-auto"
              style={{
                backgroundColor: selectedCard.isDarkCanvas ? '#dcba6d' : selectedCard.accentColor,
              }}
            />
            <p className="text-xs italic opacity-90 leading-relaxed max-w-sm mx-auto">
              &ldquo;{activeDetails.wording}&rdquo;
            </p>

            <div className="pt-2 grid grid-cols-3 gap-2 text-left">
              {activeDetails.events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-2 rounded-lg border border-current/20 bg-black/10 text-[10px]"
                >
                  <div
                    className="font-bold truncate"
                    style={{
                      color: selectedCard.isDarkCanvas ? '#fde68a' : selectedCard.accentColor,
                    }}
                  >
                    {ev.title}
                  </div>
                  <div className="font-mono opacity-90">{ev.time}</div>
                  <div className="opacity-75 truncate">{ev.note}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="p-3 rounded-xl border border-current/20 bg-black/10 flex items-center justify-between gap-3 text-left">
              <div className="space-y-0.5 min-w-0">
                <div
                  className="text-xs font-bold"
                  style={{
                    color: selectedCard.isDarkCanvas ? '#fde68a' : selectedCard.accentColor,
                  }}
                >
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
        card={selectedCard}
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
          isDark: selectedCard.isDarkCanvas,
          accentHex: selectedCard.isDarkCanvas ? '#dcba6d' : selectedCard.accentColor,
          designStyle: selectedCard.designStyle,
          bgImageUrl: selectedCard.canvasImage,
        }}
        onClose={() => setQrShareOpen(false)}
        onOpenInstantRsvp={(rsvpUrl) => {
          window.history.pushState({}, '', rsvpUrl);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }}
      />
    </section>
  );
}
