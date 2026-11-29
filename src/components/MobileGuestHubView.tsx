import { FormEvent, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Camera,
  ChevronRight,
  Link2,
  QrCode,
  Search,
  Sparkles,
  Star,
  Store,
  Tag,
  X,
} from 'lucide-react';
import { CardDesign } from '../data/cardCatalog';
import { getCategoryCounts, queryCardDatabase } from '../data/largeCatalogDb';
import {
  AppEventRecord,
  AppVendorModeration,
  VendorChatMessage,
} from '../types/appWorkspace';
import { getCoupleMonogram, PinterestDesignStyle, VENUE_LOCATION_PRESETS } from '../types/cardStudio';
import { celebrationAudio } from '../utils/celebrationAudio';
import { CoutureCardBackdrop } from './CoutureCardBackdrop';
import { EnvelopeVideoModal } from './EnvelopeVideoModal';
import { VendorDirectoryAndChat } from './VendorDirectoryAndChat';

interface MobileGuestHubViewProps {
  userName: string;
  savedGuestEvents: AppEventRecord[];
  selectedGuestEvent?: AppEventRecord;
  vendors: AppVendorModeration[];
  chats: VendorChatMessage[];
  onSelectGuestEventAndOpenCard: (eventCode: string) => void;
  onRemoveSavedCard: (eventCode: string) => void;
  onAddCardByInput: (raw: string) => Promise<{ ok: boolean; message: string }>;
  onOpenScanner: () => void;
  onRefreshState: () => Promise<void>;
  onToast: (msg: string) => void;
}

type GuestSubBrowse = 'root' | 'vendors' | 'deals' | 'cards';
type CardCategoryFilter = 'All' | 'Muslim' | 'Corporate' | 'Hindu' | 'Sikh' | 'Christian' | 'Birthday & More';
type StyleFilter = PinterestDesignStyle | 'all';

const STYLE_CHIPS: { id: StyleFilter; label: string }[] = [
  { id: 'all', label: 'All Styles' },
  { id: 'arch-foil', label: 'Arch Foil' },
  { id: 'monogram-crest', label: 'Wax Crest' },
  { id: 'moody-luxe', label: 'Velvet Gold' },
  { id: 'passport-itinerary', label: 'Passport' },
  { id: 'kids-storybook', label: 'Storybook' },
];

export function MobileGuestHubView({
  userName,
  savedGuestEvents,
  selectedGuestEvent,
  vendors,
  chats,
  onSelectGuestEventAndOpenCard,
  onRemoveSavedCard,
  onAddCardByInput,
  onOpenScanner,
  onRefreshState,
  onToast,
}: MobileGuestHubViewProps) {
  const [browseView, setBrowseView] = useState<GuestSubBrowse>('root');
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteInput, setInviteInput] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [cardFilter, setCardFilter] = useState<CardCategoryFilter>('All');
  const [cardStyle, setCardStyle] = useState<StyleFilter>('all');
  const [cardSearch, setCardSearch] = useState('');
  const [cardsLimit, setCardsLimit] = useState(24);
  const [previewCard, setPreviewCard] = useState<CardDesign | null>(null);
  const [previewMusic, setPreviewMusic] = useState(false);
  const [dealSearch, setDealSearch] = useState('');

  const firstName = userName.trim().split(/\s+/)[0] || 'Guest';
  const categoryCounts = useMemo(() => getCategoryCounts(), []);

  const allDiscountDeals = useMemo(() => {
    const q = dealSearch.trim().toLowerCase();
    return vendors
      .flatMap((v) =>
        (v.servicePackages ?? []).map((pkg) => ({
          vendor: v,
          pkg,
        }))
      )
      .filter(({ vendor, pkg }) => {
        if (!q) return true;
        return (
          pkg.name.toLowerCase().includes(q) ||
          pkg.category.toLowerCase().includes(q) ||
          vendor.name.toLowerCase().includes(q) ||
          vendor.city.toLowerCase().includes(q)
        );
      });
  }, [vendors, dealSearch]);

  const cardCatalogResult = useMemo(() => {
    return queryCardDatabase({
      category: cardFilter,
      style: cardStyle === 'all' ? undefined : cardStyle,
      q: cardSearch.trim() || undefined,
      offset: 0,
      limit: cardsLimit,
    });
  }, [cardFilter, cardStyle, cardSearch, cardsLimit]);

  const greetingCards = cardCatalogResult.cards;

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!inviteInput.trim() || inviteBusy) return;
    setInviteBusy(true);
    setInviteError(null);
    const res = await onAddCardByInput(inviteInput);
    setInviteBusy(false);
    if (res.ok) {
      setInviteInput('');
      setShowInviteForm(false);
    } else {
      setInviteError(res.message);
    }
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {browseView === 'vendors' && (
          <motion.div
            key="guest-vendors"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-4"
          >
            <button
              type="button"
              onClick={() => setBrowseView('root')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Guest Home</span>
            </button>

            <VendorDirectoryAndChat
              vendors={vendors}
              chats={chats}
              activeEvent={selectedGuestEvent}
              onRefreshState={onRefreshState}
              onToast={onToast}
            />
          </motion.div>
        )}

        {browseView === 'deals' && (
          <motion.div
            key="guest-deals"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-4"
          >
            <button
              type="button"
              onClick={() => setBrowseView('root')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Guest Home</span>
            </button>

            <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-5 space-y-3 gt-shadow-card">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#6d1220]">
                  Celebration Deals &amp; Offers
                </h2>
                <p className="text-xs text-[#5c5054]">
                  Exclusive vendor discounts curated for GetTogether guests and families.
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#5c5054] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={dealSearch}
                  onChange={(e) => setDealSearch(e.target.value)}
                  placeholder="Search venues, photography, catering deals..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl"
                />
              </div>

              <div className="space-y-3">
                {allDiscountDeals.map(({ vendor, pkg }) => (
                  <div
                    key={pkg.id}
                    className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] flex gap-3 items-center gt-card-lift"
                  >
                    <img
                      src={pkg.imageUrl}
                      alt={pkg.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#6d1220] truncate">
                          {vendor.name} &middot; {vendor.city}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#ecfdf5] text-[#0e7a5f] text-[10px] font-bold shrink-0">
                          {pkg.discountBadge}
                        </span>
                      </div>
                      <div className="font-serif text-sm sm:text-base font-bold text-[#1e1719] truncate">
                        {pkg.name}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-1.5 tabular-nums">
                          <strong className="text-xs sm:text-sm text-[#6d1220]">
                            PKR {pkg.discountedPricePkr.toLocaleString()}
                          </strong>
                          {pkg.originalPricePkr > pkg.discountedPricePkr && (
                            <span className="text-[11px] text-[#8a7c80] line-through">
                              PKR {pkg.originalPricePkr.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setBrowseView('vendors')}
                          className="px-3 py-1 rounded-full bg-[#6d1220] text-white text-[11px] font-bold cursor-pointer"
                        >
                          View Deal
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {browseView === 'cards' && (
          <motion.div
            key="guest-cards"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="space-y-4"
          >
            <button
              type="button"
              onClick={() => setBrowseView('root')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d1220] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Guest Home</span>
            </button>

            <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-5 space-y-3.5 gt-shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#6d1220]">
                    Pure Foil &amp; Stationery Card Library
                  </h2>
                  <p className="text-xs text-[#5c5054]">
                    {categoryCounts.All.toLocaleString()}+ curated typographic designs across every
                    tradition — tap any card for wax-seal animation.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#f8efdb] border border-[#c19a4b]/60 text-[10px] font-bold text-[#6d1220] tabular-nums">
                  {cardCatalogResult.totalMatched ?? greetingCards.length} designs
                </span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#5c5054] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={cardSearch}
                  onChange={(e) => {
                    setCardSearch(e.target.value);
                    setCardsLimit(24);
                  }}
                  placeholder="Search Nikah, Eid, Mehndi, Gala, Kids..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-xl focus:outline-none focus:border-[#6d1220]"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {(
                  ['All', 'Muslim', 'Corporate', 'Hindu', 'Sikh', 'Christian', 'Birthday & More'] as const
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCardFilter(cat);
                      setCardsLimit(24);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                      cardFilter === cat
                        ? 'bg-[#6d1220] text-white'
                        : 'bg-[#faf6f4] text-[#5c5054] border border-[#e8dfe0]'
                    }`}
                  >
                    {cat} ({categoryCounts[cat] ?? 500}+)
                  </button>
                ))}
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {STYLE_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      setCardStyle(chip.id);
                      setCardsLimit(24);
                    }}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer ${
                      cardStyle === chip.id
                        ? 'bg-[#f8efdb] text-[#6d1220] border border-[#c19a4b]'
                        : 'bg-[#faf6f4] text-[#5c5054]'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Pure Foil Cards — ZERO Images on Card */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {greetingCards.map((c) => {
                  const accentInk = c.isDarkCanvas ? '#dcba6d' : c.accentColor || '#6d1220';
                  const monogram = getCoupleMonogram(c.defaultCouple);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setPreviewCard(c)}
                      className="rounded-2xl overflow-hidden border border-[#e8dfe0] text-left cursor-pointer gt-card-lift gt-foil-sweep gt-shadow-card bg-white"
                    >
                      <div
                        className="h-32 relative p-3 flex flex-col justify-between text-center"
                        style={{ color: c.isDarkCanvas ? '#fdf8f5' : c.textColor }}
                      >
                        <CoutureCardBackdrop
                          isDark={c.isDarkCanvas}
                          accentColor={accentInk}
                          designStyle={c.designStyle}
                          tradition={c.tradition}
                          compact
                        />
                        <div className="relative z-10 text-[9px] font-bold uppercase tracking-wider" style={{ color: accentInk }}>
                          {c.tradition}
                        </div>
                        <div className="relative z-10 my-auto space-y-1">
                          <div
                            className="mx-auto w-7 h-7 rounded-full border flex items-center justify-center font-serif text-[10px] font-bold"
                            style={{ borderColor: accentInk, color: accentInk }}
                          >
                            {monogram}
                          </div>
                          <div className="font-serif italic text-xs font-bold line-clamp-1">
                            {c.defaultCouple}
                          </div>
                        </div>
                        <div className="relative z-10 text-[10px] font-semibold line-clamp-1">
                          {c.themeName}
                        </div>
                      </div>
                      <div className="px-2.5 py-2 bg-white border-t border-[#f1e9ea] flex items-center justify-between gap-1 text-[10px] text-[#5c5054]">
                        <span className="truncate">{c.eventTitle}</span>
                        <span className="font-bold text-[#6d1220] shrink-0">Reveal</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {cardCatalogResult.hasMore && (
                <button
                  type="button"
                  onClick={() => setCardsLimit((n) => n + 24)}
                  className="w-full min-h-[42px] py-2.5 rounded-full bg-[#faf6f4] border border-[#6d1220]/35 hover:border-[#6d1220] text-xs font-bold text-[#6d1220] cursor-pointer"
                >
                  Load 24 More Designs ({greetingCards.length} of {cardCatalogResult.totalMatched ?? '500+'})
                </button>
              )}
            </div>
          </motion.div>
        )}

        {browseView === 'root' && (
          <motion.div
            key="guest-root"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="max-w-xl mx-auto space-y-4"
          >
            {/* Editorial Greeting */}
            <div className="px-1">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#6d1220]">
                Hello, {firstName}
              </h1>
              <p className="text-xs sm:text-sm text-[#5c5054] mt-0.5">
                Events you are invited to &mdash; RSVP, send gifts and share passes.
              </p>
            </div>

            {/* Events I'm Invited To */}
            <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-5 space-y-3.5 gt-shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#6d1220]">
                  Events I&rsquo;m Invited To
                </h2>
                <button
                  type="button"
                  onClick={onOpenScanner}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#fdf0f3] text-[#6d1220] text-xs font-bold cursor-pointer hover:bg-[#fae2e8]"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Scan QR</span>
                </button>
              </div>

              {savedGuestEvents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#dcc8cc] bg-[#faf6f4] p-5 text-center text-xs text-[#5c5054] leading-relaxed">
                  No invitations yet. When someone invites you, their event will appear here.
                  <br />
                  You can also join with an invite code below.
                </div>
              ) : (
                <div className="space-y-2">
                  {savedGuestEvents.map((ev) => {
                    const isSelected = selectedGuestEvent?.id === ev.id;
                    return (
                      <div
                        key={ev.id}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all gt-tactile ${
                          isSelected
                            ? 'gt-royal-surface text-white border-[#dcba6d]/55 gt-shadow-card'
                            : 'bg-[#faf6f4] text-[#1e1719] border-[#e8dfe0]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectGuestEventAndOpenCard(ev.eventCode)}
                          className="flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div
                            className={`font-mono text-[10px] font-bold ${
                              isSelected ? 'text-[#dcba6d]' : 'text-[#6d1220]'
                            }`}
                          >
                            {ev.eventCode} &middot; {ev.tradition}
                          </div>
                          <div className="font-serif text-base font-bold truncate">{ev.couple}</div>
                          <div
                            className={`text-xs truncate ${
                              isSelected ? 'text-[#ecd9e0]' : 'text-[#5c5054]'
                            }`}
                          >
                            {ev.date} &middot; {ev.venue}
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSelectGuestEventAndOpenCard(ev.eventCode)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                              isSelected
                                ? 'bg-[#dcba6d] text-[#2b1904]'
                                : 'bg-[#6d1220] text-white'
                            }`}
                          >
                            Open Card
                          </button>
                          {savedGuestEvents.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onRemoveSavedCard(ev.eventCode)}
                              aria-label={`Remove ${ev.couple}`}
                              className={`p-1.5 rounded-lg cursor-pointer ${
                                isSelected ? 'text-[#ecd9e0] hover:bg-white/15' : 'text-[#5c5054]'
                              }`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {showInviteForm ? (
                <form onSubmit={handleJoinSubmit} className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Link2 className="w-3.5 h-3.5 text-[#5c5054] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={inviteInput}
                        onChange={(e) => {
                          setInviteInput(e.target.value);
                          setInviteError(null);
                        }}
                        placeholder="Enter code (GT-849210) or link (/e/GT-774120)"
                        className="w-full pl-8 pr-3 py-2 text-xs bg-[#faf6f4] border border-[#e8dfe0] rounded-full font-mono focus:outline-none focus:border-[#6d1220]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={inviteBusy || !inviteInput.trim()}
                      className="px-4 py-2 rounded-full bg-maroon-gradient text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {inviteBusy ? 'Joining...' : 'Join'}
                    </button>
                  </div>
                  {inviteError && (
                    <div className="text-[11px] font-medium text-[#6d1220] px-2">{inviteError}</div>
                  )}
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowInviteForm(true)}
                  className="gt-tactile w-full min-h-[44px] py-2.5 px-4 rounded-full bg-white border border-[#6d1220] text-[#6d1220] text-xs font-bold hover:bg-[#fdf0f3] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Join with invite code</span>
                </button>
              )}
            </div>

            {/* Browse Card */}
            <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-5 space-y-3 gt-shadow-card">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#6d1220]">Browse</h2>
                <p className="text-xs text-[#5c5054] mt-0.5">
                  Look through vendors, deals, and {categoryCounts.All.toLocaleString()}+ cards for
                  your own celebrations.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setBrowseView('vendors')}
                  className="gt-tactile min-h-[44px] px-2 py-2 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[#6d1220] text-[11px] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Find vendors</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBrowseView('deals')}
                  className="gt-tactile min-h-[44px] px-2 py-2 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[#6d1220] text-[11px] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Deals ({allDiscountDeals.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBrowseView('cards')}
                  className="gt-tactile min-h-[44px] px-2 py-2 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] text-[#6d1220] text-[11px] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">500+ Cards</span>
                </button>
              </div>
            </div>

            {/* Featured Vendors Preview Strip */}
            <div className="bg-white border border-[#e8dfe0] rounded-3xl p-4 sm:p-5 space-y-2.5 gt-shadow-card">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-[#6d1220] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#c19a4b]" />
                  <span>Featured Verified Vendors</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBrowseView('vendors')}
                  className="text-xs font-bold text-[#6d1220] inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <span>See all</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2">
                {vendors.slice(0, 3).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setBrowseView('vendors')}
                    className="gt-card-lift w-full p-2.5 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] flex items-center gap-3 text-left cursor-pointer"
                  >
                    <img
                      src={v.imageUrl || '/src/assets/images/vendor_marquee_hall_1795762602462.jpg'}
                      alt={v.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-serif text-sm font-bold text-[#1e1719] truncate">{v.name}</div>
                      <div className="text-[11px] text-[#5c5054] flex items-center gap-1 truncate">
                        <span className="truncate">{v.category} &middot; {v.city} &middot;</span>
                        <Star className="w-3 h-3 fill-current text-[#c19a4b] shrink-0" aria-hidden="true" />
                        <span>{v.rating || '4.9'}</span>
                      </div>
                      <div className="text-[11px] font-bold text-[#6d1220] truncate">
                        {v.priceRange}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8a7c80] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {previewCard && (
        <EnvelopeVideoModal
          open={Boolean(previewCard)}
          card={previewCard}
          details={{
            couple: previewCard.defaultCouple,
            date: previewCard.defaultDate,
            venue: previewCard.defaultVenue,
            wording: previewCard.invitationWording,
            dressCode: previewCard.dressCode,
            customBgUrl: '',
            mapLocation: VENUE_LOCATION_PRESETS[0],
            events: [
              { id: 'prev-1', title: 'Welcome & Tea', time: '6:30 PM', note: 'Main Gate A' },
              { id: 'prev-2', title: previewCard.eventTitle, time: '7:45 PM', note: 'Grand Hall' },
            ],
          }}
          musicPlaying={previewMusic}
          onToggleMusic={() => {
            if (previewMusic) {
              celebrationAudio.stop();
              setPreviewMusic(false);
            } else {
              celebrationAudio.start();
              setPreviewMusic(true);
            }
          }}
          onOpenWebview={() => {
            celebrationAudio.stop();
            setPreviewMusic(false);
            setPreviewCard(null);
            onToast(`Sign into Host Mode to customize "${previewCard.themeName}".`);
          }}
          onClose={() => {
            celebrationAudio.stop();
            setPreviewMusic(false);
            setPreviewCard(null);
          }}
        />
      )}
    </>
  );
}
