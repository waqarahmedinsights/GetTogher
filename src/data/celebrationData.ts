export const BANNER_IMAGES = {
  hero: '/src/assets/images/hero_celebration_banner_1795760872578.jpg',
  muslim: '/src/assets/images/tradition_muslim_banner_1795760873996.jpg',
  hindu: '/src/assets/images/tradition_hindu_banner_1795760872942.jpg',
  christian: '/src/assets/images/tradition_christian_banner_1795760872974.jpg',
  vendor: '/src/assets/images/vendor_showcase_banner_1795760873499.jpg',
  corporate: '/src/assets/images/couple_illust_gala_1795763752836.jpg',
} as const;

export const EINVITE_CANVASES = {
  maroonNikah: '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
  emeraldMehndi: '/src/assets/images/einvite_emerald_mehndi_1795762529749.jpg',
  saffronVivah: '/src/assets/images/einvite_saffron_vivah_1795762529813.jpg',
  ivoryChapel: '/src/assets/images/einvite_ivory_chapel_1795762530120.jpg',
} as const;

export type TraditionKey = 'muslim' | 'corporate' | 'hindu' | 'sikh' | 'christian' | 'milestones';

export interface TraditionDetail {
  id: TraditionKey;
  label: string;
  headline: string;
  subline: string;
  bannerImage: string;
  bannerCaption: string;
  accentHex: string;
  events: {
    name: string;
    detail: string;
    timing: string;
  }[];
}

export const TRADITIONS: TraditionDetail[] = [
  {
    id: 'muslim',
    label: 'Muslim',
    headline: 'Nikah, Mehndi, Baraat & Walima — honored with authentic wording and motifs',
    subline:
      'Every Muslim celebration opens its own dedicated suite of ceremony cards, Qur’anic blessings, Salami tracking, and multi-function timelines.',
    bannerImage: BANNER_IMAGES.muslim,
    bannerCaption: 'Maroon Royale & Antique Gold · Nikah & Walima Pavilion',
    accentHex: '#6d1220',
    events: [
      {
        name: 'Mehndi & Dholki',
        detail: 'Henna artistry, folk songs, and warm marigold seating layouts.',
        timing: 'Evening · Pre-Wedding',
      },
      {
        name: 'Nikah Ceremony',
        detail: 'Sacred signing ceremony with bespoke calligraphic invitation wording.',
        timing: 'Afternoon · Main Rite',
      },
      {
        name: 'Baraat Procession',
        detail: 'Grand arrival schedule, venue pin, and coordinated family welcomes.',
        timing: 'Evening · Grand Arrival',
      },
      {
        name: 'Walima Reception',
        detail: 'The groom’s celebratory banquet with table seating and RSVP counts.',
        timing: 'Evening · Reception',
      },
      {
        name: 'Qawwali Night',
        detail: 'Sufi music under courtyard lights with dedicated guest pass QR codes.',
        timing: 'Night · Cultural Gathering',
      },
      {
        name: 'Aqiqa Blessing',
        detail: 'Welcoming a newborn with family duas and lunch invitation cards.',
        timing: 'Daytime · Family Milestone',
      },
    ],
  },
  {
    id: 'corporate',
    label: 'Corporate',
    headline: 'Product Launches, Executive Summits & Annual Galas — built for modern teams',
    subline:
      'Branded corporate passes with QR badge check-in, keynote tracks, multi-language invites, department budget tracking, and VIP vendor coordination.',
    bannerImage: BANNER_IMAGES.corporate,
    bannerCaption: 'Executive Maroon & Brass Ballroom · Keynotes, Awards & Summits',
    accentHex: '#1e293b',
    events: [
      {
        name: 'Product Launch Keynote',
        detail: 'Stage countdowns, media press kit access, and instant QR press check-in.',
        timing: 'Morning · Keynote Stage',
      },
      {
        name: 'Annual Leadership & Awards Gala',
        detail: 'Formal table seating charts, trophy program windows, and live banquet catering.',
        timing: 'Evening · Black Tie Gala',
      },
      {
        name: 'Investor & Board Summit',
        detail: 'Confidential agenda windows, multi-language briefing packets, and VIP reception.',
        timing: 'Full Day · Convention Hall',
      },
      {
        name: 'Company Team Offsite & Retreat',
        detail: 'Multi-session schedule tabs, shuttle directions pin, and welcome committee contacts.',
        timing: 'Weekend · Resort Campus',
      },
      {
        name: 'Partner Appreciation Banquet',
        detail: 'Branded gold-foil digital passes and verified AV, lighting, and venue booking.',
        timing: 'Night · Ballroom Dinner',
      },
      {
        name: 'Charity & Foundation Benefit',
        detail: 'Donor table RSVP tracking, pledge tracking ledger, and stage schedule.',
        timing: 'Evening · Grand Atrium',
      },
    ],
  },
  {
    id: 'hindu',
    label: 'Hindu',
    headline: 'Haldi, Sangeet & Vivah — vibrant rituals, unified guest coordination',
    subline:
      'Dedicated ceremony labels, auspicious muhurat timings, and festive marigold-inspired card frames tailored for Hindu weddings and family gatherings.',
    bannerImage: BANNER_IMAGES.hindu,
    bannerCaption: 'Sunlit Sandstone Mandap · Haldi & Sacred Vivah',
    accentHex: '#b45309',
    events: [
      {
        name: 'Haldi Morning',
        detail: 'Turmeric blessings, marigold courtyards, and family dress-code notes.',
        timing: 'Morning · Pre-Wedding',
      },
      {
        name: 'Sangeet Night',
        detail: 'Choreographed performances, playlist sharing, and stage schedule.',
        timing: 'Evening · Music & Dance',
      },
      {
        name: 'Sacred Vivah',
        detail: 'Varmala, pheras, and mandap vows with clear muhurat timings.',
        timing: 'Auspicious Hour · Main Rite',
      },
      {
        name: 'Grand Reception',
        detail: 'Evening banquet with digital gift ledger and instant directions.',
        timing: 'Night · Celebration Feast',
      },
    ],
  },
  {
    id: 'sikh',
    label: 'Sikh',
    headline: 'Anand Karaj, Jaago & Milni — Gurdwara grace with vibrant Punjabi joy',
    subline:
      'Built for Sikh families celebrating Roka, Choora, Jaago, Ardas, and four Laavan pheras with Ik Onkar blessings and Langar coordination.',
    bannerImage: BANNER_IMAGES.hindu,
    bannerCaption: 'Saffron, Crimson & Phulkari Gold · Anand Karaj',
    accentHex: '#9a3412',
    events: [
      {
        name: 'Roka & Kurmai',
        detail: 'Formal ring ceremony, Shagun hampers, and family blessings.',
        timing: 'Afternoon · Engagement',
      },
      {
        name: 'Maiya & Choora',
        detail: 'Haldi blessings, kalire traditions, and morning family rituals.',
        timing: 'Morning · Pre-Wedding',
      },
      {
        name: 'Jaago Night',
        detail: 'Bhangra dhol beats, decorated brass pots, and late-night feast.',
        timing: 'Evening · Folk Celebration',
      },
      {
        name: 'Anand Karaj',
        detail: 'Gurdwara Sahib Laavan ceremony, Kirtan timings, and head-covering guidance.',
        timing: 'Morning · Sacred Union',
      },
      {
        name: 'Milni & Langar',
        detail: 'Coordinated Baraat welcome followed by community Langar seating.',
        timing: 'Midday · Family Union',
      },
      {
        name: 'Sikh Reception Gala',
        detail: 'Grand evening dinner with couple entrance, music, and Shagun ledger.',
        timing: 'Night · Reception',
      },
    ],
  },
  {
    id: 'christian',
    label: 'Christian',
    headline: 'Church Wedding, Vows & Reception — timeless poise for every guest',
    subline:
      'From cathedral ceremony programs and hymn schedules to candlelit dinner receptions and bridal showers, designed with understated elegance.',
    bannerImage: BANNER_IMAGES.christian,
    bannerCaption: 'Ivory & Candlelight · Chapel Aisle & Banquet',
    accentHex: '#0e7a5f',
    events: [
      {
        name: 'Bridal Shower',
        detail: 'Intimate afternoon tea, gift registry notes, and close-circle RSVPs.',
        timing: 'Afternoon · Pre-Wedding',
      },
      {
        name: 'Church Ceremony',
        detail: 'Vows at the altar, choir timings, and chapel parking guidance.',
        timing: 'Morning · Sacred Vows',
      },
      {
        name: 'Wedding Reception',
        detail: 'Dinner, heartfelt toasts, seating chart, and first dance timeline.',
        timing: 'Evening · Dinner & Toasts',
      },
    ],
  },
  {
    id: 'milestones',
    label: 'Parsi, Jewish & More',
    headline: 'Parsi Lagan, Jewish Chuppah, Buddhist Blessings, Birthdays & Galas',
    subline:
      'From Zoroastrian Navjote & Parsi Lagan to Jewish Bar/Bat Mitzvah, Buddhist blessings, birthdays, anniversaries, and corporate galas.',
    bannerImage: BANNER_IMAGES.hero,
    bannerCaption: 'Global Heritage · Parsi, Jewish, Buddhist & Milestone Galas',
    accentHex: '#5b3a8e',
    events: [
      {
        name: 'Parsi Lagan & Navjote',
        detail: 'Agiary fire-temple blessings, Madavsaro, and traditional Parsi banquet.',
        timing: 'Evening · Heritage Rite',
      },
      {
        name: 'Jewish Chuppah & Simcha',
        detail: 'Mazel Tov vows, Hora reception, and Bar/Bat Mitzvah weekends.',
        timing: 'Weekend · Synagogue & Hall',
      },
      {
        name: 'Buddhist Blessing & Tea',
        detail: 'Tranquil monk chanting ceremony, lotus motifs, and family reception.',
        timing: 'Daytime · Peaceful Union',
      },
      {
        name: 'Milestone Birthdays',
        detail: 'Custom age themes, guest photo walls, and effortless family RSVPs.',
        timing: 'Evening · Private Party',
      },
      {
        name: 'Anniversaries',
        detail: 'Silver and golden jubilee tributes with multi-slide memories.',
        timing: 'Evening · Family Tribute',
      },
      {
        name: 'Corporate & Charity Galas',
        detail: 'Branded check-in QR passes, keynote schedules, and venue pins.',
        timing: 'Full Day · Formal Event',
      },
    ],
  },
];

export interface CardDesign {
  id: string;
  tradition: 'Muslim' | 'Hindu' | 'Christian' | 'Birthday & More';
  themeName: string;
  eventTitle: string;
  blessingLine: string;
  defaultCouple: string;
  defaultDate: string;
  defaultVenue: string;
  dressCode: string;
  canvasImage: string;
  isDarkCanvas: boolean;
  textColor: string;
  accentColor: string;
  photoUrl: string;
}

export const CARD_DESIGNS: CardDesign[] = [
  {
    id: 'nikah-maroon',
    tradition: 'Muslim',
    themeName: 'Mughal Velvet',
    eventTitle: 'The Nikah Ceremony Of',
    blessingLine: 'In the Name of Allah, Most Merciful',
    defaultCouple: 'Ayesha & Ahmed',
    defaultDate: 'Saturday · 20 December · 7:00 PM',
    defaultVenue: 'The Grand Marquee, Karachi',
    dressCode: 'Formal Eastern · Maroon & Antique Gold',
    canvasImage: EINVITE_CANVASES.maroonNikah,
    isDarkCanvas: true,
    textColor: '#fdf8f5',
    accentColor: '#dcba6d',
    photoUrl: BANNER_IMAGES.muslim,
  },
  {
    id: 'mehndi-emerald',
    tradition: 'Muslim',
    themeName: 'Emerald Lanterns',
    eventTitle: 'The Mehndi & Dholki Of',
    blessingLine: 'With Joy & Warmth of Both Families',
    defaultCouple: 'Zainab & Hamza',
    defaultDate: 'Thursday · 18 December · 6:30 PM',
    defaultVenue: 'Palm Courtyard, Lahore',
    dressCode: 'Festive Mustard, Emerald & Marigold',
    canvasImage: EINVITE_CANVASES.emeraldMehndi,
    isDarkCanvas: true,
    textColor: '#fdf8f5',
    accentColor: '#fde68a',
    photoUrl: BANNER_IMAGES.hero,
  },
  {
    id: 'walima-ivory',
    tradition: 'Muslim',
    themeName: 'Ivory Wax Seal',
    eventTitle: 'The Walima Banquet Of',
    blessingLine: 'Together With Their Families',
    defaultCouple: 'Bilal & Mahnoor',
    defaultDate: 'Sunday · 21 December · 8:00 PM',
    defaultVenue: 'Crystal Ballroom, Islamabad',
    dressCode: 'Evening Formal · Ivory & Champagne',
    canvasImage: EINVITE_CANVASES.ivoryChapel,
    isDarkCanvas: false,
    textColor: '#3a0c16',
    accentColor: '#8c6220',
    photoUrl: BANNER_IMAGES.muslim,
  },
  {
    id: 'haldi-marigold',
    tradition: 'Hindu',
    themeName: 'Rajasthani Lotus',
    eventTitle: 'Shubh Haldi & Vivah Of',
    blessingLine: 'Shubh Vivah · Blessings of Elders',
    defaultCouple: 'Priya & Aarav',
    defaultDate: 'Sunday · 14 December · 10:30 AM',
    defaultVenue: 'Sandstone Courtyard, Jaipur',
    dressCode: 'Saffron Yellow & Floral Traditional',
    canvasImage: EINVITE_CANVASES.saffronVivah,
    isDarkCanvas: false,
    textColor: '#451a03',
    accentColor: '#9a3412',
    photoUrl: BANNER_IMAGES.hindu,
  },
  {
    id: 'church-ivory',
    tradition: 'Christian',
    themeName: 'Botanical Wreath',
    eventTitle: 'The Wedding Vows Of',
    blessingLine: 'Joyfully Invite You to Share Their Day',
    defaultCouple: 'Hannah & Daniel',
    defaultDate: 'Saturday · 27 December · 4:00 PM',
    defaultVenue: 'St. Mary Chapel & Gardens',
    dressCode: 'Black Tie Optional · Garden Formal',
    canvasImage: EINVITE_CANVASES.ivoryChapel,
    isDarkCanvas: false,
    textColor: '#1e293b',
    accentColor: '#6d1220',
    photoUrl: BANNER_IMAGES.christian,
  },
  {
    id: 'gala-crimson',
    tradition: 'Birthday & More',
    themeName: 'Royal Crimson Gala',
    eventTitle: 'Silver Jubilee Celebration',
    blessingLine: 'Celebrating Twenty-Five Years Together',
    defaultCouple: 'Sana & Tariq',
    defaultDate: 'Friday · 02 January · 7:30 PM',
    defaultVenue: 'Clifton Pavilion, Karachi',
    dressCode: 'Evening Formal · Velvet & Gold',
    canvasImage: EINVITE_CANVASES.maroonNikah,
    isDarkCanvas: true,
    textColor: '#fdf8f5',
    accentColor: '#dcba6d',
    photoUrl: BANNER_IMAGES.vendor,
  },
];

export interface CountryPreset {
  code: string;
  name: string;
  regionGroup: 'Pakistan & Asia · Maroon Theme' | 'English-Speaking · Royal Blue Theme';
  themeName: string;
  themeAccent: string;
  currency: string;
  cities: string;
  phoneCode: string;
  payments: string;
  examplePrice: string;
}

export const COUNTRY_PRESETS: CountryPreset[] = [
  {
    code: 'PK',
    name: 'Pakistan',
    regionGroup: 'Pakistan & Asia · Maroon Theme',
    themeName: 'Warm Maroon & Antique Gold · Light Mode',
    themeAccent: '#6d1220',
    currency: 'PKR — Pakistani Rupee (Rs)',
    cities: 'Karachi · Lahore · Islamabad · Hyderabad · Faisalabad',
    phoneCode: '+92 — sign in with 6-digit OTP',
    payments: 'JazzCash · EasyPaisa · Bank Transfer · Cash',
    examplePrice: 'Bridal makeup package — Rs 45,000',
  },
  {
    code: 'IN',
    name: 'India',
    regionGroup: 'Pakistan & Asia · Maroon Theme',
    themeName: 'Warm Maroon & Antique Gold · Light Mode',
    themeAccent: '#6d1220',
    currency: 'INR — Indian Rupee (₹)',
    cities: 'Mumbai · Delhi · Jaipur · Bengaluru · Hyderabad',
    phoneCode: '+91 — sign in with 6-digit OTP',
    payments: 'UPI · Razorpay · NetBanking · Cash',
    examplePrice: 'Bridal makeup package — ₹35,000',
  },
  {
    code: 'AE',
    name: 'UAE',
    regionGroup: 'Pakistan & Asia · Maroon Theme',
    themeName: 'Warm Maroon & Antique Gold · Light Mode',
    themeAccent: '#6d1220',
    currency: 'AED — Emirati Dirham',
    cities: 'Dubai · Abu Dhabi · Sharjah · Ajman',
    phoneCode: '+971 — sign in with 6-digit OTP',
    payments: 'Apple Pay · Card · Bank Transfer · Cash',
    examplePrice: 'Ballroom floral stage — AED 4,800',
  },
  {
    code: 'BD',
    name: 'Bangladesh',
    regionGroup: 'Pakistan & Asia · Maroon Theme',
    themeName: 'Warm Maroon & Antique Gold · Light Mode',
    themeAccent: '#6d1220',
    currency: 'BDT — Bangladeshi Taka (৳)',
    cities: 'Dhaka · Chattogram · Sylhet · Rajshahi',
    phoneCode: '+880 — sign in with 6-digit OTP',
    payments: 'bKash · Nagad · Bank Transfer · Cash',
    examplePrice: 'Holud photography suite — ৳42,000',
  },
  {
    code: 'US',
    name: 'USA',
    regionGroup: 'English-Speaking · Royal Blue Theme',
    themeName: 'Classic Royal Blue & Ivory · Light Mode',
    themeAccent: '#1e3a8a',
    currency: 'USD — US Dollar ($)',
    cities: 'New York · Chicago · Houston · Los Angeles · Dallas',
    phoneCode: '+1 — sign in with 6-digit OTP',
    payments: 'Apple Pay · Stripe · Card · Zelle',
    examplePrice: 'Full-day reception photo — $2,400',
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    regionGroup: 'English-Speaking · Royal Blue Theme',
    themeName: 'Classic Royal Blue & Ivory · Light Mode',
    themeAccent: '#1e3a8a',
    currency: 'GBP — British Pound (£)',
    cities: 'London · Birmingham · Manchester · Bradford · Leeds',
    phoneCode: '+44 — sign in with 6-digit OTP',
    payments: 'Apple Pay · Faster Payments · Card',
    examplePrice: 'Marquee banquet package — £3,200',
  },
  {
    code: 'CA',
    name: 'Canada',
    regionGroup: 'English-Speaking · Royal Blue Theme',
    themeName: 'Classic Royal Blue & Ivory · Light Mode',
    themeAccent: '#1e3a8a',
    currency: 'CAD — Canadian Dollar (C$)',
    cities: 'Toronto · Mississauga · Vancouver · Calgary',
    phoneCode: '+1 — sign in with 6-digit OTP',
    payments: 'Interac e-Transfer · Card · Apple Pay',
    examplePrice: 'Floral mandap & decor — C$2,900',
  },
  {
    code: 'AU',
    name: 'Australia',
    regionGroup: 'English-Speaking · Royal Blue Theme',
    themeName: 'Classic Royal Blue & Ivory · Light Mode',
    themeAccent: '#1e3a8a',
    currency: 'AUD — Australian Dollar (A$)',
    cities: 'Sydney · Melbourne · Brisbane · Perth',
    phoneCode: '+61 — sign in with 6-digit OTP',
    payments: 'PayID · Card · Apple Pay',
    examplePrice: 'Garden ceremony setup — A$2,650',
  },
];

export const VENDOR_IMAGES = {
  marquee: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
  makeup: '/src/assets/images/vendor_bridal_makeup_1795762602725.jpg',
  photography: '/src/assets/images/vendor_wedding_photography_1795762604810.jpg',
  catering: '/src/assets/images/vendor_floral_catering_1795762603241.jpg',
} as const;

export interface VendorListing {
  id: string;
  name: string;
  category: string;
  city: string;
  capacity: number;
  pricePerHead: number;
  priceLabel: string;
  rating: string;
  reviews: number;
  sponsored?: boolean;
  image: string;
  accentColor: string;
  softBg: string;
  reviewSnippet: string;
  reviewer: string;
}

export const VENDOR_LISTINGS: VendorListing[] = [
  {
    id: 'crystal-marquee',
    name: 'Crystal Marquee & Ballroom',
    category: 'Venue & Banquet',
    city: 'Karachi',
    capacity: 650,
    pricePerHead: 1850,
    priceLabel: 'per guest',
    rating: '4.9',
    reviews: 164,
    sponsored: true,
    image: VENDOR_IMAGES.marquee,
    accentColor: '#6d1220',
    softBg: '#fdf0f3',
    reviewSnippet:
      'Chandelier drapery, valet arrival, and 600-guest dinner service ran right on schedule for our Walima.',
    reviewer: 'Ayesha & Ahmed · Walima',
  },
  {
    id: 'glow-bridal-studio',
    name: 'Glow Bridal & Henna Studio',
    category: 'Bridal Makeup & Styling',
    city: 'Karachi',
    capacity: 15,
    pricePerHead: 45000,
    priceLabel: 'full bridal package',
    rating: '4.9',
    reviews: 132,
    image: VENDOR_IMAGES.makeup,
    accentColor: '#9a3412',
    softBg: '#fff7ed',
    reviewSnippet:
      'Soft dewy Nikah look held for 14 hours without heavy caking, and the dupatta setting was flawless.',
    reviewer: 'Mahnoor Tariq · Nikah Bride',
  },
  {
    id: 'lens-light',
    name: 'Lens & Light Cinema',
    category: 'Photography & Film',
    city: 'Lahore',
    capacity: 500,
    pricePerHead: 65000,
    priceLabel: 'per event day',
    rating: '4.8',
    reviews: 214,
    sponsored: true,
    image: VENDOR_IMAGES.photography,
    accentColor: '#5b3a8e',
    softBg: '#f5f3ff',
    reviewSnippet:
      'Delivered our Mehndi highlight reel within 48 hours and captured candid family moments effortlessly.',
    reviewer: 'Zainab & Hamza · Mehndi',
  },
  {
    id: 'dastarkhwan-catering',
    name: 'Dastarkhwan Floral & Feast',
    category: 'Catering & Decor',
    city: 'Islamabad',
    capacity: 800,
    pricePerHead: 2400,
    priceLabel: 'per guest',
    rating: '4.9',
    reviews: 148,
    image: VENDOR_IMAGES.catering,
    accentColor: '#0e7a5f',
    softBg: '#ecfdf5',
    reviewSnippet:
      'Copper live stations and fresh marigold table runners became the centerpiece of our outdoor Sangeet.',
    reviewer: 'Priya & Aarav · Vivah Dinner',
  },
];

export interface VendorReview {
  id: string;
  author: string;
  eventTitle: string;
  vendorName: string;
  city: string;
  rating: string;
  quote: string;
  cardBg: string;
  accentHex: string;
  isDark: boolean;
}

export const VENDOR_REVIEWS: VendorReview[] = [
  {
    id: 'rev-1',
    author: 'Ayesha & Ahmed Siddiqui',
    eventTitle: 'Nikah & Walima · 420 Guests',
    vendorName: 'Crystal Marquee',
    city: 'Karachi',
    rating: '5.0',
    quote:
      'We compared three venues inside GetTogether, locked our date with transparent per-head rates, and saved 4 weeks of back-and-forth calls.',
    cardBg: 'bg-gradient-to-br from-[#6d1220] to-[#4a0c16]',
    accentHex: '#dcba6d',
    isDark: true,
  },
  {
    id: 'rev-2',
    author: 'Zainab & Hamza Malik',
    eventTitle: 'Mehndi & Dholki · 280 Guests',
    vendorName: 'Lens & Light Cinema',
    city: 'Lahore',
    rating: '4.9',
    quote:
      'Seeing real gallery albums and verified client reviews before booking gave our parents complete peace of mind for all three nights.',
    cardBg: 'bg-gradient-to-br from-[#0e7a5f] to-[#084c3b]',
    accentHex: '#fde68a',
    isDark: true,
  },
  {
    id: 'rev-3',
    author: 'Priya & Aarav Sharma',
    eventTitle: 'Haldi & Vivah · 350 Guests',
    vendorName: 'Dastarkhwan Floral & Feast',
    city: 'Islamabad',
    rating: '5.0',
    quote:
      'From marigold stage florals to 100% vegetarian copper buffet stations, every dietary note in our GetTogether brief was honored.',
    cardBg: 'bg-gradient-to-br from-[#b45309] to-[#78350f]',
    accentHex: '#fef3c7',
    isDark: true,
  },
  {
    id: 'rev-4',
    author: 'Hannah & Daniel George',
    eventTitle: 'Church Reception · 190 Guests',
    vendorName: 'Glow Bridal & Henna Studio',
    city: 'Karachi',
    rating: '4.9',
    quote:
      'Booking trial + wedding-day styling in one tap with itemized pricing meant zero surprise add-ons on the wedding morning.',
    cardBg: 'bg-gradient-to-br from-[#5b3a8e] to-[#3b2163]',
    accentHex: '#f8efdb',
    isDark: true,
  },
];

export interface BookingOrder {
  id: string;
  title: string;
  client: string;
  date: string;
  amount: string;
  status: 'pending' | 'accepted' | 'declined';
}

export const INITIAL_BOOKING_ORDERS: BookingOrder[] = [
  {
    id: 'ord-1',
    title: 'Bridal Makeup · The Nikah & Walima',
    client: 'Ayesha & Ahmed · Clifton, Karachi',
    date: '20 Dec 2026',
    amount: 'PKR 45,000',
    status: 'pending',
  },
  {
    id: 'ord-2',
    title: 'Mehndi & Sangeet Trial + Group Styling',
    client: 'Zainab Family · DHA Phase 5, Lahore',
    date: '18 Dec 2026',
    amount: 'PKR 28,500',
    status: 'pending',
  },
  {
    id: 'ord-3',
    title: 'Walima Reception Coverage (2 Photographers)',
    client: 'Bilal & Mahnoor · F-7, Islamabad',
    date: '21 Dec 2026',
    amount: 'PKR 65,000',
    status: 'accepted',
  },
];

export interface ProviderPlan {
  id: string;
  name: string;
  monthlyPrice: string;
  yearlyPrice: string;
  tagline: string;
  highlighted?: boolean;
  features: string[];
  cta: string;
}

export const PROVIDER_PLANS: ProviderPlan[] = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 'PKR 0',
    yearlyPrice: 'PKR 0',
    tagline: 'Start listing with zero commitment',
    features: [
      'Up to 2 active service listings',
      'Verified business profile page',
      'Direct chat with event hosts',
      'Receive and manage booking requests',
    ],
    cta: 'Start Free',
  },
  {
    id: 'basic',
    name: 'Basic',
    monthlyPrice: 'PKR 2,900',
    yearlyPrice: 'PKR 2,300',
    tagline: 'Built for growing studios & caterers',
    features: [
      'Up to 6 services with tiered packages',
      'High-resolution photo galleries',
      'Accepted payment badges on profile',
      'Basic booking & inquiry insights',
    ],
    cta: 'Choose Basic',
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 'PKR 6,500',
    yearlyPrice: 'PKR 5,200',
    tagline: 'Priority search visibility & ads',
    highlighted: true,
    features: [
      'Everything in Basic plus unlimited photos',
      'Seasonal discount offers & flash deals',
      'Priority placement in map & search',
      'Self-serve ad campaigns from PKR 300/day',
    ],
    cta: 'Choose Pro',
  },
  {
    id: 'premium',
    name: 'Premium',
    monthlyPrice: 'PKR 12,000',
    yearlyPrice: 'PKR 9,600',
    tagline: 'Full multi-venue agency toolkit',
    features: [
      'Unlimited venues, halls & service lines',
      'Multi-manager team login & roles',
      'Custom package quotes & analytics reports',
      'Dedicated featured banner placements',
    ],
    cta: 'Choose Premium',
  },
];

export const PLANNER_JOURNEY = [
  {
    step: '01. Create your event',
    detail:
      'Pick your tradition and event type. Combined weddings load Mehndi, Nikah, Baraat, and Walima together — toggle any function on or off.',
  },
  {
    step: '02. Design the card',
    detail:
      'Choose from curated signature card designs in every category or craft your own in Card Studio. Edit names, dates, verses, colors, and couple photos live.',
  },
  {
    step: '03. Set venue & timing',
    detail:
      'Attach exact map pins, parking guidance, dress codes, and ceremony schedules so out-of-town guests arrive on time.',
  },
  {
    step: '04. Invite your guests',
    detail:
      'Share a QR code, WhatsApp webview link, or short code like GT-YZDUF6. Guests watch the full-screen story in any browser.',
  },
  {
    step: '05. Track RSVPs, chat & gifts',
    detail:
      'Monitor family headcounts, per-event group chat, Salami and gift records with proof, and shared task checklists.',
  },
  {
    step: '06. Celebrate & archive',
    detail:
      'Keep every ceremony photo album, budget receipt, and guest blessing saved cleanly in your celebration history.',
  },
];

export const PROVIDER_JOURNEY = [
  {
    step: '01. Sign up as a provider',
    detail:
      'Sign in on desktop or mobile with Google or a 6-digit phone OTP — zero passwords to juggle during busy wedding weekends.',
  },
  {
    step: '02. Publish your services',
    detail:
      'List halls, catering, photography, makeup, or decor under one account — each with transparent per-head or package pricing.',
  },
  {
    step: '03. Showcase real work',
    detail:
      'Upload event galleries, verified location pins, capacity ranges, and accepted payment methods so hosts shortlist you fast.',
  },
  {
    step: '04. Accept bookings in one tap',
    detail:
      'Receive structured celebration requests with dates, guest counts, and function type — Accept or Decline without endless back-and-forth.',
  },
  {
    step: '05. Launch local ad campaigns',
    detail:
      'Target hosts by city and radius starting at PKR 300/day, monitor daily reach estimates, and pause or adjust anytime.',
  },
  {
    step: '06. Build verified reviews',
    detail:
      'Turn completed events into verified ratings and repeat family referrals across upcoming wedding seasons.',
  },
];

export const FAQS = [
  {
    q: 'Does GetTogether really keep Muslim, Hindu, and Christian traditions separate?',
    a: 'Yes. Each tradition loads its own ceremonies, culturally accurate wording, blessings, photo labels, and invitation card themes — a Muslim Nikah never borrows birthday copy, and a Hindu Haldi or Christian Church Wedding stays faithful to its own customs.',
  },
  {
    q: 'Do guests need to install the app to view my invitation and RSVP?',
    a: 'No. Every invitation generates a dedicated web link and QR code. Guests open the full-screen animated story in any mobile or desktop browser and RSVP immediately without creating an account. App users can also enter your short event code like GT-YZDUF6.',
  },
  {
    q: 'How do regional themes and currencies work?',
    a: 'Your selected country automatically sets the experience: Pakistan, India, Bangladesh, and UAE feature the warm Maroon & Gold theme with local payment rails (JazzCash, EasyPaisa, UPI, bKash), while USA, UK, Canada, and Australia present the Classic Royal Blue theme and local currencies.',
  },
  {
    q: 'How can venues and service providers manage bookings on desktop and mobile?',
    a: 'Service providers sign in with Google or a 6-digit phone OTP on both the web dashboard and mobile app. All listings, package rates, chat threads, and ad campaigns stay synchronized in real time.',
  },
];
