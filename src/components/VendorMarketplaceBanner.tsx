import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, X, Star, MapPin, Users } from 'lucide-react';
import {
  BANNER_IMAGES,
  BookingOrder,
  INITIAL_BOOKING_ORDERS,
  PROVIDER_PLANS,
  VENDOR_LISTINGS,
  VENDOR_REVIEWS,
} from '../data/celebrationData';
import { BannerImage } from './BannerImage';

interface VendorMarketplaceBannerProps {
  isSignedUp: boolean;
  onRequireAppSignup: (reason: string, onUnlocked?: () => void) => void;
}

export function VendorMarketplaceBanner({
  isSignedUp,
  onRequireAppSignup,
}: VendorMarketplaceBannerProps) {
  const [cityFilter, setCityFilter] = useState<'All' | 'Karachi' | 'Lahore' | 'Islamabad'>('All');
  const [activeVendorId, setActiveVendorId] = useState<string>(VENDOR_LISTINGS[0].id);
  const [activeReviewId, setActiveReviewId] = useState<string>(VENDOR_REVIEWS[0].id);
  const [bookedVendors, setBookedVendors] = useState<Record<string, boolean>>({});
  const [orders, setOrders] = useState<BookingOrder[]>(INITIAL_BOOKING_ORDERS);
  const [dailyBudget, setDailyBudget] = useState<number>(1000);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('pro');
  const [selectedPlanMessage, setSelectedPlanMessage] = useState<string | null>(null);

  const visibleVendors =
    cityFilter === 'All'
      ? VENDOR_LISTINGS
      : VENDOR_LISTINGS.filter((v) => v.city === cityFilter);

  const updateOrderStatus = (id: string, status: 'accepted' | 'declined') => {
    onRequireAppSignup(
      'Sign up in the GetTogether App to accept or decline incoming client bookings',
      () => {
        setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      }
    );
  };

  const toggleQuoteRequest = (vendorId: string) => {
    const vendor = VENDOR_LISTINGS.find((v) => v.id === vendorId);
    onRequireAppSignup(
      `Sign up in the GetTogether App to request a booking quote from ${vendor?.name ?? 'this vendor'}`,
      () => {
        setBookedVendors((prev) => ({ ...prev, [vendorId]: !prev[vendorId] }));
      }
    );
  };

  const estimatedDailyReach = Math.round(dailyBudget * 9);
  const thirtyDayTotal = dailyBudget * 30;

  return (
    <section id="vendors" className="py-16 md:py-24 bg-white border-b border-[#e9e1e2]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-6">
        {/* Sweeping Vendor Editorial Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-[#e9e1e2] shadow-md min-h-[300px] sm:min-h-[360px] flex items-end mb-12">
          <div className="absolute inset-0">
            <BannerImage
              src={BANNER_IMAGES.vendor}
              alt="Luxury bridal gold bangles on deep maroon silk, bespoke floral bouquet, wax-sealed stationery, and vintage camera lens"
              fallbackTitle="Built for Venues & Service Providers"
              scrimClassName="absolute inset-0 bg-gradient-to-r from-[#24060c]/92 via-[#24060c]/72 to-[#24060c]/25"
            />
          </div>

          <div className="relative z-10 p-7 sm:p-10 md:p-12 max-w-2xl text-white">
            <p className="text-xs font-semibold tracking-wider text-[#dcba6d] uppercase mb-2">
              Verified Marketplace &middot; Venues, Makeup, Cinema &amp; Catering
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
              Browse real photos, verified reviews &amp; transparent rates
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#f3e4e7] leading-relaxed">
              Hosts compare halls, stylists, photographers, and caterers by city and budget — while
              service providers respond to bookings in one tap.
            </p>
          </div>
        </div>

        {/* Photo-Rich Colorful Vendor Directory */}
        <div className="mb-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#211a1c]">
                Featured celebration providers
              </h3>
              <p className="text-sm text-[#5e5257] mt-1">
                Click any vendor card to highlight its package or request an instant booking quote
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl shadow-sm self-start">
              {(['All', 'Karachi', 'Lahore', 'Islamabad'] as const).map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setCityFilter(city)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-editorial whitespace-nowrap shrink-0 ${
                    cityFilter === city
                      ? 'bg-[#6d1220] text-white shadow-sm'
                      : 'text-[#5e5257] hover:text-[#211a1c] hover:bg-white'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={cityFilter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {visibleVendors.map((vendor) => {
                const requested = Boolean(bookedVendors[vendor.id]);
                const isActive = activeVendorId === vendor.id;
                return (
                  <motion.article
                    key={vendor.id}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => setActiveVendorId(vendor.id)}
                    className={`rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer transition-all duration-200 border ${
                      isActive
                        ? 'shadow-xl ring-2'
                        : 'border-[#e9e1e2] shadow-md hover:shadow-xl'
                    }`}
                    style={
                      isActive
                        ? {
                            borderColor: vendor.accentColor,
                            boxShadow: `0 18px 36px -12px ${vendor.accentColor}40`,
                          }
                        : undefined
                    }
                  >
                    <div>
                      {/* 4:3 Vendor Photograph with Contrast Scrim */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden group">
                        <BannerImage
                          src={vendor.image}
                          alt={`${vendor.name} — ${vendor.category} in ${vendor.city}`}
                          fallbackTitle={vendor.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          scrimClassName="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
                        />

                        <div className="absolute bottom-4 left-5 right-5 z-10 flex items-end justify-between gap-3 text-white">
                          <div>
                            <div className="text-[11px] font-medium text-[#f8efdb]">
                              {vendor.sponsored ? 'Featured · ' : ''}
                              {vendor.category}
                            </div>
                            <h4 className="font-serif text-xl font-bold text-white leading-snug">
                              {vendor.name}
                            </h4>
                          </div>

                          <div className="text-right shrink-0 bg-black/55 backdrop-blur-sm border border-white/20 rounded-lg px-2.5 py-1.5">
                            <div className="inline-flex items-center gap-1 text-xs font-bold text-[#dcba6d] tabular-nums">
                              <Star className="w-3.5 h-3.5 fill-[#dcba6d]" aria-hidden="true" />
                              <span>{vendor.rating}</span>
                            </div>
                            <div className="text-[10px] text-[#f3e4e7] tabular-nums">
                              {vendor.reviews} reviews
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Colorful Accent Detail Body — shifts deeper when clicked */}
                      <div
                        className="p-5 sm:p-6 space-y-4 transition-colors duration-200"
                        style={{
                          backgroundColor: isActive ? vendor.accentColor : vendor.softBg,
                          color: isActive ? '#ffffff' : '#211a1c',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin
                                className="w-3.5 h-3.5"
                                style={{ color: isActive ? '#fde68a' : vendor.accentColor }}
                                aria-hidden="true"
                              />
                              <span>{vendor.city}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                              <Users
                                className="w-3.5 h-3.5"
                                style={{ color: isActive ? '#fde68a' : vendor.accentColor }}
                                aria-hidden="true"
                              />
                              <span>Up to {vendor.capacity} capacity</span>
                            </span>
                          </div>

                          <div className="text-right">
                            <span
                              className="font-serif text-lg font-bold tabular-nums"
                              style={{ color: isActive ? '#fde68a' : vendor.accentColor }}
                            >
                              PKR {vendor.pricePerHead.toLocaleString()}
                            </span>
                            <span
                              className={`text-[11px] ml-1 ${
                                isActive ? 'text-white/80' : 'text-[#5e5257]'
                              }`}
                            >
                              / {vendor.priceLabel}
                            </span>
                          </div>
                        </div>

                        {/* Verified Client Review Quote */}
                        <div
                          className={`rounded-xl p-4 border ${
                            isActive
                              ? 'bg-black/25 border-white/20 text-white'
                              : 'bg-white border-[#e9e1e2] text-[#211a1c]'
                          }`}
                        >
                          <p className="text-xs sm:text-sm leading-relaxed italic">
                            &ldquo;{vendor.reviewSnippet}&rdquo;
                          </p>
                          <div
                            className="mt-2 text-[11px] font-semibold"
                            style={{ color: isActive ? '#fde68a' : vendor.accentColor }}
                          >
                            &mdash; {vendor.reviewer}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Action */}
                    <div className="px-5 sm:px-6 py-3.5 bg-white border-t border-[#e9e1e2] flex items-center justify-between gap-3">
                      <span className="text-xs text-[#5e5257]">
                        {isActive ? 'Selected for comparison' : 'Click card to highlight'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleQuoteRequest(vendor.id);
                        }}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-sm ${
                          requested ? 'bg-[#0e7a5f]' : 'hover:brightness-110'
                        }`}
                        style={!requested ? { backgroundColor: vendor.accentColor } : undefined}
                      >
                        {requested ? 'Quote Requested ✓' : isSignedUp ? 'Request Booking Quote' : 'Sign Up & Book'}
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Colorful Verified Client Reviews Showcase with Interactive Selection */}
        <div className="mb-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#6d1220] uppercase mb-1.5">
                Host Stories &amp; Ratings
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#211a1c]">
                Verified reviews from real families
              </h3>
            </div>
            <div className="text-sm font-semibold text-[#6d1220] tabular-nums">
              4.9 ★ Average Rating &middot; 650+ Verified Bookings
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VENDOR_REVIEWS.map((rev) => {
              const selected = activeReviewId === rev.id;
              return (
                <motion.button
                  key={rev.id}
                  type="button"
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setActiveReviewId(rev.id)}
                  className={`text-left rounded-2xl p-6 text-white flex flex-col justify-between cursor-pointer transition-shadow ${
                    rev.cardBg
                  } ${
                    selected
                      ? 'shadow-2xl ring-2 ring-[#dcba6d]'
                      : 'shadow-md hover:shadow-xl opacity-95 hover:opacity-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div
                        className="inline-flex items-center gap-0.5"
                        aria-label={`${rev.rating} out of 5 stars`}
                      >
                        {[0, 1, 2, 3, 4].map((star) => (
                          <Star
                            key={star}
                            className="w-3.5 h-3.5"
                            style={{ color: rev.accentHex, fill: rev.accentHex }}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span
                        className="font-mono text-xs font-semibold tabular-nums"
                        style={{ color: rev.accentHex }}
                      >
                        {rev.rating}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/15 w-full">
                    <div className="font-serif text-sm font-bold text-white">{rev.author}</div>
                    <div className="text-[11px] text-white/80 mt-0.5">{rev.eventTitle}</div>
                    <div
                      className="text-[11px] font-semibold mt-1"
                      style={{ color: rev.accentHex }}
                    >
                      Booked: {rev.vendorName} &middot; {rev.city}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Two-Column: Provider Booking Requests & Local Ad Campaign Estimator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16 items-stretch">
          {/* Left: Interactive Provider Orders & Accept/Decline */}
          <div className="lg:col-span-6 bg-[#fdf8f5] border border-[#e9e1e2] rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="mb-5">
                <h3 className="font-serif text-xl font-bold text-[#211a1c]">
                  Provider inbox: one-tap Accept or Decline
                </h3>
                <p className="text-xs text-[#5e5257] mt-0.5">
                  Try Accept and Decline directly on incoming celebration requests
                </p>
              </div>

              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className={`border rounded-xl p-4 space-y-3 transition-all shadow-sm ${
                      order.status === 'accepted'
                        ? 'bg-[#ecfdf5] border-[#0e7a5f]/40'
                        : order.status === 'declined'
                        ? 'bg-[#fdf0f3] border-[#6d1220]/30'
                        : 'bg-white border-[#e9e1e2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-serif text-base font-bold text-[#211a1c]">
                          {order.title}
                        </div>
                        <div className="text-xs text-[#5e5257] mt-0.5">
                          {order.client} &middot; {order.date}
                        </div>
                      </div>
                      <div className="font-mono text-xs font-semibold text-[#6d1220] tabular-nums shrink-0">
                        {order.amount}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-black/10">
                      <span
                        className={`text-xs font-semibold ${
                          order.status === 'accepted'
                            ? 'text-[#0e7a5f]'
                            : order.status === 'declined'
                            ? 'text-[#6d1220]'
                            : 'text-[#5e5257]'
                        }`}
                      >
                        {order.status === 'pending' && 'Awaiting provider response'}
                        {order.status === 'accepted' && 'Booking Accepted'}
                        {order.status === 'declined' && 'Booking Declined'}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'declined')}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                            order.status === 'declined'
                              ? 'bg-[#6d1220] text-white border-[#6d1220]'
                              : 'bg-white border-[#e9e1e2] text-[#5e5257] hover:bg-[#fdf8f5]'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Decline</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'accepted')}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                            order.status === 'accepted'
                              ? 'bg-[#0e7a5f] text-white'
                              : 'bg-[#6d1220] text-white hover:brightness-110'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Accept</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Ad Campaign Estimator */}
          <div className="lg:col-span-6 bg-[#4a0c16] text-white rounded-2xl p-6 sm:p-8 shadow-md flex flex-col justify-between border border-[#6d1220]">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#dcba6d] uppercase mb-2">
                Self-Serve Local Ad Campaigns
              </p>
              <h3 className="font-serif text-2xl font-bold text-white leading-snug">
                Target hosts by city &amp; radius from PKR 300/day
              </h3>
              <p className="mt-2.5 text-sm text-[#f3e4e7] leading-relaxed">
                Pick a service, define your area radius, and set a daily budget. Start, edit, or
                pause anytime.
              </p>

              <div className="mt-6">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#f8efdb]">Daily campaign budget</span>
                  <span className="font-mono font-semibold text-[#dcba6d] tabular-nums">
                    PKR {dailyBudget.toLocaleString()} / day
                  </span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={5000}
                  step={100}
                  aria-label="Daily campaign budget in PKR"
                  value={dailyBudget}
                  onChange={(e) => setDailyBudget(Number(e.target.value))}
                  className="w-full accent-[#dcba6d] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#ecd9e0] mt-1 tabular-nums">
                  <span>PKR 300/day</span>
                  <span>PKR 2,500/day</span>
                  <span>PKR 5,000/day</span>
                </div>
              </div>
            </div>

            <div className="mt-6 bg-white text-[#211a1c] rounded-xl p-5 grid grid-cols-2 gap-4 shadow-sm">
              <div>
                <div className="text-xs text-[#5e5257]">Estimated Daily Reach</div>
                <div className="font-serif text-2xl font-bold text-[#6d1220] mt-0.5 tabular-nums">
                  ~{estimatedDailyReach.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#5e5257]">hosts &amp; families / day</div>
              </div>
              <div>
                <div className="text-xs text-[#5e5257]">30-Day Budget</div>
                <div className="font-serif text-2xl font-bold text-[#211a1c] mt-0.5 tabular-nums">
                  PKR {thirtyDayTotal.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#5e5257]">pause anytime</div>
              </div>
            </div>
          </div>
        </div>

        {/* Provider Plans Section */}
        <div id="plans" className="scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#6d1220] uppercase mb-2">
                Service Provider Plans
              </p>
              <h3 className="font-serif text-3xl font-bold text-[#211a1c]">
                Start free; upgrade as bookings grow
              </h3>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#fdf8f5] border border-[#e9e1e2] rounded-xl shadow-sm self-start">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-editorial whitespace-nowrap shrink-0 ${
                  billingCycle === 'monthly'
                    ? 'bg-[#6d1220] text-white shadow-sm'
                    : 'text-[#5e5257] hover:text-[#211a1c]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-editorial whitespace-nowrap shrink-0 ${
                  billingCycle === 'yearly'
                    ? 'bg-[#6d1220] text-white shadow-sm'
                    : 'text-[#5e5257] hover:text-[#211a1c]'
                }`}
              >
                Yearly (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROVIDER_PLANS.map((plan) => {
              const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
              const isSelected = selectedPlanId === plan.id;
              return (
                <motion.div
                  key={plan.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`rounded-2xl p-6 flex flex-col justify-between border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#4a0c16] text-white border-[#dcba6d] shadow-xl ring-2 ring-[#dcba6d]/40'
                      : 'bg-[#fdf8f5] text-[#211a1c] border-[#e9e1e2] shadow-sm hover:shadow-lg'
                  }`}
                >
                  <div>
                    <div
                      className={`text-xs font-semibold ${
                        isSelected ? 'text-[#dcba6d]' : 'text-[#6d1220]'
                      }`}
                    >
                      {plan.name} Plan
                    </div>
                    <div className="mt-2 font-serif text-3xl font-bold tabular-nums">
                      {price}
                      <span
                        className={`text-xs font-sans font-normal ml-1 ${
                          isSelected ? 'text-[#ecd9e0]' : 'text-[#5e5257]'
                        }`}
                      >
                        / month
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-xs ${
                        isSelected ? 'text-[#ecd9e0]' : 'text-[#5e5257]'
                      }`}
                    >
                      {plan.tagline}
                    </p>

                    <ul className="mt-5 space-y-2.5 text-xs">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isSelected ? 'text-[#dcba6d]' : 'text-[#0e7a5f]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPlanId(plan.id);
                      onRequireAppSignup(
                        `Sign up in the GetTogether App to activate the ${plan.name} Provider Plan`,
                        () => {
                          setSelectedPlanMessage(
                            `${plan.name} plan (${billingCycle}) activated inside your GetTogether Provider Portal.`
                          );
                        }
                      );
                    }}
                    className={`mt-6 w-full py-2.5 px-4 rounded-lg text-xs font-semibold cursor-pointer transition-editorial ${
                      isSelected
                        ? 'bg-gold-gradient text-[#2d1a04] hover:brightness-105'
                        : 'bg-white border border-[#e9e1e2] text-[#211a1c] hover:border-[#6d1220]'
                    }`}
                  >
                    {plan.cta}
                  </button>
                </motion.div>
              );
            })}
          </div>

          {selectedPlanMessage && (
            <div className="mt-5 bg-[#fdf0f3] border border-[#e9e1e2] rounded-xl px-5 py-3.5 text-sm text-[#6d1220] flex items-center justify-between gap-4 shadow-sm">
              <span>{selectedPlanMessage}</span>
              <button
                type="button"
                onClick={() => setSelectedPlanMessage(null)}
                className="text-xs font-semibold underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
