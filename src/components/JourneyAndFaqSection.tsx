import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Globe, QrCode } from 'lucide-react';
import {
  BANNER_IMAGES,
  FAQS,
  PLANNER_JOURNEY,
  PROVIDER_JOURNEY,
} from '../data/celebrationData';
import { BannerImage } from './BannerImage';
import { GetTogetherLogo } from './GetTogetherLogo';
import { AppleIcon, GooglePlayIcon, StoreButtons, StorePlatform } from './StoreButtons';

interface JourneyAndFaqSectionProps {
  onOpenInstall: (platform?: StorePlatform) => void;
}

const SAMPLE_EVENTS_BY_CODE: Record<
  string,
  { title: string; date: string; venue: string; host: string }
> = {
  'GT-YZDUF6': {
    title: 'The Nikah & Walima of Ayesha & Ahmed',
    date: 'Sat, 20 Dec 2026 · 7:00 PM',
    venue: 'The Grand Marquee, Clifton, Karachi',
    host: 'Hosted by Ahmed & Family',
  },
  'GT-HALDI8': {
    title: 'The Haldi & Vivah of Priya & Aarav',
    date: 'Sun, 14 Dec 2026 · 10:30 AM',
    venue: 'Sandstone Courtyard, Jaipur',
    host: 'Hosted by Sharma Family',
  },
  'GT-VOWS24': {
    title: 'Wedding Ceremony of Hannah & Daniel',
    date: 'Sat, 27 Dec 2026 · 4:00 PM',
    venue: 'St. Mary Chapel & Gardens',
    host: 'Hosted by George & Maria',
  },
};

export function JourneyAndFaqSection({ onOpenInstall }: JourneyAndFaqSectionProps) {
  const [journeyMode, setJourneyMode] = useState<'planner' | 'provider'>('planner');
  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [eventCodeInput, setEventCodeInput] = useState<string>('GT-YZDUF6');
  const [lookupResult, setLookupResult] = useState<
    | { found: true; title: string; date: string; venue: string; host: string }
    | { found: false; message: string }
    | null
  >(null);

  const steps = journeyMode === 'planner' ? PLANNER_JOURNEY : PROVIDER_JOURNEY;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = eventCodeInput.trim().toUpperCase();
    if (!cleaned) {
      setLookupResult({ found: false, message: 'Enter an event code such as GT-YZDUF6.' });
      return;
    }
    const match = SAMPLE_EVENTS_BY_CODE[cleaned];
    if (match) {
      setLookupResult({ found: true, ...match });
    } else {
      setLookupResult({
        found: false,
        message: `No sample invite found for "${cleaned}". Try GT-YZDUF6, GT-HALDI8, or GT-VOWS24.`,
      });
    }
  };

  return (
    <section className="py-16 md:py-24 bg-[#fdf8f5]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-6 space-y-20">
        {/* Two Journeys, One Platform */}
        <div>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#6d1220] mb-2">
                Step-by-Step Workflow
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1e1719] leading-tight">
                Two journeys, one synchronized platform
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1.5 bg-white border border-[#e8dfe0] rounded-2xl self-start">
              <button
                type="button"
                onClick={() => {
                  setJourneyMode('planner');
                  setSelectedStepIdx(0);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                  journeyMode === 'planner'
                    ? 'bg-[#6d1220] text-white shadow-xs'
                    : 'text-[#5c5054] hover:text-[#1e1719]'
                }`}
              >
                Event Planner
              </button>
              <button
                type="button"
                onClick={() => {
                  setJourneyMode('provider');
                  setSelectedStepIdx(0);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                  journeyMode === 'provider'
                    ? 'bg-[#6d1220] text-white shadow-xs'
                    : 'text-[#5c5054] hover:text-[#1e1719]'
                }`}
              >
                Service Provider
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={journeyMode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {steps.map((item, idx) => {
                const isSelected = selectedStepIdx === idx;
                return (
                  <motion.button
                    key={item.step}
                    type="button"
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.18 }}
                    onClick={() => setSelectedStepIdx(idx)}
                    className={`text-left rounded-2xl p-6 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#4a0c16] text-white border-[#dcba6d] shadow-md'
                        : 'bg-white text-[#1e1719] border-[#e8dfe0] hover:border-[#c19a4b]'
                    }`}
                  >
                    <h3
                      className={`font-serif text-lg font-bold ${
                        isSelected ? 'text-[#dcba6d]' : 'text-[#6d1220]'
                      }`}
                    >
                      {item.step}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        isSelected ? 'text-[#f3e4e7]' : 'text-[#5c5054]'
                      }`}
                    >
                      {item.detail}
                    </p>
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Three Simple Doors + Interactive Event Code Test */}
        <div className="bg-white border border-[#e8dfe0] rounded-3xl p-7 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#6d1220] mb-2">
                  Effortless Guest Access
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1e1719]">
                  Guests join through three doors — no login required
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl p-4">
                  <div className="text-xs font-semibold text-[#6d1220]">01. Scan QR Code</div>
                  <p className="mt-1.5 text-xs text-[#5c5054] leading-relaxed">
                    Every printed or digital card carries a unique QR code that launches the story.
                  </p>
                </div>
                <div className="bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl p-4">
                  <div className="text-xs font-semibold text-[#6d1220]">02. WhatsApp Link</div>
                  <p className="mt-1.5 text-xs text-[#5c5054] leading-relaxed">
                    Tap the invite link in any browser to watch the story and RSVP immediately.
                  </p>
                </div>
                <div className="bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl p-4">
                  <div className="text-xs font-semibold text-[#6d1220]">03. Event Code</div>
                  <p className="mt-1.5 text-xs text-[#5c5054] leading-relaxed">
                    Enter a short code like{' '}
                    <span className="font-mono font-semibold">GT-YZDUF6</span> in the app to load
                    card, map, and chat.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#faf6f4] border border-[#e8dfe0] rounded-2xl p-6">
              <div className="flex items-center gap-2 text-sm font-serif font-bold text-[#1e1719]">
                <QrCode className="w-4 h-4 text-[#6d1220]" aria-hidden="true" />
                <span>Test an Event Code</span>
              </div>
              <p className="text-xs text-[#5c5054] mt-1">
                Try <span className="font-mono">GT-YZDUF6</span>,{' '}
                <span className="font-mono">GT-HALDI8</span>, or{' '}
                <span className="font-mono">GT-VOWS24</span>
              </p>

              <form onSubmit={handleLookup} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={eventCodeInput}
                  onChange={(e) => setEventCodeInput(e.target.value)}
                  placeholder="GT-YZDUF6"
                  aria-label="Enter event code"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono uppercase bg-white border border-[#e9e1e2] rounded-lg focus:outline-none focus:border-[#6d1220]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-[#6d1220] rounded-lg hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Open Invite
                </button>
              </form>

              {lookupResult && (
                <div
                  className={`mt-4 p-3.5 rounded-lg border text-xs ${
                    lookupResult.found
                      ? 'bg-white border-[#0e7a5f]/30 text-[#211a1c]'
                      : 'bg-white border-[#6d1220]/30 text-[#6d1220]'
                  }`}
                >
                  {lookupResult.found ? (
                    <>
                      <div className="font-serif font-bold text-sm text-[#6d1220]">
                        {lookupResult.title}
                      </div>
                      <div className="mt-1 text-[#5e5257]">
                        {lookupResult.date} &middot; {lookupResult.venue}
                      </div>
                      <div className="mt-1 font-medium text-[#0e7a5f]">{lookupResult.host}</div>
                    </>
                  ) : (
                    <span>{lookupResult.message}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dedicated Download & Store Platforms Showcase */}
        <div id="download" className="scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#6d1220] uppercase mb-2">
                Get The App · iOS, Android &amp; Web
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#211a1c] leading-tight">
                GetTogether in your pocket, synced everywhere
              </h2>
              <p className="mt-3 text-base text-[#5e5257] leading-relaxed">
                Download on the App Store for iPhone, get it on Google Play for Android, or install
                directly from Safari &amp; Chrome in one tap.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* iOS / App Store Card */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="bg-white border border-[#e9e1e2] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[#211a1c] text-white flex items-center justify-center shadow-sm">
                    <AppleIcon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-medium text-[#5e5257]">
                    iOS 15+ · iPhone &amp; iPad
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#211a1c]">For iPhone (iOS)</h3>
                <p className="mt-2 text-sm text-[#5e5257] leading-relaxed">
                  Full-screen invitation stories, Apple Pay support where enabled, live countdowns,
                  and instant RSVP alerts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenInstall('ios')}
                className="mt-6 w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-[#211a1c] text-white hover:bg-[#3a121c] transition-editorial cursor-pointer shadow-sm"
              >
                <AppleIcon className="w-5 h-5 shrink-0" />
                <span className="text-left leading-tight">
                  <span className="block text-[10px] opacity-80">Download on the</span>
                  <span className="block text-sm font-semibold">App Store</span>
                </span>
              </button>
            </motion.div>

            {/* Android / Google Play Card */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="bg-white border border-[#e9e1e2] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[#fdf8f5] border border-[#e9e1e2] flex items-center justify-center shadow-sm">
                    <GooglePlayIcon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-medium text-[#5e5257]">
                    Android 9+ · Phones &amp; Tablets
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#211a1c]">For Android</h3>
                <p className="mt-2 text-sm text-[#5e5257] leading-relaxed">
                  Fast, lightweight cards &amp; stories, guest lists, live venue map view, and
                  per-event family chat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenInstall('android')}
                className="mt-6 w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-[#211a1c] text-white hover:bg-[#3a121c] transition-editorial cursor-pointer shadow-sm"
              >
                <GooglePlayIcon className="w-5 h-5 shrink-0" />
                <span className="text-left leading-tight">
                  <span className="block text-[10px] opacity-80">GET IT ON</span>
                  <span className="block text-sm font-semibold">Google Play</span>
                </span>
              </button>
            </motion.div>

            {/* Web App & Desktop Dashboard Card */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="bg-[#4a0c16] text-white border border-[#6d1220] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#dcba6d]/40 text-[#dcba6d] flex items-center justify-center shadow-sm">
                    <Globe className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-medium text-[#dcba6d]">
                    Safari · Chrome · Desktop
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-white">Direct Web &amp; PWA</h3>
                <p className="mt-2 text-sm text-[#ecd9e0] leading-relaxed">
                  No store needed — add GetTogether straight to your Home Screen or manage vendors
                  from your desktop browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenInstall('web')}
                className="mt-6 w-full inline-flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl bg-gold-gradient text-[#2d1a04] font-semibold text-sm hover:brightness-105 transition-editorial cursor-pointer shadow-sm"
              >
                <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Install Directly from Web</span>
              </button>
            </motion.div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold tracking-wider text-[#6d1220] uppercase mb-2">
              Questions, Answered
            </p>
            <h2 className="font-serif text-3xl font-bold text-[#211a1c]">
              Everything hosts &amp; vendors ask first
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`bg-white border rounded-xl overflow-hidden transition-all ${
                    isOpen
                      ? 'border-[#6d1220]/40 shadow-md'
                      : 'border-[#e9e1e2] shadow-sm hover:shadow-md'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-serif text-base sm:text-lg font-bold text-[#211a1c]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#6d1220] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="px-6 pb-5 text-sm text-[#5e5257] leading-relaxed border-t border-[#e9e1e2]/70 pt-3"
                      >
                        {item.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Final Celebration Closing Banner with Logo & Store Icons */}
        <div className="relative rounded-2xl overflow-hidden border border-[#e9e1e2] shadow-lg min-h-[320px] flex items-center">
          <div className="absolute inset-0">
            <BannerImage
              src={BANNER_IMAGES.hero}
              alt="Celebration courtyard banner for launching your next event on GetTogether"
              fallbackTitle="Your Next Celebration Starts Here"
              scrimClassName="absolute inset-0 bg-gradient-to-r from-[#24060c]/95 via-[#4a0c16]/88 to-[#24060c]/75"
            />
          </div>

          <div className="relative z-10 w-full p-8 sm:p-12 md:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 text-white">
            <div className="max-w-xl">
              <div className="mb-4">
                <GetTogetherLogo variant="light" size="md" />
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
                Your next celebration starts here
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#f3e4e7] leading-relaxed">
                Install GetTogether free on iPhone, Android, or the web and send your first Nikah,
                Vivah, church wedding, or birthday invitation today.
              </p>
            </div>

            <div className="shrink-0">
              <StoreButtons
                onSelectPlatform={(platform) => onOpenInstall(platform)}
                tone="dark"
                showWeb
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
