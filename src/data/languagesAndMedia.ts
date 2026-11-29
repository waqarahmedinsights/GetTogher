import {
  EventAnimationStyle,
  EventColorThemeId,
  EventFontFamily,
  EventLanguageCode,
  EventTraditionType,
} from '../types/appWorkspace';

export interface LanguageOption {
  code: EventLanguageCode;
  name: string;
  nativeLabel: string;
  countryHint: string;
  dir: 'ltr' | 'rtl';
  copy: {
    invitedEyebrow: string;
    saveTheDate: string;
    ceremoniesTitle: string;
    welcomeTeamTitle: string;
    venueDirections: string;
    rsvpAction: string;
    passCodeLabel: string;
    attireLabel: string;
    soundtrackLabel: string;
  };
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    name: 'English',
    nativeLabel: 'English',
    countryHint: 'Global · UK / US / PK / UAE',
    dir: 'ltr',
    copy: {
      invitedEyebrow: 'You Are Cordially Invited',
      saveTheDate: 'Save The Date',
      ceremoniesTitle: 'Event Schedule & Functions',
      welcomeTeamTitle: 'Family & Welcome Committee',
      venueDirections: 'Venue Location & Directions',
      rsvpAction: 'Confirm Your Attendance',
      passCodeLabel: 'Digital Entry Pass',
      attireLabel: 'Dress Code',
      soundtrackLabel: 'Celebration Soundtrack',
    },
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeLabel: 'اردو (Urdu)',
    countryHint: 'Pakistan',
    dir: 'rtl',
    copy: {
      invitedEyebrow: 'خوش آمدید · باادب دعوت نامہ',
      saveTheDate: 'تاریخ محفوظ فرمالیں',
      ceremoniesTitle: 'تقریبات کا شیڈول',
      welcomeTeamTitle: 'استقبالیہ و خاندان کے معززین',
      venueDirections: 'مقام اور راستے کا نقشہ',
      rsvpAction: 'شرکت کی تصدیق کریں',
      passCodeLabel: 'ڈیجیٹل انٹری پاس',
      attireLabel: 'لباس',
      soundtrackLabel: 'تقریب کا نغمہ',
    },
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeLabel: 'हिन्दी (Hindi)',
    countryHint: 'India',
    dir: 'ltr',
    copy: {
      invitedEyebrow: 'सादर आमंत्रण · शुभ अवसर',
      saveTheDate: 'शुभ तिथि सुरक्षित करें',
      ceremoniesTitle: 'मांगलिक कार्यक्रम सूची',
      welcomeTeamTitle: 'स्वागत समिति एवं परिवार',
      venueDirections: 'आयोजन स्थल एवं मानचित्र',
      rsvpAction: 'उपस्थिति की पुष्टि करें',
      passCodeLabel: 'डिजिटल प्रवेश पास',
      attireLabel: 'परिधान',
      soundtrackLabel: 'मंगल संगीत',
    },
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeLabel: 'العربية (Arabic)',
    countryHint: 'UAE · Saudi Arabia',
    dir: 'rtl',
    copy: {
      invitedEyebrow: 'دعوة كريمة · تشرفونا بحضوركم',
      saveTheDate: 'احفظ التاريخ',
      ceremoniesTitle: 'جدول الاحتفال والفعاليات',
      welcomeTeamTitle: 'لجنة الاستقبال والعائلة',
      venueDirections: 'الموقع والخريطة',
      rsvpAction: 'تأكيد الحضور',
      passCodeLabel: 'بطاقة الدخول الرقمية',
      attireLabel: 'الزي الرسمي',
      soundtrackLabel: 'الموسيقى الترحيبية',
    },
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeLabel: 'ਪੰਜਾਬੀ (Punjabi)',
    countryHint: 'Punjab · Canada · UK',
    dir: 'ltr',
    copy: {
      invitedEyebrow: 'ਜੀ ਆਇਆਂ ਨੂੰ · ਖੁਸ਼ੀਆਂ ਭਰਿਆ ਸੱਦਾ',
      saveTheDate: 'ਤਾਰੀਖ਼ ਨੋਟ ਕਰੋ ਜੀ',
      ceremoniesTitle: 'ਸਮਾਗਮਾਂ ਦਾ ਵੇਰਵਾ',
      welcomeTeamTitle: 'ਸਵਾਗਤੀ ਪਰਿਵਾਰ ਮੈਂਬਰ',
      venueDirections: 'ਸਥਾਨ ਅਤੇ ਨਕਸ਼ਾ',
      rsvpAction: 'ਹਾਜ਼ਰੀ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ',
      passCodeLabel: 'ਡਿਜੀਟਲ ਐਂਟਰੀ ਪਾਸ',
      attireLabel: 'ਪਹਿਰਾਵਾ',
      soundtrackLabel: 'ਸਮਾਗਮ ਦਾ ਗੀਤ',
    },
  },
  {
    code: 'fr',
    name: 'French',
    nativeLabel: 'Français (French)',
    countryHint: 'France · Canada',
    dir: 'ltr',
    copy: {
      invitedEyebrow: 'Vous Êtes Cordialement Invité',
      saveTheDate: 'Réservez la Date',
      ceremoniesTitle: 'Programme des Cérémonies',
      welcomeTeamTitle: 'Comité d’Accueil',
      venueDirections: 'Lieu & Itinéraire',
      rsvpAction: 'Confirmer votre Présence',
      passCodeLabel: 'Pass Numérique QR',
      attireLabel: 'Tenue',
      soundtrackLabel: 'Ambiance Musicale',
    },
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeLabel: 'Español (Spanish)',
    countryHint: 'Spain · USA · LatAm',
    dir: 'ltr',
    copy: {
      invitedEyebrow: 'Estás Cordialmente Invitado',
      saveTheDate: 'Reserva la Fecha',
      ceremoniesTitle: 'Programa del Evento',
      welcomeTeamTitle: 'Comité de Bienvenida',
      venueDirections: 'Ubicación y Direcciones',
      rsvpAction: 'Confirmar Asistencia',
      passCodeLabel: 'Pase Digital QR',
      attireLabel: 'Vestimenta',
      soundtrackLabel: 'Música del Evento',
    },
  },
];

export function getLanguageMeta(code: EventLanguageCode): LanguageOption {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0];
}

export type AudioPresetKey =
  | 'qawwali'
  | 'shehnai'
  | 'aisleStrings'
  | 'bhangraDhol'
  | 'eidOud'
  | 'corporateKeynote'
  | 'sufiHarp'
  | 'jazzGala';

export interface TrendingSongItem {
  id: string;
  title: string;
  artist: string;
  category: string;
  duration: string;
  trendingTag: string;
  presetKey: AudioPresetKey;
}

export const TRENDING_SONGS: TrendingSongItem[] = [
  {
    id: 'song-qawwali-1',
    title: 'Tajdar-e-Haram · Sufi Strings',
    artist: 'Haveli Ensemble',
    category: 'Muslim · Nikah & Qawwali',
    duration: '03:18',
    trendingTag: 'Trending #1',
    presetKey: 'qawwali',
  },
  {
    id: 'song-eid-2',
    title: 'Chand Raat Crescent Oud',
    artist: 'Mirza Acoustic',
    category: 'Muslim · Eid & Mehndi',
    duration: '02:45',
    trendingTag: 'Festive Pick',
    presetKey: 'eidOud',
  },
  {
    id: 'song-corp-3',
    title: 'Keynote Horizon Lounge',
    artist: 'Summit Studio',
    category: 'Corporate · Summit & Gala',
    duration: '03:05',
    trendingTag: 'Corporate #1',
    presetKey: 'corporateKeynote',
  },
  {
    id: 'song-shehnai-4',
    title: 'Raga Yaman Shehnai Royale',
    artist: 'Jaipur Classical',
    category: 'Hindu · Vivah & Haldi',
    duration: '03:40',
    trendingTag: 'Traditional',
    presetKey: 'shehnai',
  },
  {
    id: 'song-dhol-5',
    title: 'Bhangra Tumbi & Dhol Groove',
    artist: 'Amritsar Collective',
    category: 'Sikh · Jaago & Anand Karaj',
    duration: '02:58',
    trendingTag: 'Viral Beat',
    presetKey: 'bhangraDhol',
  },
  {
    id: 'song-aisle-6',
    title: 'Chapel Cello & Harp Waltz',
    artist: 'Mayfair Strings',
    category: 'Christian · Chapel & Reception',
    duration: '03:22',
    trendingTag: 'Classic Vows',
    presetKey: 'aisleStrings',
  },
  {
    id: 'song-jazz-7',
    title: 'Candlelight Velvet Piano',
    artist: 'Evening Quartet',
    category: 'Corporate & Milestone Gala',
    duration: '03:12',
    trendingTag: 'Editorial',
    presetKey: 'jazzGala',
  },
  {
    id: 'song-sufi-8',
    title: 'Rosewater Monsoon Harp',
    artist: 'Amina & Ensemble',
    category: 'All Celebrations',
    duration: '02:50',
    trendingTag: 'Calm Luxury',
    presetKey: 'sufiHarp',
  },
];

export interface RegisteredVenuePreset {
  id: string;
  name: string;
  city: string;
  address: string;
  capacity: number;
  priceHint: string;
  lat: number;
  lng: number;
  suitedFor: EventTraditionType[];
}

export const REGISTERED_VENUES: RegisteredVenuePreset[] = [
  {
    id: 'ven-royal-haveli',
    name: 'Royal Haveli Courtyard',
    city: 'Lahore',
    address: 'Gulberg III Heritage Blvd, Lahore',
    capacity: 600,
    priceHint: 'PKR 1,950 / guest',
    lat: 31.5197,
    lng: 74.3461,
    suitedFor: ['Muslim', 'Sikh', 'Birthday & More'],
  },
  {
    id: 'ven-clifton-marquee',
    name: 'Clifton Grand Marquee & Ballroom',
    city: 'Karachi',
    address: 'Block 4 Seafront Promenade, Clifton, Karachi',
    capacity: 850,
    priceHint: 'PKR 1,850 / guest',
    lat: 24.8138,
    lng: 67.0299,
    suitedFor: ['Muslim', 'Corporate', 'Christian'],
  },
  {
    id: 'ven-serena-summit',
    name: 'Serena Crystal Convention Hall',
    city: 'Islamabad',
    address: 'Khayaban-e-Suhrawardy, G-5/1, Islamabad',
    capacity: 950,
    priceHint: 'PKR 3,200 / delegate',
    lat: 33.7138,
    lng: 73.1032,
    suitedFor: ['Corporate', 'Muslim'],
  },
  {
    id: 'ven-dubai-creek',
    name: 'Al-Noor Sky Ballroom',
    city: 'Dubai',
    address: 'Dubai Creek Harbour Boulevard, Dubai',
    capacity: 500,
    priceHint: 'AED 240 / guest',
    lat: 25.2048,
    lng: 55.3496,
    suitedFor: ['Corporate', 'Muslim', 'Hindu'],
  },
  {
    id: 'ven-jaipur-mandap',
    name: 'Sandstone Palace Mandap Lawn',
    city: 'Jaipur',
    address: 'Amer Heritage Road, Jaipur',
    capacity: 700,
    priceHint: 'INR 2,100 / guest',
    lat: 26.9239,
    lng: 75.8267,
    suitedFor: ['Hindu', 'Sikh'],
  },
  {
    id: 'ven-mayfair-chapel',
    name: 'Mayfair Botanical Conservatory',
    city: 'London',
    address: '24 Grosvenor Gardens, London',
    capacity: 300,
    priceHint: 'GBP 95 / guest',
    lat: 51.5072,
    lng: -0.1476,
    suitedFor: ['Christian', 'Corporate', 'Birthday & More'],
  },
];

export const FONT_PRESETS: {
  id: EventFontFamily;
  label: string;
  previewText: string;
  cssClass: string;
  category: 'Script' | 'Serif' | 'Display' | 'Modern';
}[] = [
  { id: 'calligraphic', label: 'Great Vibes Script', previewText: 'Saira & Zain', cssClass: 'gt-font-calligraphic', category: 'Script' },
  { id: 'copperplate-script', label: 'Pinyon Copperplate', previewText: 'Saira & Zain', cssClass: 'gt-font-copperplate', category: 'Script' },
  { id: 'brush-romance', label: 'Alex Brush Swash', previewText: 'Saira & Zain', cssClass: 'gt-font-brush', category: 'Script' },
  { id: 'cormorant-arch', label: 'Cormorant Arch', previewText: 'Saira & Zain', cssClass: 'gt-font-cormorant', category: 'Serif' },
  { id: 'serif-editorial', label: 'Playfair Editorial', previewText: 'Saira & Zain', cssClass: 'gt-font-serif', category: 'Serif' },
  { id: 'vogue-bodoni', label: 'Bodoni Couture', previewText: 'Saira & Zain', cssClass: 'gt-font-bodoni', category: 'Serif' },
  { id: 'heritage-display', label: 'Cinzel Royal Caps', previewText: 'SAIRA & ZAIN', cssClass: 'gt-font-heritage', category: 'Display' },
  { id: 'modern-sans', label: 'Studio Modern', previewText: 'Saira & Zain', cssClass: 'gt-font-modern', category: 'Modern' },
];

export const COLOR_THEME_PRESETS: {
  id: EventColorThemeId;
  label: string;
  bgHex: string;
  accentHex: string;
  textHex: string;
  isDark: boolean;
}[] = [
  { id: 'maroon-gold', label: 'Burgundy & Gold', bgHex: '#4a0c16', accentHex: '#dcba6d', textHex: '#fdf8f5', isDark: true },
  { id: 'emerald-gold', label: 'Emerald Mughal', bgHex: '#064e3b', accentHex: '#fde68a', textHex: '#f0fdf4', isDark: true },
  { id: 'blush-rose', label: 'Ivory & Blush', bgHex: '#fdf6f2', accentHex: '#8d6528', textHex: '#2c1e20', isDark: false },
  { id: 'sage-botanical', label: 'Sage Botanical', bgHex: '#f2f5f0', accentHex: '#2d5a42', textHex: '#1b3024', isDark: false },
  { id: 'dusty-rose-gold', label: 'Dusty Rose Silk', bgHex: '#faf0f2', accentHex: '#9d4358', textHex: '#3c1621', isDark: false },
  { id: 'terracotta-ivory', label: 'Linen & Clay', bgHex: '#fbf5ee', accentHex: '#a34828', textHex: '#331c14', isDark: false },
  { id: 'saffron-crimson', label: 'Saffron Crimson', bgHex: '#7c2d12', accentHex: '#fef08a', textHex: '#fff7ed', isDark: true },
  { id: 'navy-champagne', label: 'Midnight Navy', bgHex: '#172554', accentHex: '#f5d08a', textHex: '#eff6ff', isDark: true },
  { id: 'velvet-plum', label: 'Velvet Plum', bgHex: '#3b0a2a', accentHex: '#f3d19c', textHex: '#fdf4f8', isDark: true },
  { id: 'corporate-slate', label: 'Obsidian Slate', bgHex: '#0f172a', accentHex: '#e2b969', textHex: '#f8fafc', isDark: true },
];

export function getColorTheme(id: EventColorThemeId) {
  return COLOR_THEME_PRESETS.find((c) => c.id === id) ?? COLOR_THEME_PRESETS[0];
}

export function getFontClass(id: EventFontFamily): string {
  return FONT_PRESETS.find((f) => f.id === id)?.cssClass ?? 'gt-font-serif';
}

export const EVENT_BG_PRESETS = [
  { id: 'bg-ivory-arch', label: 'Ivory Olive Arch', url: '/src/assets/images/pinterest_ivory_botanical_arch_1795962954838.jpg', isDark: false, themeId: 'sage-botanical' as EventColorThemeId },
  { id: 'bg-blush-watercolor', label: 'Blush Rose Cotton', url: '/src/assets/images/pinterest_blush_watercolor_gold_1795962957254.jpg', isDark: false, themeId: 'dusty-rose-gold' as EventColorThemeId },
  { id: 'bg-maroon-arch', label: 'Burgundy Foil Arch', url: '/src/assets/images/pinterest_maroon_foil_crest_1795962956020.jpg', isDark: true, themeId: 'maroon-gold' as EventColorThemeId },
  { id: 'bg-emerald-mughal', label: 'Emerald Mughal', url: '/src/assets/images/pinterest_emerald_velvet_arch_1795962955712.jpg', isDark: true, themeId: 'emerald-gold' as EventColorThemeId },
  { id: 'bg-saffron-vivah', label: 'Saffron Mandap', url: '/src/assets/images/einvite_saffron_vivah_1795762529813.jpg', isDark: false, themeId: 'terracotta-ivory' as EventColorThemeId },
  { id: 'bg-midnight-stars', label: 'Midnight Lanterns', url: '/src/assets/images/einvite_midnight_qawwali_1795762789713.jpg', isDark: true, themeId: 'navy-champagne' as EventColorThemeId },
  { id: 'bg-ivory-chapel', label: 'Chapel Wax Seal', url: '/src/assets/images/einvite_ivory_chapel_1795762530120.jpg', isDark: false, themeId: 'blush-rose' as EventColorThemeId },
  { id: 'bg-kids-story', label: 'Storybook Fairytale', url: '/src/assets/images/kids_birthday_storybook_1795764185813.jpg', isDark: false, themeId: 'dusty-rose-gold' as EventColorThemeId },
];

export const EVENT_ANIMATION_PRESETS: { id: EventAnimationStyle; label: string; desc: string }[] = [
  { id: 'wax-flip', label: '3D Wax Flip', desc: 'Tactile foil envelope & flip reveal' },
  { id: 'silk-glide', label: 'Silk Curtain Glide', desc: 'Smooth vertical velvet entrance' },
  { id: 'gold-bloom', label: 'Golden Shimmer Bloom', desc: 'Soft luminous depth zoom' },
  { id: 'royal-folio', label: 'Royal Arch Folio', desc: 'Editorial folio card slide' },
];

export const EVENT_TYPES_BY_TRADITION: Record<EventTraditionType, string[]> = {
  Muslim: [
    'Nikah Ceremony',
    'Walima Reception',
    'Mehndi & Dholki',
    'Baraat Procession',
    'Full Combined Shaadi (Mehndi · Nikah · Walima)',
    'Eid ul-Fitr / Eid ul-Adha Milan',
    'Ramadan Iftar Majlis',
    'Hajj / Umrah Mubarak Dawat',
    'Aqiqah & Bismillah',
    'Qawwali Night',
  ],
  Corporate: [
    'Product Launch Keynote',
    'Annual Leadership & Awards Gala',
    'Executive Summit & Conference',
    'Investor & Board Dinner',
    'Team Offsite Retreat',
    'Company Anniversary Banquet',
  ],
  Hindu: [
    'Shubh Vivah & Pheras',
    'Haldi Morning',
    'Sangeet Night',
    'Full Combined Vivah Bundle',
    'Griha Pravesh Puja',
    'Diwali Milan Gala',
    'Namkaran & Mundan',
  ],
  Sikh: [
    'Anand Karaj & Milni',
    'Jaago & Sangeet',
    'Roka & Kurmai',
    'Full Punjabi Wedding Week',
    'Dastar Bandi',
  ],
  Christian: [
    'Holy Matrimony & Reception',
    'Bridal Shower High Tea',
    'Engagement Soiree',
    'Baptism & Christening',
    'Silver & Golden Jubilee',
  ],
  'Birthday & More': [
    'Kids Wonderland Birthday',
    '1st Birthday Safari',
    'Milestone Birthday Gala',
    '25th Anniversary Dinner',
    'Parsi Lagan / Navjote',
    'Jewish Chuppah / Simcha',
  ],
};
