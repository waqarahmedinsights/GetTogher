import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  Check,
  ClipboardList,
  Copy,
  Mail,
  QrCode,
  Search,
  Sparkles,
  Star,
  Store,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AppEventRecord, AppGuestRecord, AppVendorModeration } from '../types/appWorkspace';
import { downloadEventCalendarIcs, useEventCountdown } from '../utils/eventCountdown';

interface MobileHomeHubViewProps {
  userName: string;
  events: AppEventRecord[];
  guests: AppGuestRecord[];
  vendors: AppVendorModeration[];
  selectedEventIdx: number;
  onSelectEventAndOpenCard: (idx: number) => void;
  onSelectEventAndOpenPlan: (idx: number) => void;
  onEditEvent: (ev: AppEventRecord) => void;
  onStartCreateEvent: () => void;
  onResumeDraft: (ev: AppEventRecord) => void;
  onDeleteDraft: (ev: AppEventRecord) => Promise<void> | void;
  onSwitchToGuestView: () => void;
  onOpenGuestScanner: () => void;
  onOpenPlanVendors: (category?: string) => void;
  onOpenBrowseTemplates: () => void;
  onSendVendorInquiry: (vendor: AppVendorModeration, inquiryText: string) => Promise<void>;
  onToast: (msg: string) => void;
}

const BROWSE_CATEGORIES = [
  {
    label: 'Venue',
    query: 'Venue',
    image: '/src/assets/images/vendor_marquee_hall_1795762602462.jpg',
  },
  {
    label: 'Makeup',
    query: 'Makeup',
    image: '/src/assets/images/vendor_bridal_makeup_1795762602725.jpg',
  },
  {
    label: 'Photographers',
    query: 'Photo',
    image: '/src/assets/images/vendor_wedding_photography_1795762604810.jpg',
  },
  {
    label: 'Decor',
    query: 'Decor',
    image: '/src/assets/images/einvite_emerald_mehndi_1795762529749.jpg',
  },
  {
    label: 'Catering',
    query: 'Catering',
    image: '/src/assets/images/vendor_floral_catering_1795762603241.jpg',
  },
  {
    label: 'Henna Artist',
    query: 'Henna',
    image: '/src/assets/images/tradition_muslim_banner_1795760873996.jpg',
  },
  {
    label: 'Car Rental',
    query: 'Transport',
    image: '/src/assets/images/couple_illust_gala_1795763752836.jpg',
  },
  {
    label: 'Wedding Stationery',
    query: 'Stationery',
    image: '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg',
  },
  {
    label: 'Music',
    query: 'AV',
    image: '/src/assets/images/einvite_midnight_qawwali_1795762789713.jpg',
  },
] as const;

export function MobileHomeHubView({
  userName,
  events,
  guests,
  vendors,
  selectedEventIdx,
  onSelectEventAndOpenCard,
  onSelectEventAndOpenPlan,
  onEditEvent,
  onStartCreateEvent,
  onResumeDraft,
  onDeleteDraft,
  onSwitchToGuestView,
  onOpenGuestScanner,
  onOpenPlanVendors,
  onOpenBrowseTemplates,
  onSendVendorInquiry,
  onToast,
}: MobileHomeHubViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [dealCategory, setDealCategory] = useState<'All' | 'Venues' | 'Photographers' | 'Makeup'>(
    'All'
  );
  const [availabilityVendor, setAvailabilityVendor] = useState<AppVendorModeration | null>(null);
  const [slotDate, setSlotDate] = useState('2026-12-26');
  const [timeSlot, setTimeSlot] = useState<'Lunch' | 'Dinner' | null>('Dinner');
  const [guestCount, setGuestCount] = useState<number>(200);
  const [selectedPkgIdx, setSelectedPkgIdx] = useState(0);
  const [preferredContact, setPreferredContact] = useState<'In-app chat' | 'Phone Call' | 'WhatsApp'>('In-app chat');
  const [sendingInquiry, setSendingInquiry] = useState(false);

  const firstName = userName.trim().split(/\s+/)[0] || 'Guest';
  const q = searchQuery.trim().toLowerCase();

  const liveUserEvents = useMemo(
    () => events.filter((e) => !e.isSample && e.status === 'published' && e.isActive),
    [events]
  );

  const publishedOrFirstEvent = useMemo(() => {
    const selected = events[selectedEventIdx];
    if (selected && !selected.isSample && selected.status === 'published' && selected.isActive) {
      return selected;
    }
    return liveUserEvents[0];
  }, [events, selectedEventIdx, liveUserEvents]);

  const countdown = useEventCountdown(publishedOrFirstEvent?.date || '');

  const draftEvents = useMemo(
    () => events.filter((e) => e.status === 'draft' || e.isSample),
    [events]
  );

  const filteredEvents = useMemo(() => {
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.couple.toLowerCase().includes(q) ||
        ev.tradition.toLowerCase().includes(q) ||
        ev.eventCode.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q)
    );
  }, [events, q]);

  const filteredVendors = useMemo(() => {
    if (!q) return [];
    return vendors.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q)
    );
  }, [vendors, q]);

  const approvedVendors = useMemo(
    () => vendors.filter((v) => v.status === 'Approved'),
    [vendors]
  );

  const dealVendors = useMemo(() => {
    const base = approvedVendors.length > 0 ? approvedVendors : vendors;
    if (dealCategory === 'All') return base.slice(0, 4);
    const key =
      dealCategory === 'Venues' ? 'venue' : dealCategory === 'Photographers' ? 'photo' : 'makeup';
    const matched = base.filter((v) => v.category.toLowerCase().includes(key));
    return (matched.length > 0 ? matched : base).slice(0, 3);
  }, [approvedVendors, vendors, dealCategory]);

  // Dynamic Celebration Journey Completion Check (ignores sample events until user adds info)
  const journeySteps = useMemo(() => {
    const userEvents = events.filter((e) => !e.isSample);
    const hasEvent = userEvents.length > 0;
    const hasDesign = userEvents.some((e) => e.status === 'published' || Boolean(e.wording));
    const userEventCodes = new Set(userEvents.map((e) => e.eventCode.toLowerCase()));
    const userGuests = guests.filter((g) => userEventCodes.has(g.eventCode.toLowerCase()));
    const hasGuests = userGuests.length > 0;
    const hasLiveInvite = userEvents.some((e) => e.isActive);
    const hasConfirmed = userGuests.some((g) => g.status === 'Confirmed');

    return [
      { num: 1, title: 'Create your event', done: hasEvent },
      { num: 2, title: 'Choose a design', done: hasDesign },
      { num: 3, title: 'Add guests', done: hasGuests },
      { num: 4, title: 'Send invitations', done: hasLiveInvite },
      { num: 5, title: 'Track RSVPs', done: hasConfirmed },
      { num: 6, title: 'Celebrate & share photos', done: false },
    ];
  }, [events, guests]);

  return (
    <div className="space-y-5">
      {/* Greeting + Search Bar */}
      <div className="space-y-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#6d1220]">
            Hello, {firstName}
          </h1>
          <p className="text-xs text-[#5c5054] mt-0.5">
            Plan it, invite them, celebrate together.
          </p>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#8a7c80] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, vendors, designs..."
            aria-label="Search events, vendors, and designs"
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white border border-[#e8dfe0] rounded-2xl focus:outline-none focus:border-[#6d1220]"
          />
        </div>
      </div>

      {/* Search Matches for Vendors */}
      {filteredVendors.length > 0 && (
        <div className="bg-white border border-[#e8dfe0] rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6d1220]">Matching Vendors</span>
            <button
              type="button"
              onClick={() => onOpenPlanVendors(searchQuery)}
              className="text-[11px] font-semibold text-[#6d1220] hover:underline cursor-pointer"
            >
              Open Directory &rarr;
            </button>
          </div>
          {filteredVendors.slice(0, 3).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setAvailabilityVendor(v)}
              className="w-full p-2.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-left flex items-center justify-between gap-2 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1e1719] truncate">{v.name}</div>
                <div className="text-[11px] text-[#5c5054] truncate">
                  {v.category} &middot; {v.city}
                </div>
              </div>
              <Store className="w-4 h-4 text-[#6d1220] shrink-0" />
            </button>
          ))}
        </div>
      )}

      {/* 2x2 Thumb-Zone Quick Actions */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onStartCreateEvent}
          className="gt-tactile min-h-[68px] p-2 rounded-2xl bg-white border border-[#e8dfe0] hover:border-[#6d1220] flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer shadow-2xs"
        >
          <span className="w-8 h-8 rounded-xl bg-[#fdf0f3] text-[#6d1220] flex items-center justify-center">
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-[11px] font-semibold text-[#1e1719] leading-tight">New Event</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!publishedOrFirstEvent) {
              onStartCreateEvent();
              return;
            }
            const link = `${window.location.origin}/e/${publishedOrFirstEvent.eventCode}`;
            navigator.clipboard?.writeText(link).catch(() => {});
            onToast(`Invite link copied for ${publishedOrFirstEvent.couple}.`);
          }}
          className="gt-tactile min-h-[68px] p-2 rounded-2xl bg-white border border-[#e8dfe0] hover:border-[#6d1220] flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer shadow-2xs"
        >
          <span className="w-8 h-8 rounded-xl bg-[#f8efdb] text-[#926b14] flex items-center justify-center">
            <Copy className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-[11px] font-semibold text-[#1e1719] leading-tight">Share Link</span>
        </button>

        <button
          type="button"
          onClick={onOpenGuestScanner}
          className="gt-tactile min-h-[68px] p-2 rounded-2xl bg-white border border-[#e8dfe0] hover:border-[#6d1220] flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer shadow-2xs"
        >
          <span className="w-8 h-8 rounded-xl bg-[#ecfdf5] text-[#0e7a5f] flex items-center justify-center">
            <QrCode className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-[11px] font-semibold text-[#1e1719] leading-tight">Scan QR</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const idx = publishedOrFirstEvent
              ? events.findIndex((e) => e.id === publishedOrFirstEvent.id)
              : 0;
            onSelectEventAndOpenPlan(Math.max(0, idx));
          }}
          className="gt-tactile min-h-[68px] p-2 rounded-2xl bg-white border border-[#e8dfe0] hover:border-[#6d1220] flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer shadow-2xs"
        >
          <span className="w-8 h-8 rounded-xl bg-[#faf6f4] text-[#6d1220] flex items-center justify-center">
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-[11px] font-semibold text-[#1e1719] leading-tight">Checklist</span>
        </button>
      </div>

      {/* MAROON "UP NEXT" HERO LIVE COUNTDOWN BANNER (Only when user has an active published event) */}
      {!publishedOrFirstEvent ? (
        <section
          aria-label="Create your first live event"
          className="gt-royal-surface rounded-3xl text-white p-5 space-y-3 shadow-md border border-[#dcba6d]/25"
        >
          <div className="text-[11px] font-bold tracking-wide text-[#dcba6d]">
            Ready When You Are
          </div>
          <h2 className="font-serif text-xl font-bold text-white leading-snug">
            No live event active yet
          </h2>
          <p className="text-xs text-[#f3dde2] leading-relaxed">
            Sample templates stay paused in Drafts until you add your own names, date, and venue.
          </p>
          <button
            type="button"
            onClick={onStartCreateEvent}
            className="gt-tactile min-h-[44px] px-5 py-2.5 rounded-xl bg-gold-gradient text-[#2b1904] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
            <span>Add Your Event Info</span>
          </button>
        </section>
      ) : (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Up next celebration"
          className="gt-royal-surface rounded-3xl text-white p-5 space-y-4 shadow-md border border-[#dcba6d]/25"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-wide text-[#dcba6d]">
              {countdown.isToday ? 'Celebrating Today' : 'Up Next Celebration'}
            </span>
            <button
              type="button"
              onClick={() => {
                downloadEventCalendarIcs(publishedOrFirstEvent);
                onToast(`Added ${publishedOrFirstEvent.couple} to your calendar (.ics).`);
              }}
              className="gt-tactile min-h-[32px] px-2.5 py-1 rounded-lg bg-white/12 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <Calendar className="w-3 h-3 text-[#dcba6d]" aria-hidden="true" />
              <span>Save Date</span>
            </button>
          </div>

          <div className="flex items-center gap-3.5">
            <img
              src={
                publishedOrFirstEvent.bgImageUrl ||
                '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg'
              }
              alt={publishedOrFirstEvent.couple}
              className="w-16 h-16 rounded-2xl object-cover border border-[#dcba6d]/40 shrink-0 shadow-xs"
            />
            <div className="min-w-0">
              <div className="font-serif italic text-xl font-bold text-white truncate">
                {publishedOrFirstEvent.couple}
              </div>
              <div className="text-xs text-[#f3dde2] truncate mt-0.5">
                {publishedOrFirstEvent.date} &middot; {publishedOrFirstEvent.city}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              { val: countdown.days, label: 'days' },
              { val: countdown.hours, label: 'hours' },
              { val: countdown.minutes, label: 'mins' },
              { val: countdown.seconds, label: 'secs' },
            ].map((unit) => (
              <div
                key={unit.label}
                className="rounded-2xl bg-white/12 border border-white/12 py-2.5 px-1.5 text-center backdrop-blur-xs"
              >
                <div className="font-serif text-lg sm:text-xl font-bold tabular-nums leading-tight">
                  {unit.val}
                </div>
                <div className="text-[10px] text-[#f3dde2]">{unit.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={() => {
                const idx = events.findIndex((e) => e.id === publishedOrFirstEvent.id);
                onSelectEventAndOpenCard(Math.max(0, idx));
              }}
              className="gt-tactile gt-shimmer-btn min-h-[44px] py-2 px-3 rounded-xl bg-white text-[#6d1220] text-xs font-bold cursor-pointer hover:bg-[#fdf8f5] inline-flex items-center justify-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Card</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const idx = events.findIndex((e) => e.id === publishedOrFirstEvent.id);
                onSelectEventAndOpenPlan(Math.max(0, idx));
              }}
              className="gt-tactile min-h-[44px] py-2 px-3 rounded-xl bg-[#dcba6d] text-[#2b1904] text-xs font-bold cursor-pointer hover:brightness-105 inline-flex items-center justify-center gap-1.5"
            >
              <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Plan &amp; Guests</span>
            </button>
          </div>
        </motion.section>
      )}

      {/* Your Celebration Journey (6 Steps) */}
      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-3 shadow-xs">
        <h2 className="font-serif text-lg font-bold text-[#6d1220]">
          Your celebration journey
        </h2>

        <div className="divide-y divide-[#f1e9ea]">
          {journeySteps.map((st) => (
            <div key={st.num} className="py-2.5 flex items-center gap-3 text-xs sm:text-sm">
              <span
                className={`w-6 h-6 rounded-full font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                  st.done
                    ? 'bg-[#c19a4b] text-white'
                    : 'border border-[#c19a4b] bg-[#fdf9f0] text-[#b45309]'
                }`}
              >
                {st.done ? <Check className="w-3.5 h-3.5" /> : st.num}
              </span>
              <span className={st.done ? 'text-[#5c5054]' : 'text-[#1e1719]'}>
                <strong className="font-bold">Step {st.num}:</strong> {st.title}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onStartCreateEvent}
          className="w-full min-h-[46px] py-2.5 px-5 rounded-full bg-maroon-gradient text-white text-xs sm:text-sm font-bold cursor-pointer hover:brightness-110 shadow-sm inline-flex items-center justify-center gap-2"
        >
          <CalendarPlus className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
          <span>{events.length > 0 ? 'Create a new event' : 'Start your first event'}</span>
        </button>
      </div>

      {/* Drafts & Sample Templates (Click anywhere to add your info & edit) */}
      {draftEvents.length > 0 && (
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-[#6d1220]">Drafts &amp; Templates</h2>
            <span className="text-[11px] text-[#5c5054]">Tap any card to edit</span>
          </div>
          <div className="space-y-2.5">
            {draftEvents.map((ev) => (
              <div
                key={ev.id}
                role="button"
                tabIndex={0}
                onClick={() => onEditEvent(ev)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEditEvent(ev);
                  }
                }}
                className="p-3 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] hover:border-[#6d1220] flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#1e1719] truncate">{ev.couple}</div>
                  <div className="text-[11px] text-[#5c5054] truncate">
                    {ev.isSample ? 'Sample template · Tap to add your info' : `${ev.eventTypeLabel} · ${ev.eventCode}`}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onResumeDraft(ev);
                    }}
                    className="min-h-[36px] px-4 py-1.5 rounded-full bg-[#6d1220] text-white text-xs font-bold cursor-pointer"
                  >
                    {ev.isSample ? 'Add Info' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void onDeleteDraft(ev);
                    }}
                    aria-label={`Delete draft ${ev.couple}`}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white border border-[#e8dfe0] hover:border-[#6d1220] text-xs font-semibold text-[#6d1220] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My Events + Join With Invite Code Button */}
      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-3.5 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-[#6d1220]">My Events</h2>
          <button
            type="button"
            onClick={onSwitchToGuestView}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0e7a5f] cursor-pointer hover:underline"
          >
            <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Guest Passes</span>
          </button>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#faf6f4] border border-dashed border-[#e8dfe0] text-center space-y-3">
            <div className="text-xs text-[#5c5054]">
              {q ? `No events match "${searchQuery}".` : 'No events yet.'}
            </div>
            <button
              type="button"
              onClick={onStartCreateEvent}
              className="min-h-[42px] px-5 py-2 rounded-full bg-maroon-gradient text-white text-xs font-bold cursor-pointer"
            >
              Create an event
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredEvents.map((ev) => {
              const originalIdx = events.findIndex((item) => item.id === ev.id);
              const isSelected = originalIdx === selectedEventIdx;
              const eventGuestCount = guests.filter(
                (g) => g.eventCode.toLowerCase() === ev.eventCode.toLowerCase()
              ).length;
              const confirmedCount = guests.filter(
                (g) =>
                  g.eventCode.toLowerCase() === ev.eventCode.toLowerCase() &&
                  g.status === 'Confirmed'
              ).length;

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onEditEvent(ev)}
                  className={`w-full p-3 rounded-2xl border text-left transition-colors flex items-center gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-[#fdf7f3] border-[#6d1220]'
                      : 'bg-[#faf6f4] border-[#e8dfe0] hover:border-[#6d1220]'
                  }`}
                >
                  <img
                    src={ev.bgImageUrl || '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg'}
                    alt={ev.couple}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#e8dfe0]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-[#1e1719] truncate">{ev.couple}</div>
                    <div className="text-[11px] text-[#5c5054] truncate">
                      {ev.eventTypeLabel} &middot; {ev.city} &middot;{' '}
                      {ev.isSample ? 'Sample (Disabled)' : ev.isActive ? 'Live' : 'Draft'}
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-[#6d1220] tabular-nums">
                      {ev.isSample
                        ? 'Tap to add your own details & enable'
                        : `${eventGuestCount || ev.confirmedGuests + ev.pendingGuests} guests · ${confirmedCount || ev.confirmedGuests} confirmed`}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#6d1220] shrink-0">Edit</span>
                  <ArrowRight className="w-4 h-4 text-[#8a7c80] shrink-0" />
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={onOpenGuestScanner}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-white border border-[#6d1220] text-[#6d1220] text-xs font-bold hover:bg-[#fdf0f3] cursor-pointer inline-flex items-center justify-center gap-1.5"
        >
          <QrCode className="w-4 h-4" aria-hidden="true" />
          <span>Join with invite code or scan QR</span>
        </button>
      </div>

      {/* Browse by Category (3x3 Circular Grid Matching Screenshot) */}
      <section className="space-y-3" aria-label="Browse vendors by category">
        <h2 className="font-serif text-lg font-bold text-[#6d1220]">Browse by category</h2>
        <div className="grid grid-cols-3 gap-3.5">
          {BROWSE_CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => onOpenPlanVendors(cat.query)}
              className="flex flex-col items-center gap-1.5 text-center group cursor-pointer"
            >
              <div className="w-20 h-20 rounded-full p-0.5 border-2 border-[#e5d4be] group-hover:border-[#6d1220] overflow-hidden shadow-xs transition-colors">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <span className="text-[11px] font-semibold text-[#1e1719] leading-tight">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Card Designs Banner (Matching Screenshot) */}
      <div className="bg-white border border-[#e8dfe0] rounded-3xl p-5 space-y-3 shadow-xs">
        <h2 className="font-serif text-lg font-bold text-[#6d1220]">Card designs</h2>
        <p className="text-xs text-[#5c5054] leading-relaxed">
          100 ready-made card designs for every event — Mehndi, Nikah, Baraat, Walima, Birthday,
          Corporate and more. Pick a template and customize in one tap.
        </p>
        <button
          type="button"
          onClick={onOpenBrowseTemplates}
          className="w-full min-h-[44px] py-2.5 px-5 rounded-full bg-maroon-gradient text-white text-xs font-bold cursor-pointer hover:brightness-110 inline-flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#dcba6d]" aria-hidden="true" />
          <span>Browse templates</span>
        </button>
      </div>

      {/* Deals & Discounts (Inspired by 2nd Reference App) */}
      <section className="space-y-3" aria-label="Exclusive deals and discounts">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-[#6d1220]">Deals &amp; Discounts</h2>
          <button
            type="button"
            onClick={() => onOpenPlanVendors()}
            className="text-xs font-semibold text-[#6d1220] hover:underline cursor-pointer"
          >
            View all &rarr;
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {(['All', 'Venues', 'Photographers', 'Makeup'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setDealCategory(cat)}
              className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-semibold cursor-pointer shrink-0 ${
                dealCategory === cat
                  ? 'bg-[#6d1220] text-white'
                  : 'bg-white text-[#5c5054] border border-[#e8dfe0]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {dealVendors.map((v, idx) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setAvailabilityVendor(v)}
              className="w-48 shrink-0 rounded-2xl bg-white border border-[#e8dfe0] overflow-hidden text-left hover:border-[#6d1220] transition-colors cursor-pointer"
            >
              <div className="relative h-28 bg-[#faf6f4]">
                <img
                  src={v.imageUrl || '/src/assets/images/vendor_marquee_hall_1795762602462.jpg'}
                  alt={v.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/95 text-[#6d1220] text-[10px] font-bold inline-flex items-center gap-1 shadow-xs">
                  <Tag className="w-2.5 h-2.5" />
                  {idx % 2 === 0 ? '15% off' : 'PKR 15,000 off'}
                </span>
              </div>
              <div className="p-3 space-y-1">
                <div className="font-bold text-xs text-[#1e1719] truncate">{v.name}</div>
                <div className="flex items-center justify-between text-[11px] text-[#5c5054]">
                  <span className="truncate">{v.city}</span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-[#b45309]">
                    <Star className="w-3 h-3 fill-current" />
                    {v.rating || '4.8'}
                  </span>
                </div>
                <div className="text-[11px] font-bold text-[#0e7a5f]">
                  {v.priceRange || 'From PKR 35,000'}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Viewed Strip (Click to edit directly) */}
      {events.length > 0 && (
        <section className="space-y-2.5" aria-label="Recently viewed events">
          <h2 className="font-serif text-lg font-bold text-[#6d1220]">Recently Viewed</h2>
          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
            {events.slice(0, 3).map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onEditEvent(ev)}
                className="w-36 shrink-0 rounded-2xl bg-white border border-[#e8dfe0] hover:border-[#6d1220] overflow-hidden text-left cursor-pointer transition-colors"
              >
                <img
                  src={ev.bgImageUrl || '/src/assets/images/einvite_maroon_nikah_1795762527867.jpg'}
                  alt={ev.couple}
                  className="w-full h-20 object-cover"
                />
                <div className="p-2.5">
                  <div className="font-bold text-xs text-[#1e1719] truncate">{ev.couple}</div>
                  <div className="text-[10px] text-[#5c5054] truncate">
                    {ev.isSample ? 'Tap to edit' : ev.eventCode}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Quick Guest Wallet Banner */}
      <button
        type="button"
        onClick={onSwitchToGuestView}
        className="w-full p-4 rounded-2xl bg-[#4a0c16] text-white text-left flex items-center justify-between gap-3 cursor-pointer hover:brightness-110"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#dcba6d]/20 border border-[#dcba6d]/40 flex items-center justify-center text-[#dcba6d] shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#dcba6d]">Invited to an event?</div>
            <div className="text-xs text-[#ecd9e0] truncate">
              Switch to Guest View to scan QR, paste link, or RSVP
            </div>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-[#dcba6d] shrink-0" />
      </button>

      {/* Check Availability & Compare Vendor Animated Bottom Sheet */}
      <AnimatePresence>
        {availabilityVendor && (() => {
          const tiers = [
            { name: 'Bronze Menu', perHead: 2000 },
            { name: 'Silver Menu', perHead: 2500 },
            { name: 'Golden Menu', perHead: 3400 },
          ];
          const pickedTier = tiers[selectedPkgIdx] ?? tiers[0];
          const estTotal = pickedTier.perHead * guestCount;
          const comparableVendors = vendors.filter((v) => v.id !== availabilityVendor.id).slice(0, 2);

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
              role="dialog"
              aria-modal="true"
              aria-label="Check vendor availability"
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl p-5 pt-3 space-y-4 border border-[#e8dfe0] shadow-2xl"
              >
                <div className="w-10 h-1.5 bg-[#e8dfe0] rounded-full mx-auto mb-1 sm:hidden" />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#6d1220] truncate">
                      {availabilityVendor.name} &middot; {availabilityVendor.city}
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#1e1719]">
                      Check Availability
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAvailabilityVendor(null)}
                    aria-label="Close availability sheet"
                    className="w-9 h-9 rounded-full bg-[#faf6f4] flex items-center justify-center text-[#5c5054] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

              <div className="p-3.5 rounded-2xl bg-[#faf6f4] border border-[#e8dfe0] space-y-3">
                <label className="block">
                  <span className="block text-xs font-semibold text-[#5c5054] mb-1">
                    Event Date
                  </span>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#6d1220] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={slotDate}
                      onChange={(e) => setSlotDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#e8dfe0] rounded-xl font-mono"
                    />
                  </div>
                </label>

                <div>
                  <span className="block text-xs font-semibold text-[#5c5054] mb-1.5">
                    Time slot
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Lunch', 'Dinner'] as const).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                          timeSlot === slot
                            ? 'bg-[#6d1220] text-white border-[#6d1220]'
                            : 'bg-white text-[#1e1719] border-[#e8dfe0]'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#5c5054] mb-1.5">
                    Select number of guests ({guestCount})
                  </span>
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {[100, 150, 200, 250, 300].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setGuestCount(num)}
                        className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-bold font-mono cursor-pointer shrink-0 ${
                          guestCount === num
                            ? 'bg-[#6d1220] text-white'
                            : 'bg-white border border-[#e8dfe0] text-[#1e1719]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bronze / Silver / Golden Tier Selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#1e1719]">Select Menu / Package</span>
                  <span className="text-xs font-mono font-bold text-[#0e7a5f]">
                    Est: PKR {estTotal.toLocaleString()}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {tiers.map((pkg, i) => (
                    <button
                      key={pkg.name}
                      type="button"
                      onClick={() => setSelectedPkgIdx(i)}
                      className={`p-2.5 rounded-2xl border text-left cursor-pointer ${
                        selectedPkgIdx === i
                          ? 'border-[#6d1220] bg-[#fdf7f3]'
                          : 'border-[#e8dfe0] bg-[#faf6f4]'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#6d1220] truncate">
                        {pkg.name}
                      </div>
                      <div className="text-xs font-mono font-bold text-[#1e1719] mt-0.5">
                        PKR {pkg.perHead.toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferred Contact Option */}
              <div>
                <span className="block text-xs font-semibold text-[#5c5054] mb-1.5">
                  Preferred contact option
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['In-app chat', 'Phone Call', 'WhatsApp'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPreferredContact(opt)}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                        preferredContact === opt
                          ? 'bg-[#4a0c16] text-white border-[#4a0c16]'
                          : 'bg-[#faf6f4] text-[#5c5054] border-[#e8dfe0]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compare with Similar Vendors */}
              {comparableVendors.length > 0 && (
                <div className="pt-2 border-t border-[#e8dfe0] space-y-2">
                  <div className="text-[11px] font-bold text-[#5c5054]">
                    Compare with similar ({guestCount} guests)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {comparableVendors.map((alt) => (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => setAvailabilityVendor(alt)}
                        className="p-2.5 rounded-xl bg-[#faf6f4] border border-[#e8dfe0] text-left hover:border-[#6d1220] cursor-pointer"
                      >
                        <div className="text-xs font-bold text-[#1e1719] truncate">{alt.name}</div>
                        <div className="text-[10px] text-[#5c5054] inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current text-[#c19a4b]" aria-hidden="true" />
                          <span>{alt.rating || '4.8'} &middot; {alt.city}</span>
                        </div>
                        <div className="text-[11px] font-bold text-[#6d1220] mt-1">
                          Check Availability
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

                <button
                  type="button"
                  disabled={sendingInquiry}
                  onClick={() => {
                    const chosenSlot = timeSlot || 'Dinner';
                    const inquiryText = `Availability Inquiry (${preferredContact}) — Date: ${slotDate} · Slot: ${chosenSlot} · Guests: ${guestCount} · Package: ${pickedTier.name} · Est. Total: PKR ${estTotal.toLocaleString()}`;
                    setSendingInquiry(true);
                    void onSendVendorInquiry(availabilityVendor, inquiryText)
                      .then(() => {
                        setAvailabilityVendor(null);
                      })
                      .catch(() => {
                        onToast('Could not send inquiry. Please try again.');
                      })
                      .finally(() => setSendingInquiry(false));
                  }}
                  className="gt-tactile gt-shimmer-btn w-full min-h-[44px] py-2.5 px-5 rounded-xl bg-maroon-gradient text-white text-xs font-bold cursor-pointer hover:brightness-110 disabled:opacity-60"
                >
                  {sendingInquiry ? 'Sending Inquiry...' : 'Send Availability & Pricing Inquiry'}
                </button>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
