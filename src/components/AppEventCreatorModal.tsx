import { FormEvent, useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  Check,
  Eye,
  Globe,
  Info,
  MapPin,
  Music,
  Palette,
  Pause,
  Play,
  Plus,
  QrCode,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Type,
  Users,
  X,
} from 'lucide-react';
import { CardDesign } from '../data/cardCatalog';
import { getCategoryCounts, queryCardDatabase } from '../data/largeCatalogDb';
import {
  COLOR_THEME_PRESETS,
  EVENT_ANIMATION_PRESETS,
  EVENT_BG_PRESETS,
  EVENT_TYPES_BY_TRADITION,
  FONT_PRESETS,
  getColorTheme,
  getFontClass,
  getLanguageMeta,
  REGISTERED_VENUES,
  SUPPORTED_LANGUAGES,
  TRENDING_SONGS,
} from '../data/languagesAndMedia';
import {
  AppEventRecord,
  EventAnimationStyle,
  EventColorThemeId,
  EventFontFamily,
  EventFunctionItem,
  EventLanguageCode,
  EventTraditionType,
  WelcomeMemberItem,
} from '../types/appWorkspace';
import { getCoupleMonogram, PinterestDesignStyle } from '../types/cardStudio';
import { celebrationAudio } from '../utils/celebrationAudio';
import { computeAdaptiveCardTheme } from '../utils/contrastTheme';
import { useGoogleFont } from '../utils/webDesignLibrary';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';
import { DesignExplorerModal, DesignExplorerSection } from './DesignExplorerModal';
import { EventCalendarPicker } from './EventCalendarPicker';
import { EventQrMatrix } from './EventQrMatrix';

interface AppEventCreatorModalProps {
  open: boolean;
  editingEvent?: AppEventRecord | null;
  existingEvents?: AppEventRecord[];
  onClose: () => void;
  onSaveEvent: (payload: Partial<AppEventRecord>, existingId?: string) => Promise<void>;
}

type CreatorStepId = 'card' | 'details' | 'functions' | 'polish';

const TRADITION_OPTIONS: EventTraditionType[] = [
  'Muslim',
  'Corporate',
  'Hindu',
  'Sikh',
  'Christian',
  'Birthday & More',
];

const CULTURAL_ETIQUETTE_GUIDES: Record<
  string,
  {
    themeHint: string;
    recommendedTheme: EventColorThemeId;
    recommendedFont: EventFontFamily;
    attire: string;
    greeting: string;
    gifting: string;
  }
> = {
  Muslim: {
    themeHint: 'Royal Maroon & Emerald Calligraphy Preview Applied',
    recommendedTheme: 'maroon-gold',
    recommendedFont: 'calligraphic',
    attire: 'Modest festive attire (Sherwani, Lehnga, Shalwar Kameez, or Formal Suit) in jewel tones.',
    greeting: 'Assalam-o-Alaikum & Mubarakbad upon entering the Nikah or Walima hall.',
    gifting: 'Cash Salami envelopes or Digital Salami blessings alongside prayerful wishes.',
  },
  Hindu: {
    themeHint: 'Saffron Crimson & Temple Arch Foil Preview Applied',
    recommendedTheme: 'saffron-crimson',
    recommendedFont: 'heritage-display',
    attire: 'Vibrant festive ethnic wear (Saree, Anarkali, Kurta Pajama); avoid all-black or all-white.',
    greeting: 'Namaste with folded hands; remove footwear before stepping near the Sacred Mandap.',
    gifting: 'Shagun envelopes (customarily ending in 1, e.g., 5,001) or curated home registry gifts.',
  },
  Sikh: {
    themeHint: 'Saffron Crimson & Royal Anand Karaj Folio Applied',
    recommendedTheme: 'saffron-crimson',
    recommendedFont: 'serif-editorial',
    attire: 'Modest traditional wear; all guests cover their heads with a scarf or rumal inside the Gurdwara.',
    greeting: 'Sat Sri Akal with folded palms; sit respectfully on the darbar floor during Anand Karaj.',
    gifting: 'Shagun envelopes or auspicious blessings after Ardaas and Guru Ka Langar.',
  },
  Christian: {
    themeHint: 'Navy Champagne & Classic Chapel Editorial Preview Applied',
    recommendedTheme: 'navy-champagne',
    recommendedFont: 'serif-editorial',
    attire: 'Formal black-tie, cocktail, or modest pastel church attire for sanctuary vows.',
    greeting: 'Warm congratulations after the recessional & reception toast.',
    gifting: 'Curated homeware registry gifts or handwritten keepsake cards.',
  },
};

function inferColorThemeFromCard(card: CardDesign): EventColorThemeId {
  const name = card.themeName.toLowerCase();
  if (!card.isDarkCanvas || name.includes('ivory') || name.includes('blush') || name.includes('floral')) {
    return 'blush-rose';
  }
  if (name.includes('emerald') || name.includes('mehndi')) return 'emerald-gold';
  if (name.includes('saffron') || name.includes('vivah') || name.includes('marigold')) return 'saffron-crimson';
  if (card.tradition === 'Corporate') return 'corporate-slate';
  if (name.includes('navy') || name.includes('midnight')) return 'navy-champagne';
  return 'maroon-gold';
}

export function AppEventCreatorModal({
  open,
  editingEvent,
  existingEvents = [],
  onClose,
  onSaveEvent,
}: AppEventCreatorModalProps) {
  const [stepTab, setStepTab] = useState<CreatorStepId>(
    editingEvent ? 'details' : 'card'
  );
  const [tradition, setTradition] = useState<EventTraditionType>(
    editingEvent?.tradition || 'Muslim'
  );
  const [eventTypeLabel, setEventTypeLabel] = useState<string>(
    editingEvent?.eventTypeLabel || EVENT_TYPES_BY_TRADITION.Muslim[0]
  );
  const [cardTemplateId, setCardTemplateId] = useState<string>(
    editingEvent?.cardTemplateId || 'v18-burgundy-romance'
  );
  const [cardSearch, setCardSearch] = useState('');
  const [cardStyleFilter, setCardStyleFilter] = useState<PinterestDesignStyle | 'all'>('all');
  const [cardLimit, setCardLimit] = useState(24);

  const [eventMode, setEventMode] = useState<'single' | 'combine'>(
    editingEvent?.eventMode || 'combine'
  );
  const [language, setLanguage] = useState<EventLanguageCode>(editingEvent?.language || 'en');
  const [title, setTitle] = useState(
    editingEvent && !editingEvent.isSample ? editingEvent.title : ''
  );
  const [couple, setCouple] = useState(
    editingEvent && !editingEvent.isSample ? editingEvent.couple : ''
  );
  const [date, setDate] = useState(
    editingEvent && !editingEvent.isSample ? editingEvent.date : ''
  );
  const [dressCode, setDressCode] = useState(
    editingEvent && !editingEvent.isSample ? editingEvent.dressCode : ''
  );
  const [wording, setWording] = useState(
    editingEvent && !editingEvent.isSample
      ? editingEvent.wording
      : 'With grateful hearts and warm blessings, we cordially invite you to share in this joyous occasion.'
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  // Host-Controlled Optional Features
  const [enabledOptions, setEnabledOptions] = useState(
    editingEvent?.enabledOptions || {
      dressCode: false,
      mealPreference: false,
      salami: false,
      giftRegistry: false,
    }
  );
  const [salamiAccount, setSalamiAccount] = useState(editingEvent?.salamiAccount || '');
  const [giftRegistryItems, setGiftRegistryItems] = useState(
    editingEvent?.giftRegistryItems || []
  );
  const [newGiftTitle, setNewGiftTitle] = useState('');
  const [newGiftCategory, setNewGiftCategory] = useState('Home & Dining');
  const [newGiftPrice, setNewGiftPrice] = useState(25000);
  const [newGiftImageUrl, setNewGiftImageUrl] = useState('');
  const [newGiftPurchaseUrl, setNewGiftPurchaseUrl] = useState('');

  // Social Share / OG Meta-Tag Generator
  const [ogThumbnailUrl, setOgThumbnailUrl] = useState(
    editingEvent?.socialMeta?.thumbnailUrl ||
      editingEvent?.bgImageUrl ||
      EVENT_BG_PRESETS[0].url
  );
  const [ogDescription, setOgDescription] = useState(
    editingEvent?.socialMeta?.description ||
      'You are cordially invited to join our celebration. Tap to view full schedule, venue directions & digital pass.'
  );
  const [etiquetteOpen, setEtiquetteOpen] = useState(false);

  // Venue Lookup
  const [venueMode, setVenueMode] = useState<'registered' | 'custom'>(
    editingEvent?.venueMode || 'custom'
  );
  const [selectedVenueId, setSelectedVenueId] = useState(REGISTERED_VENUES[0].id);
  const [venue, setVenue] = useState(
    editingEvent && !editingEvent.isSample ? editingEvent.venue : ''
  );
  const [city, setCity] = useState(
    editingEvent && !editingEvent.isSample ? editingEvent.city : ''
  );
  const [mapLat, setMapLat] = useState(editingEvent?.mapLat || REGISTERED_VENUES[0].lat);
  const [mapLng, setMapLng] = useState(editingEvent?.mapLng || REGISTERED_VENUES[0].lng);

  // Combine Functions
  const [functions, setFunctions] = useState<EventFunctionItem[]>(
    editingEvent?.functions || []
  );
  const [newFnTitle, setNewFnTitle] = useState('');
  const [newFnTime, setNewFnTime] = useState('');
  const [newFnGate, setNewFnGate] = useState('');

  // Welcome Members
  const [welcomeMembers, setWelcomeMembers] = useState<WelcomeMemberItem[]>(
    editingEvent && !editingEvent.isSample ? editingEvent.welcomeMembers : []
  );
  const [wmName, setWmName] = useState('');
  const [wmPhone, setWmPhone] = useState('');
  const [wmRole, setWmRole] = useState('Welcome Host');

  // Visual Design & Song Library
  const [fontFamily, setFontFamily] = useState<EventFontFamily>(
    editingEvent?.fontFamily || 'serif-editorial'
  );
  const [customFontName, setCustomFontName] = useState<string>(
    editingEvent?.customFontName || ''
  );
  const [colorTheme, setColorTheme] = useState<EventColorThemeId>(
    editingEvent?.colorTheme || 'maroon-gold'
  );
  const [customBgHex, setCustomBgHex] = useState<string>(
    editingEvent?.customBgHex || ''
  );
  const [customAccentHex, setCustomAccentHex] = useState<string>(
    editingEvent?.customAccentHex || ''
  );
  const [animationStyle, setAnimationStyle] = useState<EventAnimationStyle>(
    editingEvent?.animationStyle || 'wax-flip'
  );
  const [bgImageUrl, setBgImageUrl] = useState(
    editingEvent?.bgImageUrl || EVENT_BG_PRESETS[0].url
  );
  const [songSearch, setSongSearch] = useState('');
  const [songId, setSongId] = useState(editingEvent?.songId || TRENDING_SONGS[0].id);
  const [songTitle, setSongTitle] = useState(editingEvent?.songTitle || TRENDING_SONGS[0].title);
  const [previewPlayingId, setPreviewPlayingId] = useState<string | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [explorerSection, setExplorerSection] = useState<DesignExplorerSection>('fonts');

  useGoogleFont(customFontName);

  const openExplorer = (sec: DesignExplorerSection) => {
    setExplorerSection(sec);
    setExplorerOpen(true);
  };

  const liveTheme = useMemo(() => {
    const base = getColorTheme(colorTheme);
    const bg = customBgHex || base.bgHex;
    const accent = customAccentHex || base.accentHex;
    const adaptive = computeAdaptiveCardTheme({
      bgHex: bg,
      accentHex: accent,
      preferredIsDark: base.isDark,
      hasPhotoBg: Boolean(bgImageUrl),
    });
    return {
      ...base,
      bgHex: adaptive.bgHex,
      accentHex: adaptive.readableAccentHex,
      isDark: adaptive.isDark,
      textHex: !customBgHex ? base.textHex : adaptive.textHex,
      mutedTextHex: adaptive.mutedTextHex,
      panelBg: adaptive.panelBg,
      panelBorder: adaptive.panelBorder,
      pillBg: adaptive.pillBg,
      textShadow: adaptive.textShadow,
    };
  }, [colorTheme, customBgHex, customAccentHex, bgImageUrl]);
  const liveFontClass = useMemo(() => getFontClass(fontFamily), [fontFamily]);
  const liveLangMeta = useMemo(() => getLanguageMeta(language), [language]);
  const liveSelectedCard = useMemo(() => {
    const match = queryCardDatabase({ category: 'All', offset: 0, limit: 120 }).cards.find(
      (c) => c.id === cardTemplateId
    );
    return match ?? queryCardDatabase({ category: tradition, offset: 0, limit: 1 }).cards[0];
  }, [cardTemplateId, tradition]);

  const categoryCounts = useMemo(() => getCategoryCounts(), []);

  const catalogResult = useMemo(() => {
    const queryStr = cardSearch.trim();
    return queryCardDatabase({
      category: queryStr ? 'All' : tradition,
      style: cardStyleFilter === 'all' ? undefined : cardStyleFilter,
      q: queryStr,
      offset: 0,
      limit: cardLimit,
    });
  }, [tradition, cardSearch, cardStyleFilter, cardLimit]);

  const filteredSongs = useMemo(() => {
    const q = songSearch.trim().toLowerCase();
    if (!q) return TRENDING_SONGS;
    return TRENDING_SONGS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q)
    );
  }, [songSearch]);

  if (!open) return null;

  const handleTraditionSelect = (next: EventTraditionType) => {
    setTradition(next);
    const defaults = EVENT_TYPES_BY_TRADITION[next];
    setEventTypeLabel(defaults[0]);
    const guide = CULTURAL_ETIQUETTE_GUIDES[next];
    if (guide) {
      setColorTheme(guide.recommendedTheme);
      setFontFamily(guide.recommendedFont);
    }
    const firstMatch = queryCardDatabase({ category: next, offset: 0, limit: 1 }).cards[0];
    if (firstMatch) {
      setCardTemplateId(firstMatch.id);
      setBgImageUrl(firstMatch.canvasImage);
      setOgThumbnailUrl(firstMatch.canvasImage);
      if (!guide) {
        setColorTheme(inferColorThemeFromCard(firstMatch));
      }
      setDressCode(firstMatch.dressCode);
      setWording(firstMatch.invitationWording);
    }
    if (next === 'Corporate') {
      setFunctions([
        { id: `f-c1-${Date.now()}`, title: 'Delegate Check-In & Espresso Bar', time: '5:30 PM', gate: 'Lobby Atrium', enabled: true },
        { id: `f-c2-${Date.now()}`, title: 'Keynote & Live Launch Reveal', time: '6:30 PM', gate: 'Main Auditorium', enabled: true },
        { id: `f-c3-${Date.now()}`, title: 'Networking Gala Dinner', time: '8:15 PM', gate: 'Crystal Ballroom', enabled: true },
      ]);
      const corpTrack = TRENDING_SONGS.find((s) => s.presetKey === 'corporateKeynote');
      if (corpTrack) {
        setSongId(corpTrack.id);
        setSongTitle(corpTrack.title);
      }
    }
  };

  const handlePickCardDesign = (card: CardDesign) => {
    setCardTemplateId(card.id);
    setBgImageUrl(card.canvasImage);
    setOgThumbnailUrl(card.canvasImage);
    setColorTheme(inferColorThemeFromCard(card));
    if (!dressCode.trim()) setDressCode(card.dressCode);
    setWording(card.invitationWording);
  };

  const handleRegisteredVenueChange = (id: string) => {
    setSelectedVenueId(id);
    const found = REGISTERED_VENUES.find((v) => v.id === id);
    if (found) {
      setVenue(found.name);
      setCity(found.city);
      setMapLat(found.lat);
      setMapLng(found.lng);
    }
  };

  const handleAddFunction = () => {
    if (!newFnTitle.trim()) return;
    setFunctions((prev) => [
      ...prev,
      {
        id: `fn-${Date.now()}`,
        title: newFnTitle.trim(),
        time: newFnTime.trim() || '7:30 PM',
        gate: newFnGate.trim() || 'Main Courtyard',
        enabled: true,
      },
    ]);
    setNewFnTitle('');
    setNewFnTime('');
    setNewFnGate('');
  };

  const handleAddMember = () => {
    if (!wmName.trim() || !wmPhone.trim()) return;
    setWelcomeMembers((prev) => [
      ...prev,
      {
        id: `wm-${Date.now()}`,
        name: wmName.trim(),
        phone: wmPhone.trim(),
        role: wmRole.trim() || 'Welcome Committee',
      },
    ]);
    setWmName('');
    setWmPhone('');
  };

  const handleSave = async (status: 'draft' | 'published', e?: FormEvent) => {
    if (e) e.preventDefault();
    if (submitting) return;

    const cleanCouple = couple.trim();
    const cleanVenue = venue.trim();
    const cleanDate = date.trim();

    if (!cleanCouple) {
      setValidationError('Please enter your own Couple / Host Name before saving.');
      setStepTab('details');
      return;
    }
    if (status === 'published' && (!cleanVenue || !cleanDate)) {
      setValidationError('Please select a Date and enter your Venue before publishing live.');
      setStepTab('details');
      return;
    }

    setValidationError(null);
    setSubmitting(true);
    celebrationAudio.stop();
    setPreviewPlayingId(null);

    const resolvedTitle = title.trim() || `${cleanCouple} · ${eventTypeLabel}`;

    // Sync live OpenGraph Meta Tags in document head for instant social link previews
    if (typeof document !== 'undefined') {
      const updateMeta = (attr: 'name' | 'property', key: string, content: string) => {
        let tag = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
        if (!tag) {
          tag = document.createElement('meta');
          tag.setAttribute(attr, key);
          document.head.appendChild(tag);
        }
        tag.content = content;
      };
      updateMeta('property', 'og:title', resolvedTitle);
      updateMeta('property', 'og:description', ogDescription.trim() || wording);
      updateMeta('property', 'og:image', ogThumbnailUrl || bgImageUrl);
      updateMeta('name', 'description', ogDescription.trim() || wording);
    }

    try {
      await onSaveEvent(
        {
          tradition,
          eventTypeLabel,
          cardTemplateId,
          eventMode,
          status,
          isActive: status === 'published',
          isSample: false,
          language,
          title: resolvedTitle,
          couple: cleanCouple,
          date: cleanDate || 'Date TBD',
          venue: cleanVenue || 'Venue TBD',
          venueMode,
          city: city.trim() || 'City',
          mapLat,
          mapLng,
          dressCode,
          wording,
          fontFamily,
          customFontName: customFontName || undefined,
          colorTheme,
          customBgHex: customBgHex || undefined,
          customAccentHex: customAccentHex || undefined,
          animationStyle,
          bgImageUrl,
          songId,
          songTitle,
          welcomeMembers,
          functions: eventMode === 'single' ? functions.slice(0, 1) : functions,
          enabledOptions,
          salamiAccount,
          giftRegistryItems,
          socialMeta: {
            thumbnailUrl: ogThumbnailUrl || bgImageUrl,
            description: ogDescription.trim() || wording,
          },
        },
        editingEvent?.id
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const orderedIds: readonly CreatorStepId[] = ['card', 'details', 'functions', 'polish'];
  const stepTitles: Record<CreatorStepId, string> = {
    card: 'Category & Card Theme',
    details: 'Names, Date & Venue',
    functions: 'Functions, Hosts & Modules',
    polish: 'Fonts, Music & QR',
  };
  const currIdx = orderedIds.indexOf(stepTab);
  const pct = Math.round(((currIdx + 1) / orderedIds.length) * 100);

  const diaryChapters = [
    {
      id: 'card' as const,
      num: '01',
      shortTitle: 'Card',
      fullTitle: 'Event & Card',
      subtitle: 'Pick Theme',
      icon: BookOpen,
    },
    {
      id: 'details' as const,
      num: '02',
      shortTitle: 'Names',
      fullTitle: 'Names & Venue',
      subtitle: 'Host & City',
      icon: Building2,
    },
    {
      id: 'functions' as const,
      num: '03',
      shortTitle: 'Events',
      fullTitle: 'Functions & Hosts',
      subtitle: 'Schedule & Gifts',
      icon: Users,
    },
    {
      id: 'polish' as const,
      num: '04',
      shortTitle: 'Style',
      fullTitle: 'Style, Song & QR',
      subtitle: 'Audio & Share',
      icon: Palette,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create and Customize Event Studio"
    >
      <div className="w-full max-w-5xl max-h-[92vh] bg-white rounded-2xl border border-[#e9e1e2] shadow-2xl overflow-hidden flex flex-col">
        {/* Compact Modal Header */}
        <div className="bg-[#4a0c16] text-white px-4 sm:px-6 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold text-[#dcba6d] uppercase tracking-wider truncate">
              GetTogether Event Diary
            </div>
            <h2 className="font-serif text-base sm:text-xl font-bold truncate">
              {editingEvent ? `Edit "${editingEvent.couple}"` : 'Create Event & Select Card'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMobilePreview((p) => !p)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#dcba6d] text-[#2b1904] text-[11px] font-bold cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showMobilePreview ? 'Edit Details' : 'Live Preview'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                celebrationAudio.stop();
                setPreviewPlayingId(null);
                onClose();
              }}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Close event studio"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-[#fdf8f5] border-b border-[#e9e1e2] px-4 sm:px-6 py-2 space-y-1 shrink-0">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#5e5257]">
            <span className="text-[#6d1220] font-bold truncate">
              Step {currIdx + 1} of 4 &middot; {stepTitles[stepTab]}
            </span>
            <span className="font-mono text-[#6d1220] tabular-nums">{pct}%</span>
          </div>
          <div className="h-1.5 w-full bg-[#e9e1e2] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6d1220] to-[#c19a4b] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Diary 2-Column Body */}
        <div className="flex flex-1 min-h-0 overflow-hidden bg-[#fcf8f4]">
          {/* Left Diary Bookmark Index Tabs */}
          <aside
            aria-label="Event diary chapters"
            className="relative w-[68px] sm:w-[186px] shrink-0 bg-[#f6ede3] border-r border-[#e2d3c3] py-2.5 pl-1.5 sm:pl-3 pr-0 flex flex-col gap-1.5 overflow-y-auto no-scrollbar select-none"
          >
            <div
              className="hidden sm:flex flex-col gap-5 absolute left-1 top-5 bottom-5 pointer-events-none"
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4, 5].map((ring) => (
                <span
                  key={ring}
                  className="w-2 h-2 rounded-full bg-[#dcc8b2] border border-[#bfa58a] shadow-inner"
                />
              ))}
            </div>

            {diaryChapters.map((ch, idx) => {
              const Icon = ch.icon;
              const active = stepTab === ch.id;
              const completed = idx < currIdx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setStepTab(ch.id)}
                  className={`group relative text-left transition-all cursor-pointer rounded-l-xl border border-r-0 px-1.5 sm:px-2.5 py-2 sm:py-2.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 ${
                    active
                      ? 'bg-white border-[#e2d3c3] border-l-4 border-l-[#6d1220] -mr-px z-10 shadow-xs'
                      : completed
                      ? 'bg-[#fdfaf5] border-[#eadfd2] hover:bg-white text-[#6d1220]'
                      : 'bg-[#efe4d7]/70 border-transparent hover:bg-[#faf4ec] text-[#5e5257]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mx-auto sm:mx-0 ${
                      active
                        ? 'bg-[#6d1220] text-[#dcba6d]'
                        : completed
                        ? 'bg-[#c19a4b] text-white'
                        : 'bg-white border border-[#d8c7b6] text-[#5e5257]'
                    }`}
                  >
                    {completed ? <Check className="w-3 h-3" /> : ch.num}
                  </span>

                  <div className="min-w-0 text-center sm:text-left">
                    <div
                      className={`text-[10px] sm:text-xs font-bold leading-tight truncate ${
                        active ? 'text-[#6d1220]' : 'text-[#211a1c]'
                      }`}
                    >
                      <span className="sm:hidden">{ch.shortTitle}</span>
                      <span className="hidden sm:inline">{ch.fullTitle}</span>
                    </div>
                    <div className="hidden sm:flex items-center gap-1 text-[10px] text-[#7b6c70] mt-0.5 truncate">
                      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{ch.subtitle}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right Diary Sheet Content */}
          <div
            className={`flex-1 min-w-0 bg-white p-3 sm:p-5 overflow-y-auto no-scrollbar space-y-4 ${
              showMobilePreview ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* ================= CHAPTER 1: TRADITION, TYPE & FULL CARD CATALOG ================= */}
            {stepTab === 'card' && (
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="text-xs font-bold text-[#6d1220]">
                      1. Choose Tradition / Event Category
                    </div>
                    {CULTURAL_ETIQUETTE_GUIDES[tradition] && (
                      <button
                        type="button"
                        onClick={() => setEtiquetteOpen(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#faf6f4] border border-[#c19a4b]/60 text-[11px] font-bold text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5 text-[#c19a4b]" />
                        <span>{tradition} Etiquette Guide</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {TRADITION_OPTIONS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setCardLimit(24);
                          handleTraditionSelect(t);
                        }}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer truncate ${
                          tradition === t
                            ? 'bg-[#6d1220] text-white border-[#6d1220]'
                            : 'bg-[#fdf8f5] text-[#211a1c] border-[#e9e1e2] hover:border-[#6d1220]'
                        }`}
                      >
                        {t} ({categoryCounts[t] ?? 500}+)
                      </button>
                    ))}
                  </div>
                  {CULTURAL_ETIQUETTE_GUIDES[tradition] && (
                    <div
                      className="mt-2 px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center justify-between gap-2"
                      style={{
                        backgroundColor: `${liveTheme.bgHex}12`,
                        borderColor: `${liveTheme.accentHex}70`,
                        color: '#1e1719',
                      }}
                    >
                      <span className="truncate">
                        Cultural Theme Auto-Preview: {CULTURAL_ETIQUETTE_GUIDES[tradition].themeHint}
                      </span>
                      <span
                        className="shrink-0 w-3 h-3 rounded-full border border-white/50"
                        style={{ backgroundColor: liveTheme.bgHex }}
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="block text-[11px] font-semibold text-[#5e5257] mb-1">
                      Specific Event (e.g. Nikah, Mehndi, Gala)
                    </span>
                    <select
                      value={eventTypeLabel}
                      onChange={(e) => setEventTypeLabel(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl"
                    >
                      {EVENT_TYPES_BY_TRADITION[tradition].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="block text-[11px] font-semibold text-[#5e5257] mb-1">
                      Search {catalogResult.totalMatched ?? 500}+ Card Themes
                    </span>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#5e5257] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={cardSearch}
                        onChange={(e) => {
                          setCardSearch(e.target.value);
                          setCardLimit(24);
                        }}
                        placeholder={`Search ${tradition} cards (Nikah, Eid, Royal...)`}
                        className="w-full pl-8 pr-3 py-2 text-xs bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl focus:outline-none focus:border-[#6d1220]"
                      />
                    </div>
                  </label>
                </div>

                {/* Pinterest Style Chips */}
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {(
                    [
                      { id: 'all', label: 'All Foil Styles' },
                      { id: 'arch-foil', label: 'Arch Foil' },
                      { id: 'monogram-crest', label: 'Wax Crest' },
                      { id: 'moody-luxe', label: 'Velvet Gold' },
                      { id: 'passport-itinerary', label: 'Passport' },
                      { id: 'kids-storybook', label: 'Storybook' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setCardStyleFilter(st.id);
                        setCardLimit(24);
                      }}
                      className={`px-3 py-1 rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer ${
                        cardStyleFilter === st.id
                          ? 'bg-[#f8efdb] text-[#6d1220] border border-[#c19a4b]'
                          : 'bg-[#fdf8f5] text-[#5e5257] border border-[#e9e1e2]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {/* 1-Tap Quick Font & Color Style Strip Right Inside Step 1 */}
                <div className="p-3 rounded-2xl bg-[#fdf8f5] border border-[#e9e1e2] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#6d1220]">
                      Quick Customize: Font, Color &amp; Frame
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openExplorer('fonts')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fdf0f3] border border-[#6d1220]/30 text-[11px] font-bold text-[#6d1220] hover:bg-[#6d1220] hover:text-white cursor-pointer"
                      >
                        <Globe className="w-3 h-3" />
                        <span>More Fonts (Net)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openExplorer('colors')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#e9e1e2] text-[11px] font-bold text-[#6d1220] hover:border-[#6d1220] cursor-pointer"
                      >
                        <span>More Colors</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openExplorer('designs')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#e9e1e2] text-[11px] font-bold text-[#6d1220] hover:border-[#6d1220] cursor-pointer"
                      >
                        <span>More Designs (Net)</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {FONT_PRESETS.map((f) => (
                      <button
                        key={`qfont-${f.id}`}
                        type="button"
                        onClick={() => {
                          setCustomFontName('');
                          setFontFamily(f.id);
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-left shrink-0 cursor-pointer ${
                          !customFontName && fontFamily === f.id
                            ? 'bg-[#6d1220] text-white border-[#6d1220]'
                            : 'bg-white text-[#211a1c] border-[#e9e1e2]'
                        }`}
                      >
                        <div className={`${f.cssClass} text-sm leading-tight`}>{f.previewText}</div>
                        <div className="text-[9px] opacity-80">{f.label.split(' ')[0]}</div>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                    {COLOR_THEME_PRESETS.map((c) => (
                      <button
                        key={`qcol-${c.id}`}
                        type="button"
                        onClick={() => {
                          setCustomBgHex('');
                          setCustomAccentHex('');
                          setColorTheme(c.id);
                        }}
                        title={c.label}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold shrink-0 cursor-pointer ${
                          !customBgHex && colorTheme === c.id ? 'ring-2 ring-[#dcba6d] border-[#6d1220]' : 'border-[#e9e1e2]'
                        }`}
                        style={{ backgroundColor: c.bgHex, color: c.textHex }}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/40"
                          style={{ backgroundColor: c.accentHex }}
                        />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ready-Made Pinterest Stationery Card Gallery */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#6d1220]">
                      2. Select Stationery Card ({catalogResult.cards.length} of{' '}
                      {catalogResult.totalMatched ?? '500+'})
                    </span>
                    <span className="text-[11px] text-[#0e7a5f] font-semibold">
                      Tap card to apply &amp; customize
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {catalogResult.cards.map((card) => {
                      const picked = cardTemplateId === card.id;
                      const accentInk = card.isDarkCanvas ? '#dcba6d' : card.accentColor || '#6d1220';
                      const monogram = getCoupleMonogram(card.defaultCouple);
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => handlePickCardDesign(card)}
                          className={`group rounded-2xl overflow-hidden border-2 text-left transition-all cursor-pointer bg-white gt-card-lift gt-foil-sweep ${
                            picked
                              ? 'border-[#6d1220] ring-2 ring-[#dcba6d] gt-shadow-card'
                              : 'border-[#e9e1e2] hover:border-[#6d1220]/60'
                          }`}
                        >
                          <div
                            className="relative h-32 overflow-hidden p-2.5 flex flex-col justify-between text-center"
                            style={{ color: card.isDarkCanvas ? '#fdf8f5' : card.textColor }}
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
                              className="relative z-10 text-[8px] font-bold uppercase tracking-widest truncate"
                              style={{ color: accentInk }}
                            >
                              {card.tradition}
                            </div>
                            <div className="relative z-10 my-auto space-y-1">
                              <div
                                className="mx-auto w-6 h-6 rounded-full border flex items-center justify-center font-serif text-[9px] font-bold"
                                style={{ borderColor: accentInk, color: accentInk }}
                              >
                                {monogram}
                              </div>
                              <div className="gt-font-calligraphic text-sm leading-tight line-clamp-2">
                                {card.themeName}
                              </div>
                            </div>
                            {picked && (
                              <span className="absolute top-1.5 right-1.5 z-20 w-5 h-5 rounded-full bg-[#0e7a5f] text-white flex items-center justify-center shadow">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <div className="px-2 py-1.5 bg-white border-t border-[#f1e9ea]">
                            <div className="text-[10px] font-semibold text-[#211a1c] truncate">
                              {card.eventTitle}
                            </div>
                            <div className="text-[9px] text-[#5e5257] truncate">
                              {card.dressCode}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {catalogResult.hasMore && (
                    <button
                      type="button"
                      onClick={() => setCardLimit((n) => n + 24)}
                      className="mt-3 w-full min-h-[38px] py-2 rounded-xl bg-[#fdf8f5] border border-[#6d1220]/35 hover:border-[#6d1220] text-xs font-bold text-[#6d1220] cursor-pointer"
                    >
                      Load 24 More Designs ({catalogResult.cards.length} / {catalogResult.totalMatched})
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ================= CHAPTER 2: COUPLE / HOST NAMES, DATE, LANGUAGE & VENUE ================= */}
            {stepTab === 'details' && (
              <div className="space-y-3.5">
                {editingEvent?.isSample && (
                  <div className="p-3 rounded-xl bg-[#fffbeb] border border-[#b45309]/35 text-xs font-semibold text-[#92400e]">
                    Sample design selected &mdash; add your own Couple/Host Name, Date &amp; Venue to activate this event.
                  </div>
                )}
                {validationError && (
                  <div className="p-3 rounded-xl bg-[#fdf0f3] border border-[#6d1220]/40 text-xs font-bold text-[#6d1220]">
                    {validationError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Host / Couple / Company Name *
                    </span>
                    <input
                      type="text"
                      value={couple}
                      onChange={(e) => setCouple(e.target.value)}
                      placeholder={
                        tradition === 'Corporate'
                          ? 'e.g. AppsNation Tech Summit 2026'
                          : 'e.g. Zainab & Hamza'
                      }
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#e9e1e2] rounded-xl"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Event Page Title
                    </span>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Auto-fills from host + event type if blank"
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#e9e1e2] rounded-xl"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                      Invitation Language (Global &amp; RTL)
                    </span>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as EventLanguageCode)}
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl"
                    >
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.nativeLabel} — {l.countryHint}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Visual Calendar-Based Celebration Date & Availability Picker */}
                <EventCalendarPicker
                  value={date}
                  onChange={setDate}
                  venueName={venue}
                  existingEvents={existingEvents}
                  editingEventId={editingEvent?.id}
                />

                {/* Venue Picker */}
                <div className="p-3.5 rounded-xl bg-[#fdf8f5] border border-[#e9e1e2] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      <span>Venue &amp; City</span>
                    </span>
                    <div className="inline-flex p-0.5 bg-white border border-[#e9e1e2] rounded-lg text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setVenueMode('registered')}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${
                          venueMode === 'registered' ? 'bg-[#6d1220] text-white' : 'text-[#5e5257]'
                        }`}
                      >
                        Registered Venue
                      </button>
                      <button
                        type="button"
                        onClick={() => setVenueMode('custom')}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${
                          venueMode === 'custom' ? 'bg-[#6d1220] text-white' : 'text-[#5e5257]'
                        }`}
                      >
                        Enter Manually
                      </button>
                    </div>
                  </div>

                  {venueMode === 'registered' ? (
                    <select
                      value={selectedVenueId}
                      onChange={(e) => handleRegisteredVenueChange(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                    >
                      {REGISTERED_VENUES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} — {v.city} (Cap: {v.capacity} · {v.priceHint})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder="Custom Hall, Lawn, or Address"
                        className="px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                      />
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City (e.g. Lahore / Dubai / London)"
                        className="px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                      />
                    </div>
                  )}
                </div>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#5e5257] mb-1">
                    Invitation Message / Blessing Wording
                  </span>
                  <textarea
                    rows={2}
                    value={wording}
                    onChange={(e) => setWording(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#e9e1e2] rounded-xl"
                  />
                </label>
              </div>
            )}

            {/* ================= CHAPTER 3: FUNCTIONS, WELCOME TEAM & OPTIONAL MODULES ================= */}
            {stepTab === 'functions' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#211a1c]">
                      Single vs Combine Functions
                    </h3>
                    <p className="text-[11px] text-[#5e5257]">
                      Toggle individual ceremonies ON / OFF on your card.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setEventMode('single')}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                        eventMode === 'single' ? 'bg-[#6d1220] text-white' : 'text-[#5e5257]'
                      }`}
                    >
                      Single Event
                    </button>
                    <button
                      type="button"
                      onClick={() => setEventMode('combine')}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                        eventMode === 'combine' ? 'bg-[#6d1220] text-white' : 'text-[#5e5257]'
                      }`}
                    >
                      Combine Multi
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {functions.map((fn) => (
                    <div
                      key={fn.id}
                      className="p-2.5 rounded-xl bg-[#fdf8f5] border border-[#e9e1e2] flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <strong className="text-[#211a1c] block truncate">{fn.title}</strong>
                        <div className="text-[#5e5257] text-[11px] truncate">
                          {fn.time} &middot; {fn.gate}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setFunctions((prev) =>
                              prev.map((x) =>
                                x.id === fn.id ? { ...x, enabled: !x.enabled } : x
                              )
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                            fn.enabled ? 'bg-[#0e7a5f] text-white' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {fn.enabled ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFunctions((prev) => prev.filter((x) => x.id !== fn.id))
                          }
                          className="p-1.5 rounded-lg text-[#6d1220] hover:bg-[#fdf0f3] cursor-pointer"
                          aria-label={`Delete ${fn.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={newFnTitle}
                    onChange={(e) => setNewFnTitle(e.target.value)}
                    placeholder="Function Title (e.g. Dholki / Valima)"
                    className="sm:col-span-5 px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                  />
                  <input
                    type="text"
                    value={newFnTime}
                    onChange={(e) => setNewFnTime(e.target.value)}
                    placeholder="Time (8:00 PM)"
                    className="sm:col-span-3 px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                  />
                  <input
                    type="text"
                    value={newFnGate}
                    onChange={(e) => setNewFnGate(e.target.value)}
                    placeholder="Gate / Hall"
                    className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={handleAddFunction}
                    className="sm:col-span-2 min-h-[36px] px-3 py-1.5 rounded-xl bg-maroon-gradient text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Optional Event Modules */}
                <div className="p-3.5 rounded-xl bg-[#fdf8f5] border border-[#e9e1e2] space-y-2.5">
                  <div className="text-xs font-bold text-[#6d1220]">
                    Optional Guest Modules (Switch ON only what you need)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { key: 'dressCode', label: 'Dress Code' },
                        { key: 'mealPreference', label: 'Meal Pref' },
                        { key: 'salami', label: 'Salami Box' },
                        { key: 'giftRegistry', label: 'Gift Registry' },
                      ] as const
                    ).map((opt) => {
                      const active = enabledOptions[opt.key];
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setEnabledOptions((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))
                          }
                          className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border cursor-pointer flex items-center justify-between gap-1 ${
                            active
                              ? 'bg-[#6d1220] text-white border-[#6d1220]'
                              : 'bg-white text-[#5e5257] border-[#e9e1e2]'
                          }`}
                        >
                          <span className="truncate">{opt.label}</span>
                          <span className="text-[10px] font-bold">{active ? 'ON' : 'OFF'}</span>
                        </button>
                      );
                    })}
                  </div>

                  {enabledOptions.dressCode && (
                    <input
                      type="text"
                      value={dressCode}
                      onChange={(e) => setDressCode(e.target.value)}
                      placeholder="Dress Code Attire (e.g. Maroon & Gold)"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                    />
                  )}

                  {enabledOptions.salami && (
                    <input
                      type="text"
                      value={salamiAccount}
                      onChange={(e) => setSalamiAccount(e.target.value)}
                      placeholder="JazzCash / EasyPaisa / Bank IBAN for Salami"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                    />
                  )}

                  {enabledOptions.giftRegistry && (
                    <div className="space-y-2 pt-1 border-t border-[#e9e1e2]">
                      {giftRegistryItems.map((g) => (
                        <div
                          key={g.id}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#e9e1e2] flex items-center justify-between text-xs"
                        >
                          <span className="truncate">
                            <strong>{g.title}</strong> · PKR {g.pricePkr.toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setGiftRegistryItems((prev) => prev.filter((x) => x.id !== g.id))
                            }
                            className="text-[#6d1220] font-semibold cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
                        <input
                          type="text"
                          value={newGiftTitle}
                          onChange={(e) => setNewGiftTitle(e.target.value)}
                          placeholder="Gift wishlist item"
                          className="sm:col-span-5 px-2.5 py-1.5 text-xs bg-white border border-[#e9e1e2] rounded-lg"
                        />
                        <input
                          type="number"
                          value={newGiftPrice}
                          onChange={(e) => setNewGiftPrice(Number(e.target.value))}
                          placeholder="PKR"
                          className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#e9e1e2] rounded-lg font-mono"
                        />
                        <input
                          type="url"
                          value={newGiftImageUrl}
                          onChange={(e) => setNewGiftImageUrl(e.target.value)}
                          placeholder="Photo URL (opt)"
                          className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#e9e1e2] rounded-lg"
                        />
                        <input
                          type="url"
                          value={newGiftPurchaseUrl}
                          onChange={(e) => setNewGiftPurchaseUrl(e.target.value)}
                          placeholder="Store Link (opt)"
                          className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-white border border-[#e9e1e2] rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newGiftTitle.trim()) return;
                            setGiftRegistryItems((prev) => [
                              ...prev,
                              {
                                id: `reg-${Date.now()}`,
                                title: newGiftTitle.trim(),
                                category: newGiftCategory,
                                pricePkr: Math.max(0, newGiftPrice || 0),
                                imageUrl: newGiftImageUrl.trim() || undefined,
                                purchaseUrl: newGiftPurchaseUrl.trim() || undefined,
                              },
                            ]);
                            setNewGiftTitle('');
                            setNewGiftImageUrl('');
                            setNewGiftPurchaseUrl('');
                            setNewGiftCategory('Home & Dining');
                          }}
                          className="sm:col-span-12 px-2.5 py-1.5 rounded-lg bg-[#0e7a5f] text-white text-xs font-bold cursor-pointer"
                        >
                          + Add Gift Wishlist Item
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Welcome Committee Contacts */}
                <div className="pt-2 border-t border-[#e9e1e2] space-y-2">
                  <div className="text-xs font-bold text-[#211a1c]">
                    Welcome Committee Members (Contacts)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {welcomeMembers.map((m) => (
                      <div
                        key={m.id}
                        className="p-2.5 rounded-xl bg-[#fdf8f5] border border-[#e9e1e2] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#211a1c] truncate">{m.name}</div>
                          <div className="text-[#5e5257] font-mono text-[11px] truncate">
                            {m.phone} &middot; {m.role}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setWelcomeMembers((prev) => prev.filter((x) => x.id !== m.id))
                          }
                          className="p-1 rounded-lg text-[#6d1220] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={wmName}
                      onChange={(e) => setWmName(e.target.value)}
                      placeholder="Member Name"
                      className="sm:col-span-4 px-3 py-1.5 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                    />
                    <input
                      type="tel"
                      value={wmPhone}
                      onChange={(e) => setWmPhone(e.target.value)}
                      placeholder="Phone (+92 300 ...)"
                      className="sm:col-span-4 px-3 py-1.5 text-xs bg-white border border-[#e9e1e2] rounded-xl font-mono"
                    />
                    <input
                      type="text"
                      value={wmRole}
                      onChange={(e) => setWmRole(e.target.value)}
                      placeholder="Role"
                      className="sm:col-span-2 px-3 py-1.5 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={handleAddMember}
                      className="sm:col-span-2 px-3 py-1.5 rounded-xl bg-[#0e7a5f] text-white text-xs font-bold cursor-pointer"
                    >
                      + Contact
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ================= CHAPTER 4: TYPOGRAPHY, COLOR, ANIMATION, SONG & QR ================= */}
            {stepTab === 'polish' && (
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5">
                      <Type className="w-3.5 h-3.5" />
                      <span>Calligraphy &amp; Editorial Font Library</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openExplorer('fonts')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fdf0f3] border border-[#6d1220]/30 text-[11px] font-bold text-[#6d1220] hover:bg-[#6d1220] hover:text-white cursor-pointer"
                    >
                      <Globe className="w-3 h-3" />
                      <span>More Fonts &amp; Search Net</span>
                    </button>
                  </div>
                  {customFontName && (
                    <div className="mb-2 px-3 py-1.5 rounded-xl bg-[#fdf0f3] border border-[#c19a4b]/60 text-[11px] font-semibold text-[#6d1220] flex items-center justify-between">
                      <span>
                        Online Font Selected:{' '}
                        <strong style={{ fontFamily: `"${customFontName}", serif` }}>{customFontName}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => openExplorer('fonts')}
                        className="underline font-bold cursor-pointer"
                      >
                        Switch
                      </button>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FONT_PRESETS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setCustomFontName('');
                          setFontFamily(f.id);
                        }}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer flex items-center justify-between gap-2 ${
                          !customFontName && fontFamily === f.id
                            ? 'bg-[#6d1220] text-white border-[#6d1220]'
                            : 'bg-[#fdf8f5] text-[#211a1c] border-[#e9e1e2]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className={`${f.cssClass} text-lg leading-tight truncate`}>
                            {couple.trim() || f.previewText}
                          </div>
                          <div className="text-[10px] opacity-85 truncate">
                            {f.label} &middot; {f.category}
                          </div>
                        </div>
                        {!customFontName && fontFamily === f.id && (
                          <Check className="w-3.5 h-3.5 text-[#dcba6d] shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5" />
                      <span>Event Color Palette</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openExplorer('colors')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fdf0f3] border border-[#6d1220]/30 text-[11px] font-bold text-[#6d1220] hover:bg-[#6d1220] hover:text-white cursor-pointer"
                    >
                      <Palette className="w-3 h-3" />
                      <span>More Themes &amp; Custom Colors</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {COLOR_THEME_PRESETS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setCustomBgHex('');
                          setCustomAccentHex('');
                          setColorTheme(c.id);
                        }}
                        className={`p-2 rounded-xl border text-left cursor-pointer ${
                          !customBgHex && colorTheme === c.id
                            ? 'border-[#6d1220] ring-2 ring-[#dcba6d]'
                            : 'border-[#e9e1e2]'
                        }`}
                        style={{ backgroundColor: c.bgHex, color: c.textHex }}
                      >
                        <div
                          className="w-4 h-4 rounded-full mb-1 border border-white/30"
                          style={{ backgroundColor: c.accentHex }}
                        />
                        <div className="text-[10px] font-bold leading-tight truncate">{c.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-[#6d1220]">
                      Botanical &amp; Velvet Canvas Backdrop
                    </span>
                    <button
                      type="button"
                      onClick={() => openExplorer('designs')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fdf0f3] border border-[#6d1220]/30 text-[11px] font-bold text-[#6d1220] hover:bg-[#6d1220] hover:text-white cursor-pointer"
                    >
                      <Globe className="w-3 h-3" />
                      <span>More Designs &amp; Search Net</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {EVENT_BG_PRESETS.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => {
                          setBgImageUrl(bg.url);
                          setCustomBgHex('');
                          setCustomAccentHex('');
                          setColorTheme(bg.themeId);
                          setOgThumbnailUrl(bg.url);
                        }}
                        className={`rounded-xl overflow-hidden border-2 cursor-pointer text-left gt-card-lift bg-white ${
                          bgImageUrl === bg.url
                            ? 'border-[#6d1220] ring-2 ring-[#dcba6d]'
                            : 'border-[#e9e1e2]'
                        }`}
                      >
                        <img
                          src={bg.url}
                          alt={bg.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-14 object-cover"
                        />
                        <div className="px-2 py-1 text-[10px] font-semibold text-[#1e1719] truncate">
                          {bg.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-[#6d1220] mb-1.5 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Story &amp; Floral Envelope Animation</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {EVENT_ANIMATION_PRESETS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setAnimationStyle(a.id)}
                        className={`p-2 rounded-xl border text-left cursor-pointer ${
                          animationStyle === a.id
                            ? 'bg-[#6d1220] text-white border-[#6d1220]'
                            : 'bg-[#fdf8f5] text-[#211a1c] border-[#e9e1e2]'
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">{a.label}</div>
                        <div className="text-[10px] opacity-80 truncate">{a.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Social Share & WhatsApp / Facebook OG Meta-Tag Generator */}
                <div className="p-3.5 rounded-2xl bg-[#fdf8f5] border border-[#e9e1e2] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5 text-[#c19a4b]" />
                      <span>WhatsApp &amp; Facebook Share Meta-Tag Preview</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#0e7a5f] font-bold">og:image &middot; og:description</span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {EVENT_BG_PRESETS.map((bg) => (
                      <button
                        key={`og-${bg.id}`}
                        type="button"
                        onClick={() => setOgThumbnailUrl(bg.url)}
                        className={`rounded-xl overflow-hidden border-2 cursor-pointer text-left ${
                          ogThumbnailUrl === bg.url ? 'border-[#6d1220] ring-2 ring-[#dcba6d]' : 'border-[#e9e1e2]'
                        }`}
                      >
                        <img src={bg.url} alt={bg.label} className="w-full h-11 object-cover" />
                        <div className="px-1.5 py-0.5 text-[9px] font-semibold truncate bg-white text-[#1e1719]">
                          {bg.label}
                        </div>
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={2}
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                    placeholder="Custom share description shown below the invitation card link on WhatsApp / Facebook"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e9e1e2] rounded-xl"
                  />

                  {/* Live Social Card Preview */}
                  <div className="rounded-xl overflow-hidden border border-[#d6ccce] bg-white flex flex-col sm:flex-row">
                    <img
                      src={ogThumbnailUrl || bgImageUrl}
                      alt="WhatsApp share preview"
                      className="w-full sm:w-32 h-24 sm:h-auto object-cover shrink-0"
                    />
                    <div className="p-3 min-w-0 flex-1 space-y-0.5">
                      <div className="text-[10px] font-mono text-[#5c5054] inline-flex items-center gap-1">
                        <Globe className="w-3 h-3 text-[#0e7a5f]" />
                        <span>gettogether.app/e/{couple ? couple.slice(0, 8).toUpperCase().replace(/\s+/g, '') : 'INVITE'}</span>
                      </div>
                      <div className="font-serif text-sm font-bold text-[#1e1719] truncate">
                        {title.trim() || `${couple.trim() || 'Celebration'} · ${eventTypeLabel}`}
                      </div>
                      <p className="text-[11px] text-[#5c5054] line-clamp-2">{ogDescription}</p>
                    </div>
                  </div>
                </div>

                {/* Song Picker & QR */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-[#e9e1e2] items-start">
                  <div className="lg:col-span-8 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#6d1220] inline-flex items-center gap-1">
                        <Music className="w-3.5 h-3.5" />
                        <span>Celebration Soundtrack</span>
                      </span>
                      <span className="text-[10px] font-semibold text-[#0e7a5f] truncate">
                        {songTitle}
                      </span>
                    </div>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#5e5257] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={songSearch}
                        onChange={(e) => setSongSearch(e.target.value)}
                        placeholder="Search Qawwali, Shehnai, Bhangra, Keynote..."
                        className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar pr-1">
                      {filteredSongs.map((track) => {
                        const isPicked = songId === track.id;
                        const isPlayingNow = previewPlayingId === track.id;
                        return (
                          <div
                            key={track.id}
                            className={`p-2 rounded-xl border flex items-center justify-between gap-2 ${
                              isPicked ? 'bg-[#fdf0f3] border-[#6d1220]' : 'bg-white border-[#e9e1e2]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-xs text-[#211a1c] truncate">
                                {track.title}
                              </div>
                              <div className="text-[10px] text-[#5e5257] truncate">
                                {track.artist} &middot; {track.trendingTag}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isPlayingNow) {
                                    celebrationAudio.stop();
                                    setPreviewPlayingId(null);
                                  } else {
                                    celebrationAudio.start(track.presetKey);
                                    setPreviewPlayingId(track.id);
                                  }
                                }}
                                className="w-7 h-7 rounded-lg bg-[#fdf8f5] border border-[#e9e1e2] flex items-center justify-center text-[#6d1220] cursor-pointer"
                                aria-label={`Preview ${track.title}`}
                              >
                                {isPlayingNow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSongId(track.id);
                                  setSongTitle(track.title);
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                  isPicked
                                    ? 'bg-[#0e7a5f] text-white'
                                    : 'bg-gold-gradient text-[#2d1a04]'
                                }`}
                              >
                                {isPicked ? 'Selected ✓' : 'Use'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-4 p-3 rounded-2xl bg-[#fdf8f5] border border-[#e9e1e2] flex flex-col items-center text-center space-y-1.5">
                    <EventQrMatrix
                      value={`https://gettogether.appsnation.net/e/${couple || 'NEW'}`}
                      size={88}
                    />
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6d1220]">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Instant Event QR</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Real-Time Live Invitation Card Preview Column (Always visible on desktop, toggled on mobile) */}
          <aside
            aria-label="Live invitation card preview"
            className={`${
              showMobilePreview ? 'flex flex-1' : 'hidden lg:flex lg:w-[300px] xl:w-[325px]'
            } shrink-0 border-l border-[#e9e1e2] bg-[#faf6f4] p-3.5 sm:p-4 flex-col justify-between overflow-y-auto no-scrollbar`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-[#6d1220]">
                  LIVE CARD PREVIEW
                </div>
                <span className="text-[10px] font-semibold text-[#5e5257] truncate">
                  {liveTheme.label}
                </span>
              </div>

              {/* Live Luxury Stationery Card Frame (Click to jump to edit text) */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setShowMobilePreview(false);
                  setStepTab('details');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setShowMobilePreview(false);
                    setStepTab('details');
                  }
                }}
                title="Click card to edit names, date & venue"
                dir={liveLangMeta.dir}
                className="relative rounded-2xl overflow-hidden border-2 gt-shadow-royal gt-foil-sweep min-h-[395px] flex flex-col justify-between p-4 text-center transition-colors duration-200 cursor-pointer"
                style={{
                  backgroundColor: liveTheme.bgHex,
                  borderColor: liveTheme.accentHex,
                  color: liveTheme.textHex,
                }}
              >
                <CoutureCardBackdrop
                  isDark={liveTheme.isDark}
                  bgHex={liveTheme.bgHex}
                  bgImageUrl={bgImageUrl}
                  accentColor={liveTheme.accentHex}
                  designStyle={liveSelectedCard?.designStyle || 'arch-foil'}
                  tradition={tradition}
                  compact
                />

                {/* Top Ornament & Blessing */}
                <div className="relative z-10 space-y-1 pt-1">
                  <div className="flex items-center justify-center gap-2">
                    <span
                      className="w-6 h-px"
                      style={{ backgroundColor: liveTheme.accentHex }}
                    />
                    <Sparkles
                      className="w-3.5 h-3.5"
                      style={{ color: liveTheme.accentHex }}
                      aria-hidden="true"
                    />
                    <span
                      className="w-6 h-px"
                      style={{ backgroundColor: liveTheme.accentHex }}
                    />
                  </div>
                  <div
                    className="text-[10px] font-bold tracking-[0.18em] uppercase"
                    style={{ color: liveTheme.accentHex }}
                  >
                    {liveSelectedCard?.blessingLine || liveLangMeta.copy.invitedEyebrow}
                  </div>
                </div>

                {/* Live Center Couple Name, Type & Wording */}
                <div
                  className="relative z-10 my-auto py-3 space-y-2"
                  style={{ textShadow: liveTheme.textShadow }}
                >
                  <div className="text-[11px] font-semibold" style={{ color: liveTheme.mutedTextHex }}>
                    {tradition} &middot; {eventTypeLabel}
                  </div>
                  <div
                    className={`${liveFontClass} ${
                      fontFamily === 'calligraphic' ||
                      fontFamily === 'copperplate-script' ||
                      fontFamily === 'brush-romance'
                        ? 'text-3xl'
                        : 'text-2xl'
                    } font-bold leading-snug break-words`}
                    style={customFontName ? { fontFamily: `"${customFontName}", serif` } : undefined}
                  >
                    {couple.trim() || 'Your Couple / Host Name'}
                  </div>
                  {title.trim() && (
                    <div className="text-[11px] font-medium truncate" style={{ color: liveTheme.mutedTextHex }}>
                      {title.trim()}
                    </div>
                  )}
                  <div
                    className="w-12 h-[1.5px] mx-auto"
                    style={{ backgroundColor: liveTheme.accentHex }}
                  />
                  <p
                    className="text-[11px] leading-relaxed italic line-clamp-3 px-1"
                    style={{ color: liveTheme.mutedTextHex }}
                  >
                    &ldquo;{wording.trim() || 'Cordially inviting you to celebrate with us.'}&rdquo;
                  </p>

                  {/* Live Ceremony Functions Pills */}
                  <div className="flex flex-wrap justify-center gap-1 pt-1">
                    {(eventMode === 'single'
                      ? functions.slice(0, 1)
                      : functions.filter((f) => f.enabled)
                    )
                      .slice(0, 3)
                      .map((fn) => (
                        <span
                          key={fn.id}
                          className="px-2 py-0.5 rounded-full text-[9px] font-semibold border"
                          style={{
                            borderColor: liveTheme.panelBorder,
                            backgroundColor: liveTheme.pillBg,
                            color: liveTheme.textHex,
                          }}
                        >
                          {fn.title.split(' ')[0]} &middot; {fn.time}
                        </span>
                      ))}
                  </div>
                </div>

                {/* Live Date, Venue & Optional Dress Code */}
                <div
                  className="relative z-10 rounded-xl p-2.5 border text-[10px] space-y-1 backdrop-blur-xs"
                  style={{
                    borderColor: liveTheme.panelBorder,
                    backgroundColor: liveTheme.panelBg,
                    color: liveTheme.textHex,
                  }}
                >
                  <div className="flex items-center justify-center gap-1 font-bold">
                    <Calendar
                      className="w-3 h-3 shrink-0"
                      style={{ color: liveTheme.accentHex }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{date}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 opacity-90">
                    <MapPin
                      className="w-3 h-3 shrink-0"
                      style={{ color: liveTheme.accentHex }}
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {venue || 'Grand Marquee'}, {city || 'Karachi'}
                    </span>
                  </div>
                  {enabledOptions.dressCode && dressCode.trim() && (
                    <div className="text-[9px] opacity-85 truncate">
                      Dress Code: {dressCode}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-[#e9e1e2] flex items-center justify-between text-[11px] text-[#5e5257]">
              <span className="inline-flex items-center gap-1 truncate">
                <Music className="w-3 h-3 text-[#6d1220] shrink-0" aria-hidden="true" />
                <span className="truncate">{songTitle}</span>
              </span>
              <span className="font-mono text-[10px] font-bold text-[#6d1220] shrink-0">
                Real-time sync
              </span>
            </div>
          </aside>
        </div>

        {/* Sticky Modal Footer */}
        <div className="bg-[#fdf8f5] border-t border-[#e9e1e2] px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            {currIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepTab(orderedIds[currIdx - 1])}
                className="min-h-[36px] px-3 py-1.5 rounded-full bg-white border border-[#e9e1e2] hover:border-[#6d1220] text-xs font-bold text-[#211a1c] cursor-pointer"
              >
                Back
              </button>
            )}
            {currIdx < orderedIds.length - 1 && (
              <button
                type="button"
                onClick={() => setStepTab(orderedIds[currIdx + 1])}
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#faf6f4] border border-[#6d1220] text-xs font-bold text-[#6d1220] cursor-pointer hover:bg-[#fdf0f3]"
              >
                Next &rarr;
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSave('draft')}
              className="min-h-[36px] px-3 sm:px-4 py-1.5 rounded-full bg-white border border-[#e9e1e2] hover:border-[#6d1220] text-xs font-bold text-[#211a1c] cursor-pointer"
            >
              Draft
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSave('published')}
              className="min-h-[36px] px-4 py-1.5 rounded-full bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-110"
            >
              <Check className="w-3.5 h-3.5 text-[#dcba6d]" />
              <span>{submitting ? 'Saving...' : 'Publish Live'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cultural Etiquette Guide Modal */}
      {etiquetteOpen && CULTURAL_ETIQUETTE_GUIDES[tradition] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${tradition} Cultural Etiquette Guide`}
          className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#e8dfe0] gt-shadow-royal overflow-hidden">
            <div className="px-5 py-4 bg-[#4a0c16] text-white flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#dcba6d]">
                  Cultural Host &amp; Guest Reference
                </div>
                <h3 className="font-serif text-lg font-bold">
                  {tradition} Ceremony Etiquette Guide
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEtiquetteOpen(false)}
                aria-label="Close etiquette guide"
                className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#faf6f4] border border-[#e8dfe0]">
                <div className="font-bold text-[#6d1220] mb-0.5">Recommended Dress Code</div>
                <p className="text-[#5c5054]">{CULTURAL_ETIQUETTE_GUIDES[tradition].attire}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#faf6f4] border border-[#e8dfe0]">
                <div className="font-bold text-[#6d1220] mb-0.5">Arrival &amp; Greeting</div>
                <p className="text-[#5c5054]">{CULTURAL_ETIQUETTE_GUIDES[tradition].greeting}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#faf6f4] border border-[#e8dfe0]">
                <div className="font-bold text-[#6d1220] mb-0.5">Salami / Shagun &amp; Gifting</div>
                <p className="text-[#5c5054]">{CULTURAL_ETIQUETTE_GUIDES[tradition].gifting}</p>
              </div>
              <button
                type="button"
                onClick={() => setEtiquetteOpen(false)}
                className="w-full min-h-[40px] rounded-xl bg-maroon-gradient text-white font-bold cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      <DesignExplorerModal
        open={explorerOpen}
        initialSection={explorerSection}
        couplePreview={couple.trim() || 'Saira & Zain'}
        activeCustomFontName={customFontName || undefined}
        activeFontId={fontFamily}
        activeColorThemeId={colorTheme}
        activeBgHex={liveTheme.bgHex}
        activeAccentHex={liveTheme.accentHex}
        activeBgUrl={bgImageUrl}
        onSelectWebFont={(familyName, fallbackFontId) => {
          setCustomFontName(familyName);
          setFontFamily(fallbackFontId);
        }}
        onSelectColorPalette={(palette) => {
          setColorTheme(palette.presetId);
          setCustomBgHex(palette.bgHex);
          setCustomAccentHex(palette.accentHex);
        }}
        onPickCustomColors={(bgHex, accentHex) => {
          setCustomBgHex(bgHex);
          setCustomAccentHex(accentHex);
        }}
        onSelectDesignCard={(card) => {
          handlePickCardDesign(card);
        }}
        onSelectBackgroundUrl={(url) => {
          setBgImageUrl(url);
          setOgThumbnailUrl(url);
        }}
        onClose={() => setExplorerOpen(false)}
      />
    </div>
  );
}
