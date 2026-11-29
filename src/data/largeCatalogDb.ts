import { BANNER_IMAGES } from './celebrationData.ts';
import { CARD_DESIGNS, EINVITE_CANVASES } from './cardCatalog.ts';
import type { CardDesign, CardTraditionCategory } from './cardCatalog.ts';
import type { PinterestDesignStyle } from '../types/cardStudio.ts';

interface DeepEventTemplate {
  tradition: CardTraditionCategory;
  tagKey: string;
  themes: string[];
  eventTitle: string;
  blessingLine: string;
  wording: string;
  couples: string[];
  venues: string[];
  dates: string[];
  dressCodes: string[];
  canvases: (keyof typeof EINVITE_CANVASES)[];
  portrait?: string;
  styles: PinterestDesignStyle[];
}

const DEEP_EVENT_TEMPLATES: DeepEventTemplate[] = [
  // MUSLIM — ALL EVENTS (Eid, Ramadan, Hajj/Umrah, Aqiqah, Ameen, Mangni, Nikah, Mehndi, Walima, Qawwali)
  {
    tradition: 'Muslim',
    tagKey: 'eid',
    themes: [
      'Crescent Gold Foil Eid ul-Fitr',
      'Chand Raat & Eidi Courtyard',
      'Mughal Arch Eid ul-Adha Dawat',
      'Emerald Moonlit Eid Milan',
      'Ivory & Brass Eid Brunch',
    ],
    eventTitle: 'Eid Mubarak & Family Dawat',
    blessingLine: 'Eid Mubarak · Taqabbal Allahu Minna',
    wording: 'Under crescent moon lanterns and rosewater hospitality, our family warmly welcomes yours for festive Eid lunch, sheer khurma, and warm prayers hosted by',
    couples: ['The Qureshi Family', 'Tariq & Amna Siddiqui', 'The Farooqi Household', 'Hassan & Sadia Raza', 'The Mahmood Elders'],
    venues: ['Crescent Lawn', 'Pearl Haveli Terrace', 'Gulberg Garden Court', 'Creekside Majlis', 'Mayfair Atrium'],
    dates: ['Eid Day 1 · 1:30 PM', 'Chand Raat · 8:30 PM', 'Eid Day 2 · 7:30 PM', 'Shawwal Gathering · 6:00 PM'],
    dressCodes: ['Emerald & Gold Foil', 'Ivory Chikankari', 'Maroon Silk & Amber'],
    canvases: ['emeraldMehndi', 'maroonNikah', 'blushWalima', 'midnightQawwali'],
    styles: ['arch-foil', 'monogram-crest', 'moody-luxe'],
  },
  {
    tradition: 'Muslim',
    tagKey: 'iftar',
    themes: [
      'Starlit Ramadan Iftar Majlis',
      'Date Palm & Brass Lantern Iftar',
      'Midnight Suhoor Courtyard Soiree',
      'Sage Olive Sacred Iftar Dawat',
    ],
    eventTitle: 'Ramadan Kareem · Iftar & Maghrib',
    blessingLine: 'Bismillah · Ramadan Mubarak',
    wording: 'Break fast with sweet Medjool dates, saffron kahwa, and quiet evening duas in gentle lantern glow hosted by',
    couples: ['Al-Mansoor Family', 'Zaid & Lubna Ansari', 'The Malik Home', 'Usman & Samina Javed'],
    venues: ['Fountain Courtyard', 'Margalla Stone Villa', 'Al-Noor Rooftop', 'Cedar Garden Hall'],
    dates: ['21st Ramadan · 6:15 PM', 'Friday Evening · 6:20 PM', '27th Night Iftar · 6:10 PM'],
    dressCodes: ['Modest Cream & Sage', 'Emerald Linen & Gold'],
    canvases: ['midnightQawwali', 'sageMilestone', 'emeraldMehndi'],
    styles: ['monogram-crest', 'arch-foil', 'moody-luxe'],
  },
  {
    tradition: 'Muslim',
    tagKey: 'hajj',
    themes: [
      'Kaaba Rosewater Hajj Mubarak',
      'Zamzam & Olive Leaf Umrah Feast',
      'White Parchment Pilgrims Welcome',
    ],
    eventTitle: 'Hajj & Umrah Mubarak Gathering',
    blessingLine: 'Labbaik Allahumma Labbaik · Mabrook',
    wording: 'Join our thankful prayers and celebratory family dinner as we warmly welcome home our beloved pilgrims with dates and Zamzam —',
    couples: ['Haji Abdur Rahman & Family', 'Haji Ilyas & Parveen', 'Omar & Fatima · Umrah Welcome', 'The Mirza Family'],
    venues: ['Clifton Darbar Lawn', 'Model Town Banquet', 'Al-Haramain Hall', 'Crescent Conservatory'],
    dates: ['Sunday Afternoon · 2:00 PM', 'Saturday Dinner · 7:30 PM'],
    dressCodes: ['Pure Ivory & Antique Gold', 'Soft Emerald & Pearl'],
    canvases: ['ivoryChapel', 'emeraldMehndi', 'sageMilestone'],
    styles: ['monogram-crest', 'arch-foil'],
  },
  {
    tradition: 'Muslim',
    tagKey: 'bismillah',
    themes: [
      'Little Star Bismillah & Ameen',
      'Storybook Quran Ameen Crest',
      'Golden Crowned Kids Ameen Party',
    ],
    eventTitle: 'Rasm-e-Bismillah & Kids Ameen',
    blessingLine: 'Rabbi Zidni Ilma · Little Blessing',
    wording: 'Surrounded by sweet mithai, colorful balloons, and elder duas, celebrate our child’s joyful first Bismillah & Ameen milestone —',
    couples: ['Little Rayan · Ameen Day', 'Baby Aiza · Rasm-e-Bismillah', 'Hania & Zayd · Ameen Feast'],
    venues: ['Garden Conservatory', 'Orchard Terrace', 'Family courtyard Pavilion'],
    dates: ['Sunday Brunch · 12:30 PM', 'Saturday Tea · 4:30 PM'],
    dressCodes: ['Pastel Mint, Pink & Gold', 'Traditional Cream & Gold'],
    canvases: ['kidsStorybook', 'kidsSafari', 'blushWalima'],
    styles: ['kids-storybook', 'monogram-crest'],
  },
  {
    tradition: 'Muslim',
    tagKey: 'mangni',
    themes: [
      'Pinterest Arch Mangni Ring Crest',
      'Rosewater Baat Pakki Scroll',
      'Mughal Illustrated Engagement Card',
    ],
    eventTitle: 'Mangni & Ring Exchange Dawat',
    blessingLine: 'Two Families United With Bismillah',
    wording: 'With sweet mithai platters and heartfelt prayers, come celebrate the official ring exchange and engagement dinner of',
    couples: ['Laiba & Shahzaib', 'Hira & Daniyal', 'Alizeh & Sikandar', 'Mahnoor & Hamza'],
    venues: ['Shalimar Rose Courtyard', 'Clifton Grand Hall', 'Serena Terrace', 'Royal Botanica'],
    dates: ['Saturday Evening · 7:00 PM', 'Friday Dinner · 7:30 PM'],
    dressCodes: ['Blush Silk & Charcoal Sherwani', 'Champagne & Maroon'],
    canvases: ['blushWalima', 'coupleIllustMuslim', 'maroonNikah'],
    portrait: EINVITE_CANVASES.coupleIllustMuslim,
    styles: ['arch-foil', 'monogram-crest', 'passport-itinerary'],
  },

  // KIDS CELEBRATIONS — ULTRA ATTRACTIVE STORYBOOK & WOODLAND STYLES
  {
    tradition: 'Birthday & More',
    tagKey: 'kids',
    themes: [
      'Storybook Hot-Air Balloon Kids Birthday',
      'Woodland Crowned Animals 1st Birthday',
      'Fairytale Golden Castle Kids Party',
      'Pastel Cloud & Confetti Kids Bash',
      'Starlight Toyland Kids Milestone',
    ],
    eventTitle: 'Kids Birthday Wonderland',
    blessingLine: 'Balloons, Magic & Confetti Smiles',
    wording: 'Come fly through pastel clouds for face painting, puppet shows, treasure hunts, and double-layer rainbow cake celebrating',
    couples: [
      'Princess Inaya · Turning 5',
      'Baby Zayn · Turning 1',
      'Little Aarav · Turning 3',
      'Baby Noor · 1st Birthday',
      'Captain Hamza · Turning 6',
      'Sweet Maya · Turning 4',
    ],
    venues: ['Storybook Play Garden', 'Conservatory Carousel Lawn', 'Margalla Fairytale Terrace', 'Bloom Kids Atrium'],
    dates: ['Saturday · 4:00 PM', 'Sunday Brunch · 12:00 PM', 'Sunday Tea · 3:30 PM'],
    dressCodes: ['Playful Pastels & Party Hats', 'Tiny Gold Crowns & Florals'],
    canvases: ['kidsStorybook', 'kidsSafari'],
    styles: ['kids-storybook'],
  },

  // PINTEREST ILLUSTRATED COUPLE & ARCH STYLES ACROSS ALL WEDDING TRADITIONS
  {
    tradition: 'Muslim',
    tagKey: 'illustration',
    themes: [
      'Mughal Couple Arch Illustration',
      'Gouache Bride & Groom Nikah Foil',
      'Pinterest Scalloped Arch Couple Portrait',
    ],
    eventTitle: 'Nikah & Walima Celebration',
    blessingLine: 'Bismillah ir-Rahman ir-Rahim',
    wording: 'Beneath carved palace arches, jasmine chandeliers, and rosewater garlands, join our cherished couple for sacred Nikah vows —',
    couples: ['Saira & Zain', 'Fatima & Zohaib', 'Zainab & Bilal', 'Mariam & Haris'],
    venues: ['Royal Haveli Courtyard', 'Emerald Bagh Palace', 'Marriott Crystal Dome'],
    dates: ['Saturday · 7:30 PM', 'Sunday · 7:00 PM'],
    dressCodes: ['Velvet Maroon & Antique Gold', 'Ivory Achkan & Crimson Bridal'],
    canvases: ['pinterestEmeraldMughal', 'maroonNikah', 'emeraldMehndi', 'coupleIllustMuslim'],
    portrait: EINVITE_CANVASES.coupleIllustMuslim,
    styles: ['arch-foil', 'monogram-crest'],
  },
  {
    tradition: 'Hindu',
    tagKey: 'illustration',
    themes: [
      'Marigold Mandap Couple Illustration',
      'Jaipur Palace Gouache Bride & Groom',
      'Pinterest Lotus Arch Vivah Foil',
    ],
    eventTitle: 'Shubh Vivah & Pheras',
    blessingLine: 'Om Ganeshaya Namah · Shubh Vivah',
    wording: 'With sacred mantras, marigold petals, and joyful shehnai melodies echoing across sandstone pillars, witness the marriage of',
    couples: ['Ananya & Rohan', 'Diya & Vikram', 'Meera & Siddharth', 'Kavya & Kabir'],
    venues: ['Mehrauli Palace Courtyard', 'Udaipur Lake Pavilion', 'Jaipur Sandstone Fort'],
    dates: ['Sunday Morning · 10:30 AM', 'Saturday Muhurat · 11:15 AM'],
    dressCodes: ['Saffron Banarasi & Ivory Sherwani', 'Crimson Lehnga & Gold'],
    canvases: ['saffronVivah', 'crimsonSangeet', 'coupleIllustHinduSikh'],
    portrait: EINVITE_CANVASES.coupleIllustHinduSikh,
    styles: ['arch-foil', 'passport-itinerary'],
  },
  {
    tradition: 'Sikh',
    tagKey: 'illustration',
    themes: [
      'Anand Karaj Bride & Groom Illustration',
      'Gurdwara Arch Monogram Gold Foil',
      'Royal Phulkari Couple Storyboard',
    ],
    eventTitle: 'Anand Karaj & Milni',
    blessingLine: 'Ik Onkar · Satnam Sri Waheguru',
    wording: 'Guided by Gurbani Kirtan and four sacred Laavan vows, come bless our joyful couple alongside warm Milni tea and Langar —',
    couples: ['Simran & Harpreet', 'Jaspreet & Gurdeep', 'Amrit & Manpreet', 'Meher & Angad'],
    venues: ['Darbar Courtyard Estate', 'Amritsar Heritage Lawn', 'Surrey Park Avenue Hall'],
    dates: ['Saturday · 9:30 AM', 'Sunday · 10:00 AM'],
    dressCodes: ['Crimson Phulkari & Cream Suit', 'Amber Turban & Marigold'],
    canvases: ['crimsonSangeet', 'saffronVivah', 'coupleIllustHinduSikh'],
    portrait: EINVITE_CANVASES.coupleIllustHinduSikh,
    styles: ['arch-foil', 'monogram-crest'],
  },
  {
    tradition: 'Christian',
    tagKey: 'illustration',
    themes: [
      'Botanical Chapel Bride & Groom Watercolor',
      'Pinterest Ivory Wax-Seal Monogram Arch',
      'Champagne Abbey Couple Portrait',
    ],
    eventTitle: 'Holy Matrimony & Banquet',
    blessingLine: 'Faith, Hope & Enduring Love',
    wording: 'Framed by ivy chapel windows and warm taper candles, share in our hymns, covenant vows, and candlelit reception celebrating',
    couples: ['Clara & Noah', 'Grace & Ethan', 'Sophia & Julian', 'Elena & Oliver'],
    venues: ['Mayfair Botanical Chapel', 'St. Patrick Conservatory', 'Bayside Abbey Gardens'],
    dates: ['Saturday · 3:30 PM', 'Sunday · 4:00 PM'],
    dressCodes: ['Ivory Satin & Black Tie', 'Garden Pastels & Navy Suit'],
    canvases: ['pinterestVellumArch', 'pinterestDeckledCrest', 'ivoryChapel', 'blushWalima', 'coupleIllustChristian'],
    portrait: EINVITE_CANVASES.coupleIllustChristian,
    styles: ['monogram-crest', 'arch-foil', 'passport-itinerary'],
  },
  {
    tradition: 'Hindu',
    tagKey: 'diwali',
    themes: [
      'Golden Diya & Rangoli Diwali Soiree',
      'Sandstone Courtyard Puja & Card Party',
      'Saffron Lotus Griha Pravesh',
    ],
    eventTitle: 'Diwali, Ganesh Puja & Card Gala',
    blessingLine: 'Shubh Deepavali · Light & Prosperity',
    wording: 'Brass diyas gleaming across the courtyard, warm saffron mithai, and auspicious puja prayers welcoming prosperity with',
    couples: ['The Kapoor Household', 'Aditi & Sahil Sharma', 'Nandini & Harish Verma'],
    venues: ['Amber Garden Lawn', 'Colaba Heritage Hall', 'Orchard Villa Courtyard'],
    dates: ['Friday Evening · 7:00 PM', 'Sunday Morning · 10:30 AM'],
    dressCodes: ['Festive Silk & Antique Gold', 'Emerald & Saffron Kurta'],
    canvases: ['saffronVivah', 'crimsonSangeet', 'maroonNikah'],
    styles: ['arch-foil', 'moody-luxe'],
  },
  {
    tradition: 'Birthday & More',
    tagKey: 'parsi',
    themes: [
      'Parsi Lagan Chalk-Torus & Arch Foil',
      'Navjote Ivory & Rosewater Initiation',
      'Jewish Chuppah Botanical Wax Crest',
      'Buddhist Lotus Monastery Blessing',
      'Jain Ahimsa Vivah Sandalwood Card',
    ],
    eventTitle: 'Heritage Ceremony & Feast',
    blessingLine: 'Good Thoughts · Mazel Tov · Metta',
    wording: 'Honouring timeless ancestral blessings, choral warmth, and joyful multigenerational feasting together with',
    couples: ['Dilnaz & Cyrus Bharucha', 'Miriam & Avi Stern', 'Pema & Tashi Lama', 'Riya & Mahavir Jain'],
    venues: ['Fire Temple Garden Terrace', 'Glass Conservatory Hall', 'Peace Pagoda Lawn'],
    dates: ['Sunday Evening · 6:00 PM', 'Saturday · 5:30 PM'],
    dressCodes: ['Traditional White Silk & Gold', 'Cocktail Heritage Formal'],
    canvases: ['ivoryChapel', 'blushWalima', 'sageMilestone'],
    portrait: EINVITE_CANVASES.coupleIllustGala,
    styles: ['monogram-crest', 'arch-foil', 'passport-itinerary'],
  },
  // CORPORATE — KEYNOTES, SUMMITS, PRODUCT LAUNCHES & ANNUAL GALAS
  {
    tradition: 'Corporate',
    tagKey: 'gala',
    themes: [
      'Executive Ballroom Annual Awards Gala',
      'Keynote Product Launch Summit',
      'Investor & Partner Leadership Forum',
      'Tech Company Team Offsite Retreat',
    ],
    eventTitle: 'Corporate Summit & Annual Gala',
    blessingLine: 'Leadership · Innovation · Partnership',
    wording: 'You are cordially invited to attend keynote briefings, awards honours, and executive networking dinner hosted by',
    couples: [
      'AppsNation Global Summit',
      'Crescent Ventures Forum',
      'Atlas Tech Keynote',
      'Meridian Leadership Gala',
    ],
    venues: [
      'Serena Crystal Convention Hall',
      'Clifton Grand Ballroom',
      'Al-Noor Sky Ballroom',
      'Mayfair Conservatory',
    ],
    dates: [
      'Friday · 18 December · 7:00 PM',
      'Wednesday · 16 December · 5:30 PM',
      'Thursday · 10 December · 6:00 PM',
    ],
    dressCodes: ['Black Tie Corporate', 'Business Formal'],
    canvases: ['pinterestMidnightCelestial', 'corporateGala', 'midnightQawwali', 'ivoryChapel'],
    styles: ['moody-luxe', 'passport-itinerary', 'monogram-crest'],
  },
];

const CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Dubai',
  'Abu Dhabi',
  'London',
  'New Delhi',
  'Mumbai',
  'Jaipur',
  'Amritsar',
  'Toronto',
  'New York',
  'Manchester',
  'Birmingham',
  'Sydney',
  'Singapore',
];

const EDITION_VARIANTS: {
  label: string;
  styleForce?: PinterestDesignStyle;
  tint?: string;
}[] = [
  { label: 'Frosted Vellum Arch', styleForce: 'arch-foil' },
  { label: 'Mughal Jali Gold Foil', styleForce: 'arch-foil', tint: 'bg-[#c19a4b]/10' },
  { label: 'Deckled Silk & Wax Crest', styleForce: 'monogram-crest' },
  { label: 'Midnight Velvet Gold', styleForce: 'moody-luxe', tint: 'bg-[#4a0c16]/15' },
  { label: 'Arch Gold Foil', styleForce: 'arch-foil', tint: 'bg-[#c19a4b]/10' },
  { label: 'Wax Seal Crest', styleForce: 'monogram-crest' },
  { label: 'Weekend Passport', styleForce: 'passport-itinerary' },
  { label: 'Rosewater Satin', tint: 'bg-[#6d1220]/10' },
  { label: 'Emerald Botanical', tint: 'bg-[#0e7a5f]/10' },
  { label: 'Candlelit Signature', tint: 'bg-black/15' },
];

const STYLE_MAP: Record<
  keyof typeof EINVITE_CANVASES,
  { isDark: boolean; textColor: string; accentColor: string; photoUrl: string }
> = {
  maroonNikah: { isDark: true, textColor: '#fdf8f5', accentColor: '#dcba6d', photoUrl: BANNER_IMAGES.muslim },
  emeraldMehndi: { isDark: true, textColor: '#fdf8f5', accentColor: '#fde68a', photoUrl: BANNER_IMAGES.hero },
  saffronVivah: { isDark: false, textColor: '#451a03', accentColor: '#9a3412', photoUrl: BANNER_IMAGES.hindu },
  ivoryChapel: { isDark: false, textColor: '#1e293b', accentColor: '#6d1220', photoUrl: BANNER_IMAGES.christian },
  blushWalima: { isDark: false, textColor: '#4a0c16', accentColor: '#8c4b59', photoUrl: BANNER_IMAGES.muslim },
  midnightQawwali: { isDark: true, textColor: '#f8fafc', accentColor: '#dcba6d', photoUrl: BANNER_IMAGES.hero },
  crimsonSangeet: { isDark: true, textColor: '#fff7ed', accentColor: '#fde68a', photoUrl: BANNER_IMAGES.hindu },
  sageMilestone: { isDark: false, textColor: '#1e3a2f', accentColor: '#0e7a5f', photoUrl: BANNER_IMAGES.vendor },
  coupleIllustMuslim: { isDark: true, textColor: '#fdf8f5', accentColor: '#fde68a', photoUrl: EINVITE_CANVASES.coupleIllustMuslim },
  coupleIllustHinduSikh: { isDark: true, textColor: '#fdf8f5', accentColor: '#fde68a', photoUrl: EINVITE_CANVASES.coupleIllustHinduSikh },
  coupleIllustChristian: { isDark: true, textColor: '#fdf8f5', accentColor: '#fde68a', photoUrl: EINVITE_CANVASES.coupleIllustChristian },
  coupleIllustGala: { isDark: true, textColor: '#fdf8f5', accentColor: '#fde68a', photoUrl: EINVITE_CANVASES.coupleIllustGala },
  kidsStorybook: { isDark: false, textColor: '#3b1530', accentColor: '#9b1c48', photoUrl: EINVITE_CANVASES.kidsStorybook },
  kidsSafari: { isDark: false, textColor: '#233b2e', accentColor: '#9a3412', photoUrl: EINVITE_CANVASES.kidsSafari },
  corporateGala: { isDark: true, textColor: '#f8fafc', accentColor: '#dcba6d', photoUrl: BANNER_IMAGES.corporate },
  pinterestVellumArch: { isDark: false, textColor: '#2c2224', accentColor: '#8d6528', photoUrl: BANNER_IMAGES.christian },
  pinterestEmeraldMughal: { isDark: false, textColor: '#163024', accentColor: '#9b7427', photoUrl: BANNER_IMAGES.muslim },
  pinterestDeckledCrest: { isDark: false, textColor: '#2a2220', accentColor: '#8d6a2b', photoUrl: BANNER_IMAGES.vendor },
  pinterestMidnightCelestial: { isDark: true, textColor: '#fdf8f5', accentColor: '#dcba6d', photoUrl: BANNER_IMAGES.hero },
};

const ALL_TRADITION_CATEGORIES: CardTraditionCategory[] = [
  'Muslim',
  'Corporate',
  'Hindu',
  'Sikh',
  'Christian',
  'Birthday & More',
];

let cachedFullCatalog: CardDesign[] | null = null;

export function getFullCatalog(): CardDesign[] {
  if (cachedFullCatalog) return cachedFullCatalog;

  const list: CardDesign[] = [...CARD_DESIGNS];

  // 1) Expand DEEP_EVENT_TEMPLATES across variations so every single sub-event
  // (Eid, Ramadan Iftar, Hajj, Kids Storybook, Kids 1st Birthday, Couple Illustrations, Parsi/Jewish) has rich depth
  DEEP_EVENT_TEMPLATES.forEach((tpl, tIdx) => {
    tpl.themes.forEach((theme, thIdx) => {
      EDITION_VARIANTS.forEach((variant, vIdx) => {
        CITIES.slice(0, 6).forEach((city, cIdx) => {
          const canvasKey = tpl.canvases[(thIdx + vIdx + cIdx) % tpl.canvases.length];
          const canvasStyle = STYLE_MAP[canvasKey];
          const couple = tpl.couples[(thIdx + vIdx + cIdx) % tpl.couples.length];
          const venueBase = tpl.venues[(thIdx + cIdx) % tpl.venues.length];
          const dateVal = tpl.dates[(vIdx + cIdx) % tpl.dates.length];
          const dressVal = tpl.dressCodes[(thIdx + vIdx) % tpl.dressCodes.length];
          const isKids = tpl.tagKey === 'kids' || tpl.tagKey === 'bismillah';

          list.push({
            id: `db-ev-${tIdx}-${thIdx}-${vIdx}-${cIdx}`,
            tradition: tpl.tradition,
            themeName: `${theme} · ${variant.label}`,
            eventTitle: tpl.eventTitle,
            blessingLine: tpl.blessingLine,
            invitationWording: tpl.wording,
            defaultCouple: couple,
            defaultDate: dateVal,
            defaultVenue: `${venueBase}, ${city}`,
            dressCode: dressVal,
            canvasImage: EINVITE_CANVASES[canvasKey],
            portraitUrl: tpl.portrait,
            tintOverlay: variant.tint,
            isDarkCanvas: canvasStyle.isDark,
            textColor: canvasStyle.textColor,
            accentColor: canvasStyle.accentColor,
            photoUrl: canvasStyle.photoUrl,
            designStyle: isKids
              ? 'kids-storybook'
              : variant.styleForce ?? tpl.styles[(vIdx + cIdx) % tpl.styles.length],
            eventTag: tpl.tagKey,
          });
        });
      });
    });
  });

  // 2) Multiply base CARD_DESIGNS across Pinterest stationery editions & include new couture backdrops
  const canvasCycle: (keyof typeof EINVITE_CANVASES)[] = [
    'pinterestEmeraldMughal',
    'pinterestVellumArch',
    'pinterestDeckledCrest',
    'pinterestMidnightCelestial',
    'maroonNikah',
    'emeraldMehndi',
    'saffronVivah',
    'ivoryChapel',
    'blushWalima',
    'midnightQawwali',
    'crimsonSangeet',
    'sageMilestone',
  ];

  const EXTRA_PASSES = 6;
  for (let pass = 0; pass < EXTRA_PASSES; pass += 1) {
    CARD_DESIGNS.forEach((base, idx) => {
      const variant = EDITION_VARIANTS[(pass + idx) % EDITION_VARIANTS.length];
      const city = CITIES[(pass * 3 + idx) % CITIES.length];
      const baseVenue = base.defaultVenue.split(',')[0].trim();
      const canvasKey =
        base.designStyle === 'kids-storybook'
          ? pass % 2 === 0
            ? 'kidsStorybook'
            : 'kidsSafari'
          : canvasCycle[(pass + idx) % canvasCycle.length];
      const st = STYLE_MAP[canvasKey];

      list.push({
        ...base,
        id: `db-cat-${pass + 1}-${idx + 1}`,
        themeName: `${base.themeName.split('·')[0].trim()} · ${variant.label}`,
        defaultVenue: `${baseVenue}, ${city}`,
        canvasImage: EINVITE_CANVASES[canvasKey],
        tintOverlay: variant.tint ?? base.tintOverlay,
        isDarkCanvas: st.isDark,
        textColor: st.textColor,
        accentColor: st.accentColor,
        photoUrl: st.photoUrl,
        designStyle:
          base.designStyle === 'kids-storybook'
            ? 'kids-storybook'
            : variant.styleForce ?? base.designStyle ?? 'arch-foil',
      });
    });
  }

  // 3) Guarantee at least 500 distinct Pinterest-inspired signature cards PER event category
  const TARGET_PER_CATEGORY = 500;
  const PINTEREST_FOIL_FINISHES = [
    'Scalloped Arch Gold Foil',
    'Pressed Botanical Vellum',
    'Deckled Edge Wax Crest',
    'Velvet Ribbon Suite',
    'Laser Jali Filigree',
    'Calligraphy Letterpress',
    'Watercolour Floral Trio',
    'Pearlescent Monogram Gate',
    'Pocket Fold Itinerary',
    'Starlight Celadon Foil',
  ];

  ALL_TRADITION_CATEGORIES.forEach((tradition) => {
    const existing = list.filter((c) => c.tradition === tradition);
    const seedPool =
      existing.length > 0
        ? existing
        : list.slice(0, 12).map((c) => ({ ...c, tradition }));
    const needed = Math.max(0, TARGET_PER_CATEGORY - existing.length);

    for (let n = 0; n < needed; n += 1) {
      const src = seedPool[n % seedPool.length];
      const canvasKey =
        src.designStyle === 'kids-storybook'
          ? n % 2 === 0
            ? 'kidsStorybook'
            : 'kidsSafari'
          : canvasCycle[(n + tradition.length) % canvasCycle.length];
      const st = STYLE_MAP[canvasKey];
      const finish = PINTEREST_FOIL_FINISHES[n % PINTEREST_FOIL_FINISHES.length];
      const city = CITIES[(n * 5 + tradition.length) % CITIES.length];
      const baseVenue = src.defaultVenue.split(',')[0].trim();
      const seriesNum = existing.length + n + 1;

      list.push({
        ...src,
        id: `pin-${tradition.toLowerCase().replace(/[^a-z0-9]/g, '')}-${seriesNum}`,
        tradition,
        themeName: `${src.themeName.split('·')[0].trim()} · ${finish} #${seriesNum}`,
        defaultVenue: `${baseVenue}, ${city}`,
        canvasImage: EINVITE_CANVASES[canvasKey],
        isDarkCanvas: st.isDark,
        textColor: st.textColor,
        accentColor: st.accentColor,
        photoUrl: st.photoUrl,
        designStyle:
          src.designStyle === 'kids-storybook'
            ? 'kids-storybook'
            : EDITION_VARIANTS[n % EDITION_VARIANTS.length].styleForce ??
              src.designStyle ??
              'arch-foil',
      });
    }
  });

  cachedFullCatalog = list;
  return list;
}

export function getCategoryCounts(): Record<string, number> {
  const all = getFullCatalog();
  const counts: Record<string, number> = { All: all.length };
  ALL_TRADITION_CATEGORIES.forEach((t) => {
    counts[t] = all.filter((c) => c.tradition === t).length;
  });
  return counts;
}

export interface CatalogQueryParams {
  category?: string;
  tag?: string;
  style?: string;
  q?: string;
  offset?: number;
  limit?: number;
  showcase?: boolean;
  extraCards?: CardDesign[];
  pinnedIds?: string[];
}

export interface CatalogQueryResponse {
  cards: CardDesign[];
  hasMore: boolean;
  totalMatched?: number;
  source: 'catalog-db';
}

const SHOWCASE_FEATURED_IDS = [
  'v18-burgundy-romance',
  'v18-navy-gold-royale',
  'v18-burgundy-envelope-reveal',
  'v18-ivory-white-rose',
  'v18-blush-gold-floral',
  'v18-rose-garland-frame',
  'v18-floral-suite',
  'v18-burgundy-nikkah',
  'v18-sage-green-nikah',
  'v18-mughal-walima-sage',
  'muslim-eid-signature',
  'kids-storybook-signature',
];

export function queryCardDatabase({
  category = 'All',
  tag = '',
  style = 'all',
  q = '',
  offset = 0,
  limit = 12,
  showcase = false,
  extraCards = [],
  pinnedIds,
}: CatalogQueryParams): CatalogQueryResponse {
  const rawCatalog = [...extraCards, ...getFullCatalog()];
  const pinSet = new Set(pinnedIds ?? SHOWCASE_FEATURED_IDS.slice(0, 10));
  const catalog: CardDesign[] = rawCatalog.map((card) => ({
    ...card,
    pinned: pinSet.has(card.id),
  }));

  // When on initial overview showcase before explicit drill-down & offset 0:
  // Show pinned featured v18 & milestone showcase cards first!
  if (
    showcase &&
    category === 'All' &&
    !tag &&
    (!style || style === 'all') &&
    !q.trim() &&
    offset === 0
  ) {
    const pinnedFirst = catalog.filter((c) => pinSet.has(c.id));
    const fallbackFill: CardDesign[] = [];
    for (const id of SHOWCASE_FEATURED_IDS) {
      if (!pinSet.has(id)) {
        const match = catalog.find((c) => c.id === id);
        if (match) fallbackFill.push(match);
      }
    }
    const seen = new Set<string>();
    const merged: CardDesign[] = [];
    [...extraCards, ...pinnedFirst, ...fallbackFill].forEach((c) => {
      if (!seen.has(c.id)) {
        seen.add(c.id);
        merged.push(c);
      }
    });
    const sliced = merged.slice(0, limit);
    return {
      cards: sliced,
      hasMore: catalog.length > sliced.length,
      source: 'catalog-db',
    };
  }

  const normalizedCategory = category.trim();
  const normalizedTag = tag.trim().toLowerCase();
  const normalizedStyle = style.trim().toLowerCase();
  const normalizedQ = q.trim().toLowerCase();

  const filtered = catalog.filter((card) => {
    if (normalizedCategory && normalizedCategory !== 'All') {
      if (card.tradition !== normalizedCategory) return false;
    }

    if (normalizedTag) {
      const hay = `${card.eventTag || ''} ${card.themeName} ${card.eventTitle} ${card.blessingLine} ${card.invitationWording}`.toLowerCase();
      if (normalizedTag === 'illustration') {
        if (!card.portraitUrl && !hay.includes('illustration')) return false;
      } else if (normalizedTag === 'kids') {
        const isKids =
          card.designStyle === 'kids-storybook' ||
          hay.includes('kids') ||
          hay.includes('1st birthday') ||
          hay.includes('turning 1') ||
          hay.includes('bismillah') ||
          hay.includes('baby');
        if (!isKids) return false;
      } else if (!hay.includes(normalizedTag)) {
        return false;
      }
    }

    if (normalizedStyle && normalizedStyle !== 'all') {
      if (normalizedStyle === 'illustration') {
        if (!card.portraitUrl && !card.themeName.toLowerCase().includes('illustration')) return false;
      } else if (card.designStyle !== normalizedStyle) {
        return false;
      }
    }

    if (normalizedQ) {
      const searchHay = `${card.themeName} ${card.eventTitle} ${card.defaultCouple} ${card.defaultVenue} ${card.tradition} ${card.blessingLine}`.toLowerCase();
      if (!searchHay.includes(normalizedQ)) return false;
    }

    return true;
  });

  const safeOffset = Math.max(0, Number(offset) || 0);
  const safeLimit = Math.max(1, Math.min(48, Number(limit) || 12));
  const slice = filtered.slice(safeOffset, safeOffset + safeLimit);

  return {
    cards: slice,
    totalMatched: filtered.length,
    hasMore: safeOffset + slice.length < filtered.length,
    source: 'catalog-db',
  };
}
