import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  COUNTRY_PRESETS,
  CountryPreset,
  BANNER_IMAGES,
} from '../data/celebrationData';
import { BannerImage } from './BannerImage';

type AppTab = 'host' | 'guest' | 'gifts' | 'dashboard';

const APP_TABS: { id: AppTab; label: string }[] = [
  { id: 'host', label: 'Host View' },
  { id: 'guest', label: 'Guest View' },
  { id: 'gifts', label: 'Salami & Gifts' },
  { id: 'dashboard', label: 'Desktop Dashboard' },
];

export function AppExperienceSection() {
  const [activeTab, setActiveTab] = useState<AppTab>('host');
  const [selectedHostEvent, setSelectedHostEvent] = useState<string>('wedding-bundle');
  const [selectedCountry, setSelectedCountry] = useState<CountryPreset>(COUNTRY_PRESETS[0]);
  const [giftAmount, setGiftAmount] = useState<number>(5000);
  const [giftSent, setGiftSent] = useState<boolean>(false);

  const isBlueTheme = selectedCountry.regionGroup.includes('Royal Blue');
  const primaryAccent = isBlueTheme ? '#1e3a8a' : '#6d1220';

  return (
    <section
      id="app-experience"
      className="py-16 md:py-24 bg-[#fdf8f5] border-b border-[#e9e1e2]"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#6d1220] uppercase mb-2">
              Inside The App &amp; Localization
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#211a1c] leading-tight">
              One platform, three views — plus automatic regional themes
            </h2>
            <p className="mt-3 text-base text-[#5e5257] leading-relaxed">
              Switch between Host, Guest, Salami Gift Ledger, and Desktop Admin Dashboard. Below,
              pick any country to watch theme colors, currency, and payment rails adapt live.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="App screen preview modes"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-white border border-[#e9e1e2] rounded-xl shadow-sm self-start md:self-auto"
          >
            {APP_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-editorial whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-white shadow-sm'
                      : 'text-[#5e5257] hover:text-[#211a1c] hover:bg-[#fdf8f5]'
                  }`}
                  style={active ? { backgroundColor: primaryAccent } : undefined}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive App Viewport Card */}
        <div className="bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-md mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Description & Context */}
            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#e9e1e2]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div
                    className="text-xs font-semibold mb-2"
                    style={{ color: primaryAccent }}
                  >
                    {activeTab === 'host' && '01 · Host Planning Workspace'}
                    {activeTab === 'guest' && '02 · Guest Celebration Pass'}
                    {activeTab === 'gifts' && '03 · Salami & Gift Ledger with Proof'}
                    {activeTab === 'dashboard' && '04 · Desktop Admin & Analytics Console'}
                  </div>

                  <h3 className="font-serif text-2xl font-bold text-[#211a1c] leading-snug">
                    {activeTab === 'host' &&
                      'Manage combined weddings, guest lists & event budgets'}
                    {activeTab === 'guest' &&
                      'See ceremony timings, directions & table updates at a glance'}
                    {activeTab === 'gifts' &&
                      'Send Salami digitally with verified receipt proof'}
                    {activeTab === 'dashboard' &&
                      'Full visibility across bookings, map pins & team roles'}
                  </h3>

                  <p className="mt-3 text-sm sm:text-base text-[#5e5257] leading-relaxed">
                    {activeTab === 'host' &&
                      'Bundle Mehndi, Nikah, Baraat, and Walima under a single wedding, or create standalone birthday and corporate events with live RSVP tracking.'}
                    {activeTab === 'guest' &&
                      'Invited guests see only the functions they are invited to, can chat in the event thread, upload shared photos, and open Google Maps directions directly.'}
                    {activeTab === 'gifts' &&
                      'Every cash envelope or bank transfer sent through the app records sender name, amount, and optional receipt photo so families never lose track.'}
                    {activeTab === 'dashboard' &&
                      'Event agencies and Super Admins sign in with Gmail on desktop to manage services, verify providers, track live regional maps, and export reports.'}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 pt-6 border-t border-[#e9e1e2] grid grid-cols-2 gap-4">
                <div>
                  <div
                    className="font-serif text-xl font-bold tabular-nums"
                    style={{ color: primaryAccent }}
                  >
                    248 Guests
                  </div>
                  <div className="text-xs text-[#5e5257] mt-0.5">Live wedding bundle RSVP</div>
                </div>
                <div>
                  <div
                    className="font-serif text-xl font-bold tabular-nums"
                    style={{ color: primaryAccent }}
                  >
                    100% Synced
                  </div>
                  <div className="text-xs text-[#5e5257] mt-0.5">Mobile app &amp; web portal</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Screen Mockup */}
            <div className="lg:col-span-7 p-6 sm:p-10 bg-[#faf5f6] flex items-center justify-center">
              <AnimatePresence mode="wait">
                {activeTab === 'host' && (
                  <motion.div
                    key="screen-host"
                    initial={{ opacity: 0, scale: 0.98, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-md bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-lg"
                  >
                    <div
                      className="px-5 py-4 text-white flex items-center justify-between transition-colors duration-300"
                      style={{ backgroundColor: primaryAccent }}
                    >
                      <div>
                        <div className="text-xs opacity-80">
                          Host View &middot; {selectedCountry.cities.split('·')[0].trim()}
                        </div>
                        <div className="font-serif text-lg font-bold">Welcome, Omer</div>
                      </div>
                      <span className="font-mono text-xs bg-white/15 px-2.5 py-1 rounded">
                        Muslim
                      </span>
                    </div>
                    <div className="p-5 space-y-3">
                      <button
                        type="button"
                        onClick={() => setSelectedHostEvent('wedding-bundle')}
                        className={`w-full text-left border rounded-xl p-4 transition-all cursor-pointer ${
                          selectedHostEvent === 'wedding-bundle'
                            ? 'bg-[#fdf0f3] border-[#6d1220] shadow-md'
                            : 'bg-white border-[#e9e1e2] hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif font-bold text-[#211a1c]">
                            Ahmed &amp; Ayesha — Wedding Bundle
                          </span>
                          <span className="text-xs font-semibold text-[#0e7a5f] tabular-nums">
                            248 Guests
                          </span>
                        </div>
                        <p className="text-xs text-[#5e5257] mt-1">
                          Mehndi &middot; Nikah &middot; Baraat &middot; Walima &middot; Active
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedHostEvent('birthday')}
                        className={`w-full text-left border rounded-xl p-4 transition-all cursor-pointer ${
                          selectedHostEvent === 'birthday'
                            ? 'bg-[#fdf0f3] border-[#6d1220] shadow-md'
                            : 'bg-white border-[#e9e1e2] hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif font-bold text-[#211a1c]">
                            Rawaha’s 1st Birthday
                          </span>
                          <span className="text-xs font-semibold text-[#6d1220] tabular-nums">
                            42 Guests
                          </span>
                        </div>
                        <p className="text-xs text-[#5e5257] mt-1">
                          Milestone &middot; Clifton Pavilion &middot; 12 Jan
                        </p>
                      </button>

                      <div className="pt-2 flex items-center justify-between text-xs text-[#5e5257]">
                        <span>4 active tasks remaining</span>
                        <span className="font-semibold" style={{ color: primaryAccent }}>
                          + Create New Event
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'guest' && (
                  <motion.div
                    key="screen-guest"
                    initial={{ opacity: 0, scale: 0.98, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-md bg-white border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-lg"
                  >
                    <div className="h-32 relative">
                      <BannerImage
                        src={BANNER_IMAGES.muslim}
                        alt="Nikah ceremony invitation preview"
                        fallbackTitle="The Nikah of Ayesha & Ahmed"
                        scrimClassName="absolute inset-0 bg-gradient-to-t from-[#2b0910]/90 via-[#2b0910]/40 to-transparent"
                      />
                      <div className="absolute bottom-3 left-5 right-5 text-white">
                        <div className="text-[11px] text-[#dcba6d]">Guest Pass &middot; Adina</div>
                        <div className="font-serif text-lg font-bold">
                          Ayesha &amp; Ahmed — Nikah
                        </div>
                      </div>
                    </div>
                    <div className="p-5 space-y-3">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg p-3">
                          <div className="text-[#5e5257]">Ceremony Time</div>
                          <div className="font-semibold text-[#211a1c] mt-0.5 tabular-nums">
                            Sat, 20 Dec &middot; 7:00 PM
                          </div>
                        </div>
                        <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg p-3">
                          <div className="text-[#5e5257]">Your RSVP</div>
                          <div className="font-semibold text-[#0e7a5f] mt-0.5">
                            Confirmed &middot; 2 Seats
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-[#5e5257] bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg p-3">
                        <strong className="text-[#211a1c]">Venue:</strong> The Grand Marquee,
                        Shahrah-e-Faisal, Karachi &middot; Valet Gate B
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'gifts' && (
                  <motion.div
                    key="screen-gifts"
                    initial={{ opacity: 0, scale: 0.98, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-md bg-white border border-[#e9e1e2] rounded-2xl p-6 shadow-lg space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-[#5e5257]">Digital Salami &amp; Gift</div>
                        <div className="font-serif text-xl font-bold text-[#211a1c]">
                          Send Salami to Ayesha &amp; Ahmed
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {[2000, 5000, 10000].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setGiftAmount(amt);
                            setGiftSent(false);
                          }}
                          className={`py-2.5 px-3 rounded-lg text-xs font-semibold border tabular-nums cursor-pointer transition-all ${
                            giftAmount === amt
                              ? 'text-white border-transparent shadow-md'
                              : 'bg-[#fdf8f5] text-[#211a1c] border-[#e9e1e2] hover:border-[#c19a4b]'
                          }`}
                          style={giftAmount === amt ? { backgroundColor: primaryAccent } : undefined}
                        >
                          PKR {amt.toLocaleString()}
                        </button>
                      ))}
                    </div>

                    <div className="bg-[#fdf8f5] border border-[#e9e1e2] rounded-lg p-3 text-xs text-[#5e5257] flex items-center justify-between">
                      <span>Selected Method</span>
                      <span className="font-semibold text-[#211a1c]">
                        {selectedCountry.payments.split('·')[0].trim()} + Receipt Proof
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setGiftSent(true)}
                      className={`w-full py-3 rounded-lg text-sm font-semibold text-white transition-all cursor-pointer shadow-sm ${
                        giftSent ? 'bg-[#0e7a5f]' : 'hover:brightness-110'
                      }`}
                      style={!giftSent ? { backgroundColor: primaryAccent } : undefined}
                    >
                      {giftSent
                        ? `Gift Recorded · PKR ${giftAmount.toLocaleString()} (Receipt Saved)`
                        : `Record Salami Gift · PKR ${giftAmount.toLocaleString()}`}
                    </button>
                  </motion.div>
                )}

                {activeTab === 'dashboard' && (
                  <motion.div
                    key="screen-dashboard"
                    initial={{ opacity: 0, scale: 0.98, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full bg-[#fdf8f5] border border-[#e9e1e2] rounded-2xl overflow-hidden shadow-lg"
                  >
                    <div
                      className="text-white px-4 py-2.5 flex items-center justify-between text-xs transition-colors duration-300"
                      style={{ backgroundColor: primaryAccent }}
                    >
                      <span className="font-serif font-semibold">GetTogether Desktop Console</span>
                      <span className="font-mono text-[#dcba6d]">Super Admin &middot; Verified</span>
                    </div>
                    <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { k: 'Active Events', v: '1,420' },
                        { k: 'Verified Vendors', v: '386' },
                        { k: 'Live Ad Campaigns', v: '64' },
                        { k: 'RSVPs Logged', v: '48,910' },
                      ].map((stat) => (
                        <div
                          key={stat.k}
                          className="bg-white border border-[#e9e1e2] rounded-xl p-3.5 shadow-sm"
                        >
                          <div className="text-[11px] text-[#5e5257]">{stat.k}</div>
                          <div
                            className="font-serif text-lg font-bold mt-1 tabular-nums"
                            style={{ color: primaryAccent }}
                          >
                            {stat.v}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-5 pb-5">
                      <div className="bg-white border border-[#e9e1e2] rounded-xl p-4 text-xs shadow-sm">
                        <div className="font-semibold text-[#211a1c] mb-2">
                          Recent Provider Verification Queue
                        </div>
                        <div className="divide-y divide-[#e9e1e2]">
                          <div className="py-2 flex items-center justify-between">
                            <span>Crystal Marquee &middot; Clifton, Karachi</span>
                            <span className="font-semibold text-[#0e7a5f]">Approved</span>
                          </div>
                          <div className="py-2 flex items-center justify-between">
                            <span>Lens &amp; Light Cinema &middot; DHA, Lahore</span>
                            <span className="font-semibold text-[#0e7a5f]">Approved</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Regional Theme & Currency Switcher */}
        <div className="bg-white border border-[#e9e1e2] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#e9e1e2]">
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#211a1c]">
                Your location sets the theme, currency &amp; payments
              </h3>
              <p className="mt-1 text-sm text-[#5e5257]">
                Pakistan &amp; Asia wear the warm Maroon &amp; Gold theme; English-speaking
                countries use Classic Royal Blue.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {COUNTRY_PRESETS.map((country) => {
                const active = selectedCountry.code === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => setSelectedCountry(country)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white border-transparent shadow-md'
                        : 'bg-[#fdf8f5] text-[#211a1c] border-[#e9e1e2] hover:border-[#c19a4b] hover:shadow-sm'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: country.themeAccent,
                          }
                        : undefined
                    }
                  >
                    {country.name}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCountry.code}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              <div>
                <div className="text-xs text-[#5e5257]">Active Theme</div>
                <div className="mt-1 text-sm font-semibold text-[#211a1c] flex items-center gap-2">
                  <span
                    className="inline-block w-3 h-3 rounded-sm shrink-0"
                    style={{ backgroundColor: selectedCountry.themeAccent }}
                    aria-hidden="true"
                  />
                  <span>{selectedCountry.themeName}</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-[#5e5257]">Currency</div>
                <div className="mt-1 text-sm font-semibold text-[#211a1c] tabular-nums">
                  {selectedCountry.currency}
                </div>
              </div>

              <div>
                <div className="text-xs text-[#5e5257]">Phone Sign-In</div>
                <div className="mt-1 text-sm font-semibold text-[#211a1c] tabular-nums">
                  {selectedCountry.phoneCode}
                </div>
              </div>

              <div>
                <div className="text-xs text-[#5e5257]">Popular Cities</div>
                <div className="mt-1 text-sm font-semibold text-[#211a1c]">
                  {selectedCountry.cities}
                </div>
              </div>

              <div>
                <div className="text-xs text-[#5e5257]">Payment Rails</div>
                <div className="mt-1 text-sm font-semibold text-[#211a1c]">
                  {selectedCountry.payments}
                </div>
              </div>

              <div>
                <div className="text-xs text-[#5e5257]">Sample Package Price</div>
                <div
                  className="mt-1 text-sm font-semibold tabular-nums"
                  style={{ color: selectedCountry.themeAccent }}
                >
                  {selectedCountry.examplePrice}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
