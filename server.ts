import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { V18_PINNED_TEMPLATES } from './src/data/cardCatalog.ts';
import type { CardDesign } from './src/data/cardCatalog.ts';
import { getFullCatalog, queryCardDatabase } from './src/data/largeCatalogDb.ts';
import type {
  AdminCampaignRecord,
  AdminIntegrationRecord,
  AdminOverviewPayload,
  AppEventRecord,
  AppGuestRecord,
  AppReferralRecord,
  AppStatePayload,
  AppVendorBooking,
  AppVendorModeration,
  BudgetItemRecord,
  GuestbookEntry,
  MoodboardPin,
  SmartGuestGroupTag,
  TodoItemRecord,
  VendorChatMessage,
  VendorServicePackage,
} from './src/types/appWorkspace.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const userCustomCards: CardDesign[] = [];

const DEFAULT_PINNED_IDS = V18_PINNED_TEMPLATES.map((t) => t.id);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifySmartGroupTag(input: {
  familySide?: string;
  name?: string;
  ceremony?: string;
  dietary?: string;
  groupTag?: string;
}): SmartGuestGroupTag {
  if (
    input.groupTag === 'Bride Family' ||
    input.groupTag === 'Groom Family' ||
    input.groupTag === 'Friend Circle' ||
    input.groupTag === 'Cultural Affinity' ||
    input.groupTag === 'Corporate VIP'
  ) {
    return input.groupTag;
  }
  const text = `${input.familySide || ''} ${input.name || ''} ${input.ceremony || ''} ${input.dietary || ''}`.toLowerCase();
  if (text.includes('vip') || text.includes('corporate') || text.includes('sponsor') || text.includes('partner')) {
    return 'Corporate VIP';
  }
  if (text.includes('bride')) return 'Bride Family';
  if (text.includes('groom')) return 'Groom Family';
  if (text.includes('vegetarian') || text.includes('jain') || text.includes('halal') || text.includes('elder') || text.includes('qazi')) {
    return 'Cultural Affinity';
  }
  return 'Friend Circle';
}

function createInitialState(): {
  pinnedIds: string[];
  events: AppEventRecord[];
  guests: AppGuestRecord[];
  budgets: BudgetItemRecord[];
  todos: TodoItemRecord[];
  chats: VendorChatMessage[];
  bookings: AppVendorBooking[];
  referrals: AppReferralRecord[];
  vendors: AppVendorModeration[];
  campaigns: AdminCampaignRecord[];
  integrations: AdminIntegrationRecord[];
  guestbook: GuestbookEntry[];
  moodboard: MoodboardPin[];
} {
  return {
    pinnedIds: [...DEFAULT_PINNED_IDS],
    events: [
      {
        id: 'ev-nikah-01',
        eventCode: 'GT-849210',
        title: 'Saira & Zain · Combined Shaadi Suite',
        tradition: 'Muslim',
        eventTypeLabel: 'Full Combined Shaadi (Mehndi · Nikah · Walima)',
        eventMode: 'combine',
        status: 'draft',
        isActive: false,
        isSample: true,
        language: 'en',
        couple: 'Saira & Zain',
        date: 'Saturday · 20 December · 7:30 PM',
        venue: 'Royal Haveli Courtyard',
        venueMode: 'registered',
        city: 'Lahore',
        cardTemplateId: 'v18-burgundy-romance',
        dressCode: 'Maroon Velvet & Antique Gold',
        wording:
          'Surrounded by deep velvet roses and warm candlelight, our families invite you to share in our sacred vows.',
        fontFamily: 'calligraphic',
        colorTheme: 'maroon-gold',
        animationStyle: 'wax-flip',
        bgImageUrl: '/src/assets/images/pinterest_maroon_foil_crest_1795962956020.jpg',
        songId: 'song-qawwali-1',
        songTitle: 'Tajdar-e-Haram · Sufi Strings',
        welcomeMembers: [
          { id: 'wm-1', name: 'Haji Tariq Mahmood', phone: '+92 300 4128901', role: 'Bride Father · Host' },
          { id: 'wm-2', name: 'Mrs. Uzma Tariq', phone: '+92 321 9823410', role: 'Family Welcome' },
          { id: 'wm-3', name: 'Hamza Siddiqui', phone: '+92 333 7712490', role: 'Groom Brother · Logistics' },
        ],
        functions: [
          { id: 'fn-1', title: 'Mehndi & Dholki Night', time: '6:30 PM · 18 Dec', gate: 'Courtyard Gate A', enabled: false },
          { id: 'fn-2', title: 'Sacred Nikah Signing', time: '4:30 PM · 19 Dec', gate: 'Crystal Arch Pavilion', enabled: false },
          { id: 'fn-3', title: 'Grand Walima Reception', time: '8:00 PM · 20 Dec', gate: 'Marigold Terrace', enabled: false },
        ],
        mapLat: 31.5197,
        mapLng: 74.3461,
        confirmedGuests: 0,
        pendingGuests: 0,
        enabledOptions: {
          dressCode: false,
          mealPreference: false,
          salami: false,
          giftRegistry: false,
        },
        salamiAccount: 'JazzCash / SadaPay · 0300-4128901 (Tariq Mahmood)',
        giftRegistryItems: [
          {
            id: 'reg-1',
            title: 'Espresso & Pour-Over Coffee Station',
            category: 'Kitchen',
            pricePkr: 38000,
            imageUrl: '/src/assets/images/vendor_floral_catering_1795762603241.jpg',
          },
          {
            id: 'reg-2',
            title: 'Royal Bone China 24-Piece Dinner Set',
            category: 'Dining',
            pricePkr: 54000,
            imageUrl: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
            claimedBy: 'Dr. Priya & Rohan Sharma',
          },
          {
            id: 'reg-3',
            title: 'Honeymoon Getaway Travel Contribution',
            category: 'Experience',
            pricePkr: 25000,
            imageUrl: '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
          },
        ],
        socialMeta: {
          thumbnailUrl: '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
          description:
            'Join our families in Lahore for Mehndi, Sacred Nikah & Grand Walima celebrating Saira & Zain.',
        },
        stagePins: [
          { id: 'pin-1', label: 'Nikah Canopy & Stage', zone: 'Center Pavilion', xPct: 50, yPct: 24 },
          { id: 'pin-2', label: 'Valet & Baraat Gate A', zone: 'Main Courtyard Entry', xPct: 18, yPct: 76 },
          { id: 'pin-3', label: 'Royal Wazwan Buffet', zone: 'East Veranda', xPct: 80, yPct: 58 },
        ],
        timelineItems: [
          { id: 'tl-1', time: '06:30 PM', title: 'Valet Welcome & Rosewater Chai', owner: 'Hamza Siddiqui', location: 'Courtyard Gate A' },
          { id: 'tl-2', time: '07:15 PM', title: 'Baraat Entrance & Dholki Procession', owner: 'Tariq Mahmood', location: 'Main Fountain Path' },
          { id: 'tl-3', time: '08:00 PM', title: 'Nikah Nama Signing & Dua', owner: 'Qazi Maulana Sahib', location: 'Crystal Arch Pavilion' },
          { id: 'tl-4', time: '09:00 PM', title: 'Royal Dinner & Live Sufi Quartet', owner: 'Zafraan Catering', location: 'Marigold Terrace' },
        ],
      },
      {
        id: 'ev-corp-02',
        eventCode: 'GT-774120',
        title: 'AppsNation Annual Leadership & Awards Gala',
        tradition: 'Corporate',
        eventTypeLabel: 'Annual Leadership & Awards Gala',
        eventMode: 'combine',
        status: 'draft',
        isActive: false,
        isSample: true,
        language: 'en',
        couple: 'AppsNation Summit 2026',
        date: 'Friday · 18 December · 6:00 PM',
        venue: 'Serena Crystal Convention Hall',
        venueMode: 'registered',
        city: 'Islamabad',
        cardTemplateId: 'corporate-gala-signature',
        dressCode: 'Executive Black Tie & Corporate Pins',
        wording:
          'You are cordially invited to attend executive keynotes, partner awards, and gala banquet hosted by AppsNation leadership.',
        fontFamily: 'serif-editorial',
        colorTheme: 'corporate-slate',
        animationStyle: 'royal-folio',
        bgImageUrl: '/src/assets/images/corporate_gala_banner_1795772436146.jpg',
        songId: 'song-corp-3',
        songTitle: 'Keynote Horizon Lounge',
        welcomeMembers: [
          { id: 'wm-c1', name: 'Bilal Ahmad', phone: '+92 300 2291044', role: 'Event Director' },
          { id: 'wm-c2', name: 'Ayesha Kamran', phone: '+92 321 8841209', role: 'PR & Delegate Desk' },
        ],
        functions: [
          { id: 'fn-c1', title: 'Executive Registration & Tea', time: '5:30 PM', gate: 'Atrium Lobby', enabled: false },
          { id: 'fn-c2', title: '2026 Product Vision Keynote', time: '6:30 PM', gate: 'Main Auditorium', enabled: false },
          { id: 'fn-c3', title: 'Leadership Awards & Gala Dinner', time: '8:15 PM', gate: 'Crystal Ballroom', enabled: false },
        ],
        mapLat: 33.7138,
        mapLng: 73.1032,
        confirmedGuests: 0,
        pendingGuests: 0,
        enabledOptions: {
          dressCode: false,
          mealPreference: false,
          salami: false,
          giftRegistry: false,
        },
        salamiAccount: '',
        giftRegistryItems: [],
      },
      {
        id: 'ev-eid-03',
        eventCode: 'GT-519044',
        title: 'Qureshi Family · Eid ul-Fitr Dawat',
        tradition: 'Muslim',
        eventTypeLabel: 'Eid ul-Fitr / Eid ul-Adha Milan',
        eventMode: 'single',
        status: 'draft',
        isActive: false,
        isSample: true,
        language: 'ur',
        couple: 'The Qureshi Family',
        date: 'Eid Day 1 · 7:00 PM',
        venue: 'Clifton Grand Marquee & Ballroom',
        venueMode: 'registered',
        city: 'Karachi',
        cardTemplateId: 'muslim-eid-signature',
        dressCode: 'Emerald & Antique Gold',
        wording:
          'عید الفطر کی خوشیوں میں ہمارے خاندان کی طرف سے پُرخلوص دعوت۔ تشریف لائیں اور دعاؤں میں شریک ہوں۔',
        fontFamily: 'calligraphic',
        colorTheme: 'emerald-gold',
        animationStyle: 'gold-bloom',
        bgImageUrl: '/src/assets/images/pinterest_emerald_velvet_arch_1795962955712.jpg',
        songId: 'song-eid-2',
        songTitle: 'Chand Raat Crescent Oud',
        welcomeMembers: [
          { id: 'wm-e1', name: 'Salman Qureshi', phone: '+92 300 7781234', role: 'Lead Host' },
        ],
        functions: [
          { id: 'fn-e1', title: 'Maghrib & Sheer Khurma Welcome', time: '6:45 PM', gate: 'West Lawn', enabled: false },
          { id: 'fn-e2', title: 'Eid Family Dinner & Eidi', time: '8:15 PM', gate: 'Main Veranda', enabled: false },
        ],
        mapLat: 24.8138,
        mapLng: 67.0299,
        confirmedGuests: 0,
        pendingGuests: 0,
        enabledOptions: {
          dressCode: false,
          mealPreference: false,
          salami: false,
          giftRegistry: false,
        },
        salamiAccount: '',
        giftRegistryItems: [],
      },
    ],
    guests: [
      {
        id: 'g-1',
        eventCode: 'GT-849210',
        name: 'Tariq & Uzma Mahmood',
        familySide: 'Bride Side',
        groupTag: 'Bride Family',
        city: 'Lahore',
        aiBio: 'Warm family elders on the bride’s side overseeing welcome hospitality and Nikah rituals.',
        ceremony: 'Nikah & Reception',
        seats: 4,
        status: 'Confirmed',
        dietary: 'Standard Halal',
        tableNumber: 'T-02',
        updatedAt: 'Today, 10:15 AM',
      },
      {
        id: 'g-2',
        eventCode: 'GT-849210',
        name: 'Dr. Priya & Rohan Sharma',
        familySide: 'Mutual Friends',
        groupTag: 'Cultural Affinity',
        city: 'Karachi',
        aiBio: 'University friends of both families travelling from Karachi for the weekend festivities.',
        ceremony: 'Mehndi & Reception',
        seats: 2,
        status: 'Confirmed',
        dietary: 'Vegetarian',
        tableNumber: 'T-05',
        updatedAt: 'Today, 09:40 AM',
      },
      {
        id: 'g-3',
        eventCode: 'GT-849210',
        name: 'Hannah & Daniel George',
        familySide: 'Mutual Friends',
        groupTag: 'Friend Circle',
        city: 'London',
        ceremony: 'Grand Banquet',
        seats: 2,
        status: 'Pending',
        dietary: 'Gluten-Free',
        tableNumber: 'Unassigned',
        updatedAt: 'Invite sent 1d ago',
      },
      {
        id: 'g-4',
        eventCode: 'GT-774120',
        name: 'Sarah & Usman · Partner Table',
        familySide: 'VIP Corporate',
        groupTag: 'Corporate VIP',
        city: 'Islamabad',
        ceremony: 'Keynote & Gala Dinner',
        seats: 6,
        status: 'Confirmed',
        dietary: 'Standard Halal',
        tableNumber: 'VIP-01',
        updatedAt: 'Today, 11:05 AM',
      },
    ],
    budgets: [
      {
        id: 'bdg-1',
        eventId: 'ev-nikah-01',
        category: 'Venue & Banquet',
        title: 'Royal Haveli Courtyard Hall Booking',
        estimatedPkr: 650000,
        paidPkr: 350000,
        status: 'Deposit Paid',
        vendorName: 'Clifton Grand Marquee',
      },
      {
        id: 'bdg-2',
        eventId: 'ev-nikah-01',
        category: 'Photography & Film',
        title: '3-Day Cinema + Drone Coverage',
        estimatedPkr: 185000,
        paidPkr: 185000,
        status: 'Paid',
        vendorName: 'Lens & Light Wedding Cinema',
      },
      {
        id: 'bdg-3',
        eventId: 'ev-nikah-01',
        category: 'Bridal Styling',
        title: 'Nikah & Walima Signature Makeup',
        estimatedPkr: 95000,
        paidPkr: 30000,
        status: 'Deposit Paid',
        vendorName: 'Noor Bridal Studio & Salon',
      },
      {
        id: 'bdg-4',
        eventId: 'ev-corp-02',
        category: 'Stage & AV LED Wall',
        title: '4K Keynote LED Screen & Line Array Sound',
        estimatedPkr: 420000,
        paidPkr: 210000,
        status: 'Deposit Paid',
        vendorName: 'Clifton Grand Marquee',
      },
      {
        id: 'bdg-5',
        eventId: 'ev-corp-02',
        category: 'Executive Catering',
        title: '220 Delegate Plated Gala Dinner',
        estimatedPkr: 550000,
        paidPkr: 0,
        status: 'Planned',
        vendorName: 'Zafraan Royal Catering',
      },
    ],
    todos: [
      {
        id: 'td-1',
        eventId: 'ev-nikah-01',
        title: 'Confirm Qazi Sahib & witnesses for Nikah signing window',
        assignee: 'Haji Tariq',
        dueLabel: '15 Dec',
        priority: 'High',
        completed: true,
      },
      {
        id: 'td-2',
        eventId: 'ev-nikah-01',
        title: 'Finalize table seating numbers & send QR WhatsApp broadcast',
        assignee: 'Hamza Siddiqui',
        dueLabel: '17 Dec',
        priority: 'High',
        completed: false,
      },
      {
        id: 'td-3',
        eventId: 'ev-corp-02',
        title: 'Upload Keynote slides & test stage wireless microphones',
        assignee: 'Bilal Ahmad',
        dueLabel: '16 Dec',
        priority: 'High',
        completed: false,
      },
      {
        id: 'td-4',
        eventId: 'ev-corp-02',
        title: 'Print acrylic VIP QR badges for sponsor tables',
        assignee: 'Ayesha Kamran',
        dueLabel: '17 Dec',
        priority: 'Normal',
        completed: true,
      },
    ],
    chats: [
      {
        id: 'ch-1',
        vendorId: 'vnd-1',
        sender: 'vendor',
        text: 'Assalam-o-Alaikum! Thank you for shortlisting Clifton Grand Marquee. Our crystal hall accommodates 650 guests with full chandelier floral drapery.',
        sentAt: 'Yesterday · 4:15 PM',
      },
      {
        id: 'ch-2',
        vendorId: 'vnd-1',
        sender: 'host',
        text: 'Wa-Alaikum-Assalam Kamran bhai, we need valet gates open by 6:30 PM and separate warm lighting for the Nikah stage.',
        sentAt: 'Today · 10:02 AM',
      },
      {
        id: 'ch-3',
        vendorId: 'vnd-3',
        sender: 'vendor',
        text: 'Hello! Same-day highlight edit + 2 Ronin cinema cameras are available for your December dates.',
        sentAt: 'Today · 11:20 AM',
      },
    ],
    bookings: [
      {
        id: 'bk-1',
        title: 'Walima Stage & Candlelit Decor (250 Guests)',
        client: 'Zain & Saira',
        city: 'Lahore',
        date: 'Sun, 20 Dec · 7:30 PM',
        amount: 'PKR 185,000',
        status: 'pending',
      },
      {
        id: 'bk-2',
        title: 'Nikkah Signature Bridal Glam + Dupatta Pinning',
        client: 'Fatima Zohaib',
        city: 'Karachi',
        date: 'Fri, 26 Dec · 3:00 PM',
        amount: 'PKR 65,000',
        status: 'accepted',
      },
      {
        id: 'bk-3',
        title: 'Anand Karaj Cinema + Drone Coverage',
        client: 'Simran & Harpreet',
        city: 'Islamabad',
        date: 'Sat, 19 Dec · 9:00 AM',
        amount: 'PKR 140,000',
        status: 'pending',
      },
    ],
    referrals: [
      {
        id: 'ref-1',
        referredName: 'Royal Courtyard Banquets',
        referralType: 'Vendor Partner',
        city: 'Lahore',
        phone: '+92 300 4128901',
        date: '18 Nov 2026',
        status: 'Onboarded',
        commissionPkr: 18500,
      },
      {
        id: 'ref-2',
        referredName: 'Zain & Mahnoor Nikah Booking',
        referralType: 'Wedding Host Booking',
        city: 'Karachi',
        phone: '+92 321 9823410',
        date: '21 Nov 2026',
        status: 'Booking Confirmed',
        commissionPkr: 12000,
      },
      {
        id: 'ref-3',
        referredName: 'Noor Bridal Salon & Studio',
        referralType: 'Vendor Partner',
        city: 'Islamabad',
        phone: '+92 333 7712490',
        date: '24 Nov 2026',
        status: 'Invite Sent',
        commissionPkr: 7500,
      },
    ],
    vendors: [
      {
        id: 'vnd-1',
        name: 'Clifton Grand Marquee',
        category: 'Marquee & Banquet Hall',
        city: 'Karachi',
        area: 'Clifton Block 4',
        ownerName: 'Kamran Sheikh',
        phone: '+92 300 2291044',
        plan: 'Free Starter (2 Services)',
        concurrentLimit: 2,
        paymentModes: 'Cash, JazzCash, EasyPaisa, Bank transfer',
        status: 'Approved',
        verified: true,
        rating: '4.9',
        reviewsCount: 164,
        priceRange: 'PKR 1,850 / guest',
        capacity: 'Up to 850 guests',
        description:
          'Pillar-less waterfront crystal ballroom equipped for weddings, Nikah pavilions, and black-tie corporate awards galas with dedicated valet parking.',
        imageUrl: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
        highlights: [
          'Central Air-Conditioned Ballroom',
          'Full 4K Stage Lighting & AV Sound',
          'Valet Parking for 220+ Cars',
          'Separate Ladies & Bridal Suite',
        ],
        bookedDates: ['2026-12-20', '2026-12-25', '2026-12-31'],
        servicePackages: [
          {
            id: 'pkg-v1-1',
            name: 'Crystal Waterfront Ballroom (350 Guests)',
            category: 'Venue',
            tier: 'Gold',
            originalPricePkr: 540000,
            discountedPricePkr: 450000,
            discountBadge: 'PKR 90,000 OFF',
            description: 'Full chandelier hall, bridal room, red carpet arrival & valet team.',
            imageUrl: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
            active: true,
          },
          {
            id: 'pkg-v1-2',
            name: 'Royal Nikah Stage & Floral Ceiling Rig',
            category: 'Decor',
            tier: 'Signature',
            originalPricePkr: 165000,
            discountedPricePkr: 140000,
            discountBadge: '15% OFF',
            description: 'Fresh jasmine & velvet roses floral backdrop with warm spotlights.',
            imageUrl: '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
            active: true,
          },
        ],
      },
      {
        id: 'vnd-2',
        name: 'Noor Bridal Studio & Salon',
        category: 'Bridal Makeup & Hair',
        city: 'Lahore',
        area: 'Gulberg III MM Alam',
        ownerName: 'Noor-ul-Ain Tariq',
        phone: '+92 321 8841209',
        plan: 'Growth Plan (5 Services)',
        concurrentLimit: 5,
        paymentModes: 'Cash, JazzCash, EasyPaisa, Bank transfer',
        status: 'Approved',
        verified: true,
        rating: '4.8',
        reviewsCount: 132,
        priceRange: 'PKR 45,000 / bridal',
        capacity: 'Studio + Venue Home Kit',
        description:
          'Soft-glam HD Nikah, Barat, and Walima bridal looks using luxury skin prep and precision traditional dupatta jewelry pinning.',
        imageUrl: '/src/assets/images/vendor_bridal_makeup_1795762602725.jpg',
        highlights: [
          'Complimentary Trial Consultation',
          'Sweat-proof 14-Hour Airbrush Finish',
          'Dupatta & Jewellery Setting Included',
          'Private Bridal Lounge Access',
        ],
        servicePackages: [
          {
            id: 'pkg-v2-1',
            name: 'Nikah + Walima Signature Bridal Duo',
            category: 'Makeup',
            tier: 'Gold',
            originalPricePkr: 110000,
            discountedPricePkr: 88000,
            discountBadge: '20% OFF',
            description: 'Two full luxury bridal looks with imported Lashes & Dupatta setting.',
            imageUrl: '/src/assets/images/vendor_bridal_makeup_1795762602725.jpg',
            active: true,
          },
          {
            id: 'pkg-v2-2',
            name: 'Bridal Henna & Mehndi Touch-Up',
            category: 'Henna Artist',
            tier: 'Silver',
            originalPricePkr: 35000,
            discountedPricePkr: 28000,
            discountBadge: '20% OFF',
            description: 'Organic Rajhastani dark stain bridal mehendi both hands & feet.',
            imageUrl: '/src/assets/images/tradition_muslim_banner_1795760873996.jpg',
            active: true,
          },
        ],
      },
      {
        id: 'vnd-3',
        name: 'Lens & Light Wedding Cinema',
        category: 'Photography & Cinema',
        city: 'Islamabad',
        area: 'F-7 Markaz',
        ownerName: 'Saad Humayun',
        phone: '+92 333 9120411',
        plan: 'Free Starter (2 Services)',
        concurrentLimit: 2,
        paymentModes: 'Cash, Bank transfer, JazzCash',
        status: 'Approved',
        verified: true,
        rating: '4.9',
        reviewsCount: 214,
        priceRange: 'PKR 65,000 / day',
        capacity: 'Multi-Camera + Drone Crew',
        description:
          'Editorial storytelling for South Asian weddings, corporate product launches, and multi-day destination suites with 48-hour highlight reels.',
        imageUrl: '/src/assets/images/vendor_wedding_photography_1795762604810.jpg',
        highlights: [
          'Sony FX3 4K Dual Camera Crew',
          'Licensed Aerial Drone Coverage',
          'Same-Week Digital Gallery Link',
          'Handcrafted Linen Photobook',
        ],
        servicePackages: [
          {
            id: 'pkg-v3-1',
            name: 'Single-Day Candid + Drone Cinema',
            category: 'Photographers',
            tier: 'Silver',
            originalPricePkr: 85000,
            discountedPricePkr: 72000,
            discountBadge: '15% OFF',
            description: '2 photographers, 1 videographer, 4K highlight reel & drone shots.',
            imageUrl: '/src/assets/images/vendor_wedding_photography_1795762604810.jpg',
            active: true,
          },
          {
            id: 'pkg-v3-2',
            name: '3-Day Shaadi Suite Storytelling',
            category: 'Photographers',
            tier: 'Signature',
            originalPricePkr: 220000,
            discountedPricePkr: 185000,
            discountBadge: 'PKR 35,000 OFF',
            description: 'Mehndi, Nikah & Walima coverage + 2 linen heirloom albums.',
            imageUrl: '/src/assets/images/hero_celebration_banner_1795760872578.jpg',
            active: true,
          },
        ],
      },
      {
        id: 'vnd-4',
        name: 'Zafraan Royal Catering',
        category: 'Catering & Live Kitchen',
        city: 'Lahore',
        area: 'Model Town Link Road',
        ownerName: 'Haji Ashfaq',
        phone: '+92 345 7712300',
        plan: 'Free Starter (2 Services)',
        concurrentLimit: 2,
        paymentModes: 'Cash, Bank transfer, EasyPaisa',
        status: 'Pending Review',
        verified: false,
        rating: '4.9',
        reviewsCount: 148,
        priceRange: 'PKR 2,200 / guest',
        capacity: 'Up to 1,200 guests',
        description:
          'Signature saffron biryani, live mutton dumpukht stations, floral copper chaffing dishes, and executive corporate buffet service.',
        imageUrl: '/src/assets/images/vendor_floral_catering_1795762603241.jpg',
        highlights: [
          'Live BBQ, Naan & Kahwa Bars',
          '100% Zabiha Halal & Diet-Safe Counters',
          'Uniformed Waitstaff & Silverware',
          'Tasting Table Before Finalizing',
        ],
        servicePackages: [
          {
            id: 'pkg-v4-1',
            name: 'Shahi Walima Buffet (Per Head)',
            category: 'Catering',
            tier: 'Gold',
            originalPricePkr: 2200,
            discountedPricePkr: 1850,
            discountBadge: '16% OFF',
            description: 'Mutton Qorma, Zafrani Biryani, Live Malai Boti, Roghni Naan & Shahi Tukray.',
            imageUrl: '/src/assets/images/vendor_floral_catering_1795762603241.jpg',
            active: true,
          },
        ],
      },
    ],
    campaigns: [
      {
        id: 'cmp-1',
        vendorName: 'Clifton Grand Marquee',
        city: 'Karachi',
        placement: 'Featured Top',
        dailyBudgetPkr: 2500,
        impressions: 14200,
        clicks: 684,
        status: 'Active',
      },
      {
        id: 'cmp-2',
        vendorName: 'Noor Bridal Studio & Salon',
        city: 'Lahore',
        placement: 'Category Spotlight',
        dailyBudgetPkr: 1500,
        impressions: 9450,
        clicks: 412,
        status: 'Active',
      },
      {
        id: 'cmp-3',
        vendorName: 'Lens & Light Wedding Cinema',
        city: 'Islamabad',
        placement: 'Home Banner',
        dailyBudgetPkr: 3000,
        impressions: 6180,
        clicks: 295,
        status: 'Paused',
      },
    ],
    integrations: [
      { id: 'maps', name: 'Google Maps / OSM', configured: true, note: 'Venue coordinates & interactive pins', endpointHint: 'Active · Maps Tile Layer' },
      { id: 'firebase', name: 'Firebase Sync', configured: false, note: 'Optional cloud realtime backup', endpointHint: 'Ready for credentials' },
      { id: 'google-auth', name: 'Google Sign-In', configured: true, note: 'Host & guest social sign-in', endpointHint: '/api/auth/google' },
      { id: 'sms', name: 'SMS OTP Gateway', configured: true, note: '6-digit verification (+92 / +971 / UK)', endpointHint: '/api/auth/otp/send' },
      { id: 'jazzcash', name: 'JazzCash Salami', configured: true, note: 'Cash & mobile wallet gift instructions', endpointHint: 'IBAN / Mobile Rail' },
      { id: 'easypaisa', name: 'EasyPaisa Rail', configured: false, note: 'Local PKR wallet payout display', endpointHint: 'Optional Partner Rail' },
      { id: 'push', name: 'Push & Deep Links', configured: true, note: 'RSVP & Android App Links verified', endpointHint: '/.well-known/assetlinks.json' },
    ],
    guestbook: [
      {
        id: 'gb-1',
        eventCode: 'GT-849210',
        guestName: 'Tariq & Uzma Mahmood',
        message: 'May Allah bless Saira & Zain with a lifetime of serenity, barakah, and joyful evenings together.',
        createdAt: 'Today · 10:25 AM',
      },
      {
        id: 'gb-2',
        eventCode: 'GT-849210',
        guestName: 'Dr. Priya & Rohan Sharma',
        message: 'So excited for the Mehndi and Walima weekend in Lahore! Bringing warm blessings from Karachi.',
        createdAt: 'Yesterday · 8:40 PM',
      },
    ],
    moodboard: [
      {
        id: 'mb-1',
        eventId: 'ev-nikah-01',
        cardId: 'v18-burgundy-romance',
        themeName: 'Burgundy & Gold Arch Foil',
        imageUrl: '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
        note: 'Primary Nikah drapery, velvet cushions & brass candles',
        addedBy: 'Saira (Host)',
        createdAt: '2 days ago',
      },
      {
        id: 'mb-2',
        eventId: 'ev-nikah-01',
        cardId: 'v18-mughal-walima-sage',
        themeName: 'Emerald & Champagne Courtyard',
        imageUrl: '/src/assets/images/einvite_emerald_mehndi_1795762529749.jpg',
        note: 'Mehndi garden seating & floral jasmine arches',
        addedBy: 'Hamza Siddiqui',
        createdAt: 'Yesterday',
      },
    ],
  };
}

let store = createInitialState();

const ASSET_LINKS_PAYLOAD = [
  {
    relation: ['delegate_permission/common.handle_all_urls'],
    target: {
      namespace: 'android_app',
      package_name: 'net.appsnation.gettogether',
      sha256_cert_fingerprints: [
        '14:6D:E9:83:C5:73:06:50:D8:EE:B9:95:2F:34:FC:64:16:A0:83:42:E6:1D:BE:A8:8A:04:96:B2:3F:CF:44:E5',
      ],
    },
  },
];

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '6mb' }));

  app.get('/.well-known/assetlinks.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(ASSET_LINKS_PAYLOAD);
  });

  app.get('/api/cards', (req: Request, res: Response) => {
    const category = typeof req.query.category === 'string' ? req.query.category : 'All';
    const tag = typeof req.query.tag === 'string' ? req.query.tag : '';
    const style = typeof req.query.style === 'string' ? req.query.style : 'all';
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const offset = Number(req.query.offset ?? 0);
    const limit = Number(req.query.limit ?? 12);
    const showcase = req.query.showcase === 'true';

    const result = queryCardDatabase({
      category,
      tag,
      style,
      q,
      offset,
      limit,
      showcase,
      extraCards: userCustomCards,
      pinnedIds: store.pinnedIds,
    });

    res.json(result);
  });

  app.get('/api/cards/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const all = [...userCustomCards, ...getFullCatalog()];
    const found = all.find((c) => c.id === id);
    if (!found) {
      res.status(404).json({ error: 'Card design not found' });
      return;
    }
    res.json({ card: { ...found, pinned: store.pinnedIds.includes(found.id) } });
  });

  app.post('/api/cards', (req: Request, res: Response) => {
    const payload = req.body as Partial<CardDesign> | undefined;
    if (!payload || !payload.themeName || !payload.tradition) {
      res.status(400).json({ error: 'Missing required card fields' });
      return;
    }

    const newCard: CardDesign = {
      id: payload.id || `custom-db-${Date.now()}`,
      tradition: payload.tradition,
      themeName: payload.themeName,
      eventTitle: payload.eventTitle || 'Celebration Invitation',
      blessingLine: payload.blessingLine || 'With Warmth & Joy',
      invitationWording:
        payload.invitationWording || 'Join us in celebrating this unforgettable milestone.',
      defaultCouple: payload.defaultCouple || 'Host & Family',
      defaultDate: payload.defaultDate || 'Saturday Evening · 7:30 PM',
      defaultVenue: payload.defaultVenue || 'Grand Heritage Courtyard',
      dressCode: payload.dressCode || 'Festive Formal',
      canvasImage:
        payload.canvasImage || '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
      portraitUrl: payload.portraitUrl,
      tintOverlay: payload.tintOverlay,
      isDarkCanvas: Boolean(payload.isDarkCanvas),
      textColor: payload.textColor || '#fdf8f5',
      accentColor: payload.accentColor || '#dcba6d',
      photoUrl: payload.photoUrl || '/src/assets/images/hero_celebration_banner_1795760872578.jpg',
      designStyle: payload.designStyle || 'arch-foil',
      eventTag: payload.eventTag,
    };

    userCustomCards.unshift(newCard);
    res.status(201).json({ card: newCard });
  });

  // In-memory Phone OTP challenges for Number + OTP Login
  const otpChallenges = new Map<string, { code: string; expiresAt: number }>();

  app.post('/api/auth/google', (req: Request, res: Response) => {
    const { email, name } = (req.body || {}) as { email?: string; name?: string };
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid Google email address.' });
      return;
    }
    const resolvedName = (name || '').trim() || cleanEmail.split('@')[0];
    res.json({
      user: {
        name: resolvedName,
        method: `Google · ${cleanEmail}`,
      },
    });
  });

  app.post('/api/auth/otp/send', (req: Request, res: Response) => {
    const { phone } = (req.body || {}) as { phone?: string };
    const cleanPhone = (phone || '').trim();
    const digits = cleanPhone.replace(/\D/g, '');
    if (digits.length < 7) {
      res.status(400).json({ error: 'Please enter a valid mobile number.' });
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    otpChallenges.set(digits, { code, expiresAt: Date.now() + 5 * 60 * 1000 });
    res.json({
      sent: true,
      phone: cleanPhone,
      previewOtp: code,
    });
  });

  app.post('/api/auth/otp/verify', (req: Request, res: Response) => {
    const { phone, otp, name } = (req.body || {}) as {
      phone?: string;
      otp?: string;
      name?: string;
    };
    const cleanPhone = (phone || '').trim();
    const digits = cleanPhone.replace(/\D/g, '');
    const cleanOtp = (otp || '').trim();

    if (cleanOtp.length !== 6 || !/^\d{6}$/.test(cleanOtp)) {
      res.status(400).json({ error: 'Please enter the 6-digit OTP code.' });
      return;
    }

    const challenge = otpChallenges.get(digits);
    if (!challenge || challenge.expiresAt < Date.now()) {
      res.status(400).json({ error: 'OTP expired or not requested. Please resend OTP.' });
      return;
    }
    if (challenge.code !== cleanOtp) {
      res.status(400).json({ error: 'Incorrect 6-digit OTP code. Please check and retry.' });
      return;
    }

    otpChallenges.delete(digits);
    res.json({
      user: {
        name: (name || '').trim() || 'Verified Member',
        method: `Phone OTP · ${cleanPhone}`,
      },
    });
  });

  // Web & Mobile App Multi-Role Workspace API (/app)
  app.get('/api/app/state', (_req: Request, res: Response) => {
    const payload: AppStatePayload = {
      events: store.events,
      guests: store.guests,
      budgets: store.budgets,
      todos: store.todos,
      chats: store.chats,
      bookings: store.bookings,
      referrals: store.referrals,
      vendors: store.vendors,
      guestbook: store.guestbook,
      moodboard: store.moodboard,
    };
    res.json(payload);
  });

  // Lookup Event by Invite Code, Full URL (/e/GT-XXXX or ?invite=GT-XXXX), or Title
  app.get('/api/app/events/lookup', (req: Request, res: Response) => {
    const raw = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!raw) {
      res.status(400).json({ error: 'Please enter an invite link, QR value, or event code.' });
      return;
    }

    const codeMatch = raw.toUpperCase().match(/GT-\d{4,10}/);
    const normalizedNeedle = (codeMatch ? codeMatch[0] : raw).toLowerCase();

    const found = store.events.find(
      (ev) =>
        ev.eventCode.toLowerCase() === normalizedNeedle ||
        ev.id.toLowerCase() === normalizedNeedle ||
        raw.toLowerCase().includes(ev.eventCode.toLowerCase()) ||
        ev.title.toLowerCase().includes(normalizedNeedle) ||
        ev.couple.toLowerCase().includes(normalizedNeedle)
    );

    if (!found) {
      res.status(404).json({
        error: `No invitation card found for "${codeMatch ? codeMatch[0] : raw}". Check the QR code or invite link and try again.`,
      });
      return;
    }

    res.json({ event: found });
  });

  // Create Post-Login Custom Event (Muslim, Corporate, Hindu, Sikh, Christian, Birthday & More)
  app.post('/api/app/events', (req: Request, res: Response) => {
    const b = req.body as Partial<AppEventRecord> | undefined;
    if (!b?.title?.trim() || !b?.couple?.trim()) {
      res.status(400).json({ error: 'Event title and host/couple name are required' });
      return;
    }
    const randomCode = `GT-${Math.floor(100000 + Math.random() * 899999)}`;
    const newId = `ev-${Date.now()}`;
    const created: AppEventRecord = {
      id: newId,
      eventCode: randomCode,
      title: b.title.trim(),
      tradition: b.tradition || 'Muslim',
      eventTypeLabel: b.eventTypeLabel || 'Celebration Event',
      eventMode: b.eventMode === 'combine' ? 'combine' : 'single',
      status: b.status === 'draft' ? 'draft' : 'published',
      isActive: typeof b.isActive === 'boolean' ? b.isActive : b.status !== 'draft',
      isSample: false,
      language: b.language || 'en',
      couple: b.couple.trim(),
      date: b.date?.trim() || 'Saturday · 26 December · 7:30 PM',
      venue: b.venue?.trim() || 'Royal Haveli Courtyard',
      venueMode: b.venueMode === 'custom' ? 'custom' : 'registered',
      city: b.city?.trim() || 'Lahore',
      cardTemplateId: b.cardTemplateId || 'v18-burgundy-romance',
      dressCode: b.dressCode?.trim() || 'Festive Formal',
      wording:
        b.wording?.trim() ||
        'We joyfully invite you to join us and grace this celebration with your warmth and presence.',
      fontFamily: b.fontFamily || 'serif-editorial',
      colorTheme: b.colorTheme || 'maroon-gold',
      animationStyle: b.animationStyle || 'wax-flip',
      bgImageUrl:
        b.bgImageUrl || '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
      songId: b.songId || 'song-qawwali-1',
      songTitle: b.songTitle || 'Tajdar-e-Haram · Sufi Strings',
      welcomeMembers: Array.isArray(b.welcomeMembers) ? b.welcomeMembers : [],
      functions:
        Array.isArray(b.functions) && b.functions.length > 0
          ? b.functions
          : [
              {
                id: `fn-${Date.now()}`,
                title: b.eventTypeLabel || 'Main Ceremony',
                time: '7:30 PM',
                gate: 'Main Entrance',
                enabled: true,
              },
            ],
      mapLat: Number(b.mapLat) || 31.5197,
      mapLng: Number(b.mapLng) || 74.3461,
      confirmedGuests: 0,
      pendingGuests: 0,
      enabledOptions: b.enabledOptions ?? {
        dressCode: false,
        mealPreference: false,
        salami: false,
        giftRegistry: false,
      },
      salamiAccount: b.salamiAccount?.trim() || '',
      giftRegistryItems: Array.isArray(b.giftRegistryItems) ? b.giftRegistryItems : [],
    };

    store.events.unshift(created);
    // Auto-seed starter budget & checklist items for the newly created event
    store.budgets.unshift({
      id: `bdg-${Date.now()}`,
      eventId: created.id,
      category: 'Venue & Dining',
      title: `${created.venue} Allocation`,
      estimatedPkr: 250000,
      paidPkr: 0,
      status: 'Planned',
    });
    store.todos.unshift({
      id: `td-${Date.now()}`,
      eventId: created.id,
      title: `Share ${created.eventCode} QR invite pass with guests`,
      assignee: created.welcomeMembers[0]?.name || created.couple,
      dueLabel: 'This Week',
      priority: 'High',
      completed: false,
    });

    res.status(201).json({ event: created });
  });

  // Update Event (Toggle Draft/Publish, Toggle ON/OFF, Edit Combine Functions, Theme/Font/Song/Members)
  app.patch('/api/app/events/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const patch = req.body as Partial<AppEventRecord>;
    const idx = store.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    const current = store.events[idx];
    const stillSample = current.isSample && patch.isSample !== false;
    if (stillSample && (patch.isActive === true || patch.status === 'published')) {
      res.status(400).json({
        error: 'Add and save your own event information before enabling a sample event.',
      });
      return;
    }
    store.events[idx] = {
      ...current,
      ...patch,
      id: current.id,
      eventCode: current.eventCode,
    };
    res.json({ event: store.events[idx] });
  });

  // Delete Draft / Event
  app.delete('/api/app/events/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const idx = store.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    const [removed] = store.events.splice(idx, 1);
    store.budgets = store.budgets.filter((b) => b.eventId !== id);
    store.todos = store.todos.filter((t) => t.eventId !== id);
    res.json({ deleted: removed.id });
  });

  // Reserve / Claim an item from Host-enabled Gift Registry
  app.post('/api/app/events/:id/registry/:itemId/claim', (req: Request, res: Response) => {
    const { id, itemId } = req.params;
    const { guestName } = (req.body || {}) as { guestName?: string };
    const ev = store.events.find((e) => e.id === id);
    if (!ev || !ev.giftRegistryItems) {
      res.status(404).json({ error: 'Registry item not found' });
      return;
    }
    const item = ev.giftRegistryItems.find((r) => r.id === itemId);
    if (!item) {
      res.status(404).json({ error: 'Gift item not found' });
      return;
    }
    item.claimedBy = (guestName || '').trim() || 'Invited Family Guest';
    res.json({ event: ev });
  });

  // Event-Wise Budget Endpoints
  app.post('/api/app/events/:id/budget', (req: Request, res: Response) => {
    const { id } = req.params;
    const b = req.body as Partial<BudgetItemRecord>;
    if (!b.title?.trim()) {
      res.status(400).json({ error: 'Budget item title required' });
      return;
    }
    const est = Math.max(0, Number(b.estimatedPkr) || 0);
    const paid = Math.max(0, Number(b.paidPkr) || 0);
    const created: BudgetItemRecord = {
      id: `bdg-${Date.now()}`,
      eventId: id,
      category: b.category || 'Decor & Staging',
      title: b.title.trim(),
      estimatedPkr: est,
      paidPkr: paid,
      status: paid >= est && est > 0 ? 'Paid' : paid > 0 ? 'Deposit Paid' : 'Planned',
      vendorName: b.vendorName,
    };
    store.budgets.unshift(created);
    res.status(201).json({ budget: created });
  });

  app.delete('/api/app/budget/:itemId', (req: Request, res: Response) => {
    store.budgets = store.budgets.filter((b) => b.id !== req.params.itemId);
    res.json({ ok: true });
  });

  // Event-Wise To-Do Checklist Endpoints
  app.post('/api/app/events/:id/todos', (req: Request, res: Response) => {
    const { id } = req.params;
    const b = req.body as Partial<TodoItemRecord>;
    if (!b.title?.trim()) {
      res.status(400).json({ error: 'Task description required' });
      return;
    }
    const created: TodoItemRecord = {
      id: `td-${Date.now()}`,
      eventId: id,
      title: b.title.trim(),
      assignee: b.assignee?.trim() || 'Host Team',
      dueLabel: b.dueLabel?.trim() || 'Before Event',
      priority: b.priority === 'High' ? 'High' : 'Normal',
      completed: false,
    };
    store.todos.unshift(created);
    res.status(201).json({ todo: created });
  });

  app.patch('/api/app/todos/:todoId', (req: Request, res: Response) => {
    const { todoId } = req.params;
    const idx = store.todos.findIndex((t) => t.id === todoId);
    if (idx === -1) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    const { completed } = req.body as { completed?: boolean };
    store.todos[idx] = {
      ...store.todos[idx],
      completed: typeof completed === 'boolean' ? completed : !store.todos[idx].completed,
    };
    res.json({ todo: store.todos[idx] });
  });

  app.delete('/api/app/todos/:todoId', (req: Request, res: Response) => {
    store.todos = store.todos.filter((t) => t.id !== req.params.todoId);
    res.json({ ok: true });
  });

  // Direct Vendor Chat Endpoints
  app.post('/api/app/chats/:vendorId', (req: Request, res: Response) => {
    const { vendorId } = req.params;
    const { text, eventTitle } = req.body as { text?: string; eventTitle?: string };
    const vendor = store.vendors.find((v) => v.id === vendorId);
    if (!vendor || !text?.trim()) {
      res.status(400).json({ error: 'Vendor and message text required' });
      return;
    }
    const hostMsg: VendorChatMessage = {
      id: `ch-${Date.now()}`,
      vendorId,
      sender: 'host',
      text: text.trim(),
      sentAt: 'Just now',
    };
    const replyMsg: VendorChatMessage = {
      id: `ch-${Date.now() + 1}`,
      vendorId,
      sender: 'vendor',
      text: `Received from ${vendor.name} (${vendor.ownerName}): Thank you for messaging about "${eventTitle || 'your event'}". Dates are available — we have reserved a tentative slot at ${vendor.priceRange || 'standard rates'}.`,
      sentAt: 'Just now',
    };
    store.chats.push(hostMsg, replyMsg);
    res.status(201).json({ messages: [hostMsg, replyMsg] });
  });

  // Create Booking Request from Vendor Profile Page
  app.post('/api/app/bookings', (req: Request, res: Response) => {
    const b = req.body as Partial<AppVendorBooking>;
    const created: AppVendorBooking = {
      id: `bk-${Date.now()}`,
      title: b.title || 'Event Service Request',
      client: b.client || 'GetTogether Host',
      city: b.city || 'Lahore',
      date: b.date || 'Upcoming Date',
      amount: b.amount || 'PKR 85,000',
      status: 'pending',
    };
    store.bookings.unshift(created);
    res.status(201).json({ booking: created });
  });

  app.post('/api/app/guests', (req: Request, res: Response) => {
    const body = req.body as Partial<AppGuestRecord> | undefined;
    if (!body?.name?.trim()) {
      res.status(400).json({ error: 'Guest name is required' });
      return;
    }
    const guestId = `g-${Date.now()}`;
    const evCode = body.eventCode || 'GT-849210';
    const evSuffix = evCode.replace(/^GT-/i, '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
    const gSuffix = guestId.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(-6);
    const created: AppGuestRecord = {
      id: guestId,
      eventCode: evCode,
      name: body.name.trim(),
      familySide: body.familySide || 'Bride Side',
      groupTag: classifySmartGroupTag(body),
      city: body.city?.trim() || 'Lahore',
      ceremony: body.ceremony || 'Nikah & Reception',
      seats: Math.max(1, Math.min(20, Number(body.seats) || 2)),
      status: body.status || 'Pending',
      dietary: body.dietary || 'Standard Halal',
      tableNumber: body.status === 'Confirmed' ? 'T-08' : 'Unassigned',
      updatedAt: 'Added just now',
      checkInCode: `CHK-${evSuffix}-${gSuffix}`,
    };
    store.guests.unshift(created);
    res.status(201).json({ guest: created });
  });

  // Bulk Import Guests with Rule-Based Smart Categorization
  app.post('/api/app/guests/bulk', (req: Request, res: Response) => {
    const { eventCode, rows } = (req.body || {}) as {
      eventCode?: string;
      rows?: Array<{
        name: string;
        familySide?: AppGuestRecord['familySide'];
        groupTag?: SmartGuestGroupTag;
        city?: string;
        ceremony?: string;
        seats?: number;
        dietary?: string;
        status?: AppGuestRecord['status'];
      }>;
    };
    if (!Array.isArray(rows) || rows.length === 0) {
      res.status(400).json({ error: 'Provide at least one guest row to import.' });
      return;
    }
    const targetCode = eventCode || store.events[0]?.eventCode || 'GT-849210';
    const evSuffix = targetCode.replace(/^GT-/i, '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
    const added: AppGuestRecord[] = rows
      .filter((r) => Boolean(r?.name?.trim()))
      .slice(0, 200)
      .map((r, i) => {
        const guestId = `g-bulk-${Date.now()}-${i}`;
        const gSuffix = guestId.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(-6);
        const status = r.status || 'Pending';
        const familySide = r.familySide || 'Mutual Friends';
        return {
          id: guestId,
          eventCode: targetCode,
          name: r.name.trim(),
          familySide,
          groupTag: classifySmartGroupTag({
            familySide,
            name: r.name,
            ceremony: r.ceremony,
            dietary: r.dietary,
            groupTag: r.groupTag,
          }),
          city: r.city?.trim() || 'Lahore',
          ceremony: r.ceremony?.trim() || 'Main Celebration',
          seats: Math.max(1, Math.min(20, Number(r.seats) || 2)),
          status,
          dietary: r.dietary?.trim() || 'Standard Halal',
          tableNumber: status === 'Confirmed' ? `T-${10 + (i % 8)}` : 'Unassigned',
          updatedAt: 'Bulk CSV Imported',
          checkInCode: `CHK-${evSuffix}-${gSuffix}`,
        };
      });
    store.guests = [...added, ...store.guests];
    res.status(201).json({ added, count: added.length });
  });

  app.patch('/api/app/guests/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, dietary, groupTag, aiBio, city } = req.body as Partial<AppGuestRecord>;
    const idx = store.guests.findIndex((g) => g.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Guest not found' });
      return;
    }
    const current = store.guests[idx];
    const nextStatus = status ?? current.status;
    store.guests[idx] = {
      ...current,
      status: nextStatus,
      dietary: dietary ?? current.dietary,
      groupTag: groupTag ?? current.groupTag,
      aiBio: aiBio ?? current.aiBio,
      city: city ?? current.city,
      tableNumber:
        nextStatus === 'Confirmed'
          ? current.tableNumber === 'Unassigned' || current.tableNumber === '—'
            ? 'T-09'
            : current.tableNumber
          : nextStatus === 'Declined'
          ? '—'
          : 'Unassigned',
      updatedAt: 'Updated just now',
    };
    res.json({ guest: store.guests[idx] });
  });

  app.post('/api/app/rsvp', (req: Request, res: Response) => {
    const { eventCode, guestName, seats, dietary, status, city, familySide } = req.body as {
      eventCode?: string;
      guestName?: string;
      seats?: number;
      dietary?: string;
      status?: 'Confirmed' | 'Declined';
      city?: string;
      familySide?: AppGuestRecord['familySide'];
    };
    if (!guestName?.trim()) {
      res.status(400).json({ error: 'Please enter your name to submit RSVP.' });
      return;
    }
    const targetCode = eventCode || store.events[0].eventCode;
    const guestId = `g-rsvp-${Date.now()}`;
    const evSuffix = targetCode.replace(/^GT-/i, '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
    const gSuffix = guestId.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(-6);
    const resolvedSide = familySide || 'Mutual Friends';
    const entry: AppGuestRecord = {
      id: guestId,
      eventCode: targetCode,
      name: guestName.trim(),
      familySide: resolvedSide,
      groupTag: classifySmartGroupTag({ familySide: resolvedSide, name: guestName, dietary }),
      city: city?.trim() || 'Lahore',
      ceremony: 'All Invited Functions',
      seats: Math.max(1, Math.min(12, Number(seats) || 2)),
      status: status === 'Declined' ? 'Declined' : 'Confirmed',
      dietary: dietary || 'Standard Halal',
      tableNumber: status === 'Declined' ? '—' : 'T-07',
      updatedAt: 'Confirmed via Invite',
      checkInCode: `CHK-${evSuffix}-${gSuffix}`,
    };
    store.guests.unshift(entry);
    const ev = store.events.find((e) => e.eventCode === targetCode);
    if (ev && entry.status === 'Confirmed') {
      ev.confirmedGuests += entry.seats;
    }
    res.status(201).json({ guest: entry, event: ev });
  });

  // AI-Driven Guest Bio ('Meet the Guest' 1-sentence warm note via server-side @google/genai)
  app.post('/api/ai/guest-bio', async (req: Request, res: Response) => {
    const { guestId, guestName, familySide, ceremony, eventTitle } = (req.body || {}) as {
      guestId?: string;
      guestName?: string;
      familySide?: string;
      ceremony?: string;
      eventTitle?: string;
    };
    if (!guestName?.trim()) {
      res.status(400).json({ error: 'Guest name is required to generate an AI bio.' });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets. Add a Gemini API key to generate AI Guest Bios.',
      });
      return;
    }
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Write one warm, gracious single-sentence "Meet the Guest" bio (under 24 words) for ${guestName.trim()} (${familySide || 'Invited Guest'}), attending ${ceremony || 'the celebration'} at ${eventTitle || 'our family gathering'}. Do not use markdown or quotes.`,
        config: {
          systemInstruction:
            'You are a refined cultural celebration concierge writing concise, warm 1-sentence guest introductions for hosts.',
        },
      });
      const bio = (response.text || '').trim();
      if (!bio) {
        res.status(502).json({ error: 'Gemini returned an empty guest bio response.' });
        return;
      }
      if (guestId) {
        const g = store.guests.find((item) => item.id === guestId);
        if (g) g.aiBio = bio;
      }
      res.json({ bio, guestId });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI guest bio';
      res.status(502).json({ error: message });
    }
  });

  // AI-Driven Smart Guest Categorization + Personalized 48h RSVP Chaser Drafts
  app.post('/api/ai/rsvp-chaser', async (req: Request, res: Response) => {
    const { eventId, eventCode } = (req.body || {}) as { eventId?: string; eventCode?: string };
    const ev =
      store.events.find((e) => e.id === eventId || e.eventCode === eventCode) ?? store.events[0];
    if (!ev) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    const pending = store.guests.filter(
      (g) => g.eventCode === ev.eventCode && g.status === 'Pending'
    );
    const targetGuests =
      pending.length > 0
        ? pending
        : store.guests.filter((g) => g.eventCode === ev.eventCode).slice(0, 4);

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets. Add a Gemini API key to draft AI RSVP reminders.',
      });
      return;
    }

    try {
      const guestSummary = targetGuests.map((g) => ({
        id: g.id,
        name: g.name,
        familySide: g.familySide,
        groupTag: g.groupTag || classifySmartGroupTag(g),
        seats: g.seats,
      }));
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Draft polite, culturally warm 48-hour RSVP follow-up messages in English for this ${ev.tradition} event ("${ev.couple}" on ${ev.date} at ${ev.venue}, code ${ev.eventCode}) and classify each guest into one of: Bride Family, Groom Family, Friend Circle, Cultural Affinity, Corporate VIP. Guests JSON: ${JSON.stringify(guestSummary)}`,
        config: {
          systemInstruction:
            'You are a refined celebration concierge drafting concise, respectful 2-sentence WhatsApp RSVP chasers tailored to cultural etiquette.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                groupTag: { type: Type.STRING },
                message: { type: Type.STRING },
              },
            },
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '[]').trim()) as Array<{
        id: string;
        name: string;
        groupTag: string;
        message: string;
      }>;
      parsed.forEach((item) => {
        const g = store.guests.find((row) => row.id === item.id);
        if (g && item.groupTag) {
          g.groupTag = classifySmartGroupTag({ groupTag: item.groupTag });
        }
      });
      res.json({ drafts: parsed, eventCode: ev.eventCode });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to draft AI RSVP chasers';
      res.status(502).json({ error: message });
    }
  });

  // Digital Guestbook (Written Wishes + Audio Voice Notes)
  app.post('/api/app/events/:id/guestbook', (req: Request, res: Response) => {
    const { id } = req.params;
    const ev = store.events.find((e) => e.id === id || e.eventCode === id);
    if (!ev) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    const { guestName, message, audioDataUrl } = (req.body || {}) as {
      guestName?: string;
      message?: string;
      audioDataUrl?: string;
    };
    if (!message?.trim() && !audioDataUrl) {
      res.status(400).json({ error: 'Write a blessing note or record a voice wish.' });
      return;
    }
    const entry: GuestbookEntry = {
      id: `gb-${Date.now()}`,
      eventCode: ev.eventCode,
      guestName: guestName?.trim() || 'Invited Family Guest',
      message: message?.trim() || 'Warm voice blessing attached',
      audioDataUrl: audioDataUrl || undefined,
      createdAt: 'Just now',
    };
    store.guestbook.unshift(entry);
    res.status(201).json({ entry });
  });

  // Collaborative Aesthetic Moodboard Pins
  app.post('/api/app/events/:id/moodboard', (req: Request, res: Response) => {
    const { id } = req.params;
    const { cardId, themeName, imageUrl, note, addedBy } = (req.body || {}) as {
      cardId?: string;
      themeName?: string;
      imageUrl?: string;
      note?: string;
      addedBy?: string;
    };
    if (!themeName?.trim()) {
      res.status(400).json({ error: 'Theme name is required for moodboard pin.' });
      return;
    }
    const pin: MoodboardPin = {
      id: `mb-${Date.now()}`,
      eventId: id,
      cardId: cardId || 'custom',
      themeName: themeName.trim(),
      imageUrl: imageUrl || '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
      note: note?.trim() || 'Shortlisted aesthetic inspiration',
      addedBy: addedBy?.trim() || 'Host Team',
      createdAt: 'Just now',
    };
    store.moodboard.unshift(pin);
    res.status(201).json({ pin });
  });

  app.delete('/api/app/moodboard/:pinId', (req: Request, res: Response) => {
    store.moodboard = store.moodboard.filter((p) => p.id !== req.params.pinId);
    res.json({ ok: true });
  });

  app.patch('/api/app/bookings/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body as { status?: 'pending' | 'accepted' | 'declined' };
    const found = store.bookings.find((b) => b.id === id);
    if (!found || !status) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }
    found.status = status;
    res.json({ booking: found });
  });

  app.post('/api/app/referrals', (req: Request, res: Response) => {
    const body = req.body as Partial<AppReferralRecord>;
    if (!body.referredName?.trim() || !body.phone?.trim()) {
      res.status(400).json({ error: 'Name and phone are required' });
      return;
    }
    const created: AppReferralRecord = {
      id: `ref-${Date.now()}`,
      referredName: body.referredName.trim(),
      referralType: body.referralType || 'Vendor Partner',
      city: body.city || 'Lahore',
      phone: body.phone.trim(),
      date: '27 Nov 2026',
      status: 'Invite Sent',
      commissionPkr: body.referralType === 'Vendor Partner' ? 15000 : 8000,
    };
    store.referrals.unshift(created);
    res.status(201).json({ referral: created });
  });

  app.post('/api/app/partners/register', (req: Request, res: Response) => {
    const { businessName, ownerName, category, city, phone } = req.body as {
      businessName?: string;
      ownerName?: string;
      category?: string;
      city?: string;
      phone?: string;
    };
    if (!businessName?.trim() || !ownerName?.trim()) {
      res.status(400).json({ error: 'Business and owner name required' });
      return;
    }
    const created: AppVendorModeration = {
      id: `vnd-${Date.now()}`,
      name: businessName.trim(),
      category: category || 'Marquee & Banquet Hall',
      city: city || 'Karachi',
      ownerName: ownerName.trim(),
      phone: phone?.trim() || '+92 300 0000000',
      plan: 'Growth Plan',
      status: 'Pending Review',
      verified: false,
      rating: '4.8',
      reviewsCount: 1,
      priceRange: 'PKR 50,000+',
      capacity: 'Up to 500 guests',
      area: 'City Center',
      concurrentLimit: 2,
      paymentModes: 'Cash, JazzCash, EasyPaisa, Bank transfer',
      imageUrl: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
      servicePackages: [],
    };
    store.vendors.unshift(created);
    res.status(201).json({ vendor: created });
  });

  // Add Service / Package with Original Price, Discount Offer & Picture (Enforcing Concurrent Limit by Plan)
  app.post('/api/app/vendors/:id/packages', (req: Request, res: Response) => {
    const { id } = req.params;
    const vendor = store.vendors.find((v) => v.id === id) ?? store.vendors[0];
    if (!vendor) {
      res.status(404).json({ error: 'Vendor not found' });
      return;
    }
    const b = req.body as Partial<VendorServicePackage>;
    if (!b.name?.trim() || !b.category?.trim()) {
      res.status(400).json({ error: 'Service name and category are required.' });
      return;
    }
    const existing = vendor.servicePackages ?? [];
    const activeCategories = new Set(
      existing.filter((p) => p.active).map((p) => p.category.toLowerCase())
    );
    const limit = vendor.concurrentLimit ?? 2;
    const incomingCat = b.category.trim().toLowerCase();
    if (!activeCategories.has(incomingCat) && activeCategories.size >= limit) {
      res.status(400).json({
        error: `Your current plan allows ${limit} concurrent service categories at one time. Upgrade your Vendor Package Plan to offer more categories simultaneously.`,
      });
      return;
    }

    const orig = Math.max(0, Number(b.originalPricePkr) || 0);
    const disc = Math.max(0, Number(b.discountedPricePkr) || orig);
    const pctSaved = orig > 0 && disc < orig ? Math.round(((orig - disc) / orig) * 100) : 0;

    const pkg: VendorServicePackage = {
      id: `pkg-${Date.now()}`,
      name: b.name.trim(),
      category: b.category.trim(),
      tier: b.tier || 'Gold',
      originalPricePkr: orig,
      discountedPricePkr: disc,
      discountBadge:
        b.discountBadge?.trim() || (pctSaved > 0 ? `${pctSaved}% OFF` : 'Special Package'),
      description:
        b.description?.trim() || 'Custom GetTogether package with transparent pricing.',
      imageUrl:
        b.imageUrl?.trim() ||
        vendor.imageUrl ||
        '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
      active: true,
    };
    vendor.servicePackages = [pkg, ...existing];
    res.status(201).json({ package: pkg, vendor });
  });

  app.delete('/api/app/vendors/:id/packages/:pkgId', (req: Request, res: Response) => {
    const { id, pkgId } = req.params;
    const vendor = store.vendors.find((v) => v.id === id) ?? store.vendors[0];
    if (!vendor) {
      res.status(404).json({ error: 'Vendor not found' });
      return;
    }
    vendor.servicePackages = (vendor.servicePackages ?? []).filter((p) => p.id !== pkgId);
    res.json({ ok: true, vendor });
  });

  app.patch('/api/app/vendors/:id/plan', (req: Request, res: Response) => {
    const { id } = req.params;
    const { plan, concurrentLimit } = (req.body || {}) as {
      plan?: string;
      concurrentLimit?: number;
    };
    const vendor = store.vendors.find((v) => v.id === id) ?? store.vendors[0];
    if (!vendor) {
      res.status(404).json({ error: 'Vendor not found' });
      return;
    }
    if (plan) vendor.plan = plan;
    if (typeof concurrentLimit === 'number' && concurrentLimit > 0) {
      vendor.concurrentLimit = concurrentLimit;
    }
    res.json({ vendor });
  });

  // Vendor Calendar Availability: Toggle specific ISO date as Fully Booked or Available
  app.patch('/api/app/vendors/:id/availability', (req: Request, res: Response) => {
    const { id } = req.params;
    const { dateIso, booked } = (req.body || {}) as { dateIso?: string; booked?: boolean };
    if (!dateIso || !/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
      res.status(400).json({ error: 'Valid YYYY-MM-DD dateIso is required.' });
      return;
    }
    const vendor = store.vendors.find((v) => v.id === id) ?? store.vendors[0];
    if (!vendor) {
      res.status(404).json({ error: 'Vendor not found' });
      return;
    }
    const current = new Set(vendor.bookedDates ?? []);
    const shouldBook = typeof booked === 'boolean' ? booked : !current.has(dateIso);
    if (shouldBook) {
      current.add(dateIso);
    } else {
      current.delete(dateIso);
    }
    vendor.bookedDates = Array.from(current).sort();
    res.json({ vendor, dateIso, booked: shouldBook });
  });

  // Dedicated Super Admin Sign-In API (/admin & /addmin only — completely separate from user login)
  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const { email, passkey } = (req.body || {}) as { email?: string; passkey?: string };
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanKey = (passkey || '').trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      res.status(400).json({ error: 'Enter a valid Super Admin email address.' });
      return;
    }
    if (cleanKey !== 'GT-ADMIN-2026' && cleanKey !== 'admin123') {
      res.status(401).json({ error: 'Invalid Super Admin security passkey.' });
      return;
    }
    res.json({
      admin: {
        name: 'AppsNation Super Admin',
        email: cleanEmail,
        role: 'Super Admin',
      },
    });
  });

  // Super Admin Overview & Moderation API (/admin)
  app.get('/api/admin/overview', (_req: Request, res: Response) => {
    const confirmedRsvpSeats = store.guests
      .filter((g) => g.status === 'Confirmed')
      .reduce((acc, g) => acc + g.seats, 0);

    const catalogSubset = getFullCatalog().slice(0, 60);
    const pinSet = new Set(store.pinnedIds);

    const payload: AdminOverviewPayload = {
      buildVersion: 18,
      packageId: 'net.appsnation.gettogether',
      assetlinksHealthy: true,
      kpis: {
        activeEvents: store.events.length,
        confirmedRsvpSeats: confirmedRsvpSeats + 240,
        verifiedVendors: store.vendors.filter((v) => v.status === 'Approved').length,
        pinnedTemplateCount: store.pinnedIds.length,
        pendingReviews: store.vendors.filter((v) => v.status === 'Pending Review').length,
        partnerReferrals: store.referrals.length,
        totalUsersCount: store.guests.length + 12,
        subscriptionRevenuePkr: store.referrals.reduce((sum, r) => sum + r.commissionPkr, 0),
      },
      pinnedIds: store.pinnedIds,
      templates: catalogSubset.map((c) => ({
        id: c.id,
        themeName: c.themeName,
        tradition: c.tradition,
        eventTitle: c.eventTitle,
        pinned: pinSet.has(c.id),
        designStyle: c.designStyle || 'arch-foil',
      })),
      events: store.events,
      vendors: store.vendors,
      referrals: store.referrals,
      campaigns: store.campaigns,
      integrations: store.integrations,
    };

    res.json(payload);
  });

  app.post('/api/admin/templates/pin', (req: Request, res: Response) => {
    const { templateId, pinned } = req.body as { templateId?: string; pinned?: boolean };
    if (!templateId) {
      res.status(400).json({ error: 'templateId is required' });
      return;
    }
    const exists = store.pinnedIds.includes(templateId);
    const shouldPin = typeof pinned === 'boolean' ? pinned : !exists;
    if (shouldPin && !exists) {
      store.pinnedIds = [templateId, ...store.pinnedIds];
    } else if (!shouldPin && exists) {
      store.pinnedIds = store.pinnedIds.filter((id) => id !== templateId);
    }
    res.json({ pinnedIds: store.pinnedIds, templateId, pinned: shouldPin });
  });

  app.patch('/api/admin/events/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const patch = req.body as Partial<AppEventRecord>;
    const idx = store.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    store.events[idx] = {
      ...store.events[idx],
      ...patch,
      id: store.events[idx].id,
      eventCode: store.events[idx].eventCode,
    };
    res.json({ event: store.events[idx] });
  });

  app.delete('/api/admin/events/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const idx = store.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    const [removed] = store.events.splice(idx, 1);
    store.budgets = store.budgets.filter((b) => b.eventId !== id);
    store.todos = store.todos.filter((t) => t.eventId !== id);
    res.json({ deleted: removed.id });
  });

  app.post('/api/admin/vendors', (req: Request, res: Response) => {
    const b = req.body as Partial<AppVendorModeration>;
    if (!b?.name?.trim() || !b?.ownerName?.trim()) {
      res.status(400).json({ error: 'Business name and owner name are required' });
      return;
    }
    const created: AppVendorModeration = {
      id: `vnd-${Date.now()}`,
      name: b.name.trim(),
      category: b.category || 'Marquee & Banquet Hall',
      city: b.city || 'Lahore',
      area: b.area || 'Main Boulevard',
      ownerName: b.ownerName.trim(),
      phone: b.phone?.trim() || '+92 300 5501920',
      plan: b.plan || 'Growth Plan (5 Services)',
      concurrentLimit: Number(b.concurrentLimit) || 5,
      paymentModes: 'Cash, JazzCash, EasyPaisa, Bank transfer',
      status: b.status || 'Approved',
      verified: (b.status || 'Approved') === 'Approved',
      rating: '4.9',
      reviewsCount: 18,
      priceRange: b.priceRange?.trim() || 'PKR 1,950 / guest',
      capacity: b.capacity?.trim() || 'Up to 600 guests',
      description:
        b.description?.trim() ||
        'Verified celebration studio partner onboarded directly through AppsNation Admin.',
      imageUrl: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
      highlights: ['Verified Studio Profile', 'Direct Host Messaging', 'Transparent Pricing'],
      servicePackages: [],
    };
    store.vendors.unshift(created);
    res.status(201).json({ vendor: created });
  });

  app.post('/api/admin/vendors/:id/status', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body as { status?: 'Approved' | 'Pending Review' | 'Suspended' };
    const vendor = store.vendors.find((v) => v.id === id);
    if (!vendor || !status) {
      res.status(404).json({ error: 'Vendor not found' });
      return;
    }
    vendor.status = status;
    vendor.verified = status === 'Approved';
    res.json({ vendor });
  });

  app.post('/api/admin/campaigns', (req: Request, res: Response) => {
    const b = req.body as Partial<AdminCampaignRecord>;
    if (!b?.vendorName?.trim()) {
      res.status(400).json({ error: 'Vendor name required for campaign' });
      return;
    }
    const created: AdminCampaignRecord = {
      id: `cmp-${Date.now()}`,
      vendorName: b.vendorName.trim(),
      city: b.city?.trim() || 'Lahore',
      placement: b.placement || 'Featured Top',
      dailyBudgetPkr: Math.max(500, Number(b.dailyBudgetPkr) || 1500),
      impressions: 1200,
      clicks: 64,
      status: 'Active',
    };
    store.campaigns.unshift(created);
    res.status(201).json({ campaign: created });
  });

  app.patch('/api/admin/campaigns/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const patch = req.body as Partial<AdminCampaignRecord>;
    const idx = store.campaigns.findIndex((c) => c.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }
    store.campaigns[idx] = { ...store.campaigns[idx], ...patch, id: store.campaigns[idx].id };
    res.json({ campaign: store.campaigns[idx] });
  });

  app.delete('/api/admin/campaigns/:id', (req: Request, res: Response) => {
    store.campaigns = store.campaigns.filter((c) => c.id !== req.params.id);
    res.json({ ok: true });
  });

  app.post('/api/admin/integrations/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const item = store.integrations.find((i) => i.id === id);
    if (!item) {
      res.status(404).json({ error: 'Integration not found' });
      return;
    }
    item.configured = !item.configured;
    res.json({ integration: item, integrations: store.integrations });
  });

  app.post('/api/admin/reset-demo', (_req: Request, res: Response) => {
    store = createInitialState();
    res.json({ ok: true, buildVersion: 18, pinnedIds: store.pinnedIds });
  });

  // Online Font Search Proxy (Google Fonts live metadata + curated calligraphy fallback)
  let cachedGoogleFonts: { family: string; category: string; popularity: number }[] | null = null;
  let cachedGoogleFontsAt = 0;

  const CURATED_WEB_FONTS: { family: string; category: string; popularity: number }[] = [
    { family: 'Great Vibes', category: 'Handwriting', popularity: 1 },
    { family: 'Pinyon Script', category: 'Handwriting', popularity: 2 },
    { family: 'Alex Brush', category: 'Handwriting', popularity: 3 },
    { family: 'Dancing Script', category: 'Handwriting', popularity: 4 },
    { family: 'Sacramento', category: 'Handwriting', popularity: 5 },
    { family: 'Parisienne', category: 'Handwriting', popularity: 6 },
    { family: 'Tangerine', category: 'Handwriting', popularity: 7 },
    { family: 'Allura', category: 'Handwriting', popularity: 8 },
    { family: 'Satisfy', category: 'Handwriting', popularity: 9 },
    { family: 'Marck Script', category: 'Handwriting', popularity: 10 },
    { family: 'Italianno', category: 'Handwriting', popularity: 11 },
    { family: 'Mr De Haviland', category: 'Handwriting', popularity: 12 },
    { family: 'Monsieur La Doulaise', category: 'Handwriting', popularity: 13 },
    { family: 'Herr Von Muellerhoff', category: 'Handwriting', popularity: 14 },
    { family: 'Petit Formal Script', category: 'Handwriting', popularity: 15 },
    { family: 'Rouge Script', category: 'Handwriting', popularity: 16 },
    { family: 'Kaushan Script', category: 'Handwriting', popularity: 17 },
    { family: 'Courgette', category: 'Handwriting', popularity: 18 },
    { family: 'Bad Script', category: 'Handwriting', popularity: 19 },
    { family: 'Yellowtail', category: 'Handwriting', popularity: 20 },
    { family: 'Playfair Display', category: 'Serif', popularity: 21 },
    { family: 'Cormorant Garamond', category: 'Serif', popularity: 22 },
    { family: 'Bodoni Moda', category: 'Serif', popularity: 23 },
    { family: 'Libre Baskerville', category: 'Serif', popularity: 24 },
    { family: 'EB Garamond', category: 'Serif', popularity: 25 },
    { family: 'Lora', category: 'Serif', popularity: 26 },
    { family: 'Merriweather', category: 'Serif', popularity: 27 },
    { family: 'Crimson Pro', category: 'Serif', popularity: 28 },
    { family: 'Prata', category: 'Serif', popularity: 29 },
    { family: 'Cardo', category: 'Serif', popularity: 30 },
    { family: 'Fraunces', category: 'Serif', popularity: 31 },
    { family: 'Gilda Display', category: 'Serif', popularity: 32 },
    { family: 'Italiana', category: 'Serif', popularity: 33 },
    { family: 'Cinzel', category: 'Display', popularity: 34 },
    { family: 'Cinzel Decorative', category: 'Display', popularity: 35 },
    { family: 'Yeseva One', category: 'Display', popularity: 36 },
    { family: 'Abril Fatface', category: 'Display', popularity: 37 },
    { family: 'Marcellus', category: 'Serif', popularity: 38 },
    { family: 'Forum', category: 'Display', popularity: 39 },
    { family: 'Poiret One', category: 'Display', popularity: 40 },
    { family: 'Amiri', category: 'Arabic / Urdu', popularity: 41 },
    { family: 'Aref Ruqaa', category: 'Arabic / Urdu', popularity: 42 },
    { family: 'Noto Nastaliq Urdu', category: 'Arabic / Urdu', popularity: 43 },
    { family: 'Scheherazade New', category: 'Arabic / Urdu', popularity: 44 },
    { family: 'Reem Kufi', category: 'Arabic / Urdu', popularity: 45 },
    { family: 'Gulzar', category: 'Arabic / Urdu', popularity: 46 },
    { family: 'Cairo', category: 'Arabic / Urdu', popularity: 47 },
    { family: 'Manrope', category: 'Sans Serif', popularity: 48 },
    { family: 'Montserrat', category: 'Sans Serif', popularity: 49 },
    { family: 'Plus Jakarta Sans', category: 'Sans Serif', popularity: 50 },
    { family: 'Poppins', category: 'Sans Serif', popularity: 51 },
    { family: 'Outfit', category: 'Sans Serif', popularity: 52 },
    { family: 'Raleway', category: 'Sans Serif', popularity: 53 },
    { family: 'DM Sans', category: 'Sans Serif', popularity: 54 },
    { family: 'Josefin Sans', category: 'Sans Serif', popularity: 55 },
  ];

  app.get('/api/web-search/fonts', async (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || 'All').trim();
    let source: 'google-fonts-live' | 'catalog' = 'catalog';

    const now = Date.now();
    if (!cachedGoogleFonts || now - cachedGoogleFontsAt > 6 * 60 * 60 * 1000) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const r = await fetch('https://fonts.google.com/metadata/fonts', {
          signal: controller.signal,
          headers: { 'User-Agent': 'GetTogetherStudio/1.0' },
        });
        clearTimeout(timer);
        if (r.ok) {
          const raw = await r.text();
          const cleaned = raw.replace(/^\)\]\}'\s*/, '');
          const parsed = JSON.parse(cleaned) as {
            familyMetadataList?: { family: string; category: string; popularity?: number; subsets?: string[] }[];
          };
          if (Array.isArray(parsed.familyMetadataList) && parsed.familyMetadataList.length > 0) {
            cachedGoogleFonts = parsed.familyMetadataList.map((f, idx) => ({
              family: f.family,
              category:
                f.subsets?.includes('arabic') && (f.category === 'Serif' || f.category === 'Display')
                  ? 'Arabic / Urdu'
                  : f.category || 'Sans Serif',
              popularity: f.popularity ?? idx + 1,
            }));
            cachedGoogleFontsAt = now;
          }
        }
      } catch {
        // Use curated catalog seamlessly if remote directory is unreachable
      }
    }

    const list = cachedGoogleFonts && cachedGoogleFonts.length > 0 ? cachedGoogleFonts : CURATED_WEB_FONTS;
    if (cachedGoogleFonts && cachedGoogleFonts.length > 0) source = 'google-fonts-live';

    let matches = list.filter((f) => {
      if (category !== 'All') {
        const catLower = category.toLowerCase();
        if (!f.category.toLowerCase().includes(catLower)) return false;
      }
      if (q) {
        return f.family.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
      }
      return true;
    });

    // Prioritize popular wedding/invitation faces when no query is given
    if (!q && category === 'All') {
      const curatedNames = new Set(CURATED_WEB_FONTS.map((c) => c.family.toLowerCase()));
      const featured = list.filter((f) => curatedNames.has(f.family.toLowerCase()));
      const rest = list.filter((f) => !curatedNames.has(f.family.toLowerCase())).slice(0, 24);
      matches = [...featured, ...rest];
    }

    res.json({
      source,
      totalAvailable: list.length,
      fonts: matches.slice(0, 48),
    });
  });

  // Online Theme & Background Search Proxy (Wikimedia Commons live image search + local fallback)
  app.get('/api/web-search/themes', async (req: Request, res: Response) => {
    const rawQuery = String(req.query.q || 'floral watercolor wedding invitation background').trim();
    const searchQuery = rawQuery || 'floral watercolor invitation background';

    const results: {
      id: string;
      title: string;
      imageUrl: string;
      sourceLabel: string;
      isDark: boolean;
    }[] = [];

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5500);
      const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url|mime&iiurlwidth=800&format=json&origin=*&gsrsearch=${encodeURIComponent(
        searchQuery
      )}`;
      const r = await fetch(apiUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'GetTogetherStudio/1.0 (https://gettogether.appsnation.net)' },
      });
      clearTimeout(timer);

      if (r.ok) {
        const json = (await r.json()) as {
          query?: {
            pages?: Record<
              string,
              {
                pageid: number;
                title: string;
                imageinfo?: { thumburl?: string; url?: string; mime?: string }[];
              }
            >;
          };
        };
        const pages = Object.values(json.query?.pages || {});
        for (const p of pages) {
          const info = p.imageinfo?.[0];
          const mime = info?.mime || '';
          const url = info?.thumburl || info?.url;
          if (!url || !/^https:\/\//i.test(url)) continue;
          if (!/^image\/(jpeg|png|webp)$/i.test(mime)) continue;
          const cleanTitle = p.title
            .replace(/^File:/i, '')
            .replace(/\.[a-z0-9]+$/i, '')
            .replace(/[_-]+/g, ' ')
            .slice(0, 48);
          results.push({
            id: `wiki-${p.pageid}`,
            title: cleanTitle || searchQuery,
            imageUrl: url,
            sourceLabel: 'Wikimedia Commons',
            isDark: /dark|night|navy|emerald|black|velvet|maroon/i.test(cleanTitle),
          });
          if (results.length >= 12) break;
        }
      }
    } catch {
      // Fall back cleanly to studio presets if offline
    }

    res.json({
      query: searchQuery,
      source: results.length > 0 ? 'web-live' : 'studio-catalog',
      results,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`GetTogether studio server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
