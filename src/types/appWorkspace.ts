export type EventTraditionType =
  | 'Muslim'
  | 'Corporate'
  | 'Hindu'
  | 'Sikh'
  | 'Christian'
  | 'Birthday & More';

export type EventLanguageCode = 'en' | 'ur' | 'hi' | 'ar' | 'pa' | 'fr' | 'es';

export type EventFontFamily =
  | 'serif-editorial'
  | 'calligraphic'
  | 'cormorant-arch'
  | 'copperplate-script'
  | 'brush-romance'
  | 'vogue-bodoni'
  | 'modern-sans'
  | 'heritage-display';

export type EventColorThemeId =
  | 'maroon-gold'
  | 'emerald-gold'
  | 'blush-rose'
  | 'sage-botanical'
  | 'dusty-rose-gold'
  | 'terracotta-ivory'
  | 'saffron-crimson'
  | 'navy-champagne'
  | 'velvet-plum'
  | 'corporate-slate';

export type EventAnimationStyle =
  | 'wax-flip'
  | 'silk-glide'
  | 'gold-bloom'
  | 'royal-folio';

export interface EventFunctionItem {
  id: string;
  title: string;
  time: string;
  gate: string;
  enabled: boolean;
}

export interface WelcomeMemberItem {
  id: string;
  name: string;
  phone: string;
  role: string;
}

export interface EventOptionalFeatures {
  dressCode: boolean;
  mealPreference: boolean;
  salami: boolean;
  giftRegistry: boolean;
}

export interface GiftRegistryItem {
  id: string;
  title: string;
  category: string;
  pricePkr: number;
  vendorId?: string;
  vendorName?: string;
  imageUrl?: string;
  purchaseUrl?: string;
  notes?: string;
  claimedBy?: string;
}

export interface SocialShareMeta {
  thumbnailUrl?: string;
  description?: string;
}

export interface StagePin {
  id: string;
  label: string;
  zone: string;
  xPct: number;
  yPct: number;
}

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  owner: string;
  location: string;
}

export interface GuestbookEntry {
  id: string;
  eventCode: string;
  guestName: string;
  message: string;
  audioDataUrl?: string;
  createdAt: string;
}

export interface MoodboardPin {
  id: string;
  eventId: string;
  cardId: string;
  themeName: string;
  imageUrl: string;
  note: string;
  addedBy: string;
  createdAt: string;
}

export interface AppEventRecord {
  id: string;
  eventCode: string;
  title: string;
  tradition: EventTraditionType;
  eventTypeLabel: string;
  eventMode: 'single' | 'combine';
  status: 'draft' | 'published';
  isActive: boolean;
  isSample?: boolean;
  language: EventLanguageCode;
  couple: string;
  date: string;
  venue: string;
  venueMode: 'registered' | 'custom';
  city: string;
  cardTemplateId: string;
  dressCode: string;
  wording: string;
  fontFamily: EventFontFamily;
  customFontName?: string;
  colorTheme: EventColorThemeId;
  customBgHex?: string;
  customAccentHex?: string;
  animationStyle: EventAnimationStyle;
  bgImageUrl: string;
  songId: string;
  songTitle: string;
  welcomeMembers: WelcomeMemberItem[];
  functions: EventFunctionItem[];
  mapLat: number;
  mapLng: number;
  confirmedGuests: number;
  pendingGuests: number;
  enabledOptions?: EventOptionalFeatures;
  salamiAccount?: string;
  giftRegistryItems?: GiftRegistryItem[];
  socialMeta?: SocialShareMeta;
  venueMapImageUrl?: string;
  stagePins?: StagePin[];
  timelineItems?: TimelineItem[];
}

export type SmartGuestGroupTag =
  | 'Bride Family'
  | 'Groom Family'
  | 'Friend Circle'
  | 'Cultural Affinity'
  | 'Corporate VIP';

export interface AppGuestRecord {
  id: string;
  eventCode: string;
  name: string;
  familySide: 'Bride Side' | 'Groom Side' | 'Mutual Friends' | 'VIP Corporate';
  groupTag?: SmartGuestGroupTag;
  city?: string;
  aiBio?: string;
  ceremony: string;
  seats: number;
  status: 'Confirmed' | 'Pending' | 'Declined';
  dietary: string;
  tableNumber: string;
  updatedAt: string;
  checkInCode?: string;
}

export interface BudgetItemRecord {
  id: string;
  eventId: string;
  category: string;
  title: string;
  estimatedPkr: number;
  paidPkr: number;
  status: 'Paid' | 'Deposit Paid' | 'Planned';
  vendorName?: string;
}

export interface TodoItemRecord {
  id: string;
  eventId: string;
  title: string;
  assignee: string;
  dueLabel: string;
  priority: 'High' | 'Normal';
  completed: boolean;
}

export interface VendorChatMessage {
  id: string;
  vendorId: string;
  sender: 'host' | 'vendor';
  text: string;
  sentAt: string;
}

export interface AppVendorBooking {
  id: string;
  title: string;
  client: string;
  city: string;
  date: string;
  amount: string;
  status: 'pending' | 'accepted' | 'declined';
}

export interface VendorServicePackage {
  id: string;
  name: string;
  category: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Signature';
  originalPricePkr: number;
  discountedPricePkr: number;
  discountBadge: string;
  description: string;
  imageUrl: string;
  active: boolean;
}

export interface AppVendorModeration {
  id: string;
  name: string;
  category: string;
  city: string;
  area?: string;
  ownerName: string;
  phone: string;
  plan: string;
  concurrentLimit?: number;
  paymentModes?: string;
  status: 'Approved' | 'Pending Review' | 'Suspended';
  verified: boolean;
  rating?: string;
  reviewsCount?: number;
  priceRange?: string;
  capacity?: string;
  description?: string;
  imageUrl?: string;
  highlights?: string[];
  servicePackages?: VendorServicePackage[];
  bookedDates?: string[];
}

export interface AppReferralRecord {
  id: string;
  referredName: string;
  referralType: 'Vendor Partner' | 'Wedding Host Booking';
  city: string;
  phone: string;
  date: string;
  status: 'Onboarded' | 'Booking Confirmed' | 'Invite Sent';
  commissionPkr: number;
}

export interface AppStatePayload {
  events: AppEventRecord[];
  guests: AppGuestRecord[];
  budgets: BudgetItemRecord[];
  todos: TodoItemRecord[];
  chats: VendorChatMessage[];
  bookings: AppVendorBooking[];
  referrals: AppReferralRecord[];
  vendors: AppVendorModeration[];
  guestbook?: GuestbookEntry[];
  moodboard?: MoodboardPin[];
}

export interface AdminCampaignRecord {
  id: string;
  vendorName: string;
  city: string;
  placement: 'Featured Top' | 'Category Spotlight' | 'Home Banner';
  dailyBudgetPkr: number;
  impressions: number;
  clicks: number;
  status: 'Active' | 'Paused';
}

export interface AdminIntegrationRecord {
  id: string;
  name: string;
  configured: boolean;
  note: string;
  endpointHint?: string;
}

export interface AdminOverviewPayload {
  buildVersion: number;
  packageId: string;
  assetlinksHealthy: boolean;
  kpis: {
    activeEvents: number;
    confirmedRsvpSeats: number;
    verifiedVendors: number;
    pinnedTemplateCount: number;
    pendingReviews: number;
    partnerReferrals: number;
    totalUsersCount: number;
    subscriptionRevenuePkr: number;
  };
  pinnedIds: string[];
  templates: {
    id: string;
    themeName: string;
    tradition: string;
    eventTitle: string;
    pinned: boolean;
    designStyle: string;
  }[];
  events: AppEventRecord[];
  vendors: AppVendorModeration[];
  referrals: AppReferralRecord[];
  campaigns?: AdminCampaignRecord[];
  integrations?: AdminIntegrationRecord[];
}
