import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Users,
} from 'lucide-react';
import {
  AppEventRecord,
  AppVendorModeration,
  VendorChatMessage,
  VendorServicePackage,
} from '../types/appWorkspace';

interface VendorDirectoryAndChatProps {
  vendors: AppVendorModeration[];
  chats: VendorChatMessage[];
  activeEvent?: AppEventRecord;
  onRefreshState: () => Promise<void>;
  onToast: (msg: string) => void;
}

type VendorDetailSubTab = 'services' | 'packages' | 'reviews' | 'about';

export function VendorDirectoryAndChat({
  vendors,
  chats,
  activeEvent,
  onRefreshState,
  onToast,
}: VendorDirectoryAndChatProps) {
  const [cityFilter, setCityFilter] = useState('All');
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<VendorDetailSubTab>('services');
  const [chatInput, setChatInput] = useState('');
  const [sending, setSending] = useState(false);
  const [bookingBusy, setBookingBusy] = useState(false);

  const cities = ['All', ...Array.from(new Set(vendors.map((v) => v.city)))];
  const filteredVendors = vendors.filter((v) =>
    cityFilter === 'All' ? true : v.city === cityFilter
  );

  const activeVendor = vendors.find((v) => v.id === selectedVendorId) ?? null;
  const activeMessages = activeVendor
    ? chats.filter((c) => c.vendorId === activeVendor.id)
    : [];

  const handleSendChat = async (e: FormEvent, presetMessage?: string) => {
    e.preventDefault();
    const msgToSend = (presetMessage ?? chatInput).trim();
    if (!activeVendor || !msgToSend || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/app/chats/${activeVendor.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: msgToSend,
          eventTitle: activeEvent?.title || 'Upcoming Celebration',
        }),
      });
      if (res.ok) {
        if (!presetMessage) setChatInput('');
        await onRefreshState();
      }
    } finally {
      setSending(false);
    }
  };

  const handleBookVendor = async (pkg?: VendorServicePackage) => {
    if (!activeVendor || bookingBusy) return;
    setBookingBusy(true);
    try {
      const bookingTitle = pkg
        ? `${pkg.name} · ${activeEvent?.title || 'Celebration'}`
        : `${activeVendor.category} · ${activeEvent?.title || 'Celebration'}`;
      const bookingAmount = pkg
        ? `PKR ${pkg.discountedPricePkr.toLocaleString()}`
        : activeVendor.priceRange || 'PKR 85,000';

      const res = await fetch('/api/app/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: bookingTitle,
          client: activeEvent?.couple || 'GetTogether Host',
          city: activeVendor.city,
          date: activeEvent?.date || 'Upcoming Date',
          amount: bookingAmount,
        }),
      });
      if (res.ok) {
        await onRefreshState();
        onToast(`Booking request sent to ${activeVendor.name}!`);
      }
    } finally {
      setBookingBusy(false);
    }
  };

  // Dedicated Vendor Profile Page + Live 1-on-1 Chat View
  if (activeVendor) {
    const packages = activeVendor.servicePackages ?? [];
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedVendorId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d1220] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Vendors Directory</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 7 cols: Full Vendor Profile & Services / Packages / Reviews / About */}
          <div className="lg:col-span-7 bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-xs">
            <div className="h-44 sm:h-52 relative bg-[#24060c]">
              <img
                src={
                  activeVendor.imageUrl ||
                  '/src/assets/images/vendor_marquee_hall_1795762602462.jpg'
                }
                alt={activeVendor.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-[#dcba6d] uppercase tracking-wider">
                    {activeVendor.category} &middot; {activeVendor.city}
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold flex items-center gap-2">
                    <span>{activeVendor.name}</span>
                    {activeVendor.verified && (
                      <ShieldCheck className="w-5 h-5 text-[#dcba6d]" aria-hidden="true" />
                    )}
                  </h3>
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/50 border border-[#dcba6d]/40 text-xs font-bold text-[#fde68a] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{activeVendor.rating || '4.9'}</span>
                  <span className="opacity-75">({activeVendor.reviewsCount || 120})</span>
                </div>
              </div>
            </div>

            {/* Detail Sub-Tabs: Services | Packages & Offers | Reviews | About */}
            <div className="px-4 sm:px-5 pt-3 border-b border-[#e9e1e2] flex gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'services', label: `Services (${packages.length})` },
                  { id: 'packages', label: 'Packages & Offers' },
                  { id: 'reviews', label: 'Reviews' },
                  { id: 'about', label: 'About' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id)}
                  className={`px-3.5 py-2 text-xs font-bold border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
                    detailTab === t.id
                      ? 'border-[#6d1220] text-[#6d1220]'
                      : 'border-transparent text-[#5e5257] hover:text-[#211a1c]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {detailTab === 'services' && (
                <div className="space-y-3">
                  {packages.length === 0 ? (
                    <div className="p-4 rounded-xl bg-[#fdf8f5] border border-[#e9e1e2] text-xs text-[#5e5257]">
                      Base rate: <strong>{activeVendor.priceRange || 'PKR 65,000+'}</strong> &middot;{' '}
                      {activeVendor.capacity || 'Custom guest setup'}
                    </div>
                  ) : (
                    packages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-3 rounded-2xl bg-[#fdf8f5] border border-[#e9e1e2] flex flex-col sm:flex-row gap-3"
                      >
                        <img
                          src={pkg.imageUrl}
                          alt={pkg.name}
                          className="w-full sm:w-28 h-28 sm:h-24 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span className="text-[11px] font-bold text-[#6d1220]">
                                {pkg.category} &middot; {pkg.tier}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#ecfdf5] text-[#0e7a5f] text-[10px] font-bold inline-flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                {pkg.discountBadge}
                              </span>
                            </div>
                            <div className="font-serif text-base font-bold text-[#211a1c] mt-0.5">
                              {pkg.name}
                            </div>
                            <p className="text-xs text-[#5e5257] mt-0.5 leading-snug">
                              {pkg.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="flex items-baseline gap-2 tabular-nums">
                              <span className="font-serif text-base font-bold text-[#6d1220]">
                                PKR {pkg.discountedPricePkr.toLocaleString()}
                              </span>
                              {pkg.originalPricePkr > pkg.discountedPricePkr && (
                                <span className="text-xs text-[#8a7c80] line-through">
                                  PKR {pkg.originalPricePkr.toLocaleString()}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleBookVendor(pkg)}
                              disabled={bookingBusy}
                              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-maroon-gradient text-white text-xs font-bold cursor-pointer hover:brightness-110"
                            >
                              Book Service
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {detailTab === 'packages' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="p-3.5 rounded-2xl border border-[#e9e1e2] bg-white space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold uppercase tracking-wider text-[#6d1220]">
                          {pkg.tier} Tier
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#fdf0f3] text-[#6d1220] font-bold">
                          {pkg.discountBadge}
                        </span>
                      </div>
                      <div className="font-serif text-base font-bold text-[#211a1c]">
                        {pkg.name}
                      </div>
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="font-serif text-lg font-bold text-[#0e7a5f]">
                          PKR {pkg.discountedPricePkr.toLocaleString()}
                        </span>
                        {pkg.originalPricePkr > pkg.discountedPricePkr && (
                          <span className="text-xs text-[#8a7c80] line-through">
                            PKR {pkg.originalPricePkr.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5e5257]">{pkg.description}</p>
                      <button
                        type="button"
                        onClick={(e) =>
                          void handleSendChat(
                            e,
                            `Hello! I am interested in your "${pkg.name}" (${pkg.tier} · PKR ${pkg.discountedPricePkr.toLocaleString()}) package for ${activeEvent?.couple || 'our celebration'}.`
                          )
                        }
                        className="w-full min-h-[36px] rounded-xl bg-[#faf6f4] border border-[#6d1220] text-[#6d1220] text-xs font-bold cursor-pointer hover:bg-[#fdf0f3]"
                      >
                        Request Package in Chat
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {detailTab === 'reviews' && (
                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#fdf8f5] border border-[#e9e1e2] flex items-center justify-between">
                    <div>
                      <div className="font-serif text-2xl font-bold text-[#6d1220]">
                        ★ {activeVendor.rating || '4.9'}
                      </div>
                      <div className="text-[#5e5257]">
                        Based on {activeVendor.reviewsCount || 120} verified celebration reviews
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#ecfdf5] text-[#0e7a5f] font-bold">
                      Verified Partner
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl border border-[#e9e1e2] space-y-1">
                    <div className="font-bold text-[#211a1c]">
                      Saira &amp; Zain &middot; ★★★★★
                    </div>
                    <p className="text-[#5e5257]">
                      Punctual setup, transparent package billing with zero hidden extras, and warm
                      hospitality for our family guests.
                    </p>
                  </div>
                </div>
              )}

              {detailTab === 'about' && (
                <div className="space-y-4">
                  <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-2xl divide-y divide-[#e9e1e2] text-xs">
                    <div className="px-3.5 py-2.5 flex justify-between gap-3">
                      <span className="text-[#5e5257]">Phone</span>
                      <strong className="font-mono text-[#211a1c]">{activeVendor.phone}</strong>
                    </div>
                    <div className="px-3.5 py-2.5 flex justify-between gap-3">
                      <span className="text-[#5e5257]">Area</span>
                      <strong className="text-[#211a1c]">
                        {activeVendor.area || activeVendor.city}, {activeVendor.city}
                      </strong>
                    </div>
                    <div className="px-3.5 py-2.5 flex justify-between gap-3">
                      <span className="text-[#5e5257]">Payment modes</span>
                      <strong className="text-[#211a1c] text-right">
                        {activeVendor.paymentModes || 'Cash, JazzCash, EasyPaisa, Bank transfer'}
                      </strong>
                    </div>
                    <div className="px-3.5 py-2.5 flex justify-between gap-3">
                      <span className="text-[#5e5257]">Capacity</span>
                      <strong className="text-[#211a1c]">
                        {activeVendor.capacity || 'Up to 600 guests'}
                      </strong>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#5e5257] leading-relaxed">
                    {activeVendor.description}
                  </p>

                  {activeVendor.highlights && activeVendor.highlights.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeVendor.highlights.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-2 text-xs text-[#211a1c] bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg px-3 py-2"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0e7a5f] shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-[#e9e1e2] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#5e5257]">
                  Event:{' '}
                  <strong className="text-[#211a1c]">
                    {activeEvent?.title || 'Active Event'}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => void handleBookVendor()}
                  disabled={bookingBusy}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer hover:brightness-110 disabled:opacity-60"
                >
                  <Calendar className="w-4 h-4 text-[#dcba6d]" />
                  <span>{bookingBusy ? 'Sending Request...' : 'Book Vendor for Event'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Direct Live Vendor Chat */}
          <div className="lg:col-span-5 bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-xs flex flex-col h-[460px] lg:h-[520px]">
            <div className="p-4 bg-[#4a0c16] text-white flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold text-[#dcba6d] uppercase tracking-wider">
                  Direct Vendor Chat
                </div>
                <div className="font-serif text-base font-bold">{activeVendor.ownerName}</div>
              </div>
              <a
                href={`tel:${activeVendor.phone}`}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-[#dcba6d]" />
                <span>Call</span>
              </a>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[#fdf8f5]">
              {activeMessages.length === 0 ? (
                <div className="text-center text-xs text-[#5e5257] py-8">
                  Start chatting directly with {activeVendor.name} to confirm package pricing,
                  date availability, and discounts for {activeEvent?.title || 'your event'}.
                </div>
              ) : (
                activeMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'host' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.sender === 'host'
                          ? 'bg-[#6d1220] text-white rounded-br-sm'
                          : 'bg-white border border-[#e9e1e2] text-[#211a1c] rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-[#5e5257] mt-1 px-1">{msg.sentAt}</span>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={(e) => void handleSendChat(e)}
              className="p-3 bg-white border-t border-[#e9e1e2] flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Message ${activeVendor.name}...`}
                className="flex-1 px-3.5 py-2 text-xs bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl focus:outline-none focus:border-[#6d1220]"
              />
              <button
                type="submit"
                disabled={sending || !chatInput.trim()}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-gold-gradient text-[#2d1a04] text-xs font-bold inline-flex items-center gap-1 cursor-pointer hover:brightness-105 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#e9e1e2] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#211a1c]">
            Verified Vendors &amp; Discounted Packages
          </h2>
          <p className="text-xs text-[#5e5257]">
            Browse storefront packages, compare discounts, chat 1-on-1, or book for{' '}
            <strong>{activeEvent?.title || 'your event'}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCityFilter(c)}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                cityFilter === c
                  ? 'bg-[#6d1220] text-white'
                  : 'bg-[#fdf8f5] border border-[#e9e1e2] text-[#5e5257] hover:border-[#6d1220]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredVendors.map((v) => {
          const msgCount = chats.filter((c) => c.vendorId === v.id).length;
          const pkgCount = (v.servicePackages ?? []).length;
          return (
            <div
              key={v.id}
              className="bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div className="h-36 relative bg-[#24060c]">
                <img
                  src={
                    v.imageUrl || '/src/assets/images/vendor_marquee_hall_1795762602462.jpg'
                  }
                  alt={v.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                {pkgCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#dcba6d] text-[#2b1904] text-[10px] font-bold">
                    {pkgCount} Packages
                  </span>
                )}
                <div className="absolute bottom-3 left-4 right-4 text-white flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-[#dcba6d]">{v.category}</div>
                    <div className="font-serif text-base sm:text-lg font-bold flex items-center gap-1.5">
                      <span>{v.name}</span>
                      {v.verified && (
                        <ShieldCheck className="w-4 h-4 text-[#dcba6d]" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#fde68a] tabular-nums">
                    ★ {v.rating || '4.9'}
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5e5257]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#6d1220]" />
                    <span>{v.city}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#6d1220]" />
                    <span>{v.capacity || 'Flexible'}</span>
                  </span>
                  <span className="font-bold text-[#6d1220] tabular-nums">
                    {v.priceRange || 'PKR 65,000+'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedVendorId(v.id);
                      setDetailTab('services');
                    }}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-[#fdf8f5] border border-[#e9e1e2] hover:border-[#6d1220] text-xs font-semibold text-[#211a1c] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5 text-[#6d1220]" />
                    <span>Services &amp; Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedVendorId(v.id)}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#dcba6d]" />
                    <span>Chat ({msgCount})</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
